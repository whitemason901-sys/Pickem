-- Slice 6: games imported from the ESPN feed remember their event id (used to pull scores).
grant insert (external_id, source) on public.games to authenticated;
