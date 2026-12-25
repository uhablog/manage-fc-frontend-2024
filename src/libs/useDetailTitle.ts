'use client';

import { useEffect } from "react";

// Prefix the route's metadata title using only data already visible on the page.
export function useDetailTitle(name?: string | null) {
  useEffect(() => {
    const subject = name?.trim().replace(/\s+/g, " ");
    if (!subject) return;

    const pageTitle = document.title;
    const detailTitle = `${subject} - ${pageTitle}`;
    document.title = detailTitle;

    return () => {
      // Next.js may already have installed the destination page's title.
      if (document.title === detailTitle) document.title = pageTitle;
    };
  }, [name]);
}
