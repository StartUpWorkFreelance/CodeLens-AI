import { FileDiff, Issue, Rule } from '@ai-pr-reviewer/shared';
import { secretDetectionRule } from './rules/secret-detection';
import { debugStatementsRule } from './rules/debug-statements';
import { emptyCatchRule } from './rules/empty-catch';

// Registry of all available rules
const ALL_RULES: Rule[] = [
  secretDetectionRule,
  debugStatementsRule,
  emptyCatchRule,
  // TODO: Add remaining rules
  // largeFunctionRule,
  // missingTryCatchRule,
  // unusedImportsRule,
  // todoCommentsRule,
  // largeFileChangeRule,
  // sqlInjectionRule,
  // hardcodedUrlsRule,
];

/**
 * Get the language from a filename extension
 */
function getLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const langMap: Record<string, string> = {
    ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
    py: 'python', rb: 'ruby', go: 'go', rs: 'rust',
    java: 'java', cs: 'csharp', cpp: 'cpp', c: 'c',
    php: 'php', swift: 'swift', kt: 'kotlin',
  };
  return langMap[ext] ?? ext;
}

/**
 * Run all applicable rules against a file diff
 */
export function analyzeFile(file: FileDiff): Issue[] {
  const language = getLanguage(file.filename);
  const issues: Issue[] = [];

  for (const rule of ALL_RULES) {
    // Skip if rule doesn't apply to this language
    if (rule.languages.length > 0 && !rule.languages.includes(language)) {
      continue;
    }

    try {
      const ruleIssues = rule.check(file);
      issues.push(...ruleIssues);
    } catch (err) {
      console.error(`Rule "${rule.id}" threw an error on ${file.filename}:`, err);
    }
  }

  return issues;
}

/**
 * Run all rules against multiple file diffs
 */
export function analyzeFiles(files: FileDiff[]): Issue[] {
  const allIssues: Issue[] = [];

  for (const file of files) {
    // Skip removed files
    if (file.status === 'removed') continue;
    // Skip non-code files
    if (/\.(md|txt|json|yaml|yml|lock|png|jpg|svg)$/.test(file.filename)) continue;

    const fileIssues = analyzeFile(file);
    allIssues.push(...fileIssues);
  }

  return allIssues;
}

export { ALL_RULES };
export { secretDetectionRule } from './rules/secret-detection';
export { debugStatementsRule } from './rules/debug-statements';
export { emptyCatchRule } from './rules/empty-catch';
