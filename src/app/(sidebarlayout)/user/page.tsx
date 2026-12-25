import { getAccessToken, getSession, withPageAuthRequired } from "@auth0/nextjs-auth0";
import DisplayUserInfo from "@/app/component/DisplayUserInfo";
import { UserDashboardData } from "@/types/UserDashboard";
import { AccountProfile } from "@/types/UserProfile";

export const metadata = { title: "マイページ" };

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function UserPage() {
  const session = await getSession();
  let data: UserDashboardData | null = null;
  let profile: AccountProfile | null = null;

  try {
    const { accessToken } = await getAccessToken();
    const options = {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    } as const;
    await Promise.allSettled([
      (async () => {
        const response = await fetch(`${process.env.API_ENDPOINT}/api/user/dashboard`, options);
        const result = await response.json();
        if (response.ok && result.success) data = result.data;
      })(),
      (async () => {
        const response = await fetch(`${process.env.API_ENDPOINT}/api/user/profile`, options);
        const result = await response.json();
        if (response.ok && result.success) profile = result.data;
      })(),
    ]);
  } catch {
    // The client can retry without leaving the page.
  }

  return <DisplayUserInfo user={session!.user} initialData={data} initialProfile={profile} />;
}, { returnTo: "/user" });
