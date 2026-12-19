import PocketBase from "pocketbase";
import { env } from "$env/dynamic/private";
import { isServicesAdmin } from "$lib/roles";
import { jsonErrorResponse, logError } from "$lib/server/error";

export function formatPbError(err: unknown, fallback: string): string {
  const e = err as any;
  const data = e?.response?.data;
  if (data && typeof data === "object") {
    const fields = Object.entries(data)
      .map(([k, v]: [string, any]) => `${k}: ${v?.message || JSON.stringify(v)}`)
      .filter(Boolean);
    if (fields.length > 0) return `${fallback} (${fields.join("; ")})`;
  }
  const msg = e?.response?.message || e?.message;
  return msg ? `${fallback}: ${msg}` : fallback;
}

export function apiError(
  context: string,
  err: unknown,
  fallback: string,
  status = 400,
  requestId?: string,
  code = "API_ERROR",
) {
  return jsonErrorResponse({
    err,
    context,
    code,
    message: fallback,
    status,
    requestId,
  });
}

export function createPocketBase() {
  return new PocketBase(env.POCKETBASE_URL || "http://127.0.0.1:8090");
}

const DEFAULT_USER_TYPE_ID = "000000000000001";
const DEFAULT_OIDC_USERINFO_URL =
  "https://api.science.kmitl.ac.th/iam/oidc2/userinfo";
const ROLE_MAP: Record<string, string> = {
  admin: "000000000000000",
  student: "000000000000001",
  students: "000000000000001",
  teacher: "000000000000002",
  teachers: "000000000000002",
  guest: "000000000000003",
  guests: "000000000000003",
  staff: "000000000000004",
  head: "000000000000005",
  super_admin: "000000000000009",
  superadmin: "000000000000009",
  reporter: "000000000000010",
  csnis_member: "000000000000011",
  head_csnis: "000000000000012",
};

export async function ensureOidcUserAndRole(
  record: Record<string, any> | null,
  meta?: { accessToken?: string; rawUser?: Record<string, any> },
): Promise<Record<string, any> | null> {
  const hasNoRole =
    !record?.user_type ||
    (Array.isArray(record.user_type) && record.user_type.length === 0);
  if (record?.id && !hasNoRole) return record;

  if (!env.PB_ADMIN_EMAIL || !env.PB_ADMIN_PASSWORD) return record;

  try {
    let identity: Record<string, any> | null =
      meta?.rawUser && typeof meta.rawUser === "object" ? meta.rawUser : null;
    if (meta?.accessToken) {
      const res = await fetch(
        env.OIDC_USERINFO_URL || DEFAULT_OIDC_USERINFO_URL,
        { headers: { Authorization: `Bearer ${meta.accessToken}` } },
      ).catch(() => null);
      if (res?.ok) {
        identity = (await res.json().catch(() => identity)) as Record<string, any>;
      }
    }

    if (identity && identity.email_verified === false) return record;

    const claimed = identity?.profile?.role ?? identity?.role ?? record?.iam_role;
    const normalized =
      typeof claimed === "string" ? claimed.trim().toLowerCase() : "";
    const userTypeId = ROLE_MAP[normalized] || DEFAULT_USER_TYPE_ID;

    const adminPb = createPocketBase();
    adminPb.autoCancellation(false);
    try {
      await adminPb
        .collection("_superusers")
        .authWithPassword(env.PB_ADMIN_EMAIL, env.PB_ADMIN_PASSWORD);
    } catch {
      await adminPb.admins.authWithPassword(
        env.PB_ADMIN_EMAIL,
        env.PB_ADMIN_PASSWORD,
      );
    }

    if (!record?.id) {
      const email = String(identity?.email || "").trim().toLowerCase();
      if (!email) return record;
      const existing = await adminPb
        .collection("users")
        .getFirstListItem(adminPb.filter("email = {:email}", { email }), {
          expand: "user_type",
        })
        .catch(() => null);
      if (existing) {
        record = existing;
      } else {
        const bytes = new Uint8Array(24);
        globalThis.crypto.getRandomValues(bytes);
        const randomPassword = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
        return await adminPb.collection("users").create(
          {
            email,
            emailVisibility: true,
            verified: true,
            name: String(identity?.name || email.split("@")[0]),
            password: randomPassword,
            passwordConfirm: randomPassword,
            user_type: [userTypeId],
          },
          { expand: "user_type" },
        );
      }
    }

    const stillNoRole =
      !record.user_type ||
      (Array.isArray(record.user_type) && record.user_type.length === 0);
    if (!stillNoRole) return record;

    const patch: Record<string, any> = { user_type: [userTypeId] };
    if (!record.name && identity?.name) patch.name = String(identity.name);
    if (record.verified === false) patch.verified = true;

    return await adminPb
      .collection("users")
      .update(record.id, patch, { expand: "user_type" });
  } catch (err) {
    logError(err, {
      context: "pocketbase.ensureOidcUserAndRole",
      status: 500,
      code: "OIDC_ROLE_SYNC_FAILED",
    });
    return record;
  }
}

export function extractTokenFromCookie(cookieHeader: string | null): string {
  const raw = cookieHeader?.match(/pb_auth=([^;]+)/)?.[1];
  if (!raw) return "";
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded.startsWith("{")) {
      const parsed = JSON.parse(decoded);
      if (typeof parsed?.token === "string") return parsed.token;
    }
    return decoded;
  } catch (err) {
    logError(err, {
      context: "pocketbase.extractTokenFromCookie",
      status: 400,
      code: "INVALID_AUTH_COOKIE",
    });
    return raw;
  }
}

export function pbFromRequest(request: Request) {
  const pb = createPocketBase();
  const token = extractTokenFromCookie(request.headers.get("cookie"));
  if (token) pb.authStore.save(token, null);
  return pb;
}

export function isAdmin(record: any) {
  return isServicesAdmin(record);
}

export async function adminActorId(pb: PocketBase, requestId?: string): Promise<string | null> {
  if (!pb.authStore.isValid) return null;
  try {
    const auth = await pb
      .collection("users")
      .authRefresh({ expand: "user_type" });
    return isAdmin(auth.record) ? auth.record.id : null;
  } catch (err) {
    logError(err, {
      context: "pocketbase.adminActorId",
      requestId,
      status: 401,
      code: "ADMIN_AUTH_REFRESH_FAILED",
    });
    return null;
  }
}
