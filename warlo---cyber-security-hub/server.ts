import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log('--- INITIALIZING WARLO SERVER ---');

  let db: any;
  try {
    // Database setup
    db = await open({
      filename: './database.sqlite',
      driver: sqlite3.Database
    });
    console.log('Database connected successfully.');

    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        googleId TEXT UNIQUE,
        email TEXT UNIQUE,
        displayName TEXT,
        avatarUrl TEXT,
        role TEXT DEFAULT 'user',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS news (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        content TEXT,
        authorId TEXT,
        category TEXT,
        imageUrl TEXT,
        publishedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(authorId) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS tutorials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        content TEXT,
        authorId TEXT,
        level TEXT,
        imageUrl TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(authorId) REFERENCES users(id)
      );
    `);
    console.log('Tables initialized.');

    // Seed data if empty
    const newsCount = await db.get('SELECT COUNT(*) as count FROM news');
    if (newsCount.count === 0) {
      console.log('Seeding initial data...');
      // Create a system user if none exists
      let systemUser = await db.get('SELECT * FROM users WHERE id = "system"');
      if (!systemUser) {
        await db.run(
          'INSERT INTO users (id, displayName, role) VALUES (?, ?, ?)',
          ['system', 'Warlo System', 'admin']
        );
      }
      
      await db.run(
        'INSERT INTO news (title, content, category, authorId) VALUES (?, ?, ?, ?)',
        ['Critical Zero-Day in OpenSSL', 'A new critical vulnerability has been discovered in OpenSSL that could allow remote code execution.', 'Vulnerability', 'system']
      );
      await db.run(
        'INSERT INTO tutorials (title, description, content, level, authorId) VALUES (?, ?, ?, ?, ?)',
        ['Intro to Penetration Testing', 'Learn the basics of ethical hacking and network security scanning.', 'Full content here...', 'Beginner', 'system']
      );
      console.log('Seed data added.');
    }

  } catch (err) {
    console.error('DATABASE INITIALIZATION ERROR:', err);
  }

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(cookieParser());
  app.use(session({
    secret: process.env.SESSION_SECRET || 'warlo-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'none',
      httpOnly: true,
    }
  }));

  // Passport setup
  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await db.get('SELECT * FROM users WHERE id = ?', id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    console.log('Google OAuth configured.');
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.APP_URL || 'http://localhost:3000'}/auth/google/callback`,
      proxy: true
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await db.get('SELECT * FROM users WHERE googleId = ?', profile.id);
        if (!user) {
          const id = Math.random().toString(36).substring(2, 15);
          // First user is admin
          const userCount = await db.get('SELECT COUNT(*) as count FROM users');
          const role = userCount.count <= 1 ? 'admin' : 'user'; // <=1 because system user exists
          
          await db.run(
            'INSERT INTO users (id, googleId, email, displayName, avatarUrl, role) VALUES (?, ?, ?, ?, ?, ?)',
            [id, profile.id, profile.emails?.[0].value, profile.displayName, profile.photos?.[0].value, role]
          );
          user = await db.get('SELECT * FROM users WHERE id = ?', id);
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }));
  } else {
    console.warn('WARNING: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET missing. OAuth will not work.');
  }

  // Auth Routes
  app.get('/auth/google', (req, res, next) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).send('Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in secrets.');
    }
    passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
  });

  app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => {
      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    }
  );

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('/api/auth/me', (req, res) => {
    res.json(req.user || null);
  });

  app.post('/api/auth/logout', (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  // Admin Middleware
  const isAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated() && req.user.role === 'admin') {
      return next();
    }
    res.status(403).json({ error: 'Unauthorized' });
  };

  // News API
  app.get('/api/news', async (req, res) => {
    const news = await db.all('SELECT n.*, u.displayName as authorName FROM news n JOIN users u ON n.authorId = u.id ORDER BY publishedAt DESC');
    res.json(news);
  });

  app.post('/api/news', isAdmin, async (req, res) => {
    const { title, content, category, imageUrl } = req.body;
    const result = await db.run(
      'INSERT INTO news (title, content, category, imageUrl, authorId) VALUES (?, ?, ?, ?, ?)',
      [title, content, category, imageUrl, (req.user as any).id]
    );
    res.json({ id: result.lastID });
  });

  app.delete('/api/news/:id', isAdmin, async (req, res) => {
    await db.run('DELETE FROM news WHERE id = ?', req.params.id);
    res.json({ success: true });
  });

  // Tutorials API
  app.get('/api/tutorials', async (req, res) => {
    const tutorials = await db.all('SELECT t.*, u.displayName as authorName FROM tutorials t JOIN users u ON t.authorId = u.id ORDER BY createdAt DESC');
    res.json(tutorials);
  });

  app.post('/api/tutorials', isAdmin, async (req, res) => {
    const { title, description, content, level, imageUrl } = req.body;
    const result = await db.run(
      'INSERT INTO tutorials (title, description, content, level, imageUrl, authorId) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, content, level, imageUrl, (req.user as any).id]
    );
    res.json({ id: result.lastID });
  });

  app.delete('/api/tutorials/:id', isAdmin, async (req, res) => {
    await db.run('DELETE FROM tutorials WHERE id = ?', req.params.id);
    res.json({ success: true });
  });

  // User Management API
  app.get('/api/admin/users', isAdmin, async (req, res) => {
    const users = await db.all('SELECT * FROM users ORDER BY createdAt DESC');
    res.json(users);
  });

  app.patch('/api/admin/users/:id/role', isAdmin, async (req, res) => {
    const { role } = req.body;
    await db.run('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
