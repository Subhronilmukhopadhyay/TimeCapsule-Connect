import { body, validationResult } from 'express-validator';
import { cleanEmail } from '../utils/emails.js';

const OLDEST_BIRTH_YEAR = 1900;

/** Answers with the first problem. What was typed is never sent back, as it can be a password. */
const check = (req, res, next) => {
  const [problem] = validationResult(req).array({ onlyFirstError: true });
  if (problem) return res.status(400).json({ error: problem.msg, field: problem.path });
  next();
};

const email = body('email')
  .customSanitizer(cleanEmail)
  .isEmail()
  .withMessage('Enter a valid email address');

export const newPasswordRule = (field) =>
  body(field, 'The password must be at least 8 characters long')
    .isString()
    .isLength({ min: 8 })
    // bcrypt ignores everything after 72 bytes, so longer ones would only seem safer.
    .custom((password) => Buffer.byteLength(password) <= 72)
    .withMessage('The password is too long');

export const nameRule = body('name', 'Enter your name')
  .isString()
  .trim()
  .isLength({ min: 1, max: 100 });

export const validateRegister = [
  nameRule,
  body('username', 'Choose a username of at most 50 characters')
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 }),
  email,
  newPasswordRule('password'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),
  body('dateOfBirth')
    .isISO8601({ strict: true })
    .withMessage('Enter your date of birth')
    .custom((value) => new Date(value) < new Date() && new Date(value).getFullYear() >= OLDEST_BIRTH_YEAR)
    .withMessage('Your date of birth has to be in the past'),
  check,
];

export const validateLogin = [
  email,
  body('password', 'Password is required').isString().notEmpty(),
  check,
];

export const validateProfile = [nameRule, check];
export const validateNewPassword = [newPasswordRule('newPassword'), check];
