import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const open =
    req.method === "OPTIONS" ||
    pathname.startsWith("/api/customer/") ||
    (req.method === "GET" && /^\/api\/(products|departments|content)$/.test(pathname)) ||
    (req.method === "POST" && pathname === "/api/orders");
  if (open) return NextResponse.next();

  const pass = process.env.ADMIN_PASSWORD;
  if (pass && req.headers.get("authorization") === `Basic ${btoa(`admin:${pass}`)}`) return NextResponse.next();

  return new Response("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Jutawala Admin"' },
  });
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.jpg).*)"] };
