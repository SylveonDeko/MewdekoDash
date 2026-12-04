// routes/globallist/review/+page.server.ts
import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, url }) => {
  const user = locals.user;
  if (!user) {
    const target = encodeURIComponent(url.pathname + url.search);
    redirect(302, `/api/discord/login?redirect_to=${target}`);
  }

  return { user };
};
