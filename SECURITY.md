# Security policy

## Reporting a vulnerability

Write privately to **contact@hafeed.tech**. Do not include real credentials, session exports or private documents. Provide a description, affected version and reproduction steps with synthetic data. Avoid public issues for unpatched vulnerabilities.

## Public repository

Keep keys, local paths, private email addresses, `.env` files, Cloudflare `.dev.vars`, local settings, browser captures, model transcripts and exported editions outside the repository. Never put private files under `apps/web/public/`. Vite normally copies that folder into the build, including Git-ignored files. This project checks the asset names before startup and builds, disables client environment injection and serves fonts and illustrations locally.

Install [Gitleaks 8.30.1](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) and [committed](https://github.com/crate-ci/committed). The development container includes both. On macOS, Homebrew provides `gitleaks`. After `pnpm install`, run the following from the root.

```sh
pnpm exec lefthook install
pnpm secrets
bash scripts/test-secrets.sh
```

- Lefthook scans staged changes and commit messages before a commit, then the history of outgoing refs before a push. Missing tools and failed scans block the operation. Keep the existing identity and Conventional Commits checks enabled.
- `pnpm secrets` checks all locally available Git history, messages, the index and non-ignored working files. The project extends Gitleaks defaults with model credential, exported journal, private filename and local directory patterns. The scanner redacts findings. Run `gitleaks git --staged --pre-commit --redact=100 --verbose` privately to locate a staged finding. Do not publish console output or reports.
- Review `git status --short` and `git diff --cached` locally before committing. Ignoring a file does not untrack it or erase past revisions. Pattern matching cannot detect every secret, private document or image metadata. Do not disable hooks or add broad exceptions for test credentials.
- The GitHub Actions workflow uses read-only repository permissions and scans on pushes and pull requests. It runs **after** GitHub receives the content. Repository administrators should also enable [GitHub secret scanning and push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) and require the Gitleaks check on the protected branch.

If a real credential was exposed, revoke or rotate it immediately at the issuer. Inspect access logs, remove the value from working files and coordinate any history cleanup with the maintainers. Deleting a file or rewriting history cannot remove copies already obtained by others. Follow [GitHub’s incident guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

## Application boundary

The site runs in the browser. The key field is volatile, separate from the edition schema and redacted in application messages. Client-side code, browser extensions and a compromised device can still access a key in memory. Prefer local models. Both [OpenAI](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) and [Anthropic](https://platform.claude.com/docs/en/manage-claude/authentication) advise against embedding API credentials in browser apps. Never bundle a shared provider key. Review the browser-to-provider design again before public deployment.

A [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) limits fonts and images to the site, and scripts to the site and the audience tracker. That tracker is one script from a self-hosted Umami instance, pinned by a Subresource Integrity hash: the browser refuses any other content from that host. It is told to track nothing by itself, and the application sends one page view per visit without titles, queries or journal content (`apps/web/src/analytics.ts`). Network connections remain possible for the local server, feeds and model services chosen at runtime. The application rejects non-HTTPS model endpoints outside the loopback interface and refuses redirects on model requests. The key field is separate from editorial content. Extra checks reject copies of the active key of eight characters or more in the journal and requests. Those guards cannot detect arbitrary secrets in a document.

The user chooses the destination and starts each collection or generation. Treat RSS, imported documents, generated text and external links as untrusted. Journal data is stored unencrypted in this browser. Check contents before exporting or sharing. Source references and model review cannot guarantee factual accuracy.

## Scope

Report problems with this repository and the site it serves. Direct issues in hosting (Cloudflare), audience measurement (Umami), feed publishers and model services to their respective owners. Do not perform disruptive testing or high-rate automated scans.
