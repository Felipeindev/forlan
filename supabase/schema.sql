create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null, email text not null, company text not null,
  service text not null, message text not null,
  consent_at timestamptz not null,
  ip_hash text not null,
  dedupe_key text not null unique,
  confirmation_sent boolean not null default false,
  notification_sent boolean not null default false,
  status text not null default 'novo' check (status in ('novo','em_andamento','concluido'))
);
create index on public.contacts (ip_hash, created_at);
create index on public.contacts (email, created_at);
-- RLS ligado e sem políticas: só a chave secreta (servidor) acessa
alter table public.contacts enable row level security;
grant select, insert, update, delete on public.contacts to service_role;

-- Retenção (rodar mensalmente):
-- delete from public.contacts where created_at < now() - interval '12 months';
