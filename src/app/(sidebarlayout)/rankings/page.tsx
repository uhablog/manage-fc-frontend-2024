import { getAccessToken, getSession, withPageAuthRequired } from '@auth0/nextjs-auth0';
import DisplayOrgRankings from '@/app/component/DisplayOrgRankings';
import { rankingPageQuery } from '@/libs/orgRankings';
import { OrgRankingsData, OrgRankingsResponse } from '@/types/OrgRankings';

export const metadata = { title: "年間ランキング" };

export const dynamic = 'force-dynamic';

export default withPageAuthRequired(async function RankingsPage({ searchParams }: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const query = rankingPageQuery(searchParams);
  const session = await getSession();
  let initialData: OrgRankingsData | null = null;
  let initialError = '';
  try {
    const { accessToken } = await getAccessToken();
    const response = await fetch(`${process.env.API_ENDPOINT}/api/org/rankings?${query}`, {
      cache: 'no-store', headers: { Authorization: `Bearer ${accessToken}` },
    });
    const body: OrgRankingsResponse = await response.json();
    if (response.ok && body.success) initialData = body.data;
    else initialError = !body.success ? body.message : '年間ランキングの取得に失敗しました。';
  } catch {
    initialError = '年間ランキングの取得に失敗しました。';
  }
  return <DisplayOrgRankings initialData={initialData} initialError={initialError}
    initialQuery={query} viewerId={session!.user.sub || ''} />;
}, {
  // This SDK version interpolates App Router returnTo directly into the login query.
  returnTo: ({ searchParams }) => encodeURIComponent(`/rankings?${rankingPageQuery(searchParams)}`),
});
