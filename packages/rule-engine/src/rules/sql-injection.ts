import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const sqlInjectionRule: Rule = {
  id: 'sql-injection',
  name: 'SQL Injection Pattern Detection',
  description: 'Detects potential SQL injection via string concatenation',
  severity: 'error',
  category: 'security',
  languages: ['javascript', 'typescript', 'jsx', 'tsx', 'python', 'php', 'ruby'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    const patterns = [
      { pattern: /(?:SELECT|INSERT|UPDATE|DELETE|DROP)\s+.*\$\{/, label: 'Template literal in SQL query' },
      { pattern: /(?:SELECT|INSERT|UPDATE|DELETE|DROP)\s+.*["']\s*\+\s*\w/, label: 'String concatenation in SQL query' },
      { pattern: /query\s*\(\s*['"`].*\$\{/, label: 'Interpolated variable in .query() call' },
      { pattern: /execute\s*\(\s*['"`].*\+/, label: 'String concatenation in .execute() call' },
      { pattern: /f["'](?:SELECT|INSERT|UPDATE|DELETE)/, label: 'Python f-string in SQL query' },
    ];

    for (const hunk of file.hunks) {
      for (const change of hunk.changes) {
        if (change.type !== 'add') continue;
        for (const { pattern, label } of patterns) {
          if (pattern.test(change.content)) {
            issues.push({
              ruleId: 'sql-injection', type: 'security', severity: 'error',
              file: file.filename, line: change.lineNumber,
              message: `🔴 Potential SQL injection: ${label}.`,
              suggestion: 'Use parameterized queries or prepared statements instead.',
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
