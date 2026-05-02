import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Installation, Repository, Review, Issue } from '@ai-pr-reviewer/shared';

let supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (supabase) return supabase;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
  }

  supabase = createClient(url, key);
  return supabase;
}

// ─── Database Helpers ───────────────────────────────

export async function getInstallationByGithubId(githubInstallationId: number) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('installations')
    .select('*')
    .eq('github_installation_id', githubInstallationId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createInstallation(installation: Omit<Installation, 'id' | 'createdAt'>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('installations')
    .insert([
      {
        github_installation_id: installation.githubInstallationId,
        account_login: installation.accountLogin,
        account_type: installation.accountType,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getRepoByGithubId(githubRepoId: number) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('repositories')
    .select('*')
    .eq('github_repo_id', githubRepoId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createRepo(repo: Omit<Repository, 'id' | 'createdAt'>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('repositories')
    .insert([
      {
        installation_id: repo.installationId,
        github_repo_id: repo.githubRepoId,
        full_name: repo.fullName,
        is_active: repo.isActive,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createReview(review: Omit<Review, 'id' | 'createdAt'>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('reviews')
    .insert([
      {
        repository_id: review.repositoryId,
        pr_number: review.prNumber,
        pr_title: review.prTitle,
        head_sha: review.headSha,
        status: review.status,
        issues_found: review.issuesFound,
        review_time_ms: review.reviewTimeMs,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateReviewStatus(id: number, updates: Partial<Review>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('reviews')
    .update({
      status: updates.status,
      issues_found: updates.issuesFound,
      review_time_ms: updates.reviewTimeMs,
      completed_at: updates.status === 'completed' ? new Date().toISOString() : undefined,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createIssues(issues: Omit<Issue, 'id' | 'createdAt'>[]) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('issues')
    .insert(
      issues.map((i) => ({
        review_id: (i as any).reviewId,
        rule_id: i.ruleId,
        severity: i.severity,
        category: i.type,
        file_path: i.file,
        line_number: i.line,
        message: i.message,
        suggestion: i.suggestion,
        source: i.source,
      }))
    );

  if (error) throw error;
  return data;
}
