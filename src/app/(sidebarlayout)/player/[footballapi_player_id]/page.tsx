import { getAccessToken, withPageAuthRequired } from "@auth0/nextjs-auth0";
import { notFound } from "next/navigation";
import PlayerCareerView from "@/app/component/PlayerCareerView";
import { safePlayerReturnPath } from "@/libs/playerCareerLinks";
import { PlayerCareer } from "@/types/PlayerCareer";

export const metadata = { title: "選手詳細" };

export const dynamic = "force-dynamic";

export default withPageAuthRequired(async function PlayerPage({ params, searchParams }: {
  params?: Record<string, string | string[] | undefined>;
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const playerId = typeof params?.footballapi_player_id === "string" ? params.footballapi_player_id : "";
  if (!playerId) notFound();
  const conventionId = typeof searchParams?.convention_id === "string" ? searchParams.convention_id : "";
  const returnTo = typeof searchParams?.return_to === "string" ? searchParams.return_to : "";
  let data: PlayerCareer | null = null;
  let error = "";
  let missing = false;
  try {
    const { accessToken } = await getAccessToken();
    const response = await fetch(`${process.env.API_ENDPOINT}/api/players/${encodeURIComponent(playerId)}/career`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    missing = response.status === 404 || response.status === 400;
    if (!missing) {
      const body = await response.json();
      if (response.ok && body.success) data = body.data;
      else error = body.message || "選手のキャリアを取得できませんでした。";
    }
  } catch {
    error = "選手のキャリアを取得できませんでした。";
  }
  if (missing) notFound();
  return <PlayerCareerView playerId={playerId} initialData={data} initialError={error}
    initialConventionId={conventionId}
    returnPath={safePlayerReturnPath(returnTo, conventionId)} />;
}, { returnTo: "/conventions" });
