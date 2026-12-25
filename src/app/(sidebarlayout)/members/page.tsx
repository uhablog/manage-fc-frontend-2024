import { getAccessToken, getSession, withPageAuthRequired } from "@auth0/nextjs-auth0";
import DisplayMembers from "@/app/component/DisplayMembers";
import { MemberDirectoryEntry } from "@/types/MemberProfile";

export const metadata = { title: "メンバー一覧" };

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function MembersPage() {
  const session = await getSession();
  let members: MemberDirectoryEntry[] | null = null;
  try {
    const { accessToken } = await getAccessToken();
    const response = await fetch(`${process.env.API_ENDPOINT}/api/user/members`, {
      cache: "no-store", headers: { Authorization: `Bearer ${accessToken}` },
    });
    const body = await response.json();
    if (response.ok && body.success && Array.isArray(body.data)) members = body.data;
  } catch {
    // The client displays a retry action.
  }
  return <DisplayMembers initialMembers={members} viewerId={session!.user.sub || ""} />;
}, { returnTo: "/members" });
