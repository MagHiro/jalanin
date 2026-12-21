ALTER TABLE contact_submissions
  ADD COLUMN audience varchar(20) CHECK (audience IN ('Student', 'School', 'Company')),
  ADD COLUMN internship varchar(254),
  ADD COLUMN privacy_consented_at timestamptz;
