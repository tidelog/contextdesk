import { NextResponse } from "next/server";

import { auth } from "@/auth";

const LOGIN_PATH = "/login";

export const proxy = auth((request) => {
  if (request.auth?.user) {
    return NextResponse.next();
  }

  const loginUrl = new URL(LOGIN_PATH, request.nextUrl.origin);
  const redirectPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  loginUrl.searchParams.set("redirectTo", redirectPath);

  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/meetings/:path*",
    "/settings/:path*",
  ],
};
