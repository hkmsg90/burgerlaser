// 로그인 세션 관리 (운영자·손님 공용 패턴).
// - 비밀번호: bcrypt 해시 (원문 저장 안 함)
// - 세션: 무작위 토큰 2개를 이어붙인 뒤 SHA-256 해시를 DB에 저장하고,
//   원문 토큰은 httpOnly 쿠키에만 둔다. 유효기간 30일.
// - 쿠키는 SameSite=Lax + Secure(프로덕션)로 CSRF를 줄인다.
import bcrypt from "bcryptjs";
import { createHash, randomUUID } from "node:crypto";
import type { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "./supabase";
import type { Customer, MasterSession } from "./types";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MASTER_COOKIE = "bl_master";
export const CUSTOMER_COOKIE = "bl_customer";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function newSessionToken(): string {
  return `${randomUUID()}${randomUUID()}`;
}

function sessionExpiresAt(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  };
}

// ---------- 운영자 세션 ----------

export async function createMasterSession(
  res: NextResponse,
  masterId: number,
): Promise<string> {
  const token = newSessionToken();
  const db = getSupabaseAdmin();
  const { error } = await db.from("master_sessions").insert({
    token_hash: sha256(token),
    master_id: masterId,
    expires_at: sessionExpiresAt().toISOString(),
  });
  if (error) throw new Error("세션을 만들지 못했어요. 다시 시도해 주세요.");
  res.cookies.set(MASTER_COOKIE, token, cookieOptions());
  return token;
}

export async function getMasterSession(): Promise<MasterSession | null> {
  const token = (await cookies()).get(MASTER_COOKIE)?.value;
  if (!token) return null;
  try {
    const db = getSupabaseAdmin();
    const { data: session } = await db
      .from("master_sessions")
      .select("token_hash, master_id, expires_at")
      .eq("token_hash", sha256(token))
      .maybeSingle();
    if (!session) return null;
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await db
        .from("master_sessions")
        .delete()
        .eq("token_hash", sha256(token));
      return null;
    }
    const { data: master } = await db
      .from("masters")
      .select("id, email")
      .eq("id", session.master_id)
      .maybeSingle();
    if (!master) return null;
    return { id: master.id, email: master.email };
  } catch {
    // Supabase 미설정(DB 연결 불가)이면 로그아웃 상태로 취급한다.
    return null;
  }
}

export async function destroyMasterSession(
  res: NextResponse,
): Promise<void> {
  const token = (await cookies()).get(MASTER_COOKIE)?.value;
  if (token) {
    await getSupabaseAdmin()
      .from("master_sessions")
      .delete()
      .eq("token_hash", sha256(token));
  }
  res.cookies.set(MASTER_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export async function masterAccountExists(): Promise<boolean> {
  try {
    const { data } = await getSupabaseAdmin()
      .from("masters")
      .select("id")
      .limit(1);
    return (data?.length ?? 0) > 0;
  } catch {
    // Supabase 미설정이면 계정이 없는 것으로 취급한다.
    return false;
  }
}

// ---------- 손님 세션 ----------

export async function createCustomerSession(
  res: NextResponse,
  customerId: number,
): Promise<string> {
  const token = newSessionToken();
  const db = getSupabaseAdmin();
  const { error } = await db.from("customer_sessions").insert({
    token_hash: sha256(token),
    customer_id: customerId,
    expires_at: sessionExpiresAt().toISOString(),
  });
  if (error) throw new Error("세션을 만들지 못했어요. 다시 시도해 주세요.");
  res.cookies.set(CUSTOMER_COOKIE, token, cookieOptions());
  return token;
}

export async function getCustomerSession(): Promise<Customer | null> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  try {
    const db = getSupabaseAdmin();
    const { data: session } = await db
      .from("customer_sessions")
      .select("token_hash, customer_id, expires_at")
      .eq("token_hash", sha256(token))
      .maybeSingle();
    if (!session) return null;
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await db
        .from("customer_sessions")
        .delete()
        .eq("token_hash", sha256(token));
      return null;
    }
    const { data: row } = await db
      .from("customers")
      .select(
        "id, name, contact, postal_code, address, address_detail, consent_at, created_at",
      )
      .eq("id", session.customer_id)
      .maybeSingle();
    if (!row) return null;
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
  } catch {
    // Supabase 미설정(DB 연결 불가)이면 로그아웃 상태로 취급한다.
    return null;
  }
}

export async function destroyCustomerSession(
  res: NextResponse,
): Promise<void> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (token) {
    await getSupabaseAdmin()
      .from("customer_sessions")
      .delete()
      .eq("token_hash", sha256(token));
  }
  res.cookies.set(CUSTOMER_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}
