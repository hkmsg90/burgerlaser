// 포트폴리오 품목 1건 조회·수정·삭제
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import {
  db,
  deletePhoto,
  storePhoto,
  toProductOut,
  type ProductRow,
} from "@/lib/products";
import { imageInputSchema, markingSchema, productStatusSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const updateProductSchema = z.object({
  name: z.string().trim().min(1, "품목명을 입력해 주세요.").max(120),
  category: z.string().trim().max(60).default(""),
  price: z.number().int().min(0).max(100_000_000).nullable().default(null),
  description: z.string().trim().max(1000).default(""),
  newPhoto: imageInputSchema.nullable().default(null),
  removePhoto: z.boolean().default(false),
  markings: z.array(markingSchema).max(30).default([]),
  notes: z.string().trim().max(1000).default(""),
  status: productStatusSchema,
});

const SELECT_COLS =
  "id, name, category, price, description, photo_path, photo_mime, markings, notes, status, created_at";

async function findProduct(id: number): Promise<ProductRow | null> {
  const { data } = await db()
    .from("products")
    .select(SELECT_COLS)
    .eq("id", id)
    .maybeSingle();
  return (data as ProductRow | null) ?? null;
}

/** GET /api/products/[id] — 품목 1건. 숨김 품목은 운영자만 볼 수 있다. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const id = Number((await params).id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return jsonError("품목을 찾을 수 없어요.", 404);
    }
    const master = await getMasterSession();
    const row = await findProduct(id);
    if (!row) return jsonError("품목을 찾을 수 없어요.", 404);
    if (row.status !== "판매중" && !master) {
      return jsonError("품목을 찾을 수 없어요.", 404);
    }
    return jsonOk({ product: toProductOut(row, { isMaster: !!master }) });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PATCH /api/products/[id] — 품목 수정 (운영자만). 사진 교체·삭제 가능. */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const master = await getMasterSession();
    if (!master) {
      return jsonError("마스터 로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const id = Number((await params).id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return jsonError("품목을 찾을 수 없어요.", 404);
    }
    const current = await findProduct(id);
    if (!current) return jsonError("품목을 찾을 수 없어요.", 404);

    const body: unknown = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
      );
    }
    const args = parsed.data;

    let photoPath = current.photo_path;
    let photoMime = current.photo_mime;
    if (args.newPhoto) {
      const stored = await storePhoto(db(), args.newPhoto);
      await deletePhoto(db(), photoPath);
      photoPath = stored.path;
      photoMime = stored.mime;
    } else if (args.removePhoto && photoPath) {
      await deletePhoto(db(), photoPath);
      photoPath = null;
      photoMime = null;
    }

    const { data, error } = await db()
      .from("products")
      .update({
        name: args.name,
        category: args.category,
        price: args.price,
        description: args.description,
        photo_path: photoPath,
        photo_mime: photoMime,
        markings: args.markings,
        notes: args.notes,
        status: args.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(SELECT_COLS)
      .single();
    if (error || !data) {
      throw new Error("품목 수정에 실패했어요. 다시 시도해 주세요.");
    }
    return jsonOk({ product: toProductOut(data, { isMaster: true }) });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/products/[id] — 품목 삭제 (운영자만). 사진 파일도 함께 지운다. */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const master = await getMasterSession();
    if (!master) {
      return jsonError("마스터 로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const id = Number((await params).id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return jsonError("품목을 찾을 수 없어요.", 404);
    }
    const current = await findProduct(id);
    if (!current) return jsonError("품목을 찾을 수 없어요.", 404);
    await deletePhoto(db(), current.photo_path);
    const { error } = await db().from("products").delete().eq("id", id);
    if (error) throw new Error("품목 삭제에 실패했어요. 다시 시도해 주세요.");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
