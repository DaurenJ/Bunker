create table if not exists mp_room (
  code text primary key,
  host_sid text not null,
  started int not null default 0,
  snap jsonb,
  updated timestamptz not null default now()
);

create table if not exists mp_member (
  sid text primary key,
  code text not null,
  slot int not null,
  mx double precision not null default 0,
  my double precision not null default 0,
  dodge int not null default 0,
  cursor bigint not null default 0,
  seen timestamptz not null default now()
);

create index if not exists mp_member_code on mp_member (code);

create table if not exists mp_evt (
  id bigserial primary key,
  code text not null,
  sid text not null,
  body jsonb not null
);

create index if not exists mp_evt_inbox on mp_evt (sid, id);
