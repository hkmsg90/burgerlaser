// 공임 안내 추가 안내(어덴덤) 조회·수정.
// - 조회는 누구나, 수정은 운영자(마스터)만 가능하다.
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { getGuideAddendum, saveGuideAddendum } from "@/lib/guideAddendum";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";

export const dynamic = "force-dynamic";
export const preferredRegion = "sin1";

const saveSchema = z.object({
  text: z.string().max(10000, "추가 안내가 너무 길어요. 10,000자 이내로 줄여 주세요."),
});

/** GET /api/guide-addendum — 현재 추가 안내 */
export async function GET() {
  try {
    return jsonOk({ addendum: await getGuideAddendum() });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PUT /api/guide-addendum — 추가 안내 저장 (운영자만, 빈 내용이면 삭제와 같음) */
export async function PUT(req: NextRequest) {
  try {
    const master = await getMasterSession();
    if (!master) {
      return jsonError("운영자 로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const body: unknown = await req.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
      );
    }
    const addendum = await saveGuideAddendum(parsed.data.text.trim());
    return jsonOk({ addendum });
  } catch (error) {
    return handleRouteError(error);
  }
}
