import type { LayoutServerLoad } from "./$types";
import { getSiteSettings } from "#lib/server/cms";

export const load: LayoutServerLoad = async ({ locals }) => {
  const settings = await getSiteSettings(locals.pb, locals.requestId);
  return {
    user: locals.user,
    settings,
  };
};
