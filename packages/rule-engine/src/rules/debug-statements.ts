import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

/**
 * Rule: Detect console.log, console.debug, and other debug statements
 * Category: Style | Severity: Warning
 */
export const debugStatementsRule: Rule = {
  id: 'no-debug-statements',
  name: 'Debug Statement Detection',
  description: 'Detects console.log, debugger, and other debug statements left in code',
  severity: 'warning',
  category: 'style',
  languages: ['javascript', 'typescript', 'jsx', 'tsx'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];

    const DEBUG_PATTERNS: { pattern: RegExp; label: string }[] = [
      { pattern: /\bconsole\.(log|debug|info|warn|error|trace|dir)\s*\(/, label: 'console statement' },
      { pattern: /\bdebugger\b/, label: 'debugger statement' },
      { pattern: /\balert\s*\(/, label: 'alert() call' },
      { pattern: /\bprint\s*\(.*\)\s*;?\s*\/\/\s*debug/i, label: 'debug print' },
    ];

    // Skip test files — debug statements are fine there
    if (/\.(test|spec|e2e)\.(ts|js|tsx|jsx)$/.test(file.filename)) return issues;
    if (file.filename.includes('__tests__')) return issues;

    for (const hunk of file.hunks) {
      for (const change of hunk.changes) {
        if (change.type !== 'add') continue;

        // Skip if the line is commented out
        const trimmed = change.content.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue;

        for (const { pattern, label } of DEBUG_PATTERNS) {
          if (pattern.test(change.content)) {
            issues.push({
              ruleId: 'no-debug-statements',
              type: 'style',
              severity: 'warning',
              file: file.filename,
              line: change.lineNumber,
              message: `⚠️ ${label} detected. Remove before merging.`,
              suggestion: 'Use a proper logging library (e.g., winston, pino) for production logging.',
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
