import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** 핸들러에서 던진 Error를 한국어 JSON 에러 응답으로 바꾼다. */
export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof Error) {
    // 환경변수 누락 같은 설정 오류는 500으로.
    if (error.message.includes("환경변수")) {
      return jsonError(error.message, 500);
    }
    return jsonError(error.message, 400);
  }
  return jsonError("알 수 없는 오류가 발생했어요. 다시 시도해 주세요.", 500);
}
