// AI 각인 문구 추천 (지금 앱의 suggestMarkings 상당 기능).
// - 운영자만 쓸 수 있다.
// - LLM API 키(LLM_API_KEY)가 있을 때만 동작한다. 키가 없으면 503을
//   돌려주고, 화면에서는 문구를 직접 입력하는 방식으로 안내한다.
// - 사진에서 읽을 수 없는 문자는 지어내지 않는다. 모델이 아무 문구도
//   돌려주지 않으면 unreadable: true를 함께 보내고, 화면에는
//   "확인 불가"라고 표시한다.
// - OpenAI 호환 채팅 API면 다른 제공자도 쓸 수 있다
//   (LLM_BASE_URL, LLM_MODEL 환경변수로 변경).
import { type NextRequest } from "next/server";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import { imageInputSchema } from "@/lib/types";

export const dynamic = "force-dynamic";
// Vercel Hobby 플랜의 서버리스 함수 제한은 10초라서, 배포가 모든 플랜에서
// 되게 10초로 맞춘다. AI 응답이 10초를 넘기면 클라이언트는 직접 입력
// 안내를 받는다. Pro 플랜에서는 60으로 올려도 된다.
export const maxDuration = 10;

const requestSchema = z.object({
  image: imageInputSchema,
  itemHint: z.string().trim().max(120).default(""),
});

const suggestionSchema = z.object({
  itemName: z.string(),
  category: z.string(),
  summary: z.string(),
  markings: z.array(
    z.object({
      position: z.string(),
      text: z.string(),
      font: z.string(),
      sizeMm: z.number().nullable(),
      direction: z.string(),
    }),
  ),
});

const SYSTEM_PROMPT =
  "너는 에어소프트 건 부품 레이저 각인 작업실의 접수 도우미다. 레퍼런스 사진에서 확인되는 것만 추천하고, 보이지 않는 사양은 절대 지어내지 않는다. 모든 답은 한국어로 쓴다(각인 문구 자체는 사진에 보이는 원문 그대로).";

const POSITIONS =
  "리시버 좌측, 리시버 우측, 상부 리시버, 볼트 캐리어, 총열, 가스블럭, 슬라이드, 셀렉터, 기타";

export async function POST(req: NextRequest) {
  try {
    const master = await getMasterSession();
    if (!master) {
      return jsonError("마스터 로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const body: unknown = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("사진을 다시 선택해 주세요.");
    }
    const { image, itemHint } = parsed.data;

    if (image.mimeType !== "image/jpeg" && image.mimeType !== "image/png") {
      return jsonError(
        "AI 추천은 JPG 또는 PNG 사진만 읽을 수 있어요. 사진을 다시 선택해 주세요.",
      );
    }

    const apiKey = process.env.LLM_API_KEY;
    if (!apiKey) {
      // 키가 없으면 추천을 시도조차 하지 않는다. 문구는 직접 입력한다.
      return jsonError(
        "AI 추천 키가 설정되지 않았어요. 문구는 직접 입력해 주세요.",
        503,
      );
    }
    const baseUrl = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(
      /\/$/,
      "",
    );
    const model = process.env.LLM_MODEL || "gpt-4o-mini";
    const hint = itemHint
      ? ` 작업자가 입력한 품목 힌트: "${itemHint}".`
      : "";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9_000);
    let raw: string;
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `이 사진은 레이저 각인 의뢰의 레퍼런스 사진이다.${hint} 사진에 보이는 부품/제품이 무엇인지, 그리고 그 위에 새기면 좋을 각인 문구를 의뢰서 양식 기준으로 추천해라. 위치는 가능하면 다음 중에서 고른다: ${POSITIONS}. 사진에서 실제로 읽히는 문자(총번, 모델명, 로고 문구 등)는 한 글자도 바꾸지 말고 그대로 옮긴다. 읽을 수 없는 문자는 지어내지 말고 비워 둔다. 크기(mm)는 사진만으로 알 수 없으면 null로 둔다. 방향 주의(좌우 뒤집힘, 총구 방향 기준 등)가 필요하면 적고, 없으면 빈 문자열로 둔다. 폰트는 사진의 서체 인상을 적되 확실하지 않으면 빈 문자열로 둔다. 사진에서 각인할 만한 문구를 전혀 확인할 수 없으면 markings를 빈 배열로 두고 summary에 "확인 불가"라고 적는다.`,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${image.mimeType};base64,${image.dataBase64}`,
                  },
                },
              ],
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        return jsonError(
          "AI 추천을 받지 못했어요. 잠시 뒤 다시 시도하거나 문구를 직접 입력해 주세요.",
          502,
        );
      }
      const data: unknown = await res.json();
      const content =
        (data as { choices?: { message?: { content?: string } }[] })
          .choices?.[0]?.message?.content ?? "";
      raw = content;
    } finally {
      clearTimeout(timeout);
    }

    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch {
      return jsonError(
        "AI 추천 결과를 읽지 못했어요. 문구를 직접 입력해 주세요.",
        502,
      );
    }
    const result = suggestionSchema.safeParse(parsedJson);
    if (!result.success) {
      return jsonError(
        "AI 추천 결과를 읽지 못했어요. 문구를 직접 입력해 주세요.",
        502,
      );
    }
    const unreadable =
      result.data.markings.length === 0 ||
      result.data.summary.includes("확인 불가");
    return jsonOk({
      itemName: result.data.itemName,
      category: result.data.category,
      summary: result.data.summary,
      markings: result.data.markings,
      unreadable,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return jsonError(
        "AI 추천이 시간 안에 끝나지 않았어요. 문구를 직접 입력해 주세요.",
        504,
      );
    }
    return handleRouteError(error);
  }
}
