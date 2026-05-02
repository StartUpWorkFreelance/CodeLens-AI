import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const todoCommentsRule: Rule = {
  id: 'todo-comments',
  name: 'TODO/FIXME Detection',
  description: 'Flags new TODO, FIXME, HACK, and XXX comments',
  severity: 'info',
  category: 'style',
  languages: [],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    const pattern = /\b(TODO|FIXME|HACK|XXX|BUG)\b[:\s]*(.*)/i;

    for (const hunk of file.hunks) {
      for (const change of hunk.changes) {
        if (change.type !== 'add') continue;
        const match = change.content.match(pattern);
        if (match) {
          issues.push({
            ruleId: 'todo-comments', type: 'style', severity: 'info',
            file: file.filename, line: change.lineNumber,
            message: `ℹ️ New ${match[1].toUpperCase()} comment: "${match[2]?.trim() || '(no description)'}"`,
            suggestion: 'Consider creating a tracked issue for this before merging.',
            source: 'rule_engine',
          });
        }
      }
    }
    return issues;
  },
};
