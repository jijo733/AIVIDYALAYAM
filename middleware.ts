import { NextResponse, type NextRequest } from "next/server";

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"];

/** Remember ad-campaign parameters (UTM / gclid / fbclid) for 30 days so they can be saved on the order and the lead. */
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const found = new URLSearchParams();
  for (const k of KEYS) {
    const v = req.nextUrl.searchParams.get(k);
    if (v) found.set(k, v.slice(0, 100));
  }
  if ([...found.keys()].length) {
    res.cookies.set("aiv_utm", found.toString(), { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
  }
  return res;
}

export const config = { matcher: ["/((?!_next/|api/|brand/|favicon).*)"] };
