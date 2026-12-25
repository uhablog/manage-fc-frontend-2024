import { getAccessToken, withPageAuthRequired } from "@auth0/nextjs-auth0";
import DisplayConventions from "@/app/component/DisplayConventions";
import { ConventionDashboardData } from "@/types/ConventionDashboard";

export const metadata = { title: "大会一覧" };

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function ConventionsPage() {
  let data: ConventionDashboardData | null = null;
  try {
    const accessToken = (await getAccessToken()).accessToken;
    const response = await fetch(`${process.env.API_ENDPOINT}/api/convention/dashboard`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) throw new Error("大会情報の取得に失敗しました。");
    const result = await response.json();
    if (!result.success) throw new Error(result.message || "大会情報の取得に失敗しました。");
    data = result.data;
  } catch {
    // Keep the page available so the client can retry without a full reload.
  }

  return (
    <DisplayConventions initialData={data} />
  );
}, { returnTo: "/conventions" });
