import type { PageServerLoad } from "./$types";
import { mapStaffMember } from "$lib/server/cms";

export const load: PageServerLoad = async ({ locals }) => {
  const staff = await locals.pb
    .collection("staff")
    .getFullList({
      filter: "is_active = true",
      sort: "order,name",
    })
    .then((res) => res.map(mapStaffMember))
    .catch(() => []);

  return { staff };
};
