import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

/**
 * Rule: Detect hardcoded secrets, API keys, tokens, and passwords
 * Category: Security | Severity: Error
 */
export const secretDetectionRule: Rule = {
  id: 'secret-detection',
  name: 'Hardcoded Secret Detection',
  description: 'Detects hardcoded API keys, tokens, passwords, and other secrets',
  severity: 'error',
  category: 'security',
  languages: [], // all languages

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];

    const SECRET_PATTERNS: { pattern: RegExp; label: string }[] = [
      { pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"][A-Za-z0-9]{16,}/i, label: 'API key' },
      { pattern: /(?:secret|password|passwd|pwd)\s*[:=]\s*['"][^'"]{8,}/i, label: 'Password/Secret' },
      { pattern: /(?:token)\s*[:=]\s*['"][A-Za-z0-9_\-]{20,}/i, label: 'Token' },
      { pattern: /AKIA[0-9A-Z]{16}/, label: 'AWS Access Key' },
      { pattern: /ghp_[A-Za-z0-9]{36}/, label: 'GitHub Personal Access Token' },
      { pattern: /gho_[A-Za-z0-9]{36}/, label: 'GitHub OAuth Token' },
      { pattern: /sk-[A-Za-z0-9]{48}/, label: 'OpenAI API Key' },
      { pattern: /sk_live_[A-Za-z0-9]{24,}/, label: 'Stripe Secret Key' },
      { pattern: /-----BEGIN (?:RSA )?PRIVATE KEY-----/, label: 'Private Key' },
      { pattern: /xox[bpras]-[A-Za-z0-9-]{10,}/, label: 'Slack Token' },
    ];

    // Skip common false-positive files
    const IGNORE_FILES = ['.env.example', '.env.sample', 'package-lock.json', 'yarn.lock'];
    if (IGNORE_FILES.some(f => file.filename.endsWith(f))) return issues;

    for (const hunk of file.hunks) {
      for (const change of hunk.changes) {
        // Only check added lines
        if (change.type !== 'add') continue;

        for (const { pattern, label } of SECRET_PATTERNS) {
          if (pattern.test(change.content)) {
            // Skip if it's a variable reference (e.g., process.env.X)
            if (/process\.env\.|os\.environ|ENV\[/.test(change.content)) continue;

            issues.push({
              ruleId: 'secret-detection',
              type: 'security',
              severity: 'error',
              file: file.filename,
              line: change.lineNumber,
              message: `🔴 Potential ${label} detected. Never commit secrets to source code.`,
              suggestion: 'Use environment variables or a secrets manager instead.',
              source: 'rule_engine',
            });
            break; // One issue per line
          }
        }
      }
    }

    return issues;
  },
};
