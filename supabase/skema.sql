-- Skema database "Nunggu Tahun Baru 2027 Bareng-Bareng".
-- Tempel seluruh isi file ini ke Supabase > SQL Editor > Run. Aman dijalankan ulang.
-- Tabel tidak bisa dibuka langsung dari browser. Semua akses lewat fungsi di bawah, yang memeriksa siapa pemanggilnya.

create table if not exists public.pemain (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null default 'Tamu' check (char_length(nama) between 1 and 14),
  cari text generated always as (lower(nama)) stored,
  kode text not null,
  look jsonb,
  stok integer not null default 0 check (stok between 0 and 999),
  data jsonb,
  hadiah_t timestamptz not null default 'epoch',
  dibuat timestamptz not null default now()
);
-- papan skor: jumlah petasan yang dinyalakan dan poin mini game
alter table public.pemain add column if not exists nyala integer not null default 0, add column if not exists skor integer not null default 0, add column if not exists skor_t timestamptz not null default 'epoch';
create index if not exists pemain_nyala on public.pemain (nyala desc); create index if not exists pemain_skor on public.pemain (skor desc);
create index if not exists pemain_cari on public.pemain (cari);
create index if not exists pemain_kode on public.pemain (kode);
create table if not exists public.teman (a uuid not null references public.pemain (id) on delete cascade, b uuid not null references public.pemain (id) on delete cascade, t timestamptz not null default now(), primary key (a, b));
create table if not exists public.permintaan (ke uuid not null references public.pemain (id) on delete cascade, dari uuid not null references public.pemain (id) on delete cascade, t timestamptz not null default now(), primary key (ke, dari));
create table if not exists public.blokir (pemilik uuid not null references public.pemain (id) on delete cascade, target uuid not null references public.pemain (id) on delete cascade, t timestamptz not null default now(), primary key (pemilik, target));
create table if not exists public.laporan (id bigint generated always as identity primary key, dari uuid references public.pemain (id) on delete set null, ke uuid, nama text, alasan text not null, bukti text, ruang text, t timestamptz not null default now());
-- Untuk melarang pemain: tambahkan baris di sini lewat Table Editor.
create table if not exists public.larangan (id uuid primary key, alasan text, t timestamptz not null default now());

alter table public.pemain enable row level security; alter table public.teman enable row level security; alter table public.permintaan enable row level security;
alter table public.blokir enable row level security; alter table public.laporan enable row level security; alter table public.larangan enable row level security;
revoke all on public.pemain, public.teman, public.permintaan, public.blokir, public.laporan, public.larangan from anon, authenticated;

-- ID pendek 6 huruf, rumusnya sama dengan NTB.teman.kode di js/teman.js
create or replace function public.kode_pemain(p uuid) returns text language plpgsql immutable set search_path = '' as $$
declare a bigint := 2166136261; s text := ''; c text; h constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  foreach c in array string_to_array(p::text, null) loop a := mod((a # ascii(c)::bigint)::numeric * 16777619, 4294967296)::bigint; end loop;
  for i in 1..6 loop s := s || substr(h, (a % 32)::int + 1, 1); a := mod((a # (a >> 15))::numeric * 2246822519, 4294967296)::bigint; end loop;
  return s;
end $$;

create or replace function public.saya() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'belum masuk'; end if;
  if exists (select 1 from public.larangan where id = u) then raise exception 'dilarang'; end if;
  return u;
end $$;

-- dipakai server Cloudflare untuk memeriksa token
create or replace function public.siapa_saya() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('id', auth.uid(), 'dilarang', exists (select 1 from public.larangan where id = auth.uid()));
$$;

create or replace function public.muat() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('profil', case when p.look is null then null else json_build_object('nama', p.nama, 'look', p.look) end, 'stok', p.stok, 'data', p.data) from public.pemain p where p.id = auth.uid();
$$;

create or replace function public.simpan_profil(p_nama text, p_look jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  if jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) > 1000 then raise exception 'penampilan tidak sah'; end if;
  insert into public.pemain (id, nama, look, kode) values (u, trim(p_nama), p_look, public.kode_pemain(u))
  on conflict (id) do update set nama = excluded.nama, look = excluded.look;
end $$;

-- hadiah paling banyak 12 sekali, dan ada jeda, supaya stok tidak bisa dipompa lewat konsol browser
create or replace function public.ubah_stok(n integer) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya(); r public.pemain;
begin
  if n < -2 or n > 12 then raise exception 'jumlah tidak sah'; end if;
  select * into r from public.pemain where id = u for update; if not found then raise exception 'profil belum ada'; end if;
  if n > 0 and now() - r.hadiah_t < interval '3 seconds' then raise exception 'terlalu cepat'; end if;
  if r.stok + n < 0 then raise exception 'stok kurang'; end if;
  update public.pemain set stok = least(999, stok + n), nyala = nyala + greatest(0, -n), hadiah_t = case when n > 0 then now() else hadiah_t end where id = u returning * into r;
  return r.stok;
end $$;

create or replace function public.simpan_data(d jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya(); lama jsonb; koin numeric;
begin
  if jsonb_typeof(d) <> 'object' or pg_column_size(d) > 4000 or jsonb_typeof(d -> 'koin') is distinct from 'number' then raise exception 'data tidak sah'; end if;
  select data into lama from public.pemain where id = u for update; if not found then raise exception 'profil belum ada'; end if;
  koin := (d ->> 'koin')::numeric; if koin < 0 or koin > 9999 or koin > coalesce((lama ->> 'koin')::numeric, 5) + 60 then raise exception 'koin tidak sah'; end if;
  update public.pemain set data = d where id = u;
end $$;

-- poin Raja Mini Game: paling banyak 12 sekali, dengan jeda 5 detik
create or replace function public.catat_skor(n integer) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  if n < 1 or n > 12 then raise exception 'skor tidak sah'; end if;
  update public.pemain set skor = skor + n, skor_t = now() where id = u and now() - skor_t >= interval '5 seconds'; if not found then raise exception 'terlalu cepat'; end if;
end $$;

create or replace function public.papan_skor() returns json language sql stable security definer set search_path = '' as $$
  with aku as (select p.nyala, p.skor from public.pemain p where p.id = public.saya()), sah as (select p.id, p.nama, p.nyala, p.skor from public.pemain p where not exists (select 1 from public.larangan l where l.id = p.id))
  select json_build_object(
    'petasan', (select coalesce(json_agg(json_build_object('id', x.id, 'nama', x.nama, 'n', x.nyala) order by x.nyala desc, x.id), '[]'::json) from (select * from sah where nyala > 0 order by nyala desc, id limit 10) x),
    'game', (select coalesce(json_agg(json_build_object('id', x.id, 'nama', x.nama, 'n', x.skor) order by x.skor desc, x.id), '[]'::json) from (select * from sah where skor > 0 order by skor desc, id limit 10) x),
    'saya', json_build_object('petasan', (select json_build_object('n', a.nyala, 'r', 1 + (select count(*) from sah where nyala > a.nyala)) from aku a), 'game', (select json_build_object('n', a.skor, 'r', 1 + (select count(*) from sah where skor > a.skor)) from aku a)));
$$;

create or replace function public.cari_pemain(q text) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_object_agg(x.id, json_build_object('nama', x.nama, 'kode', x.kode)), '{}'::json) from (
    select p.id, p.nama, p.kode from public.pemain p
    where p.look is not null and (p.kode = upper(trim(q)) or p.cari = lower(trim(q))) and p.id <> public.saya() and not exists (select 1 from public.blokir b where b.pemilik = p.id and b.target = auth.uid())
    limit 10) x;
$$;

create or replace function public.daftar_teman() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_object_agg(p.id, json_build_object('nama', p.nama)), '{}'::json) from public.teman t join public.pemain p on p.id = t.b where t.a = public.saya();
$$;
create or replace function public.daftar_permintaan() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_object_agg(p.id, json_build_object('nama', p.nama, 'kode', p.kode)), '{}'::json) from public.permintaan r join public.pemain p on p.id = r.dari where r.ke = public.saya();
$$;
create or replace function public.daftar_blokir() returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_object_agg(p.id, json_build_object('nama', p.nama)), '{}'::json) from public.blokir b join public.pemain p on p.id = b.target where b.pemilik = public.saya();
$$;

create or replace function public.minta_teman(p_ke uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  if p_ke = u or exists (select 1 from public.blokir where (pemilik = p_ke and target = u) or (pemilik = u and target = p_ke)) then raise exception 'tidak bisa'; end if;
  if exists (select 1 from public.teman where a = u and b = p_ke) then return; end if;
  if (select count(*) from public.permintaan where dari = u) >= 30 then raise exception 'terlalu banyak permintaan'; end if;
  if exists (select 1 from public.permintaan where ke = u and dari = p_ke) then perform public.terima_teman(p_ke); return; end if;
  insert into public.permintaan (ke, dari) values (p_ke, u) on conflict do nothing;
end $$;
create or replace function public.terima_teman(p_dari uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  delete from public.permintaan where ke = u and dari = p_dari; if not found then raise exception 'permintaan tidak ada'; end if;
  insert into public.teman (a, b) values (u, p_dari), (p_dari, u) on conflict do nothing;
end $$;
create or replace function public.tolak_teman(p_dari uuid) returns void language sql security definer set search_path = '' as $$ delete from public.permintaan where ke = public.saya() and dari = p_dari; $$;
create or replace function public.hapus_teman(p_id uuid) returns void language sql security definer set search_path = '' as $$ delete from public.teman where (a = public.saya() and b = p_id) or (a = p_id and b = public.saya()); $$;
create or replace function public.blokir_pemain(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  insert into public.blokir (pemilik, target) values (u, p_id) on conflict do nothing;
  delete from public.teman where (a = u and b = p_id) or (a = p_id and b = u); delete from public.permintaan where (ke = u and dari = p_id) or (ke = p_id and dari = u);
end $$;
create or replace function public.buka_blokir(p_id uuid) returns void language sql security definer set search_path = '' as $$ delete from public.blokir where pemilik = public.saya() and target = p_id; $$;
create or replace function public.lapor(p_ke uuid, p_nama text, p_alasan text, p_bukti text, p_ruang text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := public.saya();
begin
  if (select count(*) from public.laporan where dari = u and t > now() - interval '1 hour') >= 10 then raise exception 'terlalu banyak laporan'; end if;
  insert into public.laporan (dari, ke, nama, alasan, bukti, ruang) values (u, p_ke, left(p_nama, 14), left(p_alasan, 60), left(p_bukti, 400), left(p_ruang, 20));
end $$;

-- hanya pemain yang sudah masuk (Google maupun tamu) yang boleh memanggil fungsi
do $$ declare f text; begin
  foreach f in array array['kode_pemain(uuid)', 'saya()', 'siapa_saya()', 'muat()', 'simpan_profil(text, jsonb)', 'ubah_stok(integer)', 'simpan_data(jsonb)', 'catat_skor(integer)', 'papan_skor()', 'cari_pemain(text)', 'daftar_teman()', 'daftar_permintaan()', 'daftar_blokir()', 'minta_teman(uuid)', 'terima_teman(uuid)', 'tolak_teman(uuid)', 'hapus_teman(uuid)', 'blokir_pemain(uuid)', 'buka_blokir(uuid)', 'lapor(uuid, text, text, text, text)'] loop
    execute format('revoke all on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
