-- Where a lead came from on our own site: `page` is the path the form was
-- submitted on, `referrer_page` the previous page of our site in the same tab
-- (e.g. a Ratgeber page before clicking "Kontakt" → homepage form). Paths only,
-- never external URLs. Captured without cookies or browser storage.

alter table public.contact_submissions
  add column if not exists page          text,
  add column if not exists referrer_page text;
