# Stack

- Tests: `sh tests/init-test.sh`, `sh tests/slop-scan-test.sh`, `sh tests/api-test.sh`, `sh tests/quiet-test.sh`, `sh tests/youtube-test.sh`, `sh tests/web-check-test.sh` (needs Playwright)
- Lint: `shellcheck hooks/*.sh scripts/*.sh micro-models/local/*.sh tests/*.sh bench/*.sh`, `npx -y markdownlint-cli2 "**/*.md" "#node_modules" "#bench/results"`
- Slop on own files: `node scripts/slop-scan.mjs README.md INSTALL.md CHANGELOG.md docs core skills micro-models models commands hooks scripts templates refs`
- Plugin: `claude plugin validate .`; live: `claude -p --plugin-dir . --model haiku "/zeus"`
- Overhead: `sh bench/overhead.sh` (spends a few cents). Evals: `node micro-models/evals/run.mjs <agent>`
