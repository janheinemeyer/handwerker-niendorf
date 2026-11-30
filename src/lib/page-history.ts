"use client";

/**
 * The previous page of our own site in this tab, so a lead can record where the
 * visitor came from (e.g. a Ratgeber page before the homepage contact form).
 *
 * Kept in memory only – no cookies, no sessionStorage – so nothing is stored
 * on the visitor's device. Client-side navigations are recorded by
 * RequestProvider; after a full page load we fall back to a same-origin
 * `document.referrer`.
 */

let currentPath: string | null = null;
let previousPath: string | null = null;

export function recordPagePath(path: string) {
  if (path === currentPath) return;
  previousPath = currentPath;
  currentPath = path;
}

function sameOriginReferrerPath(): string | null {
  try {
    const ref = new URL(document.referrer);
    return ref.origin === window.location.origin ? ref.pathname : null;
  } catch {
    return null;
  }
}

/**
 * The page before `path`. Child effects run before the provider's, so the
 * provider may not have recorded `path` yet – then `currentPath` is the
 * previous page.
 */
export function previousPagePath(path: string): string | null {
  const previous = currentPath === path ? previousPath : currentPath;
  const result = previous ?? sameOriginReferrerPath();
  return result && result !== path ? result : null;
}
