import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (req.auth?.user && pathname === "/") {
    return NextResponse.redirect(new URL("/discover", req.url));
  }

  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL("/discover", req.url));
  }

  if (pathname === "/admin/bots" || pathname === "/admin/discover") {
    return NextResponse.redirect(new URL("/admin/characters", req.url));
  }

  if (pathname === "/bots" || pathname.startsWith("/bots/")) {
    const rest = pathname.slice("/bots".length);
    const target = `/discover${rest}${search}`;
    return NextResponse.redirect(new URL(target, req.url));
  }
});

export const config = {
  matcher: ["/", "/dashboard", "/admin/bots", "/admin/discover", "/bots", "/bots/:path*"],
};
