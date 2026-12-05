// 포트폴리오 품목 1건 조회·수정·삭제
import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import {
  db,
  costEntryTargetNo,
  deletePhotos,
  renumberProducts,
  rowPhotos,
  storePhoto,
  storePhotos,
  toProductOut,
  type ProductRow,
} from "@/lib/products";
import {
  MAX_PHOTOS_PER_PRODUCT,
  imageInputSchema,
  platformSchema,
  productStatusSchema,
  type ProductPhoto,
} from "@/lib/types";

export const dynamic = "force-dynamic";
export const preferredRegion = "sin1";

const updateProductSchema = z.object({
  name: z.string().trim().min(1, "품목명을 입력해 주세요.").max(120),
  category: z.string().trim().max(60).default(""),
  platform: platformSchema.default("AR"),
  price: z.number().int().min(0).max(100_000_000).nullable().default(null),
  description: z.string().trim().max(1000).default(""),
  // 새 방식: 유지할 기존 사진 경로(보여줄 순서대로) + 새로 올릴 사진.
  // 둘 다 없으면 예전 한 장짜리 필드(newPhoto/removePhoto)로 처리한다.
  keepPhotoPaths: z
    .array(z.string().max(300))
    .max(MAX_PHOTOS_PER_PRODUCT)
    .optional(),
  newPhotos: z
    .array(imageInputSchema)
    .max(MAX_PHOTOS_PER_PRODUCT)
    .optional(),
  // 기존 사진과 새 사진을 섞은 최종 순서. keep은 기존 경로, newIndex는 newPhotos 순번.
  photoSequence: z
    .array(
      z.union([
        z.object({ keep: z.string().max(300) }),
        z.object({ newIndex: z.number().int().min(0) }),
      ]),
    )
    .max(MAX_PHOTOS_PER_PRODUCT)
    .optional(),
  newPhoto: imageInputSchema.nullable().default(null),
  removePhoto: z.boolean().default(false),
  notes: z.string().trim().max(1000).default(""),
  // 표시 번호를 바꾸면 그 위치로 이동하고 나머지는 한 칸씩 밀린다.
  displayNo: z.number().int().min(1).max(100000).optional(),
  status: productStatusSchema,
});

const SELECT_COLS =
  "id, name, category, platform, price, description, photo_path, photo_mime, photos, notes, sort_order, status, created_at";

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
    const [master, row] = await Promise.all([
      getMasterSession(),
      findProduct(id),
    ]);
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
    const currentPhotos = rowPhotos(current);

    // 최종 사진 목록을 정한다. 새 사진은 Storage에 먼저 올린다.
    let nextPhotos: ProductPhoto[];
    let newlyStored: ProductPhoto[] = [];
    let removedPaths: string[] = [];
    try {
      if (args.photoSequence !== undefined) {
        const incoming = args.newPhotos ?? [];
        if (args.photoSequence.length > MAX_PHOTOS_PER_PRODUCT) {
          return jsonError(
            `사진은 최대 ${MAX_PHOTOS_PER_PRODUCT}장까지 올릴 수 있어요.`,
            400,
          );
        }
        newlyStored = await storePhotos(db(), incoming);
        const keepPaths = args.photoSequence.flatMap((item) =>
          "keep" in item ? [item.keep] : [],
        );
        removedPaths = currentPhotos
          .filter((p) => !keepPaths.includes(p.path))
          .map((p) => p.path);
        nextPhotos = args.photoSequence.flatMap((item) => {
          if ("keep" in item) {
            const found = currentPhotos.find((p) => p.path === item.keep);
            return found ? [found] : [];
          }
          const stored = newlyStored[item.newIndex];
          return stored ? [stored] : [];
        });
      } else if (
        args.keepPhotoPaths !== undefined ||
        args.newPhotos !== undefined
      ) {
        const keep = args.keepPhotoPaths ?? currentPhotos.map((p) => p.path);
        const kept = keep
          .map((path) => currentPhotos.find((p) => p.path === path))
          .filter((p): p is ProductPhoto => !!p);
        const incoming = args.newPhotos ?? [];
        if (kept.length + incoming.length > MAX_PHOTOS_PER_PRODUCT) {
          return jsonError(
            `사진은 최대 ${MAX_PHOTOS_PER_PRODUCT}장까지 올릴 수 있어요.`,
            400,
          );
        }
        newlyStored = await storePhotos(db(), incoming);
        removedPaths = currentPhotos
          .filter((p) => !keep.includes(p.path))
          .map((p) => p.path);
        nextPhotos = [...kept, ...newlyStored];
      } else if (args.newPhoto) {
        // 예전 한 장짜리 폼: 새 사진 1장으로 교체
        newlyStored = [await storePhoto(db(), args.newPhoto)];
        removedPaths = currentPhotos.map((p) => p.path);
        nextPhotos = newlyStored;
      } else if (args.removePhoto) {
        // 예전 한 장짜리 폼: 사진 전부 지우기
        removedPaths = currentPhotos.map((p) => p.path);
        nextPhotos = [];
      } else {
        nextPhotos = currentPhotos;
      }

      const { data, error } = await db()
        .from("products")
        .update({
          name: args.name,
          category: args.category,
          platform: args.platform,
          price: args.price,
          description: args.description,
          photo_path: nextPhotos[0]?.path ?? null,
          photo_mime: nextPhotos[0]?.mime ?? null,
          photos: nextPhotos,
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
      // 빠진 사진 파일은 Storage에서도 지운다.
      await deletePhotos(db(), removedPaths).catch(() => undefined);
      // 대구분을 바꾸면(표시 번호를 따로 지정하지 않은 경우) 새 대구분
      // 블록의 맨 끝 번호로 자동 이동한다.
      let targetNo = args.displayNo;
      const explicitNo =
        targetNo != null && targetNo !== current.sort_order;
      // 공임 비용을 처음 입력하면, 같은 대구분에서 이미 비용이 입력된
      // 품목들 바로 뒤 번호로 이동한다. (예: 비용 입력된 AR이 4번까지면 5번)
      if (!explicitNo && current.price == null && args.price != null) {
        targetNo =
          (await costEntryTargetNo(db(), args.platform, id)) ??
          targetNo;
      }
      if (
        !explicitNo &&
        !(current.price == null && args.price != null) &&
        args.platform !== current.platform &&
        (targetNo == null || targetNo === current.sort_order)
      ) {
        const { data: lastOfPlatform } = await db()
          .from("products")
          .select("sort_order")
          .eq("platform", args.platform)
          .neq("id", id)
          .order("sort_order", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (lastOfPlatform) {
          targetNo =
            lastOfPlatform.sort_order +
            (current.sort_order < lastOfPlatform.sort_order ? 0 : 1);
        }
      }
      if (targetNo != null && targetNo !== current.sort_order) {
        await renumberProducts(db(), id, targetNo);
        const fresh = await findProduct(id);
        return jsonOk({
          product: toProductOut(fresh ?? data, { isMaster: true }),
        });
      }
      revalidateTag("products");
      return jsonOk({ product: toProductOut(data, { isMaster: true }) });
    } catch (error) {
      // 수정이 실패하면 이번에 새로 올린 사진은 지워서 고아가 남지 않게 한다.
      if (newlyStored.length > 0) {
        await deletePhotos(
          db(),
          newlyStored.map((s) => s.path),
        ).catch(() => undefined);
      }
      throw error;
    }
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
    await deletePhotos(
      db(),
      rowPhotos(current).map((p) => p.path),
    );
    const { error } = await db().from("products").delete().eq("id", id);
    if (error) throw new Error("품목 삭제에 실패했어요. 다시 시도해 주세요.");
    // 삭제된 자리만큼 뒤 번호들을 당겨 빈틈을 없앤다.
    await renumberProducts(db()).catch(() => undefined);
    revalidateTag("products");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
