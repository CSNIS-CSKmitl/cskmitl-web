import type { Handle } from "@sveltejs/kit/hooks";
import { createPb } from "#lib/pb/server";
import { getUserRoles, isServicesAdmin } from "#lib/roles";
import {
  SERVICE_NAME,
  createHandleError,
  generateRequestId,
  logError,
} from "#lib/server/error";

function resolveEmail(record: any): string {
  if (record.email) return record.email;
  if (record.username) return `${record.username}@cskmitl.internal`;
  return "unknown@cskmitl.internal";
}

export const handle: Handle = async ({ event, resolve }) => {
  const requestId = generateRequestId();
  event.locals.requestId = requestId;
  event.locals.pb = createPb(event);

  const pb = event.locals.pb;
  if (pb.authStore.isValid) {
    try {
      await pb.collection("users").authRefresh();
      const userId = pb.authStore.record?.id;
      if (!userId) throw new Error("no user id in auth store");
      const full = (await pb.collection("users").getOne(userId, {
        expand: "user_type",
      })) as unknown as any;
      const isAdm = isServicesAdmin(full);
      event.locals.user = {
        id: full.id,
        email: resolveEmail(full),
        name: full.name ?? full.username,
        username: full.username,
        role: isAdm ? "admin" : "user",
        roles: getUserRoles(full),
        isAdmin: isAdm,
      };
    } catch (err) {
      logError(err, {
        service: SERVICE_NAME,
        context: "hooks.authRefresh",
        requestId,
        status: 401,
        code: "AUTH_REFRESH_FAILED",
        method: event.request.method,
        path: event.url.pathname,
      });
      pb.authStore.clear();
      event.locals.user = null;
    }
  } else {
    event.locals.user = null;
  }

  const response = await resolve(event);
  if (!response.headers.has("x-request-id")) {
    response.headers.set("x-request-id", requestId);
  }
  return response;
};

export const handleError = createHandleError(SERVICE_NAME);
