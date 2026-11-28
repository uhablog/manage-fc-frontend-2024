import { proxyMemberGet } from "@/libs/proxyMemberGet";

export const dynamic = "force-dynamic";
export async function GET() {
  return proxyMemberGet("");
}
