import { proxyMemberGet } from "@/libs/proxyMemberGet";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: { member_id: string } }) {
  const year = new URL(request.url).searchParams.get("year") || "";
  return proxyMemberGet(`/${encodeURIComponent(params.member_id)}/recap?year=${encodeURIComponent(year)}`);
}
