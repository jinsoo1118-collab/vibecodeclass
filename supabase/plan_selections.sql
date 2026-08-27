-- Supabase SQL Editor에서 그대로 실행하세요.
-- 요금제 선택 화면(`page/List`)에서 "선택 완료" 클릭 시 선택한 요금제를 기록한다.
-- 저장 값은 지금 앱이 실제로 들고 있는 두 값뿐이다(PlanSelection 참조):
--   network_type  선택한 탭 라벨 — "5G" · "LTE" · "알뜰폰"
--   plan_title    선택한 요금제 항목의 표시 문구 — 예: "5G 프리미엄 요금제 · 월 89,000원"
--
-- profiles와 달리 이 테이블은 서버 트리거가 아니라 클라이언트(로그인한 사용자)가
-- 직접 insert한다 — "선택 완료" 버튼 클릭이 곧 이 행을 만드는 시점이다. 그래서
-- select 정책뿐 아니라 insert 정책(본인 user_id로만 넣을 수 있음)도 필요하다.
--
-- 선택할 때마다 새 행을 남긴다(이력) — "마지막 선택 하나만 남긴다"는 요구가 아직
-- 없어 유니크 제약이나 upsert는 넣지 않았다. 필요해지면 그때 추가한다.

create table public.plan_selections (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  network_type text not null,
  plan_title text not null,
  selected_at timestamptz not null default now()
);

alter table public.plan_selections enable row level security;

-- 본인이 만든 행만 조회 가능
create policy "plan_selections_select_own"
  on public.plan_selections
  for select
  to authenticated
  using (auth.uid () = user_id);

-- 본인 user_id로만 삽입 가능 (다른 사람 이름으로 기록 불가)
create policy "plan_selections_insert_own"
  on public.plan_selections
  for insert
  to authenticated
  with check (auth.uid () = user_id);
