-- Apply in the Supabase SQL Editor BEFORE enabling production comment rate limiting.
-- An atomic, per-fingerprint window shared across all Vercel instances.
create table if not exists public.comment_submission_limits (
	fingerprint text primary key,
	window_start timestamptz not null default now(),
	attempts integer not null default 1
);
alter table public.comment_submission_limits enable row level security;
revoke all on public.comment_submission_limits from anon, authenticated;
grant select, insert, update, delete on public.comment_submission_limits to service_role;

create or replace function public.consume_comment_attempt(p_fingerprint text)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare total integer;
begin
	insert into public.comment_submission_limits as limits (fingerprint, window_start, attempts)
	values (p_fingerprint, now(), 1)
	on conflict (fingerprint) do update set
		attempts = case when limits.window_start <= now() - interval '10 minutes' then 1 else least(limits.attempts + 1, 100) end,
		window_start = case when limits.window_start <= now() - interval '10 minutes' then now() else limits.window_start end
	returning attempts into total;
	return total <= 5;
end;
$$;
revoke all on function public.consume_comment_attempt(text) from public, anon, authenticated;
grant execute on function public.consume_comment_attempt(text) to service_role;
-- Schedule periodic deletion of expired fingerprints using Supabase's scheduled jobs:
-- delete from public.comment_submission_limits where window_start < now() - interval '1 day';
