import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }
  const token = request.cookies.get("loj_admin_session")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/admin-login", request.url));
  }

  // Session validity is verified again in server layouts and API routes.
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
