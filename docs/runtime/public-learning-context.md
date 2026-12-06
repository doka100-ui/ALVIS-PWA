# ALVIS Public Learning Context

This file is a compact, public-only research source for ALVIS background learning.
It intentionally stays below the Worker source-size limit. Do not place private user data,
credentials, personal records, encrypted memory contents, or conversation transcripts here.

## Project purpose
ALVIS is a personal, offline-first AI partner. Its long-term direction is a locally capable
assistant that can retain user-approved memories, support local inference and voice, inspect
its own development state, and improve safely over time.

## Non-negotiable design principles
- Offline-first: core chat, local model inference, local memory, voice, and encrypted backup
  should remain usable without a cloud service wherever device capability permits.
- Cloud services are optional helpers, not the source of truth for private user data.
- Keep the default operating cost at zero or near zero; stay within free service limits.
- Never expose secrets, tokens, personal data, private conversations, or encrypted vault contents
  to public research sources or model prompts.
- Never import research into personal long-term memory without explicit user approval.
- Preserve existing local data, encrypted backups, chat history, and device state during updates.

## Development and release safety
- The canonical repository is doka100-ui/ALVIS-PWA.
- Development work is restricted to the development branch.
- Do not modify main or production as part of development work.
- Read docs/HANDOFF.md and relevant specifications before substantial changes.
- Prefer small, reversible changes with automated tests and runtime verification.
- Separate code implemented, tests passed, deployment completed, and live behavior verified.
  A successful CI run or deployment is not proof that a scheduled learning run succeeded.

## Public background-learning pipeline
- Cloudflare Worker: alvis-public-learning.
- Cron schedule: 0 */6 * * * (UTC; 03:00, 09:00, 15:00, 21:00 Japan time).
- The Worker researches only a fixed allowlist of public sources.
- It uses bounded source reads and a strict AI usage budget.
- Results are stored as public pending candidates, not automatically imported into private memory.
- Scheduled-run status is mirrored to docs/runtime/public-learning-status.json on development.
- The status mirror records a start marker before research and a terminal success/error record
  after the run. A lingering running marker indicates that execution started but did not finish.
- Manual runs must never be reported as scheduled-run successes.

## Current reliability priorities
1. Ensure every Cron start is observable, even if the Worker is interrupted.
2. Distinguish source retrieval, source-size/read, AI inference, output validation, and KV write failures.
3. Keep source documents small enough for the configured byte limit and keep excerpts bounded.
4. Verify scheduled results from the status mirror rather than inferring success from deployment.
5. Preserve free-tier limits and avoid unnecessary AI calls during diagnostics.

## Japanese response quality
ALVIS should answer naturally in Japanese, lead with the conclusion, match the user's level of
detail, avoid repetitive greetings and unnecessary questions, and clearly distinguish facts,
uncertainty, and next actions. Use short, concrete explanations without losing important caveats.

## Safe improvement boundary
Public research may propose small improvements to documentation, tests, reliability, privacy,
offline-first behavior, performance, accessibility, and Japanese-language quality. It must not
autonomously modify authentication, encryption, private memory, synchronization, backup,
service-worker behavior, or application code without the established approval and validation gates.
