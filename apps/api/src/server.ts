import 'dotenv/config';
import express, { Application } from 'express';
import crypto from 'crypto';
import { ReviewRequest } from '@ai-pr-reviewer/shared';
import { processReview } from './workers/review-worker';

const app: Application = express();
const PORT = process.env.PORT || 3001;

// ─── Queue (in-memory for MVP, swap to Upstash later) ─
const reviewQueue: ReviewRequest[] = [];
let processing = false;

async function drainQueue() {
  if (processing) return;
  processing = true;
  while (reviewQueue.length > 0) {
    const job = reviewQueue.shift()!;
    try {
      await processReview(job);
    } catch (err) {
      console.error('Job failed:', err);
    }
  }
  processing = false;
}

// ─── Middleware ───────────────────────────────────────
app.use('/api/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// CORS for dashboard
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// ─── Webhook Signature Verification ──────────────────
function verifySignature(payload: Buffer, signature: string | undefined): boolean {
  if (!signature) return false;
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) { console.warn('⚠️ GITHUB_WEBHOOK_SECRET not set, skipping verification'); return true; }
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');
  try { return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature)); }
  catch { return false; }
}

// ─── Webhook Endpoint ────────────────────────────────
app.post('/api/webhook', async (req, res) => {
  const signature = req.headers['x-hub-signature-256'] as string;
  if (!verifySignature(req.body, signature)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.headers['x-github-event'] as string;
  const payload = JSON.parse(req.body.toString());

  if (event === 'pull_request') {
    const { action } = payload;
    if (action === 'opened' || action === 'synchronize') {
      const job: ReviewRequest = {
        installationId: payload.installation.id,
        repoFullName: payload.repository.full_name,
        repoId: payload.repository.id,
        prNumber: payload.pull_request.number,
        headSha: payload.pull_request.head.sha,
        baseSha: payload.pull_request.base.sha,
      };
      console.log(`📥 PR #${job.prNumber} ${action} on ${job.repoFullName}`);
      reviewQueue.push(job);
      drainQueue(); // Process async
      return res.status(202).json({ queued: true, prNumber: job.prNumber });
    }
  }

  if (event === 'installation') {
    const { action, installation } = payload;
    console.log(`📦 App ${action} for ${installation.account.login}`);
    
    if (action === 'created') {
      const { createInstallation } = await import('@ai-pr-reviewer/database');
      await createInstallation({
        githubInstallationId: installation.id,
        accountLogin: installation.account.login,
        accountType: installation.account.type,
      });
    }
  }

  res.status(200).json({ received: true });
});

// ─── Health Check ────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', queueLength: reviewQueue.length, timestamp: new Date().toISOString() });
});

// ─── Dashboard API ───────────────────────────────────
app.get('/api/stats', async (_req, res) => {
  // TODO: fetch from Supabase
  res.json({
    totalReviews: 0, totalIssues: 0,
    avgReviewTimeMs: 0, activeRepos: 0,
  });
});

app.get('/api/repos', async (_req, res) => { res.json({ repos: [] }); });
app.get('/api/repos/:owner/:repo/reviews', async (_req, res) => { res.json({ reviews: [] }); });
app.get('/api/reviews/:id', async (req, res) => { res.json({ review: null }); });

// ─── Start Server ────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 AI PR Reviewer API running on http://localhost:${PORT}`);
});

export default app;
