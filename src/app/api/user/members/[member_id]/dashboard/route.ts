import { proxyMemberGet } from "@/libs/proxyMemberGet";

export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: { member_id: string } }) {
  return proxyMemberGet(`/${encodeURIComponent(params.member_id)}/dashboard`);
}
