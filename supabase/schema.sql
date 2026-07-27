create extension if not exists pgcrypto;

create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  authors text[] not null default '{}',
  venue text,
  publication_date date,
  doi text,
  canonical_url text,
  status text not null default 'reading',
  research_question text,
  findings jsonb not null default '[]'::jsonb,
  method jsonb not null default '{}'::jsonb,
  limitations jsonb not null default '[]'::jsonb,
  note_body text,
  xhs_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, doi)
);

create table if not exists public.graph_nodes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  paper_id uuid not null references public.papers(id) on delete cascade,
  kind text not null check (kind in ('question', 'finding')),
  label text not null,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.graph_edges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_node_id uuid not null references public.graph_nodes(id) on delete cascade,
  target_node_id uuid not null references public.graph_nodes(id) on delete cascade,
  relation text not null check (relation in ('answers', 'extends-mechanism', 'contrasts-boundary', 'replicates', 'qualifies', 'shared-mechanism')),
  confidence numeric check (confidence between 0 and 1),
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.workflow_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('discover', 'import')),
  status text not null default 'queued',
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.publication_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  platform text not null default 'xiaohongshu',
  account_label text,
  status text not null default 'draft',
  external_url text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.papers enable row level security;
alter table public.graph_nodes enable row level security;
alter table public.graph_edges enable row level security;
alter table public.workflow_runs enable row level security;
alter table public.publication_records enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.papers, public.graph_nodes, public.graph_edges, public.workflow_runs, public.publication_records to anon;
grant select, insert, update, delete on public.papers, public.graph_nodes, public.graph_edges, public.workflow_runs, public.publication_records to authenticated;

create policy "users own papers" on public.papers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own graph nodes" on public.graph_nodes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own graph edges" on public.graph_edges for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own workflow runs" on public.workflow_runs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own publications" on public.publication_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists papers_user_id_idx on public.papers(user_id);
create index if not exists graph_nodes_user_id_idx on public.graph_nodes(user_id);
create index if not exists graph_edges_user_id_idx on public.graph_edges(user_id);
create index if not exists workflow_runs_user_id_idx on public.workflow_runs(user_id);

insert into storage.buckets (id, name, public)
values ('paper-pdfs', 'paper-pdfs', false)
on conflict (id) do update set public = false;

create policy "users upload own paper pdfs"
on storage.objects for insert to authenticated
with check (bucket_id = 'paper-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "users read own paper pdfs"
on storage.objects for select to authenticated
using (bucket_id = 'paper-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "users delete own paper pdfs"
on storage.objects for delete to authenticated
using (bucket_id = 'paper-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);
