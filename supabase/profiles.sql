-- Supabase SQL Editor에서 그대로 실행하세요.
-- 사용자당 1행: UUID(= auth.users.id)와 계정 생성일시만 저장한다.
--
-- auth.users 자체에도 id·created_at이 있지만, auth 스키마는 REST API로 노출되지 않는다.
-- 그래서 앱(RLS로 접근 제어되는 REST/클라이언트)이 읽을 수 있는 public 테이블에
-- 같은 두 값만 그대로 복제해 둔다. 회원가입(auth.users insert) 시 트리거가 자동으로
-- 이 테이블에 행을 만들어서, 앱 코드가 별도로 insert를 호출할 필요가 없다.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 행만 조회 가능
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid () = id);

-- auth.users에 새 행이 생기면(회원가입 성공) profiles에도 자동으로 한 행을 만든다.
create function public.handle_new_user () returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, created_at)
  values (new.id, new.created_at);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users for each row
execute function public.handle_new_user ();
