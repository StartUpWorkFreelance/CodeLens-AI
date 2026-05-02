import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const missingTryCatchRule: Rule = {
  id: 'missing-try-catch',
  name: 'Missing Try/Catch in Async',
  description: 'Detects async functions without error handling',
  severity: 'warning',
  category: 'bug',
  languages: ['javascript', 'typescript', 'jsx', 'tsx'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    const addedLines = file.hunks.flatMap(h => h.changes.filter(c => c.type === 'add'));

    for (let i = 0; i < addedLines.length; i++) {
      const line = addedLines[i].content;
      // Match async function declarations
      if (/async\s+(?:function\s+\w+|\(\w*\)|[\w]+\s*=>)/.test(line) || /async\s+\w+\s*\(/.test(line)) {
        // Look ahead up to 30 lines for a try block
        let hasTryCatch = false;
        let braceDepth = 0;
        let started = false;
        for (let j = i; j < Math.min(i + 50, addedLines.length); j++) {
          const content = addedLines[j].content;
          if (content.includes('{')) { started = true; braceDepth += (content.match(/\{/g) || []).length; }
          braceDepth -= (content.match(/\}/g) || []).length;
          if (/\btry\s*\{/.test(content) || /\.catch\s*\(/.test(content)) { hasTryCatch = true; break; }
          if (started && braceDepth <= 0) break;
        }

        if (!hasTryCatch && addedLines.slice(i, i + 5).some(l => /await\s/.test(l.content))) {
          issues.push({
            ruleId: 'missing-try-catch', type: 'bug', severity: 'warning',
            file: file.filename, line: addedLines[i].lineNumber,
            message: '⚠️ Async function with `await` but no try/catch or .catch() error handling.',
            suggestion: 'Wrap await calls in try/catch or chain a .catch() handler.',
            source: 'rule_engine',
          });
        }
      }
    }
    return issues;
  },
};
