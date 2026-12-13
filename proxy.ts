import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const expected = "Basic " + btoa(`admin:${process.env.APP_PASSWORD}`);
  if (process.env.APP_PASSWORD && req.headers.get("authorization") === expected)
    return NextResponse.next();
  return new NextResponse("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="BrightPath"' },
  });
}

export const config = {
  matcher: ["/board", "/studio", "/dashboard", "/api/board", "/api/ai", "/api/stats", "/api/test"],
};