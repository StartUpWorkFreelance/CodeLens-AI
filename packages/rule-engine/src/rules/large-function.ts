import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const largeFunctionRule: Rule = {
  id: 'large-function',
  name: 'Large Function Detection',
  description: 'Detects functions exceeding 200 lines',
  severity: 'warning',
  category: 'style',
  languages: ['javascript', 'typescript', 'jsx', 'tsx'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    const addedLines = file.hunks.flatMap(h => h.changes.filter(c => c.type === 'add'));
    let braceDepth = 0;
    let funcStart: { line: number; name: string } | null = null;

    const funcPattern = /(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(|(\w+)\s*(?::\s*\w+)?\s*\(.*\)\s*(?::\s*\w+)?\s*\{)/;

    for (const change of addedLines) {
      const match = change.content.match(funcPattern);
      if (match && !funcStart) {
        funcStart = { line: change.lineNumber, name: match[1] || match[2] || match[3] || 'anonymous' };
      }
      braceDepth += (change.content.match(/\{/g) || []).length;
      braceDepth -= (change.content.match(/\}/g) || []).length;

      if (funcStart && braceDepth === 0) {
        const length = change.lineNumber - funcStart.line;
        if (length > 200) {
          issues.push({
            ruleId: 'large-function', type: 'style', severity: 'warning',
            file: file.filename, line: funcStart.line,
            message: `⚠️ Function "${funcStart.name}" is ${length} lines long (limit: 200).`,
            suggestion: 'Break this function into smaller, focused helper functions.',
            source: 'rule_engine',
          });
        }
        funcStart = null;
      }
    }
    return issues;
  },
};
