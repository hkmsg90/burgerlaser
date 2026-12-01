// 포트폴리오 품목 목록 조회 + 등록
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getMasterSession } from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import {
  db,
  listProductRows,
  storePhoto,
  toProductOut,
} from "@/lib/products";
import { imageInputSchema, markingSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "품목명을 입력해 주세요.").max(120),
  category: z.string().trim().max(60).default(""),
  // 포트폴리오 사이트라 가격은 화면에 표시하지 않는다. 기존 값 유지만
  // 가능하게 null 허용으로 받는다.
  price: z.number().int().min(0).max(100_000_000).nullable().default(null),
  description: z.string().trim().max(1000).default(""),
  photo: imageInputSchema.nullable().default(null),
  markings: z.array(markingSchema).max(30).default([]),
  notes: z.string().trim().max(1000).default(""),
});

/** GET /api/products — 등록된 품목 목록 (최신순). 숨김 품목은 운영자만. */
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

/** POST /api/products — 새 품목 등록 (운영자만). 등록 즉시 목록 최상단에 올라간다. */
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
    let photoPath: string | null = null;
    let photoMime: string | null = null;
    if (args.photo) {
      const stored = await storePhoto(db(), args.photo);
      photoPath = stored.path;
      photoMime = stored.mime;
    }
    const { data, error } = await db()
      .from("products")
      .insert({
        name: args.name,
        category: args.category,
        price: args.price,
        description: args.description,
        photo_path: photoPath,
        photo_mime: photoMime,
        markings: args.markings,
        notes: args.notes,
        status: "판매중",
      })
      .select(
        "id, name, category, price, description, photo_path, photo_mime, markings, notes, status, created_at",
      )
      .single();
    if (error || !data) {
      throw new Error("품목 등록에 실패했어요. 다시 시도해 주세요.");
    }
    return NextResponse.json(
      { product: toProductOut(data, { isMaster: true }) },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
