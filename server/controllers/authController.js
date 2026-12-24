import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { legacyEmail } from '../utils/emails.js';
import { failed } from '../utils/responses.js';
import { endSession, startSession } from '../utils/session.js';
import 'dotenv/config';

const USER_FIELDS = 'id, name, username, email, avatar_url, password, google_id';

/** Never ship the password hash back to the browser. */
export const publicUser = ({ id, name, username, email, avatar_url, password }) => ({
  id,
  name,
  username,
  email,
  avatar_url,
  has_password: Boolean(password),
});

export const findUserById = async (id) => {
  const { rows } = await pool.query(`SELECT ${USER_FIELDS} FROM userlogin WHERE id = $1`, [id]);
  return rows[0] ?? null;
};

/**
 * Compares case-insensitively so "Ada@x.com" cannot become a second account
 * alongside "ada@x.com" — the Google merge looks users up the same way.
 */
const findUserByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT ${USER_FIELDS} FROM userlogin WHERE LOWER(email) = ANY($1)
      ORDER BY (LOWER(email) = $2) DESC`,
    [[email, legacyEmail(email)], email]
  );
  return rows[0] ?? null;
};

export const registerUser = async (req, res) => {
  try {
    const { name, username, email, phoneNo, password, dateOfBirth } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).json({
        field: 'email',
        error: existing.google_id
          ? 'This email already signs in with Google. Use "Continue with Google" instead.'
          : 'Email already in use',
      });
    }

    const sameName = await pool.query('SELECT id FROM userlogin WHERE username = $1', [username]);
    if (sameName.rows.length > 0) {
      return res.status(400).json({ field: 'username', error: 'Username already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO userlogin (name, username, email, phone_no, password, date_of_birth)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${USER_FIELDS}`,
      [name, username, email, phoneNo || null, hashedPassword, dateOfBirth]
    );

    startSession(res, rows[0]);
    res.status(201).json({ message: 'User registered successfully', user: publicUser(rows[0]) });
  } catch (error) {
    // Two people taking the same name at the same moment.
    if (error.code === '23505') {
      return res.status(400).json({ error: 'That username or email was just taken' });
    }
    failed(res, error, 'registering');
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    // Accounts created through Google have no password to compare against.
    if (!user.password) {
      return res.status(401).json({
        error: 'This account uses Google sign-in. Use "Continue with Google" to log in. You can set a password in Settings afterwards.',
      });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    startSession(res, user);
    res.json({ message: 'Login successful', user: publicUser(user) });
  } catch (error) {
    failed(res, error, 'signing in');
  }
};

// Logout route
export const logout = (req, res) => {
  endSession(res);
  res.status(200).json({ message: 'Logged out successfully' });
};
