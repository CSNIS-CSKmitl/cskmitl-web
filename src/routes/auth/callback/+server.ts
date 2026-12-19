import { error, isHttpError, redirect } from "@sveltejs/kit";
import {
  createPocketBase,
  ensureOidcUserAndRole,
  isAdmin,
} from "$lib/server/pocketbase";
import { logError } from "$lib/server/error";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ cookies, url, locals }) => {
  const raw = cookies.get("oidc_flow");
  cookies.delete("oidc_flow", { path: "/auth" });

  let flow: {
    provider: string;
    state: string;
    verifier: string;
    redirectUrl: string;
  };
  try {
    flow = JSON.parse(raw || "");
  } catch (err) {
    logError(err, {
      context: "auth/callback parseFlow",
      requestId: locals.requestId,
      status: 400,
      code: "OIDC_FLOW_INVALID",
    });
    error(400, {
      message: "กรุณาเริ่มเข้าสู่ระบบใหม่",
      code: "OIDC_FLOW_INVALID",
      requestId: locals.requestId,
    });
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (
    !code ||
    !state ||
    state !== flow.state ||
    flow.redirectUrl !== `${url.origin}/auth/callback`
  ) {
    error(400, {
      message: "ข้อมูล OIDC ไม่ถูกต้อง",
      code: "OIDC_STATE_MISMATCH",
      requestId: locals.requestId,
    });
  }

  const pb = createPocketBase();
  try {
    const auth = await pb
      .collection("users")
      .authWithOAuth2Code(flow.provider, code, flow.verifier, flow.redirectUrl);
    await ensureOidcUserAndRole(auth.record, auth.meta);
    const user = await pb
      .collection("users")
      .getOne(auth.record.id, { expand: "user_type" });

    if (!isAdmin(user)) {
      pb.authStore.clear();
      error(403, {
        message: "บัญชีนี้ไม่มีสิทธิ์ admin",
        code: "FORBIDDEN",
        requestId: locals.requestId,
      });
    }

    cookies.set("pb_auth", pb.authStore.token, {
      path: "/",
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    });
  } catch (e) {
    if (isHttpError(e)) throw e;
    logError(e, {
      context: "auth/callback exchange",
      requestId: locals.requestId,
      status: 401,
      code: "OIDC_AUTH_FAILED",
    });
    error(401, {
      message: "เข้าสู่ระบบผ่าน OIDC ไม่สำเร็จ",
      code: "OIDC_AUTH_FAILED",
      requestId: locals.requestId,
    });
  }

  redirect(303, "/admin");
};
