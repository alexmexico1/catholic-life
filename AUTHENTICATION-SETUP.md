# Catholic Life authentication setup

## What this update changes

- The app shows authentication before rendering the app tabs.
- New users can create an account with full name, required email, password, confirm password, country, international phone number, and optional profile photo.
- Existing users sign in with email and password.
- Passwords are hashed with Node.js scrypt before storage. Plain-text passwords are never stored.
- Profile photos are stored as data URLs in the database. Keep uploads small; the API rejects oversized images.
- The backend now has `/api/auth/register` and `/api/auth/login` endpoints.

## Important: backend connection is required

The previous `Failed to fetch` message means the browser could not reach the API. The frontend cannot create accounts until the Express backend is running and connected to PostgreSQL. This ZIP cannot supply your private database credentials or deploy the backend to your hosting account.

### Configure the backend

1. Create a PostgreSQL database with your hosting provider, or install PostgreSQL locally.
2. Open `server/.env.example`, make a copy named `server/.env`.
3. Set `DATABASE_URL` to the real PostgreSQL connection string.
4. Set `JWT_SECRET` to a random secret of at least 32 characters.
5. For local web development set `APP_ORIGIN=http://localhost:8081`. For production, set it to your deployed app origin(s), comma-separated.
6. Configure an SMS provider before relying on phone OTP endpoints. Email/password registration and login do not currently require SMS.

Start the API from the `server` folder:

```bash
npm install
npm start
```

The API listens on port 4000 by default. Check it in a browser at `http://localhost:4000/api/health`. It should return `status: ok` and `database: connected`.

### Configure the frontend

For local web testing, the root `.env.example` shows:

```env
EXPO_PUBLIC_API_URL=http://localhost:4000
```

Create a root `.env` with that value. For a deployed app, use the public HTTPS URL of the deployed API instead. Restart Expo after changing this value:

```bash
npx expo start --web --clear
```

### Database migration

The server runs `server/sql/schema.sql` on startup. It adds the password and profile photo columns to an existing users table and creates a unique email index. Back up your database before deploying schema changes.

## Current limitations to resolve before public launch

- Password reset email delivery is not configured in this update. Configure an email provider and a verified sending domain before advertising password recovery.
- The country selector includes a broad set of common international countries and calling codes, but it is not yet a complete 249-country telephone metadata database. Add a maintained global phone-number library before claiming exhaustive worldwide coverage.
- For production, deploy the backend on HTTPS, set production CORS origins, configure PostgreSQL backups, and configure SMS/email delivery. Do not expose database credentials or JWT secrets in the Expo app.
