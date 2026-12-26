-- مخطط قاعدة البيانات والتزامن اللحظي الكامل لمنصة دروس الفقه التفاعلية (Supabase PostgreSQL — v21.0)
-- قابل لإعادة التشغيل الكامل على أي مشروع Supabase جديد (يشمل الجداول + RLS + الصلاحيات العمودية + جميع دوال RPC)

create extension if not exists pgcrypto;

-- ١. جدول الشعب الدراسية الدائمة طوال الفصل (بكشف الطلاب الخاص بكل أستاذ)
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  course_code text not null default 'ISLM 124',
  section_code text not null,
  term text not null default '1448-1',
  title text not null default '',
  roster jsonb not null default '[]'::jsonb,
  allow_open_join boolean not null default true,
  instructor_id uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz default now()
);

-- ٢. جدول طلاب الشعبة
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  student_id text not null,
  bb_username text not null,
  full_name text not null,
  unique(section_id, student_id)
);

-- ٣. جدول الجلسات الصفية الحية (جلسة مستقلة لكل درس تحت الشعبة)
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  session_code text not null unique,
  section_id uuid references public.sections(id) on delete set null,
  instructor_id uuid references auth.users(id),
  course_code text not null default 'ISLM 124',
  lesson_id text not null default 'lesson-01',
  session_title text not null default '',
  current_station int not null default 0,
  is_locked boolean not null default false,
  reveal_answer boolean not null default false,
  allow_open_join boolean not null default true,
  roster jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  ended_at timestamptz,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

create index if not exists live_sessions_instructor_idx on public.live_sessions (instructor_id, updated_at desc);
create index if not exists live_sessions_section_idx on public.live_sessions (section_id, created_at desc);

-- ٤. جدول استجابات الطلاب اللحظية
create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  session_code text not null references public.live_sessions(session_code) on delete cascade,
  student_id text not null,
  student_name text not null,
  activity_id text not null,
  payload jsonb not null,
  is_correct boolean,
  updated_at timestamptz default now(),
  unique(session_code, student_id, activity_id)
);

-- ٥. جدول رموز ريموت الأستاذ الخاصة بكل جلسة (محجوب تماماً عن anon)
create table if not exists public.session_remotes (
  session_code text primary key references public.live_sessions(session_code) on delete cascade,
  instructor_id uuid not null references auth.users(id) on delete cascade,
  remote_token text not null default encode(gen_random_bytes(10), 'hex'),
  created_at timestamptz not null default now()
);

-- تفعيل البث اللحظي (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_sessions'
  ) then
    alter publication supabase_realtime add table public.live_sessions;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'responses'
  ) then
    alter publication supabase_realtime add table public.responses;
  end if;
end $$;

-- تفعيل الحماية على مستوى الصفوف (Row Level Security)
alter table public.sections enable row level security;
alter table public.students enable row level security;
alter table public.live_sessions enable row level security;
alter table public.responses enable row level security;
alter table public.session_remotes enable row level security;

-- الصلاحيات الدنيا على مستوى الجداول والأعمدة (منع كشف كشوف الطلاب لـ anon)
revoke all on public.sections, public.students, public.responses, public.session_remotes, public.live_sessions from anon;
grant select (
  id, session_code, course_code, lesson_id, session_title,
  current_station, is_locked, reveal_answer, allow_open_join,
  is_active, updated_at, created_at
) on public.live_sessions to anon;

revoke truncate, trigger, references on public.sections, public.students, public.responses, public.session_remotes, public.live_sessions from authenticated;

-- سياسات العزل الصارم متعدد الأساتذة (instructor_id = auth.uid())
drop policy if exists "instructor_manage_sections" on public.sections;
drop policy if exists "instructor_manage_students" on public.students;
drop policy if exists "instructor_manage_sessions" on public.live_sessions;
drop policy if exists "public_read_active_sessions" on public.live_sessions;
drop policy if exists "instructor_manage_responses" on public.responses;
drop policy if exists "instructor_manage_own_remotes" on public.session_remotes;

create policy "instructor_manage_sections" on public.sections
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

create policy "instructor_manage_students" on public.students
  for all using (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  ) with check (
    exists (select 1 from public.sections s where s.id = students.section_id and s.instructor_id = auth.uid())
  );

create policy "instructor_manage_sessions" on public.live_sessions
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

create policy "public_read_active_sessions" on public.live_sessions
  for select using (is_active = true);

create policy "instructor_manage_responses" on public.responses
  for all using (
    exists (select 1 from public.live_sessions ls where ls.session_code = responses.session_code and ls.instructor_id = auth.uid())
  ) with check (
    exists (select 1 from public.live_sessions ls where ls.session_code = responses.session_code and ls.instructor_id = auth.uid())
  );

create policy "instructor_manage_own_remotes" on public.session_remotes
  for all using (auth.uid() = instructor_id) with check (auth.uid() = instructor_id);

-- الدالة ١: انضمام الطالب بالرقم الجامعي فقط (تقرأ كشف الشعبة بأمان من الخادم)
create or replace function public.join_live_session(
  p_session_code text,
  p_student_id text,
  p_student_name text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
  v_section public.sections%rowtype;
  v_roster jsonb := '[]'::jsonb;
  v_open_join boolean := true;
  v_clean_id text := left(regexp_replace(trim(coalesce(p_student_id, '')), '[<>"''`]', '', 'g'), 32);
  v_clean_name text := left(regexp_replace(trim(coalesce(p_student_name, '')), '[<>"''`]', '', 'g'), 100);
  v_match jsonb;
begin
  if v_clean_id = '' then
    return jsonb_build_object('ok', false, 'reason', 'missing_id');
  end if;

  select * into v_session
  from public.live_sessions
  where session_code = trim(coalesce(p_session_code, '')) and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  v_roster := coalesce(v_session.roster, '[]'::jsonb);
  v_open_join := coalesce(v_session.allow_open_join, true);

  if v_session.section_id is not null then
    select * into v_section from public.sections where id = v_session.section_id limit 1;
    if found then
      if jsonb_array_length(coalesce(v_section.roster, '[]'::jsonb)) > 0 then
        v_roster := v_section.roster;
      end if;
      v_open_join := coalesce(v_section.allow_open_join, v_open_join);
    end if;
  end if;

  select elem into v_match
  from jsonb_array_elements(v_roster) as elem
  where elem->>'student_id' = v_clean_id
  limit 1;

  if v_match is not null then
    return jsonb_build_object(
      'ok', true,
      'student', jsonb_build_object(
        'student_id', v_match->>'student_id',
        'username', coalesce(v_match->>'username', v_match->>'student_id'),
        'name', coalesce(v_match->>'name', v_clean_id)
      ),
      'session', jsonb_build_object(
        'session_code', v_session.session_code,
        'course_code', v_session.course_code,
        'lesson_id', v_session.lesson_id,
        'session_title', v_session.session_title,
        'current_station', v_session.current_station,
        'is_locked', v_session.is_locked,
        'reveal_answer', v_session.reveal_answer
      )
    );
  end if;

  if not v_open_join then
    return jsonb_build_object('ok', false, 'reason', 'not_in_roster');
  end if;

  return jsonb_build_object(
    'ok', true,
    'student', jsonb_build_object(
      'student_id', v_clean_id,
      'username', 's' || v_clean_id,
      'name', case when v_clean_name <> '' then v_clean_name else 'طالب #' || v_clean_id end
    ),
    'session', jsonb_build_object(
      'session_code', v_session.session_code,
      'course_code', v_session.course_code,
      'lesson_id', v_session.lesson_id,
      'session_title', v_session.session_title,
      'current_station', v_session.current_station,
      'is_locked', v_session.is_locked,
      'reveal_answer', v_session.reveal_answer
    )
  );
end;
$$;

-- الدالة ٢: إرسال استجابة الطالب (مع التحقق من القفل + كشف الشعبة + تنقية الاسم)
create or replace function public.submit_student_response(
  p_session_code text,
  p_student_id text,
  p_student_name text,
  p_activity_id text,
  p_payload jsonb,
  p_is_correct boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
  v_section public.sections%rowtype;
  v_roster jsonb := '[]'::jsonb;
  v_open_join boolean := true;
  v_match jsonb;
  v_clean_id text := left(regexp_replace(trim(coalesce(p_student_id, '')), '[<>"''`]', '', 'g'), 32);
  v_clean_name text := left(regexp_replace(trim(coalesce(p_student_name, '')), '[<>"''`]', '', 'g'), 100);
  v_clean_act text := left(regexp_replace(trim(coalesce(p_activity_id, '')), '[^a-zA-Z0-9_-]', '', 'g'), 40);
  v_final_name text;
begin
  if v_clean_id = '' or v_clean_act = '' then
    return jsonb_build_object('ok', false, 'reason', 'invalid_input');
  end if;

  select * into v_session
  from public.live_sessions
  where session_code = trim(coalesce(p_session_code, '')) and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  if v_session.is_locked then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  v_roster := coalesce(v_session.roster, '[]'::jsonb);
  v_open_join := coalesce(v_session.allow_open_join, true);

  if v_session.section_id is not null then
    select * into v_section from public.sections where id = v_session.section_id limit 1;
    if found then
      if jsonb_array_length(coalesce(v_section.roster, '[]'::jsonb)) > 0 then
        v_roster := v_section.roster;
      end if;
      v_open_join := coalesce(v_section.allow_open_join, v_open_join);
    end if;
  end if;

  select elem into v_match
  from jsonb_array_elements(v_roster) as elem
  where elem->>'student_id' = v_clean_id
  limit 1;

  if v_match is null and not v_open_join then
    return jsonb_build_object('ok', false, 'reason', 'not_in_roster');
  end if;

  v_final_name := case
    when v_match is not null and nullif(trim(v_match->>'name'), '') is not null
      then left(regexp_replace(trim(v_match->>'name'), '[<>"''`]', '', 'g'), 100)
    when v_clean_name <> '' then v_clean_name
    else 'طالب #' || v_clean_id
  end;

  insert into public.responses (
    session_code, student_id, student_name, activity_id, payload, is_correct, updated_at
  )
  values (
    v_session.session_code,
    v_clean_id,
    v_final_name,
    v_clean_act,
    p_payload,
    p_is_correct,
    now()
  )
  on conflict (session_code, student_id, activity_id)
  do update set
    student_name = excluded.student_name,
    payload = excluded.payload,
    is_correct = excluded.is_correct,
    updated_at = now();

  return jsonb_build_object('ok', true);
end;
$$;

-- الدالة ٣: بدء جلسة درس جديدة تحت شعبة دائمة بضغطة واحدة (للأستاذ المسجل فقط)
create or replace function public.start_section_lesson_session(
  p_section_id uuid default null,
  p_course_code text default 'ISLM 124',
  p_lesson_id text default 'lesson-01',
  p_session_title text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sec public.sections%rowtype;
  v_open_join boolean := true;
  v_code text;
  v_token text;
  v_try int := 0;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth_required');
  end if;

  if p_section_id is not null then
    select * into v_sec from public.sections where id = p_section_id and instructor_id = v_uid limit 1;
    if not found then
      return jsonb_build_object('ok', false, 'reason', 'section_not_found');
    end if;
    v_open_join := coalesce(v_sec.allow_open_join, true);
  end if;

  loop
    v_try := v_try + 1;
    if v_try <= 30 then
      v_code := lpad((floor(random() * 9000)::int + 1000)::text, 4, '0');
    else
      v_code := lpad((floor(random() * 90000)::int + 10000)::text, 5, '0');
    end if;
    exit when not exists (select 1 from public.live_sessions where session_code = v_code);
  end loop;

  insert into public.live_sessions (
    session_code, section_id, instructor_id, course_code, lesson_id, session_title,
    current_station, is_locked, reveal_answer, allow_open_join, roster, is_active
  ) values (
    v_code, p_section_id, v_uid, coalesce(nullif(trim(p_course_code), ''), 'ISLM 124'),
    coalesce(nullif(trim(p_lesson_id), ''), 'lesson-01'), coalesce(trim(p_session_title), ''),
    0, false, false, v_open_join, '[]'::jsonb, true
  );

  insert into public.session_remotes (session_code, instructor_id)
  values (v_code, v_uid)
  returning remote_token into v_token;

  return jsonb_build_object(
    'ok', true,
    'session_code', v_code,
    'remote_token', v_token,
    'section_id', p_section_id,
    'course_code', coalesce(nullif(trim(p_course_code), ''), 'ISLM 124'),
    'lesson_id', coalesce(nullif(trim(p_lesson_id), ''), 'lesson-01')
  );
end;
$$;

-- الدالة ٤ و٥: استخراج/تدوير رمز الريموت (للأستاذ المالك للجلسة فقط)
create or replace function public.ensure_session_remote(p_session_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_token text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth_required');
  end if;

  if not exists (
    select 1 from public.live_sessions
    where session_code = trim(p_session_code) and instructor_id = v_uid
  ) then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;

  select remote_token into v_token
  from public.session_remotes
  where session_code = trim(p_session_code) and instructor_id = v_uid;

  if not found then
    insert into public.session_remotes (session_code, instructor_id)
    values (trim(p_session_code), v_uid)
    returning remote_token into v_token;
  end if;

  return jsonb_build_object('ok', true, 'remote_token', v_token);
end;
$$;

create or replace function public.rotate_session_remote(p_session_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_token text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth_required');
  end if;

  if not exists (
    select 1 from public.live_sessions
    where session_code = trim(p_session_code) and instructor_id = v_uid
  ) then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
  end if;

  insert into public.session_remotes (session_code, instructor_id, remote_token)
  values (trim(p_session_code), v_uid, encode(gen_random_bytes(10), 'hex'))
  on conflict (session_code)
  do update set remote_token = encode(gen_random_bytes(10), 'hex'), created_at = now()
  returning remote_token into v_token;

  return jsonb_build_object('ok', true, 'remote_token', v_token);
end;
$$;

-- الدالتان ٦ و٧: التحكم عن بُعد عبر ريموت الأستاذ (برمز سري خاص بالجلسة)
create or replace function public.remote_get_state(
  p_session_code text,
  p_remote_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
  v_part int := 0;
begin
  if not exists (
    select 1 from public.session_remotes
    where session_code = trim(coalesce(p_session_code, ''))
      and remote_token = trim(coalesce(p_remote_token, ''))
  ) then
    return jsonb_build_object('ok', false, 'reason', 'invalid_remote_token');
  end if;

  select * into v_session
  from public.live_sessions
  where session_code = trim(p_session_code) and is_active = true
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  select count(distinct student_id)::int into v_part
  from public.responses
  where session_code = v_session.session_code;

  return jsonb_build_object(
    'ok', true,
    'participants', v_part,
    'session', jsonb_build_object(
      'session_code', v_session.session_code,
      'course_code', v_session.course_code,
      'lesson_id', v_session.lesson_id,
      'session_title', v_session.session_title,
      'current_station', v_session.current_station,
      'is_locked', v_session.is_locked,
      'reveal_answer', v_session.reveal_answer
    )
  );
end;
$$;

create or replace function public.remote_update_session(
  p_session_code text,
  p_remote_token text,
  p_station int default null,
  p_is_locked boolean default null,
  p_reveal_answer boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.live_sessions%rowtype;
begin
  if not exists (
    select 1 from public.session_remotes
    where session_code = trim(coalesce(p_session_code, ''))
      and remote_token = trim(coalesce(p_remote_token, ''))
  ) then
    return jsonb_build_object('ok', false, 'reason', 'invalid_remote_token');
  end if;

  update public.live_sessions
  set
    current_station = coalesce(p_station, current_station),
    is_locked = coalesce(p_is_locked, is_locked),
    reveal_answer = coalesce(p_reveal_answer, coalesce(p_is_locked, reveal_answer)),
    updated_at = now()
  where session_code = trim(p_session_code) and is_active = true
  returning * into v_session;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'session_not_found');
  end if;

  return jsonb_build_object(
    'ok', true,
    'session', jsonb_build_object(
      'session_code', v_session.session_code,
      'current_station', v_session.current_station,
      'is_locked', v_session.is_locked,
      'reveal_answer', v_session.reveal_answer
    )
  );
end;
$$;

grant execute on function public.join_live_session(text, text, text) to anon, authenticated;
grant execute on function public.submit_student_response(text, text, text, text, jsonb, boolean) to anon, authenticated;
grant execute on function public.remote_get_state(text, text) to anon, authenticated;
grant execute on function public.remote_update_session(text, text, int, boolean, boolean) to anon, authenticated;

revoke execute on function public.start_section_lesson_session(uuid, text, text, text) from public, anon;
grant execute on function public.start_section_lesson_session(uuid, text, text, text) to authenticated;

revoke execute on function public.ensure_session_remote(text) from public, anon;
grant execute on function public.ensure_session_remote(text) to authenticated;

revoke execute on function public.rotate_session_remote(text) from public, anon;
grant execute on function public.rotate_session_remote(text) to authenticated;
