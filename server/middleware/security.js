import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import csrf from 'csurf';
import cookieParser from 'cookie-parser';
import { allowedOrigins } from '../config/origins.js';
import authenticate from './authMiddleware.js';
import { failed } from '../utils/responses.js';
import { findUserById, publicUser } from '../controllers/authController.js';
import { generalLimiter } from './limits.js';

/** MongoDB cannot store more than 16 MB in one capsule. Media is uploaded separately. */
const MAX_BODY = '15mb';

const securityMiddleware = (app) => {
  const isProduction = process.env.NODE_ENV === 'production';

  // Hosting services put a proxy in front, which passes on who is really asking.
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)));

  app.use(helmet());

  app.use(cors({ origin: allowedOrigins(), credentials: true }));

  // Must come before csrf
  app.use(cookieParser());

  // 1. Correctly configure the CSRF middleware's SECRET cookie for production
  const csrfProtection = csrf({
    cookie: {
      httpOnly: true, // The secret cookie should NOT be readable by JS
      secure: isProduction, // Must be true in production (requires HTTPS)
      sameSite: isProduction ? 'None' : 'Lax', // 'None' for cross-site, 'Lax' for same-site dev
    }
  });

  app.use(csrfProtection);

  app.use(express.json({ limit: MAX_BODY }));
  app.use(express.urlencoded({ limit: MAX_BODY, extended: true }));

  // This endpoint creates the READABLE token for your client-side script
  app.get('/csrf-token', (req, res) => {
    const csrfToken = req.csrfToken();
    res.status(200).json({ csrfToken });
  });

  app.use(generalLimiter);

  /**
   * Returns the signed-in user's profile.
   *
   * This reads from the database rather than echoing the JWT back, because the
   * client hydrates its auth state from here. Google sign-in arrives via a
   * server-side redirect, so no JS runs to populate the store the way the
   * password login does — without a name and username in this response the
   * dashboard falls back to showing 'Guest'.
   */
  app.get('/me', authenticate, async (req, res) => {
    try {
      const user = await findUserById(req.user.id);
      // The token is valid but the account no longer exists.
      if (!user) return res.status(401).json({ error: 'Account no longer exists' });
      res.status(200).json(publicUser(user));
    } catch (error) {
      failed(res, error, 'loading current user');
    }
  });
};

export default securityMiddleware;
