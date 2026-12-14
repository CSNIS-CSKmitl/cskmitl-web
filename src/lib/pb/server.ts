import PocketBase from "pocketbase";
import type { RecordModel } from "pocketbase";
import { env } from "$env/dynamic/private";
import type { RequestEvent } from "@sveltejs/kit";
import { AUTH_COOKIE } from "../constants";
import { logError } from "$lib/server/error";

interface StoredAuth {
  token: string;
  record: RecordModel;
}

export function createPb(event: RequestEvent): PocketBase {
  const PB_URL = env.POCKETBASE_URL || "http://127.0.0.1:8090";
  const pb = new PocketBase(PB_URL);
  pb.autoCancellation(false);

  const raw = event.cookies.get(AUTH_COOKIE);
  if (raw) {
    if (raw.startsWith("{")) {
      try {
        const parsed = JSON.parse(raw) as StoredAuth;
        if (parsed?.token) {
          pb.authStore.save(parsed.token, parsed.record);
        }
      } catch (err) {
        logError(err, {
          context: "pb.createPb.parseCookie",
          requestId: event.locals.requestId,
          status: 400,
          code: "INVALID_AUTH_COOKIE",
        });
        pb.authStore.save(raw, null);
      }
    } else {
      pb.authStore.save(raw, null);
    }
  }

  pb.authStore.onChange((token, record) => {
    if (!token) {
      event.cookies.delete(AUTH_COOKIE, { path: "/" });
      return;
    }
    event.cookies.set(AUTH_COOKIE, JSON.stringify({ token, record }), {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: !import.meta.env.DEV,
      maxAge: 60 * 60 * 24 * 7,
    });
  }, true);

  return pb;
}
