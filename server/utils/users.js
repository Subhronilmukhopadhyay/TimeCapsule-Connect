import { pool } from '../config/db.js';

/** @returns {Promise<{id: number, name: string}|null>} */
export const findUser = async (id) => {
  const { rows } = await pool.query('SELECT id, name, username FROM userlogin WHERE id = $1', [id]);
  return rows.length ? { id: rows[0].id, name: rows[0].name || rows[0].username } : null;
};

/** Looks up several names at once. @returns {Promise<Map<number, string>>} */
export const namesOf = async (ids) => {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const { rows } = await pool.query(
    'SELECT id, name, username FROM userlogin WHERE id = ANY($1::int[])',
    [unique]
  );
  return new Map(rows.map((row) => [row.id, row.name || row.username]));
};

/** Has to stay the same as in db/migrations/002_people_search.sql, or its index is not used. */
const SHOWN_NAME = "lower(COALESCE(NULLIF(name, ''), username))";
const MAX_MATCHES = 200;

/**
 * Finds people whose first or a later name begins with this text.
 * @returns {Promise<Array<{id: number, name: string}>>} those whose name starts with it come first
 */
export const findPeople = async (text) => {
  const wanted = text.trim().replace(/\s+/g, ' ').toLowerCase();
  if (wanted.length < 2) return [];
  const pattern = wanted.replace(/[\\%_]/g, '\\$&');
  const { rows } = await pool.query(
    `SELECT id, name, username FROM userlogin WHERE ${SHOWN_NAME} LIKE $1 OR ${SHOWN_NAME} LIKE $2 LIMIT ${MAX_MATCHES}`,
    [`${pattern}%`, `% ${pattern}%`]
  );
  const isFirst = ({ name }) => name.toLowerCase().startsWith(wanted);
  return rows
    .map((row) => ({ id: row.id, name: row.name || row.username }))
    .sort((a, b) => isFirst(b) - isFirst(a) || a.name.localeCompare(b.name));
};
