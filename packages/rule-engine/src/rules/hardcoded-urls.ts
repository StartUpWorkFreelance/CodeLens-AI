import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const hardcodedUrlsRule: Rule = {
  id: 'hardcoded-urls',
  name: 'Hardcoded URLs/IPs Detection',
  description: 'Detects hardcoded URLs and IP addresses in code',
  severity: 'warning',
  category: 'security',
  languages: [],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    // Skip config and env files
    if (/\.(env|config|json|yaml|yml|toml)/.test(file.filename)) return [];
    if (file.filename.includes('README') || file.filename.includes('docs/')) return [];

    const patterns = [
      { pattern: /https?:\/\/(?!localhost|127\.0\.0\.1|example\.com|placeholder)[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/, label: 'Hardcoded URL' },
      { pattern: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b(?!.*(?:0\.0\.0\.0|127\.0\.0\.1|255\.255))/, label: 'Hardcoded IP address' },
    ];

    for (const hunk of file.hunks) {
      for (const change of hunk.changes) {
        if (change.type !== 'add') continue;
        // Skip comments
        const trimmed = change.content.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('*')) continue;

        for (const { pattern, label } of patterns) {
          if (pattern.test(change.content)) {
            issues.push({
              ruleId: 'hardcoded-urls', type: 'security', severity: 'warning',
              file: file.filename, line: change.lineNumber,
              message: `⚠️ ${label} detected in code.`,
              suggestion: 'Use environment variables or configuration files for URLs and endpoints.',
              source: 'rule_engine',
            });
            break;
          }
        }
      }
    }
    return issues;
  },
};
