// 운영자(마스터) 계정 인증.
// - 계정은 딱 1개만 만들 수 있다. (가입 시 이미 계정이 있으면 거부)
// - 로그인은 이메일 + 비밀번호. 세션은 httpOnly 쿠키(30일).
// - 이 라우트는 푸터의 작은 "운영자 로그인" 링크에서만 연결된다.
//   메뉴에는 노출하지 않는다.
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createMasterSession,
  destroyMasterSession,
  getMasterSession,
  hashPassword,
  masterAccountExists,
  verifyPassword,
} from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const authSchema = z.object({
  email: z.string().trim().email("이메일 형식이 아니에요.").max(120),
  password: z
    .string()
    .min(6, "비밀번호는 6자 이상으로 해 주세요.")
    .max(100),
});

/** GET /api/auth/master — 로그인 상태 확인 (계정 존재 여부 포함). */
export async function GET() {
  try {
    const session = await getMasterSession();
    return jsonOk({
      signedIn: session !== null,
      email: session?.email ?? null,
      accountExists: await masterAccountExists(),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

/**
 * POST /api/auth/master — 로그인 또는 가입.
 * body: { mode: "login" | "signup", email, password }
 * 가입은 마스터 계정이 아직 없을 때만 가능하다.
 */
export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = z
      .object({ mode: z.enum(["login", "signup"]) })
      .merge(authSchema)
      .safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
      );
    }
    const { mode, email, password } = parsed.data;
    const db = getSupabaseAdmin();

    if (mode === "signup") {
      if (await masterAccountExists()) {
        return jsonError(
          "이미 마스터 계정이 있어요. 가입 대신 로그인해 주세요.",
          409,
        );
      }
      const passwordHash = await hashPassword(password);
      const { data, error } = await db
        .from("masters")
        .insert({ email, password_hash: passwordHash })
        .select("id, email")
        .single();
      if (error || !data) {
        return jsonError("가입에 실패했어요. 다시 시도해 주세요.");
      }
      const res = NextResponse.json({ email: data.email }, { status: 201 });
      await createMasterSession(res, data.id);
      return res;
    }

    const { data: master } = await db
      .from("masters")
      .select("id, email, password_hash")
      .eq("email", email)
      .maybeSingle();
    if (!master) {
      return jsonError("이메일 또는 비밀번호가 맞지 않아요.", 401);
    }
    if (!(await verifyPassword(password, master.password_hash))) {
      return jsonError("이메일 또는 비밀번호가 맞지 않아요.", 401);
    }
    const res = NextResponse.json({ email: master.email });
    await createMasterSession(res, master.id);
    return res;
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/auth/master — 로그아웃 (세션 무효화 + 쿠키 삭제). */
export async function DELETE() {
  try {
    const res = NextResponse.json({ ok: true });
    await destroyMasterSession(res);
    return res;
  } catch (error) {
    return handleRouteError(error);
  }
}
