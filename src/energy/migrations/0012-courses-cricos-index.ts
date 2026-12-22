/**
 * Migration 0012: index `courses.cricos_code`. The international course snapshot joins to it, and without an index
 * every read scanned the whole table, which pushed the read past the statement timeout (readiness `read_failed`).
 */
export const sql = `
CREATE INDEX IF NOT EXISTS courses_cricos_code ON courses (cricos_code) WHERE cricos_code IS NOT NULL;
`;
