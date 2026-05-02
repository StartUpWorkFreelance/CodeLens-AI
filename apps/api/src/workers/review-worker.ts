import { ReviewRequest } from '@ai-pr-reviewer/shared';
import { createOctokitForInstallation, fetchPRDiffs, postReviewComments } from '@ai-pr-reviewer/github-client';
import { analyzeFiles } from '@ai-pr-reviewer/rule-engine';
import { reviewFilesWithAI } from '@ai-pr-reviewer/ai-reviewer';
import { getRepoByGithubId, createRepo, createReview, updateReviewStatus, createIssues, getInstallationByGithubId } from '@ai-pr-reviewer/database';

export async function processReview(job: ReviewRequest): Promise<void> {
  const startTime = Date.now();
  const [owner, repoName] = job.repoFullName.split('/');

  console.log(`🔍 Starting review: ${job.repoFullName}#${job.prNumber}`);

  let reviewId: number | null = null;

  try {
    // 1. Get or create repository in DB
    let repo = await getRepoByGithubId(job.repoId);
    if (!repo) {
      const installation = await getInstallationByGithubId(job.installationId);
      if (!installation) {
        console.error(`❌ Installation ${job.installationId} not found in DB`);
        return;
      }
      repo = await createRepo({
        installationId: installation.id,
        githubRepoId: job.repoId,
        fullName: job.repoFullName,
        isActive: true,
      });
    }

    // 2. Create pending review record
    const reviewRecord = await createReview({
      repositoryId: repo.id,
      prNumber: job.prNumber,
      prTitle: `PR #${job.prNumber}`, // Octokit can fetch real title if needed
      headSha: job.headSha,
      status: 'processing',
      issuesFound: 0,
      reviewTimeMs: 0,
    });
    reviewId = reviewRecord.id;

    // 3. Create authenticated GitHub client
    const octokit = createOctokitForInstallation(job.installationId);

    // 4. Fetch PR file diffs
    const files = await fetchPRDiffs(octokit, owner, repoName, job.prNumber);
    console.log(`  📁 ${files.length} files changed`);

    // 5. Run rule engine
    const ruleIssues = analyzeFiles(files);
    console.log(`  📏 Rule engine found ${ruleIssues.length} issues`);

    // 6. Run AI review
    let aiIssues: any[] = [];
    try {
      aiIssues = await reviewFilesWithAI(files);
      console.log(`  🤖 AI found ${aiIssues.length} issues`);
    } catch (err) {
      console.warn('  ⚠️ AI review failed, continuing with rule-only results:', err);
    }

    const allIssues = [...ruleIssues, ...aiIssues];

    // 7. Post review comments on PR
    await postReviewComments(octokit, owner, repoName, job.prNumber, job.headSha, allIssues);

    const duration = Date.now() - startTime;

    // 8. Update review status and save issues
    if (reviewId !== null) {
      await updateReviewStatus(reviewId, {
        status: 'completed',
        issues_found: allIssues.length,
        review_time_ms: duration,
      });

      if (allIssues.length > 0) {
        await createIssues(allIssues.map(i => ({ ...i, reviewId: reviewId as number })));
      }
    }

    console.log(`✅ Review complete: ${allIssues.length} issues in ${duration}ms`);

  } catch (err) {
    const duration = Date.now() - startTime;
    console.error(`❌ Review failed after ${duration}ms:`, err);
    
    if (reviewId) {
      await updateReviewStatus(reviewId, {
        status: 'failed',
        reviewTimeMs: duration,
      });
    }
    throw err;
  }
}
