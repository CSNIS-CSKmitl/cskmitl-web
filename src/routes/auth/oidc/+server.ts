import { error, redirect } from "@sveltejs/kit";
import { createPocketBase } from "$lib/server/pocketbase";
import { logError } from "$lib/server/error";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ cookies, url, locals }) => {
  const pb = createPocketBase();
  let provider;
  try {
    provider = (
      await pb.collection("users").listAuthMethods()
    ).oauth2?.providers.find((item) => item.name === "oidc");
  } catch (err) {
    logError(err, {
      context: "auth/oidc GET",
      requestId: locals.requestId,
      status: 503,
      code: "OIDC_UNAVAILABLE",
    });
    error(503, {
      message: "เชื่อมต่อระบบเข้าสู่ระบบไม่ได้",
      code: "OIDC_UNAVAILABLE",
      requestId: locals.requestId,
    });
  }
  if (!provider) {
    error(503, {
      message: "ยังไม่ได้ตั้งค่า OIDC ใน PocketBase",
      code: "OIDC_NOT_CONFIGURED",
      requestId: locals.requestId,
    });
  }
  const redirectUrl = `${url.origin}/auth/callback`;
  cookies.set(
    "oidc_flow",
    JSON.stringify({
      provider: provider.name,
      state: provider.state,
      verifier: provider.codeVerifier,
      redirectUrl,
    }),
    {
      path: "/auth",
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "lax",
      maxAge: 600,
    },
  );
  redirect(303, provider.authURL + encodeURIComponent(redirectUrl));
};
