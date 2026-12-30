-- Silent comment upvotes (no public point display; drives sibling sorting)
CREATE TABLE IF NOT EXISTS comment_upvotes (
  comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (comment_id, member_id)
);

CREATE INDEX IF NOT EXISTS comment_upvotes_comment_idx ON comment_upvotes (comment_id);

-- Backfill initial author upvote for existing comments
INSERT OR IGNORE INTO comment_upvotes (comment_id, member_id, created_at)
SELECT id, author_id, created_at FROM comments;
