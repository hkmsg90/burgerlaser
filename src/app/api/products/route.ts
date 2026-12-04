// 포트폴리오 품목 목록 조회 + 등록
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import {
  db,
  deletePhotos,
  listProductRows,
  renumberProducts,
  storePhotos,
  toProductOut,
} from "@/lib/products";
import {
  MAX_PHOTOS_PER_PRODUCT,
  imageInputSchema,
  platformSchema,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "품목명을 입력해 주세요.").max(120),
  category: z.string().trim().max(60).default(""),
  platform: platformSchema.default("AR"),
  // 포트폴리오 사이트라 가격은 화면에 표시하지 않는다. 기존 값 유지만
  // 가능하게 null 허용으로 받는다.
  price: z.number().int().min(0).max(100_000_000).nullable().default(null),
  description: z.string().trim().max(1000).default(""),
  // 사진 여러 장 (최대 6장). 예전 한 장짜리 photo 필드도 받는다.
  photos: z.array(imageInputSchema).max(MAX_PHOTOS_PER_PRODUCT).default([]),
  photo: imageInputSchema.nullable().default(null),
  notes: z.string().trim().max(1000).default(""),
  // 표시 번호를 지정하면 그 위치에 끼워 넣고 나머지는 밀린다.
  displayNo: z.number().int().min(1).max(100000).optional(),
});

/** GET /api/products — 등록된 품목 목록 (표시 번호순). 숨김 품목은 운영자만. */
export async function GET(req: NextRequest) {
  try {
    const master = await getMasterSession();
    const includeHidden =
      req.nextUrl.searchParams.get("includeHidden") === "1" && !!master;
    const rows = await listProductRows(db(), { includeHidden });
    return jsonOk({
      products: rows.map((row) =>
        toProductOut(row, { isMaster: !!master }),
      ),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST /api/products — 새 품목 등록 (운영자만). 표시 번호를 안 주면 같은 대구분 맨 뒤에 붙는다. */
export async function POST(req: NextRequest) {
  try {
    const master = await getMasterSession();
    if (!master) {
      return jsonError("마스터 로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const body: unknown = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
      );
    }
    const args = parsed.data;
    const images =
      args.photos.length > 0 ? args.photos : args.photo ? [args.photo] : [];
    let stored: { path: string; mime: string }[] = [];
    try {
      stored = await storePhotos(db(), images);
      const { data, error } = await db()
        .from("products")
        .insert({
          name: args.name,
          category: args.category,
          platform: args.platform,
          price: args.price,
          description: args.description,
          photo_path: stored[0]?.path ?? null,
          photo_mime: stored[0]?.mime ?? null,
          photos: stored,
          notes: args.notes,
          sort_order: 1000000000,
          status: "판매중",
        })
        .select(
          "id, name, category, platform, price, description, photo_path, photo_mime, photos, notes, sort_order, status, created_at",
        )
        .single();
      if (error || !data) {
        throw new Error("품목 등록에 실패했어요. 다시 시도해 주세요.");
      }
      // 표시 번호를 안 주면 같은 대구분 블록의 맨 뒤에 끼워 넣어
      // AR → AK → PISTOL → OPTICS → Others 순서가 유지되게 한다.
      let targetNo = args.displayNo;
      // 공임 비용이 입력된 새 품목은 같은 대구분에서 비용 입력된
      // 품목들 바로 뒤에 들어간다.
      if (targetNo == null && args.price != null) {
        const { data: lastCost } = await db()
          .from("products")
          .select("sort_order")
          .eq("platform", args.platform)
          .neq("id", data.id)
          .not("price", "is", null)
          .order("sort_order", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (lastCost) {
          targetNo = lastCost.sort_order + 1;
        } else {
          // 그 대구분에서 첫 비용 입력 품목이면 대구분 맨 앞에 들어간다.
          const { data: firstOfPlatform } = await db()
            .from("products")
            .select("sort_order")
            .eq("platform", args.platform)
            .neq("id", data.id)
            .order("sort_order", { ascending: true })
            .limit(1)
            .maybeSingle();
          if (firstOfPlatform) targetNo = firstOfPlatform.sort_order;
        }
      }
      if (targetNo == null) {
        const { data: lastOfPlatform } = await db()
          .from("products")
          .select("sort_order")
          .eq("platform", args.platform)
          .neq("id", data.id)
          .order("sort_order", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (lastOfPlatform) targetNo = lastOfPlatform.sort_order + 1;
      }
      await renumberProducts(db(), data.id, targetNo);
      const { data: fresh } = await db()
        .from("products")
        .select(
          "id, name, category, platform, price, description, photo_path, photo_mime, photos, notes, sort_order, status, created_at",
        )
        .eq("id", data.id)
        .single();
      return NextResponse.json(
        { product: toProductOut(fresh ?? data, { isMaster: true }) },
        { status: 201 },
      );
    } catch (error) {
      // 등록이 실패하면 이미 올린 사진 파일은 지워서 고아가 남지 않게 한다.
      if (stored.length > 0) {
        await deletePhotos(
          db(),
          stored.map((s) => s.path),
        ).catch(() => undefined);
      }
      throw error;
    }
  } catch (error) {
    return handleRouteError(error);
  }
}
