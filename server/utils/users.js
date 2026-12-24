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
