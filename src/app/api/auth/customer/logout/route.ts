// 손님 로그아웃 (세션 무효화 + 쿠키 삭제)
import { NextResponse } from "next/server";
import { destroyCustomerSession } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const res = NextResponse.json({ ok: true });
    await destroyCustomerSession(res);
    return res;
  } catch (error) {
    return handleRouteError(error);
  }
}
