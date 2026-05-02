// Shared types for AI PR Reviewer

// ─── Diff Parser Types ───────────────────────────────
export interface Change {
  type: 'add' | 'delete' | 'normal';
  lineNumber: number;
  content: string;
}

export interface Hunk {
  startLine: number;
  endLine: number;
  content: string;
  changes: Change[];
}

export interface FileDiff {
  filename: string;
  status: 'added' | 'modified' | 'removed' | 'renamed';
  language: string;
  additions: number;
  deletions: number;
  patch: string;
  hunks: Hunk[];
}

// ─── Rule Engine Types ───────────────────────────────
export type Severity = 'error' | 'warning' | 'info';
export type IssueCategory = 'bug' | 'security' | 'style' | 'performance';
export type IssueSource = 'rule_engine' | 'ai';

export interface Issue {
  ruleId: string;
  type: IssueCategory;
  severity: Severity;
  file: string;
  line: number;
  message: string;
  suggestion?: string;
  source: IssueSource;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  category: IssueCategory;
  languages: string[]; // empty = all languages
  check(file: FileDiff): Issue[];
}

// ─── Review Types ────────────────────────────────────
export interface ReviewRequest {
  installationId: number;
  repoFullName: string;
  repoId: number;
  prNumber: number;
  headSha: string;
  baseSha: string;
}

export interface ReviewResult {
  prNumber: number;
  repoFullName: string;
  issues: Issue[];
  reviewTimeMs: number;
  filesAnalyzed: number;
  rulesApplied: number;
  aiUsed: boolean;
}

// ─── Database Models ─────────────────────────────────
export interface Installation {
  id: number;
  githubInstallationId: number;
  accountLogin: string;
  accountType: 'User' | 'Organization';
  createdAt: Date;
}

export interface Repository {
  id: number;
  installationId: number;
  githubRepoId: number;
  fullName: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Review {
  id: number;
  repositoryId: number;
  prNumber: number;
  prTitle: string;
  headSha: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  issuesFound: number;
  reviewTimeMs: number;
  createdAt: Date;
}
