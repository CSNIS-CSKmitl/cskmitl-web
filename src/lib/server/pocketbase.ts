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
