// 공용 타입 + zod 검증 스키마 (서버 API 라우트와 클라이언트에서 함께 씀)
import { z } from "zod";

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
export const MAX_PHOTOS_PER_PRODUCT = 20;

// --- 포트폴리오 계열 (하위 메뉴) ---
// AK / AR / PISTOL / OPTICS / Others — 드라이브 포트폴리오 폴더와 같은 구분.
// category는 브랜드(예: KAC, Daniel Defense)이고, platform은 계열이다.
export const platformSchema = z.enum(["AK", "AR", "PISTOL", "OPTICS", "Others"]);
export type Platform = z.infer<typeof platformSchema>;
export const PLATFORMS: Platform[] = ["AR", "AK", "PISTOL", "OPTICS", "Others"];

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
  // 공임 비용(파라과이). 관리자가 품목 등록·수정에서 입력한다.
  laborCost: number | null;
  // 표시 번호. 목록은 이 번호 순으로 1번부터 차례로 보인다.
  sortOrder: number;
  notes: string;
  status: ProductStatus;
  createdAt: string;
};

// 목록 화면용 슬림 형태. 상세(사진 전체·설명·공임 비용)는 열 때 따로 받아온다.
export type ProductListItem = {
  id: number;
  name: string;
  category: string;
  platform: Platform;
  description: string;
  photoUrl: string | null;
  sortOrder: number;
  status: ProductStatus;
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
