import { json } from "@sveltejs/kit";
import { createPocketBase, extractTokenFromCookie, isAdmin } from "#lib/server/pocketbase";
import { jsonErrorResponse } from "#lib/server/error";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, cookies, url, locals }) => {
  let email = "";
  let password = "";
  try {
    const body = await request.json();
    email = typeof body?.email === "string" ? body.email.trim() : "";
    password = typeof body?.password === "string" ? body.password : "";
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/auth POST parse",
      status: 400,
      code: "INVALID_REQUEST_BODY",
      message: "ข้อมูลเข้าสู่ระบบไม่ถูกต้อง",
      requestId: locals.requestId,
    });
  }

  if (!email || !password) {
    return jsonErrorResponse({
      status: 400,
      code: "MISSING_CREDENTIALS",
      message: "กรุณาระบุอีเมลและรหัสผ่าน",
      requestId: locals.requestId,
    });
  }

  const pb = createPocketBase();
  try {
    const auth = await pb
      .collection("users")
      .authWithPassword(email, password, { expand: "user_type" });
    if (!isAdmin(auth.record)) {
      pb.authStore.clear();
      return jsonErrorResponse({
        status: 403,
        code: "FORBIDDEN",
        message: "บัญชีนี้ไม่มีสิทธิ์ admin",
        requestId: locals.requestId,
      });
    }

    cookies.set("pb_auth", pb.authStore.token, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: url.protocol === "https:",
      maxAge: 60 * 60 * 24,
    });
    return json({ ok: true });
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 0 || (typeof status === "number" && status >= 500)) {
      return jsonErrorResponse({
        err,
        context: "api/auth POST",
        status: 503,
        code: "AUTH_SERVICE_UNAVAILABLE",
        message: "ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนได้ กรุณาลองใหม่ภายหลัง",
        requestId: locals.requestId,
      });
    }
    return jsonErrorResponse({
      err,
      context: "api/auth POST",
      status: 401,
      code: "INVALID_CREDENTIALS",
      message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
      requestId: locals.requestId,
    });
  }
};

export const GET: RequestHandler = async ({ request, locals }) => {
  const pb = createPocketBase();
  const token = extractTokenFromCookie(request.headers.get("cookie"));
  if (!token) {
    return jsonErrorResponse({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
      requestId: locals.requestId,
    });
  }
  pb.authStore.save(token, null);
  try {
    const auth = await pb
      .collection("users")
      .authRefresh({ expand: "user_type" });
    if (!isAdmin(auth.record)) {
      return jsonErrorResponse({
        status: 403,
        code: "FORBIDDEN",
        message: "บัญชีนี้ไม่มีสิทธิ์ admin",
        requestId: locals.requestId,
      });
    }
    return json({ authenticated: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/auth GET",
      status: 401,
      code: "INVALID_SESSION",
      message: "Session expired or invalid",
      requestId: locals.requestId,
    });
  }
};

export const DELETE: RequestHandler = async ({ cookies }) => {
  cookies.delete("pb_auth", { path: "/" });
  return json({ ok: true });
};
