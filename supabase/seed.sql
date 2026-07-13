insert into public.languages (code, name)
values
  ('en', 'English'),
  ('es', 'Spanish'),
  ('fr', 'French'),
  ('de', 'German'),
  ('zh', 'Mandarin'),
  ('ja', 'Japanese'),
  ('ko', 'Korean'),
  ('hi', 'Hindi'),
  ('ru', 'Russian'),
  ('pt', 'Portuguese'),
  ('ar', 'Arabic'),
  ('it', 'Italian'),
  ('tr', 'Turkish'),
  ('nl', 'Dutch')
on conflict (code) do update
set name = excluded.name;
