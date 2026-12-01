-- ============================================================
-- burgerlaser.com — Storage 버킷 설정 (작업 사진 저장용)
-- Supabase 대시보드 > SQL Editor에서 실행하세요.
-- 0001_init.sql을 먼저 실행한 뒤 이 파일을 실행하세요.
--
-- 버킷: product-photos (공개 버킷)
-- 포트폴리오 사진은 누구나 봐야 하는 공개 자료라 public 버킷으로 만듭니다.
-- 사진 업로드·삭제는 서버(API 라우트)에서 service_role 키로만 합니다.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

-- 누구나 사진을 읽을 수 있게 (공개 버킷의 public URL로 서빙)
create policy "product-photos public read"
  on storage.objects for select
  using (bucket_id = 'product-photos');

-- 업로드·수정·삭제는 service_role 키로만 합니다 (서버에서 수행).
-- service_role은 RLS를 우회하므로 별도 쓰기 정책은 만들지 않습니다.
