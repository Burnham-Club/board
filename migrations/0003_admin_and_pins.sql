-- Simple admin flag and single pinned post constraint
ALTER TABLE members ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX posts_single_pinned_idx ON posts (is_pinned) WHERE is_pinned = 1;
CREATE INDEX posts_pinned_created_idx ON posts (is_pinned DESC, created_at DESC);
