import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

/**
 * Rule: Detect empty catch blocks that swallow errors
 * Category: Bug | Severity: Warning
 */
export const emptyCatchRule: Rule = {
  id: 'no-empty-catch',
  name: 'Empty Catch Block Detection',
  description: 'Detects empty catch blocks that silently swallow errors',
  severity: 'warning',
  category: 'bug',
  languages: ['javascript', 'typescript', 'jsx', 'tsx', 'java', 'csharp'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];

    for (const hunk of file.hunks) {
      const addedLines = hunk.changes.filter(c => c.type === 'add');

      for (let i = 0; i < addedLines.length; i++) {
        const line = addedLines[i].content;

        // Match: catch (e) { } or catch { }
        if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(line)) {
          issues.push({
            ruleId: 'no-empty-catch',
            type: 'bug',
            severity: 'warning',
            file: file.filename,
            line: addedLines[i].lineNumber,
            message: '⚠️ Empty catch block — errors are silently swallowed.',
            suggestion: 'At minimum, log the error. Consider re-throwing or handling gracefully.',
            source: 'rule_engine',
          });
        }

        // Multi-line empty catch: catch (...) {\n}
        if (/catch\s*\([^)]*\)\s*\{\s*$/.test(line.trim())) {
          const nextLine = addedLines[i + 1]?.content?.trim();
          if (nextLine === '}') {
            issues.push({
              ruleId: 'no-empty-catch',
              type: 'bug',
              severity: 'warning',
              file: file.filename,
              line: addedLines[i].lineNumber,
              message: '⚠️ Empty catch block — errors are silently swallowed.',
              suggestion: 'At minimum, log the error. Consider re-throwing or handling gracefully.',
              source: 'rule_engine',
            });
          }
        }
      }
    }

    return issues;
  },
};
