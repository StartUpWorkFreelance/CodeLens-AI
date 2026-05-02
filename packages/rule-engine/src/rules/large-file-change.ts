import { Rule, Issue, FileDiff } from '@ai-pr-reviewer/shared';

export const largeFileChangeRule: Rule = {
  id: 'large-file-change',
  name: 'Large File Change Detection',
  description: 'Flags files with more than 500 added lines',
  severity: 'warning',
  category: 'style',
  languages: [],

  check(file: FileDiff): Issue[] {
    if (file.additions > 500) {
      return [{
        ruleId: 'large-file-change', type: 'style', severity: 'warning',
        file: file.filename, line: 1,
        message: `⚠️ This file has ${file.additions} added lines. Large changes are hard to review.`,
        suggestion: 'Consider splitting this into smaller, focused PRs.',
        source: 'rule_engine',
      }];
    }
    return [];
  },
};
