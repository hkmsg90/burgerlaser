-- ============================================================
-- 0002_photos.sql — 품목 사진 여러 장(최대 6장) 지원
-- Supabase 대시보드 > SQL Editor에서 실행하세요.
-- (0001_init.sql은 한 장짜리 photo_path/photo_mime만 있었습니다)
-- ============================================================

-- 사진 목록 JSONB: [{ "path": "products/<uuid>.jpg", "mime": "image/jpeg" }, ...]
-- 순서는 화면에 보여줄 순서(첫 번째 = 대표 사진)입니다.
alter table public.products
  add column if not exists photos jsonb not null default '[]'::jsonb;

-- 기존에 한 장짜리 사진이 있던 품목은 photos 배열로 옮깁니다.
-- (지금은 품목이 없어서 실제로 옮겨지는 행은 없습니다. 중복 실행해도 안전합니다)
update public.products
  set photos = jsonb_build_array(
    jsonb_build_object('path', photo_path, 'mime', photo_mime)
  )
  where photo_path is not null
    and (photos is null or photos = '[]'::jsonb);
