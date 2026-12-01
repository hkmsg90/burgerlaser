// Supabase 클라이언트.
// - 서버(API 라우트, 서버 컴포넌트)에서만 service_role 클라이언트를 씁니다.
// - 브라우저에는 anon 키와 URL만 노출됩니다 (사진 public URL 구성용).
// - 클라이언트는 필요할 때 만드는 lazy 싱글턴이라, 환경변수가 없어도
//   import만으로는 터지지 않습니다. (빌드 시 정적 분석이 안전해집니다)
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const PRODUCTS_BUCKET = "product-photos";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `환경변수 ${name}가 설정되지 않았어요. .env.local 또는 Vercel 환경변수를 확인해 주세요.`,
    );
  }
  return value;
}

let adminClient: SupabaseClient | null = null;

/** 서버 전용 Supabase 클라이언트 (service_role, RLS 우회). */
export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) return adminClient;
  adminClient = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return adminClient;
}

/** 작업 사진의 공개 URL을 만든다. */
export function productPhotoUrl(photoPath: string | null): string | null {
  if (!photoPath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${PRODUCTS_BUCKET}/${photoPath}`;
}
