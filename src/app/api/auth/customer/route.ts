// 손님 계정 인증 + 내 정보 관리.
// - 가입 수집 항목: 이름·연락처(로그인 ID)·비밀번호·물건 받을 주소
//   (우편번호·주소·상세주소) + 개인정보 수집·이용 동의(필수, 미리 체크 안 함)
// - 비밀번호는 bcrypt 해시로 저장. 세션은 httpOnly 쿠키(30일).
// - 내 정보 수정: 이름·주소만 (연락처는 로그인 ID라 바꿀 수 없음).
// - 탈퇴: 비밀번호 확인 후 계정·세션 즉시 삭제. 이 사이트는 주문 기능이
//   없어서 진행 중 접수 건 검사는 없다. 카카오톡 상담으로 실제 거래가
//   이뤄진 기록은 전자상거래법에 따라 별도 보관 후 파기한다(방침 참조).
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createCustomerSession,
  destroyCustomerSession,
  getCustomerSession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { handleRouteError, jsonError, jsonOk } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const signUpSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력해 주세요.").max(60),
  contact: z.string().trim().min(9, "연락처를 정확히 입력해 주세요.").max(20),
  password: z
    .string()
    .min(6, "비밀번호는 6자 이상으로 해 주세요.")
    .max(100),
  postalCode: z.string().trim().max(10).default(""),
  address: z.string().trim().min(1, "주소를 입력해 주세요.").max(300),
  addressDetail: z.string().trim().max(200).default(""),
  // 개인정보보호법 제15조: 동의는 명시적으로 받아야 한다. false면 가입 불가.
  privacyConsent: z.literal(true, {
    error: "개인정보 수집·이용에 동의해 주세요.",
  }),
});

const loginSchema = z.object({
  contact: z.string().trim().max(20),
  password: z.string().max(100),
});

const profileSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력해 주세요.").max(60),
  postalCode: z.string().trim().max(10).default(""),
  address: z.string().trim().min(1, "주소를 입력해 주세요.").max(300),
  addressDetail: z.string().trim().max(200).default(""),
});

const withdrawSchema = z.object({
  password: z.string().max(100),
});

function toCustomerOut(row: {
  id: number;
  name: string;
  contact: string;
  postal_code: string;
  address: string;
  address_detail: string;
  consent_at: string;
  created_at: string;
}) {
  return {
    id: row.id,
    name: row.name,
    contact: row.contact,
    postalCode: row.postal_code,
    address: row.address,
    addressDetail: row.address_detail,
    consentAt: row.consent_at,
    createdAt: row.created_at,
  };
}

/** GET /api/auth/customer — 로그인 상태와 내 정보 확인. */
export async function GET() {
  try {
    const customer = await getCustomerSession();
    return jsonOk({ signedIn: customer !== null, customer });
  } catch (error) {
    return handleRouteError(error);
  }
}

/**
 * POST /api/auth/customer — 로그인 또는 가입.
 * body: { mode: "login" | "signup", ... }
 * 가입 시 privacyConsent가 true여야 한다. 만들면 바로 로그인된다.
 */
export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const mode = (body as { mode?: unknown } | null)?.mode;
    const db = getSupabaseAdmin();

    if (mode === "signup") {
      const parsed = signUpSchema.safeParse(body);
      if (!parsed.success) {
        return jsonError(
          parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
        );
      }
      const args = parsed.data;
      const { data: existing } = await db
        .from("customers")
        .select("id")
        .eq("contact", args.contact)
        .limit(1);
      if ((existing?.length ?? 0) > 0) {
        return jsonError(
          "이미 가입된 연락처예요. 가입 대신 로그인해 주세요.",
          409,
        );
      }
      const passwordHash = await hashPassword(args.password);
      const { data, error } = await db
        .from("customers")
        .insert({
          name: args.name,
          contact: args.contact,
          password_hash: passwordHash,
          postal_code: args.postalCode,
          address: args.address,
          address_detail: args.addressDetail,
          consent_at: new Date().toISOString(),
        })
        .select(
          "id, name, contact, postal_code, address, address_detail, consent_at, created_at",
        )
        .single();
      if (error || !data) {
        return jsonError("가입에 실패했어요. 다시 시도해 주세요.");
      }
      const res = NextResponse.json(
        { customer: toCustomerOut(data) },
        { status: 201 },
      );
      await createCustomerSession(res, data.id);
      return res;
    }

    if (mode !== "login") {
      return jsonError("입력값을 확인해 주세요.");
    }
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("연락처 또는 비밀번호가 맞지 않아요.", 401);
    }
    const { data: customer } = await db
      .from("customers")
      .select(
        "id, name, contact, postal_code, address, address_detail, consent_at, created_at, password_hash",
      )
      .eq("contact", parsed.data.contact)
      .maybeSingle();
    if (!customer) {
      return jsonError("연락처 또는 비밀번호가 맞지 않아요.", 401);
    }
    if (!(await verifyPassword(parsed.data.password, customer.password_hash))) {
      return jsonError("연락처 또는 비밀번호가 맞지 않아요.", 401);
    }
    const res = NextResponse.json({ customer: toCustomerOut(customer) });
    await createCustomerSession(res, customer.id);
    return res;
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PATCH /api/auth/customer — 내 정보 수정 (이름·주소). 로그인 필요. */
export async function PATCH(req: NextRequest) {
  try {
    const me = await getCustomerSession();
    if (!me) {
      return jsonError("로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const body: unknown = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
      );
    }
    const { data, error } = await getSupabaseAdmin()
      .from("customers")
      .update({
        name: parsed.data.name,
        postal_code: parsed.data.postalCode,
        address: parsed.data.address,
        address_detail: parsed.data.addressDetail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", me.id)
      .select(
        "id, name, contact, postal_code, address, address_detail, consent_at, created_at",
      )
      .single();
    if (error || !data) {
      return jsonError("수정에 실패했어요. 다시 시도해 주세요.");
    }
    return jsonOk({ customer: toCustomerOut(data) });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/auth/customer — 회원 탈퇴 (비밀번호 확인 후 계정·세션 즉시 삭제). */
export async function DELETE(req: NextRequest) {
  try {
    const me = await getCustomerSession();
    if (!me) {
      return jsonError("로그인이 필요해요. 먼저 로그인해 주세요.", 401);
    }
    const body: unknown = await req.json().catch(() => ({}));
    const parsed = withdrawSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("비밀번호를 입력해 주세요.");
    }
    const db = getSupabaseAdmin();
    const { data: row } = await db
      .from("customers")
      .select("password_hash")
      .eq("id", me.id)
      .maybeSingle();
    if (!row || !(await verifyPassword(parsed.data.password, row.password_hash))) {
      return jsonError("비밀번호가 맞지 않아요.", 401);
    }
    // 세션 먼저, 계정 나중에 지운다. (주문 기능이 없어 진행 중 접수 검사는 없다)
    await db.from("customer_sessions").delete().eq("customer_id", me.id);
    const { error } = await db.from("customers").delete().eq("id", me.id);
    if (error) throw new Error("탈퇴에 실패했어요. 다시 시도해 주세요.");
    const res = NextResponse.json({ ok: true });
    await destroyCustomerSession(res);
    return res;
  } catch (error) {
    return handleRouteError(error);
  }
}
