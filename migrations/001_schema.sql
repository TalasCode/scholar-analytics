CREATE TABLE IF NOT EXISTS authors (
  id SERIAL PRIMARY KEY,
  scholar_id VARCHAR(32) NOT NULL UNIQUE,
  name TEXT NOT NULL,
  affiliation TEXT,
  email_domain TEXT,
  photo_url TEXT,
  interests JSON NOT NULL DEFAULT '[]',
  citations INTEGER,
  citations_recent INTEGER,
  h_index INTEGER,
  h_index_recent INTEGER,
  i10_index INTEGER,
  i10_index_recent INTEGER,
  citations_per_year JSON NOT NULL DEFAULT '{}',
  source VARCHAR(16) NOT NULL,
  truncated BOOLEAN NOT NULL DEFAULT FALSE,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_authors_scholar_id ON authors (scholar_id);

CREATE TABLE IF NOT EXISTS publications (
  id SERIAL PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES authors (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  authors TEXT NOT NULL DEFAULT '',
  venue TEXT NOT NULL DEFAULT '',
  year INTEGER,
  citations INTEGER NOT NULL DEFAULT 0,
  url TEXT
);

CREATE INDEX IF NOT EXISTS ix_publications_author_id ON publications (author_id);