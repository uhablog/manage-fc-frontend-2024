import { getAccessToken, getSession, withPageAuthRequired } from "@auth0/nextjs-auth0";
import { notFound, redirect } from "next/navigation";
import DisplayUserInfo from "@/app/component/DisplayUserInfo";
import { MemberDashboardResponse } from "@/types/MemberProfile";

export const metadata = { title: "メンバープロフィール" };

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function MemberPage({ params }: { params?: Record<string, string | string[]> }) {
  const memberId = typeof params?.member_id === "string" ? params.member_id : "";
  if (!memberId) notFound();
  const session = await getSession();
  let initialData: MemberDashboardResponse | null = null;
  let missing = false;
  try {
    const { accessToken } = await getAccessToken();
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/members/${encodeURIComponent(memberId)}/dashboard`, {
      cache: "no-store", headers: { Authorization: `Bearer ${accessToken}` },
    });
    missing = response.status === 404 || response.status === 400;
    if (!missing) {
      const body = await response.json();
      if (response.ok && body.success) initialData = body.data;
    }
  } catch {
    // Other failures can be retried in the client.
  }
  if (missing) notFound();
  if (initialData?.member.auth0_user_id === session!.user.sub) redirect("/user");
  return <DisplayUserInfo key={memberId} user={session!.user} initialData={initialData?.dashboard || null}
    memberId={memberId} initialMember={initialData?.member || null}
    initialHeadToHead={initialData?.head_to_head || null} />;
}, { returnTo: "/members" });
