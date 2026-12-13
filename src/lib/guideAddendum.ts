// 공임 안내 추가 안내(어덴덤) 저장소.
// - 운영자가 /master 페이지에서 수정하면 공임 안내 페이지(/guide)에
//   그대로 표시된다. 별도 DB 테이블 없이 기존 Storage 버킷에
//   JSON 파일 하나로 저장한다 (공개 안내문이라 공개 버킷이어도 무방).
import { getSupabaseAdmin, PRODUCTS_BUCKET } from "./supabase";

const ADDENDUM_PATH = "guide/addendum.json";

export interface GuideAddendum {
  text: string;
  updatedAt: string | null;
}

export async function getGuideAddendum(): Promise<GuideAddendum> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .storage.from(PRODUCTS_BUCKET)
      .download(ADDENDUM_PATH);
    if (error || !data) return { text: "", updatedAt: null };
    const raw = await data.text();
    try {
      const parsed = JSON.parse(raw) as Partial<GuideAddendum>;
      return {
        text: typeof parsed.text === "string" ? parsed.text : "",
        updatedAt:
          typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
      };
    } catch {
      // JSON이 아닌 평문으로 저장된 경우도 그대로 읽는다.
      return { text: raw, updatedAt: null };
    }
  } catch {
    return { text: "", updatedAt: null };
  }
}

export async function saveGuideAddendum(
  text: string,
): Promise<GuideAddendum> {
  const addendum: GuideAddendum = {
    text,
    updatedAt: new Date().toISOString(),
  };
  const { error } = await getSupabaseAdmin()
    .storage.from(PRODUCTS_BUCKET)
    .upload(ADDENDUM_PATH, Buffer.from(JSON.stringify(addendum), "utf-8"), {
      contentType: "application/json",
      cacheControl: "0",
      upsert: true,
    });
  if (error) {
    throw new Error("추가 안내를 저장하지 못했어요. 다시 시도해 주세요.");
  }
  return addendum;
}
