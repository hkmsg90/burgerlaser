-- ============================================================
-- burgerlaser.com — 각인 포트폴리오 초기 스키마
-- Supabase 대시보드 > SQL Editor에서 이 파일 전체를 붙여넣어 실행하세요.
-- (무료 플랜에서도 그대로 동작합니다)
--
-- 테이블:
--   products           포트폴리오 품목 (사진은 Storage, 각인 문구는 JSONB)
--   masters            운영자(마스터) 계정 — 딱 1개만 만들 수 있음 (앱에서 검사)
--   master_sessions    운영자 로그인 세션 (토큰은 SHA-256 해시로 저장, 30일 유효)
--   customers          손님 계정 (이름/연락처/비밀번호/받을 주소 + 동의 시각)
--   customer_sessions  손님 로그인 세션 (토큰은 SHA-256 해시로 저장, 30일 유효)
--
-- 주문 테이블은 없습니다. 이 사이트는 포트폴리오 확인용으로, 사이트 안에서
-- 주문·결제를 받지 않습니다. 의뢰 상담은 카카오톡에서 진행합니다.
-- ============================================================

-- ---------- products ----------
create table if not exists public.products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null default '',
  -- 가격은 DB에만 저장되고 화면에는 표시하지 않습니다 (포트폴리오 사이트라
  -- 가격 표시를 하지 않습니다). null이면 가격 미정.
  price integer,
  description text not null default '',
  -- Supabase Storage(product-photos 버킷) 안의 경로. 예: products/<uuid>.jpg
  -- (0002부터 photos JSONB 배열이 주 저장소이고, photo_path는 첫 번째
  --  사진(대표 사진)을 그대로 가리킨다 — 예전 데이터와의 호환용)
  photo_path text,
  photo_mime text,
  -- 사진 목록 JSON 배열: [{ path, mime }, ...] — 최대 6장, 순서대로 표시
  photos jsonb not null default '[]'::jsonb,
  -- JSON 배열: [{ position, text, font, sizeMm, direction, aiSuggested }]
  markings jsonb not null default '[]'::jsonb,
  -- 손님에게는 보이지 않는 운영자용 메모
  notes text not null default '',
  -- '판매중' = 공개, '숨김' = 운영자에게만 보임
  status text not null default '판매중'
    check (status in ('판매중', '숨김')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_created_desc_idx
  on public.products (id desc);

-- ---------- masters ----------
create table if not exists public.masters (
  id bigint generated always as identity primary key,
  -- 운영자 로그인 ID (이메일)
  email text not null unique,
  -- bcrypt 해시 (원문 비밀번호는 저장하지 않음)
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- ---------- master_sessions ----------
create table if not exists public.master_sessions (
  -- SHA-256(세션 토큰). 원문 토큰은 httpOnly 쿠키에만 있다.
  token_hash text primary key,
  master_id bigint not null references public.masters (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists master_sessions_master_idx
  on public.master_sessions (master_id);

-- ---------- customers ----------
create table if not exists public.customers (
  id bigint generated always as identity primary key,
  name text not null,
  -- 로그인 ID: 손님의 연락처(휴대전화번호). 가입 시 입력한 그대로 저장.
  contact text not null unique,
  -- bcrypt 해시 (원문 비밀번호는 저장하지 않음)
  password_hash text not null,
  postal_code text not null default '',
  address text not null default '',
  address_detail text not null default '',
  -- 개인정보 수집·이용에 동의한 시각 (개인정보보호법 제15조 동의 기록)
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- customer_sessions ----------
create table if not exists public.customer_sessions (
  -- SHA-256(세션 토큰). 원문 토큰은 httpOnly 쿠키에만 있다.
  token_hash text primary key,
  customer_id bigint not null references public.customers (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists customer_sessions_customer_idx
  on public.customer_sessions (customer_id);

-- ---------- Row Level Security ----------
-- 이 앱의 모든 DB 접근은 서버(API 라우트)에서 service_role 키로 합니다.
-- service_role은 RLS를 우회하므로, anon 키로는 어떤 테이블도 읽을 수 없게
-- RLS만 켜 두고 정책은 만들지 않습니다 (기본 거부).
alter table public.products enable row level security;
alter table public.masters enable row level security;
alter table public.master_sessions enable row level security;
alter table public.customers enable row level security;
alter table public.customer_sessions enable row level security;
