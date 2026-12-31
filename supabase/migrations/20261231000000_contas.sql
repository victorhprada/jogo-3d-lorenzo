-- Contas do jogo: o progresso de cada jogador, que só ele lê e muda.
-- O login (e-mail, senha e link) é do próprio Supabase, em auth.users. O formato de `data` está em src/account/save.ts.

create table public.saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20000),
  -- Sobe a cada gravação: dois aparelhos ao mesmo tempo não apagam o progresso um do outro.
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select, insert, update on public.saves to authenticated;

create policy "le o proprio progresso" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "cria o proprio progresso" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "muda o proprio progresso" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Apaga a conta de quem chama; o progresso vai junto.
create function public.delete_account() returns void language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid() $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
