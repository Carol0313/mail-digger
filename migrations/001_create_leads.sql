create table if not exists leads (
  id uuid primary key,
  company text not null,
  website text not null default '',
  domain text not null default '',
  country text not null default '',
  industry text not null default '',
  contact_name text not null default '',
  email text not null default '',
  email_source text not null default '',
  phone text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  linkedin text not null default '',
  tiktok text not null default '',
  youtube text not null default '',
  pinterest text not null default '',
  x_account text not null default '',
  fit_reason text not null default '',
  notes text not null default '',
  status text not null default 'new',
  greeting_subject text not null default '',
  greeting_body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists leads_domain_uidx
  on leads (domain)
  where domain <> '';

create index if not exists leads_status_idx on leads (status);
create index if not exists leads_created_idx on leads (created_at desc);
