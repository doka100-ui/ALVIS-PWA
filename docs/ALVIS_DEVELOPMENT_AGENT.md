# ALVIS Development Agent

## Purpose
ALVIS chat can request a bounded code-improvement proposal without relying on ChatGPT. The isolated Cloudflare Worker uses Workers AI to prepare a change and opens a **draft pull request** against `development`.

## Initial safety boundary
- Only `development` is used as the base branch.
- Initially permitted: update an existing `docs/*.md` file or create a new `tests/*.test.mjs` / `tests/*.spec.mjs` file.
- No application HTML/JS, Worker, deployment, authentication, encryption, sync, memory, or backup changes.
- No deletes, direct commits to development, automatic merge, or production deployment.
- Existing CI must run; a person reviews and merges the draft PR.
- Task text is capped at 1,200 characters. Conversation history, long-term memories, photos, and credentials are not sent.

## Worker secrets
Configure these as Cloudflare Worker secrets, never in source control:
- `ALVI_AGENT_API_KEY`: a randomly generated high-entropy key used by the ALVIS client.
- `GITHUB_TOKEN`: fine-grained token restricted to `doka100-ui/ALVIS-PWA`, with Contents read/write and Pull requests read/write. Do not grant Actions, Administration, Secrets, or other repository access.

The deploy workflow requires the same secret names as GitHub Actions secrets:
- `ALVI_AGENT_API_KEY`
- `ALVI_AGENT_GITHUB_TOKEN`
and existing `CLOUDFLARE_AUTONOMY_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

The frontend must store the API key only in ALVIS's encrypted local settings and call the Worker over HTTPS. Never put the GitHub token in the frontend.

## Cost controls
No Cron trigger is configured. Each AI call is initiated by a user request. One request makes one bounded Workers AI call and creates at most one draft PR. Cloudflare's account-level free quotas remain the hard ceiling; no paid plan or payment method is required.
