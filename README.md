# CodeLens AI — PR Review Assistant

> 🤖 Auto-reviews GitHub pull requests — catches bugs, style issues, and security holes before human review.

## Architecture

```
ai-pr-reviewer/
├── apps/
│   ├── api/           # Express webhook server + REST API
│   └── web/           # Next.js premium dashboard
├── packages/
│   ├── rule-engine/   # 10 static analysis rules
│   ├── ai-reviewer/   # LLM integration (Groq + Ollama)
│   ├── github-client/ # GitHub API wrapper
│   ├── database/      # Supabase/PostgreSQL client
│   └── shared/        # Shared types & utilities
```

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in:
- `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`
- `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
- `GROQ_API_KEY`

### 3. Run Development Servers
```bash
pnpm dev
```
- Dashboard: http://localhost:3000
- API Server: http://localhost:3001

## Features

- **10 Built-in Rules**: Detects secrets, SQL injection, large functions, debug code, and more.
- **AI Review Layer**: Uses Groq (Llama 3.1) as primary and Ollama as fallback for deep logic analysis.
- **GitHub Integration**: Full webhook support, diff parsing, and inline PR comments.
- **Premium Dashboard**: View your repositories, review history, and issue analytics in a sleek dark-mode interface.
- **Zero-Cost MVP**: Designed to run entirely on free tiers (Supabase, Groq, Vercel/Render).

## Testing

Run the rule engine tests:
```bash
./run-tests.sh
```

## License
MIT
