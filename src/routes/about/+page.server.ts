import type { PageServerLoad } from "./$types";
import { mapStaffMember } from "#lib/server/cms";
import { logError } from "#lib/server/error";

export const load: PageServerLoad = async ({ locals }) => {
  const staff = await locals.pb
    .collection("staff")
    .getFullList({
      filter: "is_active = true",
      sort: "order,name",
    })
    .then((res) => res.map(mapStaffMember))
    .catch((err) => {
      logError(err, {
        context: "about.staff",
        requestId: locals.requestId,
        status: 503,
        code: "STAFF_FETCH_FAILED",
      });
      return [];
    });

  return { staff };
};
