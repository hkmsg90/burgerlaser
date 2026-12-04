-- 표시 번호(순서) 컬럼 추가 + 초기 번호 부여
-- 초기 순서: AR → AK → PISTOL → OPTICS → Others, 같은 대구분 안에서는 등록순(id 오름차순)
alter table public.products
  add column if not exists sort_order integer not null default 0;

with ranked as (
  select id,
         row_number() over (
           order by case platform
                      when 'AR' then 1
                      when 'AK' then 2
                      when 'PISTOL' then 3
                      when 'OPTICS' then 4
                      else 5
                    end,
                    id
         ) as rn
  from public.products
)
update public.products p
set sort_order = r.rn
from ranked r
where p.id = r.id;
