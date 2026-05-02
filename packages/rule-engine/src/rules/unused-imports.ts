import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const unusedImportsRule: Rule = {
  id: 'unused-imports',
  name: 'Unused Import Detection',
  description: 'Detects imports that are not referenced in the changed code (heuristic)',
  severity: 'info',
  category: 'style',
  languages: ['javascript', 'typescript', 'jsx', 'tsx'],

  check(file: FileDiff): Issue[] {
    const issues: Issue[] = [];
    const addedLines = file.hunks.flatMap(h => h.changes.filter(c => c.type === 'add'));
    if (addedLines.length < 3) return issues;

    // Collect all new import identifiers
    const imports: { name: string; line: number }[] = [];
    const codeLines: string[] = [];

    for (const change of addedLines) {
      const content = change.content;
      // Match: import { X, Y } from '...' or import X from '...'
      const namedMatch = content.match(/import\s+\{([^}]+)\}/);
      if (namedMatch) {
        const names = namedMatch[1].split(',').map(n => n.trim().split(/\s+as\s+/).pop()!.trim());
        names.forEach(name => { if (name) imports.push({ name, line: change.lineNumber }); });
      }
      const defaultMatch = content.match(/import\s+(\w+)\s+from/);
      if (defaultMatch && !content.includes('{')) {
        imports.push({ name: defaultMatch[1], line: change.lineNumber });
      }
      // Collect non-import lines as "code"
      if (!content.match(/^\s*import\s/)) {
        codeLines.push(content);
      }
    }

    const codeText = codeLines.join('\n');

    for (const imp of imports) {
      // Simple heuristic: check if the identifier appears in non-import code
      const regex = new RegExp(`\\b${imp.name}\\b`);
      if (!regex.test(codeText)) {
        issues.push({
          ruleId: 'unused-imports', type: 'style', severity: 'info',
          file: file.filename, line: imp.line,
          message: `ℹ️ Import "${imp.name}" may be unused in the changed code.`,
          suggestion: 'Remove unused imports to keep the code clean.',
          source: 'rule_engine',
        });
      }
    }
    return issues;
  },
};
