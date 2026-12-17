-- PostgreSQL FTS for page/document search (optional search index)
-- This supports the "Search / PostgreSQL FTS" feature target.

CREATE TABLE IF NOT EXISTS page_search_index (
    page_id TEXT PRIMARY KEY,
    workspace_id TEXT,
    notebook_id TEXT,
    owner_id TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    content_text TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('simple', coalesce(content_text, '')), 'B')
    ) STORED
);

CREATE INDEX IF NOT EXISTS idx_page_search_vector ON page_search_index USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_page_search_owner ON page_search_index (owner_id);
CREATE INDEX IF NOT EXISTS idx_page_search_workspace ON page_search_index (workspace_id);

-- Example query:
-- SELECT page_id, ts_rank(search_vector, plainto_tsquery('simple', $1)) AS rank
-- FROM page_search_index
-- WHERE owner_id = $2 AND search_vector @@ plainto_tsquery('simple', $1)
-- ORDER BY rank DESC, updated_at DESC;
