"use client";

import { useEffect, useState } from "react";
import { MemberDirectoryEntry } from "@/types/MemberProfile";

export function useMemberLinks() {
  const [memberIds, setMemberIds] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/user/members", { cache: "no-store" });
        const body = await response.json();
        if (!response.ok || !body.success || !Array.isArray(body.data)) return;
        if (active) setMemberIds(Object.fromEntries((body.data as MemberDirectoryEntry[])
          .map((member) => [member.auth0_user_id, member.id])));
      } catch {
        // The surrounding page remains usable without profile links.
      }
    };
    void load();
    return () => { active = false; };
  }, []);
  return memberIds;
}

export const memberHref = (auth0UserId: string | null | undefined, memberIds: Record<string, string>) =>
  auth0UserId && memberIds[auth0UserId] ? `/members/${memberIds[auth0UserId]}` : null;
