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
