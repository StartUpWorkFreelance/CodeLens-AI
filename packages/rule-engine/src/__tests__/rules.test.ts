import { describe, it, expect } from 'vitest';
import { secretDetectionRule } from '../src/rules/secret-detection';
import { FileDiff } from '@ai-pr-reviewer/shared';

describe('Secret Detection Rule', () => {
  it('should detect a hardcoded OpenAI key', () => {
    const file: FileDiff = {
      filename: 'src/config.ts',
      status: 'modified',
      language: 'typescript',
      additions: 1,
      deletions: 0,
      patch: '',
      hunks: [{
        startLine: 1,
        endLine: 1,
        content: '+const apiKey = "sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789";',
        changes: [{ type: 'add', lineNumber: 1, content: 'const apiKey = "sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789";' }]
      }]
    };

    const issues = secretDetectionRule.check(file);
    expect(issues.length).toBe(1);
    expect(issues[0].message).toContain('Potential Token detected');
  });

  it('should ignore process.env references', () => {
    const file: FileDiff = {
      filename: 'src/config.ts',
      status: 'modified',
      language: 'typescript',
      additions: 1,
      deletions: 0,
      patch: '',
      hunks: [{
        startLine: 1,
        endLine: 1,
        content: '+const apiKey = process.env.API_KEY;',
        changes: [{ type: 'add', lineNumber: 1, content: 'const apiKey = process.env.API_KEY;' }]
      }]
    };

    const issues = secretDetectionRule.check(file);
    expect(issues.length).toBe(0);
  });
});
