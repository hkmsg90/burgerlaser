// 공용 타입 + zod 검증 스키마 (서버 API 라우트와 클라이언트에서 함께 씀)
import { z } from "zod";

// --- 각인 문구 1행 ---
// position: 각인 위치 (리시버 좌측/우측, 상부 리시버, 볼트 캐리어, 총열,
//   가스블럭, 슬라이드, 셀렉터, 기타)
// text: 새길 문구 원문 (사진에서 읽히는 그대로)
// font: 서체 인상 (확실하지 않으면 빈 문자열)
// sizeMm: 크기(mm). 사진만으로 알 수 없으면 null.
// direction: 방향 주의 (좌우 뒤집힘, 총구 방향 기준 등). 없으면 빈 문자열.
// aiSuggested: AI 추천으로 채워진 행인지 (운영자가 고친 뒤에도 표시 유지)
export const markingSchema = z.object({
  position: z.string().trim().max(60),
  text: z.string().trim().max(300),
  font: z.string().trim().max(60),
  sizeMm: z.number().positive().max(500).nullable(),
  direction: z.string().trim().max(120),
  aiSuggested: z.boolean(),
});

export type Marking = z.infer<typeof markingSchema>;

export const imageInputSchema = z.object({
  // base64 인코딩된 이미지 (data: 접두사 없음, 순수 base64). 최대 약 14MB.
  dataBase64: z.string().min(1).max(14_000_000),
  mimeType: z.string().max(40),
});

export type ImagePayload = z.infer<typeof imageInputSchema>;

// --- 품목 사진 1장 (Storage 경로 + MIME) ---
export const photoSchema = z.object({
  path: z.string().min(1).max(300),
  mime: z.string().max(40),
});

export type ProductPhoto = z.infer<typeof photoSchema>;

// DB에 저장된 photos JSON을 안전하게 파싱한다.
export function parsePhotos(json: unknown): ProductPhoto[] {
  try {
    const parsed =
      typeof json === "string" ? JSON.parse(json) : (json ?? []);
    const result = z.array(photoSchema).safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

// 품목 사진은 최대 6장까지.
export const MAX_PHOTOS_PER_PRODUCT = 6;

// --- 포트폴리오 계열 (하위 메뉴) ---
// AR / PISTOL / OPTICS / Others — 드라이브 포트폴리오 폴더와 같은 구분.
// category는 브랜드(예: KAC, Daniel Defense)이고, platform은 계열이다.
export const platformSchema = z.enum(["AR", "PISTOL", "OPTICS", "Others"]);
export type Platform = z.infer<typeof platformSchema>;
export const PLATFORMS: Platform[] = ["AR", "PISTOL", "OPTICS", "Others"];

// --- 포트폴리오 품목 (화면에 내보내는 형태) ---
export const productStatusSchema = z.enum(["판매중", "숨김"]);
export type ProductStatus = z.infer<typeof productStatusSchema>;

export type Product = {
  id: number;
  name: string;
  category: string;
  platform: Platform;
  description: string;
  // 첫 번째 사진(대표 사진). photoUrls[0]과 같다.
  photoUrl: string | null;
  // 사진 전체 (보여줄 순서대로). 비어 있으면 사진 없음.
  photoUrls: string[];
  // Storage 안의 사진 경로들 (수정할 때 유지할 사진을 가리키는 데 쓴다).
  photoPaths: string[];
  markings: Marking[];
  notes: string;
  status: ProductStatus;
  createdAt: string;
};

// --- 손님 계정 (화면에 내보내는 형태) ---
export type Customer = {
  id: number;
  name: string;
  contact: string;
  postalCode: string;
  address: string;
  addressDetail: string;
  consentAt: string;
  createdAt: string;
};

export type MasterSession = {
  id: number;
  email: string;
};

// 주소 표시 형식: "(우편번호) 주소 상세주소" — 비어 있는 부분은 뺀다.
export function formatAddress(c: {
  postalCode: string;
  address: string;
  addressDetail: string;
}): string {
  return [c.postalCode ? `(${c.postalCode})` : "", c.address, c.addressDetail]
    .filter(Boolean)
    .join(" ");
}

// DB에 저장된 markings JSON을 안전하게 파싱한다.
export function parseMarkings(json: unknown): Marking[] {
  try {
    const parsed =
      typeof json === "string" ? JSON.parse(json) : (json ?? []);
    const result = z.array(markingSchema).safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}
