create table if not exists lookup_hits (
  id bigserial primary key,
  hit_at timestamptz not null default now()
);

create index if not exists lookup_hits_hit_at_idx on lookup_hits (hit_at);
