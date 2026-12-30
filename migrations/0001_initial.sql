-- The Burnham Club Board — Cloudflare D1 (SQLite) initial schema
-- Apply locally:  npm run d1:migrate:local
-- Apply remotely: npm run d1:migrate:remote

CREATE TABLE members (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  member_type TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL DEFAULT '',
  company_role TEXT NOT NULL DEFAULT '',
  signal_handle TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  x_handle TEXT NOT NULL DEFAULT '',
  building TEXT NOT NULL DEFAULT '',
  capabilities TEXT NOT NULL DEFAULT '',
  needs TEXT NOT NULL DEFAULT '',
  is_public INTEGER NOT NULL DEFAULT 1,
  onboarded INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE password_reset_tokens (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX password_reset_tokens_email_created_idx ON password_reset_tokens (email, created_at DESC);

CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX posts_created_at_idx ON posts (created_at DESC);
CREATE INDEX posts_tag_created_idx ON posts (tag, created_at DESC);
CREATE INDEX posts_author_idx ON posts (author_id, created_at DESC);

CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX comments_post_id_idx ON comments (post_id, created_at ASC);
CREATE INDEX comments_author_idx ON comments (author_id, created_at DESC);

CREATE TABLE upvotes (
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (post_id, member_id)
);

CREATE TABLE intros (
  id TEXT PRIMARY KEY,
  post_id TEXT REFERENCES posts(id) ON DELETE SET NULL,
  sender_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);

CREATE INDEX intros_sender_created_idx ON intros (sender_id, created_at DESC);
