BEGIN;
-- =====================================================
-- AI PR Review Assistant — Database Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Installations ───────────────────────────────────
CREATE TABLE installations (
  id SERIAL PRIMARY KEY,
  github_installation_id BIGINT UNIQUE NOT NULL,
  account_login TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('User', 'Organization')),
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_installations_github_id ON installations(github_installation_id);

-- ─── Repositories ────────────────────────────────────
CREATE TABLE repositories (
  id SERIAL PRIMARY KEY,
  installation_id INT REFERENCES installations(id) ON DELETE CASCADE,
  github_repo_id BIGINT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  default_branch TEXT DEFAULT 'main',
  is_active BOOLEAN DEFAULT true,
  total_reviews INT DEFAULT 0,
  total_issues INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_repos_installation ON repositories(installation_id);
CREATE INDEX idx_repos_full_name ON repositories(full_name);

-- ─── Reviews ─────────────────────────────────────────
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  repository_id INT REFERENCES repositories(id) ON DELETE CASCADE,
  pr_number INT NOT NULL,
  pr_title TEXT,
  pr_author TEXT,
  head_sha TEXT NOT NULL,
  base_sha TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  files_analyzed INT DEFAULT 0,
  issues_found INT DEFAULT 0,
  errors_count INT DEFAULT 0,
  warnings_count INT DEFAULT 0,
  infos_count INT DEFAULT 0,
  ai_used BOOLEAN DEFAULT false,
  review_time_ms INT,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_reviews_repo ON reviews(repository_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_repo_pr ON reviews(repository_id, pr_number);

-- ─── Issues ──────────────────────────────────────────
CREATE TABLE issues (
  id SERIAL PRIMARY KEY,
  review_id INT REFERENCES reviews(id) ON DELETE CASCADE,
  rule_id TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('error', 'warning', 'info')),
  category TEXT NOT NULL CHECK (category IN ('bug', 'security', 'style', 'performance')),
  file_path TEXT NOT NULL,
  line_number INT,
  message TEXT NOT NULL,
  suggestion TEXT,
  source TEXT NOT NULL CHECK (source IN ('rule_engine', 'ai')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_issues_review ON issues(review_id);
CREATE INDEX idx_issues_severity ON issues(severity);
CREATE INDEX idx_issues_category ON issues(category);

-- ─── Stats View ──────────────────────────────────────
CREATE OR REPLACE VIEW repo_stats AS
SELECT
  r.id AS repo_id,
  r.full_name,
  COUNT(rv.id) AS total_reviews,
  COALESCE(SUM(rv.issues_found), 0) AS total_issues,
  COALESCE(AVG(rv.review_time_ms), 0)::INT AS avg_review_time_ms,
  COUNT(CASE WHEN rv.status = 'completed' THEN 1 END) AS completed_reviews,
  COUNT(CASE WHEN rv.status = 'failed' THEN 1 END) AS failed_reviews,
  MAX(rv.created_at) AS last_review_at
FROM repositories r
LEFT JOIN reviews rv ON r.id = rv.repository_id
GROUP BY r.id, r.full_name;

-- ─── RLS Policies (Supabase) ─────────────────────────
ALTER TABLE installations ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

-- Only the CodeLens backend accesses these objects through the Data API.
REVOKE ALL ON installations, repositories, reviews, issues, repo_stats FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON installations, repositories, reviews, issues TO service_role;
GRANT SELECT ON repo_stats TO service_role;
GRANT USAGE ON SEQUENCE installations_id_seq, repositories_id_seq, reviews_id_seq, issues_id_seq TO service_role;

COMMIT;
