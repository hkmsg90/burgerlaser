// 포트폴리오 품목 DB 접근 (API 라우트 공용).
import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRODUCTS_BUCKET, getSupabaseAdmin, productPhotoUrl } from "./supabase";
import {
  parsePhotos,
  platformSchema,
  type ImagePayload,
  type Platform,
  type Product,
  type ProductListItem,
  type ProductPhoto,
} from "./types";

export type ProductRow = {
  id: number;
  name: string;
  category: string;
  platform: string;
  price: number | null;
  description: string;
  photo_path: string | null;
  photo_mime: string | null;
  photos: unknown;
  notes: string;
  sort_order: number;
  status: "판매중" | "숨김";
  created_at: string;
};

// DB 행의 사진 목록을 순서대로 돌려준다. photos가 비어 있으면
// 예전 한 장짜리 photo_path를 1장짜리 목록으로 취급한다.
export function rowPhotos(row: ProductRow): ProductPhoto[] {
  const photos = parsePhotos(row.photos);
  if (photos.length > 0) return photos;
  if (row.photo_path) {
    return [{ path: row.photo_path, mime: row.photo_mime ?? "image/jpeg" }];
  }
  return [];
}

export function toProductOut(
  row: ProductRow,
  opts: { isMaster: boolean },
): Product {
  const photos = rowPhotos(row);
  const photoUrls = photos
    .map((p) => productPhotoUrl(p.path))
    .filter((u): u is string => u !== null);
  const platformParsed = platformSchema.safeParse(row.platform);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    platform: (platformParsed.success
      ? platformParsed.data
      : "AR") as Platform,
    description: row.description,
    photoUrl: photoUrls[0] ?? null,
    photoUrls,
    photoPaths: photos.map((p) => p.path),
    laborCost: row.price,
    sortOrder: row.sort_order,
    // 작업 메모는 손님에게 보이지 않는다.
    notes: opts.isMaster ? row.notes : "",
    status: row.status,
    createdAt: row.created_at,
  };
}

export function toProductListItem(row: ProductRow): ProductListItem {
  const photos = rowPhotos(row);
  const platformParsed = platformSchema.safeParse(row.platform);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    platform: (platformParsed.success
      ? platformParsed.data
      : "AR") as Platform,
    description: row.description,
    photoUrl: photos[0] ? productPhotoUrl(photos[0].path) : null,
    sortOrder: row.sort_order,
    status: row.status,
  };
}

// 손님용 공개 목록은 캐시한다. 품목이 바뀌면 revalidateTag("products")로 비운다.
export const listPublicProductItems = unstable_cache(
  async (): Promise<ProductListItem[]> => {
    const rows = await listProductRows(db(), { includeHidden: false });
    return rows.map(toProductListItem);
  },
  ["public-product-items"],
  { tags: ["products"], revalidate: 3600 },
);

export async function listProductRows(
  db: SupabaseClient,
  opts: { includeHidden: boolean },
): Promise<ProductRow[]> {
  let query = db
    .from("products")
    .select(
      "id, name, category, platform, price, description, photo_path, photo_mime, photos, notes, sort_order, status, created_at",
    )
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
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

/** base64 이미지 여러 장을 Storage에 올리고 저장 정보를 순서대로 돌려준다. */
export async function storePhotos(
  db: SupabaseClient,
  images: ImagePayload[],
): Promise<ProductPhoto[]> {
  const stored: ProductPhoto[] = [];
  for (const image of images) {
    stored.push(await storePhoto(db, image));
  }
  return stored;
}

/** Storage에 있는 사진 1장을 지운다 (없으면 무시). */
export async function deletePhoto(
  db: SupabaseClient,
  photoPath: string | null,
): Promise<void> {
  if (!photoPath) return;
  await db.storage.from(PRODUCTS_BUCKET).remove([photoPath]);
}

/** Storage에 있는 사진 여러 장을 지운다 (없으면 무시). */
export async function deletePhotos(
  db: SupabaseClient,
  photoPaths: (string | null)[],
): Promise<void> {
  const paths = photoPaths.filter((p): p is string => !!p);
  if (paths.length === 0) return;
  await db.storage.from(PRODUCTS_BUCKET).remove(paths);
}

export function db(): SupabaseClient {
  return getSupabaseAdmin();
}

/**
 * 표시 번호를 1부터 빈틈없이 다시 매긴다.
 * moveId를 주면 그 품목을 targetNo 위치로 옮기고 나머지는 한 칸씩 밀린다.
 */
export async function renumberProducts(
  db: SupabaseClient,
  moveId?: number,
  targetNo?: number,
): Promise<void> {
  const { data, error } = await db
    .from("products")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error("표시 번호를 정리하지 못했어요.");
  const rows = (data ?? []) as { id: number; sort_order: number }[];
  const ids = rows.map((r) => r.id);
  if (moveId != null && targetNo != null) {
    const from = ids.indexOf(moveId);
    if (from >= 0) {
      ids.splice(from, 1);
      const to = Math.min(Math.max(targetNo - 1, 0), ids.length);
      ids.splice(to, 0, moveId);
    }
  }
  const current = new Map(rows.map((r) => [r.id, r.sort_order]));
  const updates = ids
    .map((id, i) => ({ id, sort_order: i + 1 }))
    .filter((u) => current.get(u.id) !== u.sort_order);
  for (let i = 0; i < updates.length; i += 50) {
    await Promise.all(
      updates.slice(i, i + 50).map(async (u) => {
        const { error: e } = await db
          .from("products")
          .update({ sort_order: u.sort_order })
          .eq("id", u.id);
        if (e) throw new Error("표시 번호를 정리하지 못했어요.");
      }),
    );
  }
}

/**
 * 공임 비용이 처음 입력된 품목이 들어갈 표시 번호.
 * 대구분 블록 맨 앞부터 비용 입력된 품목이 차례로 쌓이도록
 * (대구분 시작 번호 + 이미 비용 입력된 품목 수) 위치를 돌려준다.
 */
export async function costEntryTargetNo(
  db: SupabaseClient,
  platform: string,
  excludeId: number,
): Promise<number | null> {
  // 대구분 블록 시작 번호는 앞 대구분들의 품목 수로 정한다.
  // 수동 이동으로 같은 대구분 품목이 앞쪽에 흩어져 있어도
  // 비용 품목은 제 블록 맨 앞부터 쌓인다.
  const order = ["AR", "AK", "PISTOL", "OPTICS", "Others"];
  const idx = order.indexOf(platform);
  if (idx < 0) return null;
  let start = 1;
  if (idx > 0) {
    const { count: before } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .in("platform", order.slice(0, idx))
      .neq("id", excludeId);
    start += before ?? 0;
  }
  const { count } = await db
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("platform", platform)
    .neq("id", excludeId)
    .not("price", "is", null);
  return start + (count ?? 0);
}
