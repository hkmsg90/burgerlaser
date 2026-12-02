-- ============================================================
-- 0003_platform.sql — 품목 계열(플랫폼) 구분 추가
-- Supabase 대시보드 > SQL Editor에서 실행하세요.
-- (포트폴리오 하위 메뉴: AR / PISTOL / OPTICS / Others)
-- ============================================================

-- 계열: AR / PISTOL / OPTICS / Others. 기존 품목은 전부 AR이라
-- 기본값 'AR'로 두면 됩니다. 중복 실행해도 안전합니다.
alter table public.products
  add column if not exists platform text not null default 'AR';

-- 확인용: 모든 품목이 AR로 들어갔는지 확인합니다.
-- select id, name, category, platform from public.products order by id;
