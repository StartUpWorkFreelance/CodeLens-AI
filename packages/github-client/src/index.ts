import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';
import { FileDiff, Hunk, Change, Issue } from '@ai-pr-reviewer/shared';

// ─── Auth ────────────────────────────────────────────
export function createOctokitForInstallation(installationId: number): Octokit {
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: process.env.GITHUB_APP_ID!,
      privateKey: process.env.GITHUB_PRIVATE_KEY!,
      installationId,
    },
  });
}

// ─── Language Detection ──────────────────────────────
function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
    py: 'python', rb: 'ruby', go: 'go', rs: 'rust',
    java: 'java', cs: 'csharp', cpp: 'cpp', c: 'c',
    php: 'php', swift: 'swift', kt: 'kotlin', sh: 'bash',
  };
  return map[ext] ?? ext;
}

// ─── Diff Parser ─────────────────────────────────────
function parsePatch(patch: string | undefined): Hunk[] {
  if (!patch) return [];
  const hunks: Hunk[] = [];
  const lines = patch.split('\n');
  let currentHunk: Hunk | null = null;
  let lineNumber = 0;

  for (const line of lines) {
    // Match hunk header: @@ -a,b +c,d @@
    const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunkMatch) {
      if (currentHunk) hunks.push(currentHunk);
      lineNumber = parseInt(hunkMatch[1], 10);
      currentHunk = {
        startLine: lineNumber,
        endLine: lineNumber,
        content: '',
        changes: [],
      };
      continue;
    }

    if (!currentHunk) continue;

    const change: Change = {
      type: 'normal',
      lineNumber,
      content: line.substring(1), // Remove the +/-/space prefix
    };

    if (line.startsWith('+')) {
      change.type = 'add';
      change.lineNumber = lineNumber;
      currentHunk.changes.push(change);
      lineNumber++;
    } else if (line.startsWith('-')) {
      change.type = 'delete';
      change.lineNumber = lineNumber;
      currentHunk.changes.push(change);
      // Deleted lines don't increment the new-file line number
    } else {
      change.type = 'normal';
      change.lineNumber = lineNumber;
      currentHunk.changes.push(change);
      lineNumber++;
    }

    currentHunk.endLine = lineNumber;
    currentHunk.content += line + '\n';
  }

  if (currentHunk) hunks.push(currentHunk);
  return hunks;
}

/**
 * Fetch and parse PR file diffs from GitHub
 */
export async function fetchPRDiffs(
  octokit: Octokit,
  owner: string,
  repo: string,
  prNumber: number
): Promise<FileDiff[]> {
  const { data: files } = await octokit.pulls.listFiles({
    owner,
    repo,
    pull_number: prNumber,
    per_page: 100,
  });

  return files.map((file) => ({
    filename: file.filename,
    status: file.status as FileDiff['status'],
    language: detectLanguage(file.filename),
    additions: file.additions,
    deletions: file.deletions,
    patch: file.patch ?? '',
    hunks: parsePatch(file.patch),
  }));
}

// ─── Comment Posting ─────────────────────────────────

/** Format an issue into a PR comment body */
function formatComment(issue: Issue): string {
  const icons: Record<string, string> = {
    security: '🔴', bug: '🟡', style: '🔵', performance: '🟠',
  };
  const icon = icons[issue.type] || '⚪';
  const source = issue.source === 'ai' ? '🤖 AI' : '📏 Rule';

  let body = `${icon} **${issue.type.toUpperCase()}** | \`${issue.ruleId}\` | ${source}\n\n`;
  body += `${issue.message}\n`;
  if (issue.suggestion) {
    body += `\n**Suggestion**: ${issue.suggestion}\n`;
  }
  return body;
}

/** Hash an issue for deduplication */
function issueHash(issue: Issue): string {
  return `${issue.file}:${issue.line}:${issue.ruleId}`;
}

/**
 * Post review comments on a PR, with deduplication
 */
export async function postReviewComments(
  octokit: Octokit,
  owner: string,
  repo: string,
  prNumber: number,
  commitSha: string,
  issues: Issue[]
): Promise<void> {
  if (issues.length === 0) {
    // Post a positive review if no issues
    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number: prNumber,
      event: 'COMMENT',
      body: '✅ **AI PR Review**: No issues found. LGTM! 🎉',
    });
    return;
  }

  // Fetch existing comments for deduplication
  const { data: existingReviews } = await octokit.pulls.listReviews({
    owner, repo, pull_number: prNumber,
  });
  const existingBodies = new Set<string>();
  for (const review of existingReviews) {
    if (review.body) existingBodies.add(review.body);
  }

  // Deduplicate issues
  const seen = new Set<string>();
  const uniqueIssues = issues.filter((issue) => {
    const hash = issueHash(issue);
    if (seen.has(hash)) return false;
    seen.add(hash);
    return true;
  });

  // Build review comments
  const comments = uniqueIssues
    .filter((issue) => issue.line > 0)
    .map((issue) => ({
      path: issue.file,
      line: issue.line,
      body: formatComment(issue),
    }));

  // Summary stats
  const errors = uniqueIssues.filter(i => i.severity === 'error').length;
  const warnings = uniqueIssues.filter(i => i.severity === 'warning').length;
  const infos = uniqueIssues.filter(i => i.severity === 'info').length;

  const summary = [
    `🤖 **AI PR Review** — Found **${uniqueIssues.length}** issue(s)`,
    '',
    errors > 0 ? `🔴 ${errors} error(s)` : null,
    warnings > 0 ? `🟡 ${warnings} warning(s)` : null,
    infos > 0 ? `🔵 ${infos} info(s)` : null,
  ].filter(Boolean).join('\n');

  await octokit.pulls.createReview({
    owner,
    repo,
    pull_number: prNumber,
    commit_id: commitSha,
    event: 'COMMENT',
    body: summary,
    comments: comments.slice(0, 50), // GitHub limits to ~50 comments per review
  });
}
