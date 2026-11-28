import { getAccessToken, getSession, withPageAuthRequired } from "@auth0/nextjs-auth0";
import DisplayUserInfo from "@/app/component/DisplayUserInfo";
import { UserDashboardData } from "@/types/UserDashboard";

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function UserPage() {
  const session = await getSession();
  let data: UserDashboardData | null = null;

  try {
    const { accessToken } = await getAccessToken();
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/dashboard`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const result = await response.json();
    if (response.ok && result.success) data = result.data;
  } catch {
    // The client can retry without leaving the page.
  }

  return <DisplayUserInfo user={session!.user} initialData={data} />;
}, { returnTo: "/user" });
