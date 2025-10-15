# GitHub Repo Backup Tool

A production-ready Node.js web app to back up your GitHub repositories (public/private) to AWS S3, with a minimalist dashboard and ban-proof access.

## Features
- GitHub OAuth (Passport.js)
- List all repos (Octokit)
- Backup as ZIP or git mirror
- Store backups in AWS S3 (per-user)
- Ban-proof: access backups even if GitHub is banned
- Schedule weekly backups (node-cron)
- Minimalist dark dashboard (vanilla JS + Bootstrap)
- Secure: JWT, HTTPS, error handling, logging
- Queue large jobs (BullMQ)
- Jest tests for auth/backup

## Setup
1. **GitHub App**: Register at https://github.com/settings/developers, set callback to `/auth/callback`.
2. **MongoDB Atlas**: Create a cluster, get connection string.
3. **AWS S3**: Create a bucket, get access keys.
4. Copy `.env.example` to `.env` and fill in values.
5. `npm install`
6. `npm run dev` (or `npm start` for prod)
7. Visit `http://localhost:3000`

## Test Ban-Proof
- Delete your GitHub repo/account.
- Log in with JWT (no GitHub needed).
- Download old backups from dashboard.

## Deploy
- Heroku: Add config vars, deploy, set buildpack for Node.js.
- Vercel: Use custom server, set env vars.

## GDPR
Backups stored securely; delete anytime. GDPR compliant.
