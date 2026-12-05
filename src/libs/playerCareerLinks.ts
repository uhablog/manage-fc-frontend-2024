const uuid = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const conventionPath = new RegExp(`^/conventions/${uuid}(?:/(?:ranking|score|team/${uuid}|games/detail/${uuid}))?$`);
const memberPath = new RegExp(`^/members/${uuid}(?:\\?tab=squad)?$`);
const rankingPath = /^\/rankings(?:\?[a-zA-Z0-9_=&%-]*)?$/;
const transferPath = new RegExp(`^/transfers/${uuid}$`);

export function playerCareerHref(playerId: string | number, returnTo?: string) {
  const path = `/player/${encodeURIComponent(playerId)}`;
  return returnTo ? `${path}?return_to=${encodeURIComponent(returnTo)}` : path;
}

export function safePlayerReturnPath(returnTo?: string, conventionId?: string) {
  if (returnTo && (conventionPath.test(returnTo) || memberPath.test(returnTo) || rankingPath.test(returnTo) || transferPath.test(returnTo) ||
      returnTo === "/user" || returnTo === "/user?tab=squad")) return returnTo;
  if (conventionId && new RegExp(`^${uuid}$`).test(conventionId)) return `/conventions/${conventionId}`;
  return "/conventions";
}
