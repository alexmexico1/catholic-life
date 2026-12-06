CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  phone VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(120),
  email VARCHAR(255) UNIQUE,
  country VARCHAR(100),
  password_hash TEXT,
  profile_photo TEXT,
  phone_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id BIGSERIAL PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  code_hash VARCHAR(64) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS otp_phone_created_idx
ON otp_codes(phone, created_at DESC);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  daily_reminder BOOLEAN NOT NULL DEFAULT TRUE,
  morning_prayer BOOLEAN NOT NULL DEFAULT TRUE,
  evening_prayer BOOLEAN NOT NULL DEFAULT TRUE,
  community_updates BOOLEAN NOT NULL DEFAULT FALSE,
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS novena_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  novena_key VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_days INTEGER[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, novena_key)
);

CREATE TABLE IF NOT EXISTS prayer_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prayer_key VARCHAR(100) NOT NULL,
  completed_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, prayer_key, completed_on)
);

CREATE TABLE IF NOT EXISTS prayer_intentions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  category VARCHAR(60) NOT NULL,
  display_name VARCHAR(120),
  message TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT TRUE,
  moderation_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS intentions_status_created_idx
ON prayer_intentions(moderation_status, created_at DESC);


-- Catholic Life persistent community and devotional progress
ALTER TABLE prayer_intentions
  ADD COLUMN IF NOT EXISTS prayer_count INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS intention_prayers (
  id BIGSERIAL PRIMARY KEY,
  intention_id BIGINT NOT NULL REFERENCES prayer_intentions(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(intention_id, user_id)
);

CREATE INDEX IF NOT EXISTS intention_prayers_user_idx
  ON intention_prayers(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS novena_progress_user_idx
  ON novena_progress(user_id, novena_key);

CREATE INDEX IF NOT EXISTS prayer_progress_user_date_idx
  ON prayer_progress(user_id, completed_on);

-- Account authentication fields for existing installations.
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx ON users(LOWER(email)) WHERE email IS NOT NULL;


-- Community conversations, groups and moderation
CREATE TABLE IF NOT EXISTS community_posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(32) NOT NULL DEFAULT 'general' CHECK (category IN ('general','faith','evangelism','mass','prayer','question')),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS community_posts_created_idx ON community_posts(created_at DESC);
CREATE TABLE IF NOT EXISTS community_comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id BIGINT REFERENCES community_comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS community_comments_post_idx ON community_comments(post_id, created_at);
CREATE TABLE IF NOT EXISTS community_reactions (
  post_id BIGINT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reaction VARCHAR(16) NOT NULL DEFAULT 'like' CHECK (reaction IN ('like','pray','amen')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(post_id,user_id)
);
CREATE TABLE IF NOT EXISTS community_groups (
  id BIGSERIAL PRIMARY KEY,
  creator_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(1000) NOT NULL DEFAULT '',
  category VARCHAR(40) NOT NULL DEFAULT 'general',
  country VARCHAR(100),
  parish VARCHAR(160),
  visibility VARCHAR(12) NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','private')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending_review','suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS community_groups_created_idx ON community_groups(created_at DESC);
CREATE TABLE IF NOT EXISTS community_group_members (
  group_id BIGINT NOT NULL REFERENCES community_groups(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(16) NOT NULL DEFAULT 'member' CHECK (role IN ('owner','moderator','member')),
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','pending','blocked')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(group_id,user_id)
);
CREATE TABLE IF NOT EXISTS community_reports (
  id BIGSERIAL PRIMARY KEY,
  reporter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type VARCHAR(12) NOT NULL CHECK (target_type IN ('post','comment','group')),
  target_id BIGINT NOT NULL,
  reason VARCHAR(60) NOT NULL,
  details VARCHAR(1000) NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','actioned','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS community_reports_status_idx ON community_reports(status,created_at DESC);

-- Catholic Life voluntary contributions. No card or bank credentials are stored here.
CREATE TABLE IF NOT EXISTS donations (
  id BIGSERIAL PRIMARY KEY,
  reference VARCHAR(100) NOT NULL UNIQUE,
  donor_name VARCHAR(120),
  donor_email VARCHAR(255) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(3) NOT NULL CHECK (currency IN ('NGN','USD')),
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('paystack','flutterwave','monnify')),
  frequency VARCHAR(12) NOT NULL CHECK (frequency IN ('once','monthly')),
  purpose VARCHAR(32) NOT NULL CHECK (purpose IN ('operations','programmes','charitable_assistance')),
  status VARCHAR(20) NOT NULL DEFAULT 'initializing' CHECK (status IN ('initializing','pending','successful','failed','cancelled')),
  provider_plan_id VARCHAR(100),
  provider_transaction_id VARCHAR(100),
  provider_subscription_code VARCHAR(150),
  provider_email_token VARCHAR(150),
  provider_subscription_id VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS donations_email_created_idx ON donations(donor_email, created_at DESC);
CREATE INDEX IF NOT EXISTS donations_status_created_idx ON donations(status, created_at DESC);

-- Allow Monnify as an additional one-time contribution provider on existing databases.
ALTER TABLE donations DROP CONSTRAINT IF EXISTS donations_provider_check;
ALTER TABLE donations ADD CONSTRAINT donations_provider_check
  CHECK (provider IN ('paystack','flutterwave','monnify'));
