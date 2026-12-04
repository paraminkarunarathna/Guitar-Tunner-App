"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const CLIENT = "ca-pub-3345965156522280";

/** Screens with little or no publisher content of their own. AdSense policy
 *  does not allow ads on them, and reviewers judge a site partly by them. */
const NO_AD_PREFIXES = ["/embed", "/offline", "/share", "/my-progress", "/printable-guitar-charts/"];

type AdsWindow = Window & { adsbygoogle?: unknown[] & { pauseAdRequests?: number } };

/** A page should not carry ads when it is a utility screen or is marked
 *  noindex (404s, share links, the long tail of chord variants): if it is
 *  not good enough for the index, it is not good enough for ads. */
function adsAllowed(pathname: string) {
  // "/x/" blocks only pages under /x; "/x" blocks /x and everything under it.
  const blocked = NO_AD_PREFIXES.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p || pathname.startsWith(`${p}/`)));
  if (blocked) return false;
  const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
  return !robots.includes("noindex");
}

/** Loads the AdSense script only on content pages, and pauses ad requests
 *  when client-side navigation lands on a page that should have none. */
export function AdSenseScript() {
  const pathname = usePathname();

  useEffect(() => {
    // Wait a frame so the new page's metadata (robots) is in the head.
    const id = window.setTimeout(() => {
      const w = window as AdsWindow;
      const allowed = adsAllowed(pathname ?? "/");
      w.adsbygoogle = w.adsbygoogle || ([] as unknown as AdsWindow["adsbygoogle"]);
      w.adsbygoogle!.pauseAdRequests = allowed ? 0 : 1;
      if (!allowed || document.querySelector('script[src*="adsbygoogle.js"]')) return;
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
      s.crossOrigin = "anonymous";
      document.head.appendChild(s);
    }, 50);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
