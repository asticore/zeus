# Working on the Zeus repo

- Keep it lightweight. Markdown first. Scripts are POSIX `sh` or single-file Node, no dependencies beyond Playwright for visual checks.
- `core/ZEUS.md` is loaded into every session of every user. Keep it under 30 lines. Every line costs tokens forever.
- A skill does one thing. Its `description` decides when it loads: make it specific.
- A micro model does one job, has the fewest tools, and the cheapest model that passes real examples.
- Commands stay thin: one or two lines that call a skill.
- Update `docs/TASKS.md` when a task is done or found.
