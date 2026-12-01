// 포트폴리오 품목 DB 접근 (API 라우트 공용).
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRODUCTS_BUCKET, getSupabaseAdmin, productPhotoUrl } from "./supabase";
import { parseMarkings, type ImagePayload, type Product } from "./types";

export type ProductRow = {
  id: number;
  name: string;
  category: string;
  price: number | null;
  description: string;
  photo_path: string | null;
  photo_mime: string | null;
  markings: unknown;
  notes: string;
  status: "판매중" | "숨김";
  created_at: string;
};

export function toProductOut(
  row: ProductRow,
  opts: { isMaster: boolean },
): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    photoUrl: productPhotoUrl(row.photo_path),
    markings: parseMarkings(row.markings),
    // 작업 메모는 손님에게 보이지 않는다.
    notes: opts.isMaster ? row.notes : "",
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listProductRows(
  db: SupabaseClient,
  opts: { includeHidden: boolean },
): Promise<ProductRow[]> {
  let query = db
    .from("products")
    .select(
      "id, name, category, price, description, photo_path, photo_mime, markings, notes, status, created_at",
    )
    .order("id", { ascending: false });
  if (!opts.includeHidden) {
    query = query.eq("status", "판매중");
  }
  const { data, error } = await query;
  if (error) throw new Error("포트폴리오를 불러오지 못했어요.");
  return (data ?? []) as ProductRow[];
}

function extForMime(mimeType: string): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

/** base64 이미지 1장을 Storage에 올리고 저장 경로를 돌려준다. */
export async function storePhoto(
  db: SupabaseClient,
  image: ImagePayload,
): Promise<{ path: string; mime: string }> {
  const bytes = Buffer.from(image.dataBase64, "base64");
  if (bytes.length > 15_000_000) {
    throw new Error("사진 용량이 너무 커요. 15MB 이하의 사진을 올려 주세요.");
  }
  const path = `products/${randomUUID()}.${extForMime(image.mimeType)}`;
  const { error } = await db.storage
    .from(PRODUCTS_BUCKET)
    .upload(path, bytes, { contentType: image.mimeType, upsert: false });
  if (error) throw new Error("사진을 저장하지 못했어요. 다시 시도해 주세요.");
  return { path, mime: image.mimeType };
}

/** Storage에 있는 사진 1장을 지운다 (없으면 무시). */
export async function deletePhoto(
  db: SupabaseClient,
  photoPath: string | null,
): Promise<void> {
  if (!photoPath) return;
  await db.storage.from(PRODUCTS_BUCKET).remove([photoPath]);
}

export function db(): SupabaseClient {
  return getSupabaseAdmin();
}
