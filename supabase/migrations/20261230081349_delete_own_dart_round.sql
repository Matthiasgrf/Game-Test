-- Die bestehende RLS-Policy dart_owner beschränkt DELETE auf auth.uid() = owner_id.
grant delete on public.dart_rounds to authenticated;
