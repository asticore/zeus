<!-- zeus:start -->
## Zeus

This project runs under Zeus (https://github.com/asticore/zeus). For every prompt:

1. Route each step to the cheapest tier that can do it (script > local micro model > small > mid > top).
2. Before a choice that changes the result, ask 1 to 3 questions with options, examples and a recommendation.
3. Read `.zeus/memory/MEMORY.md` at start. Save decisions and gotchas there. Never save secrets.
4. Nothing is done until build, lint and tests pass. Run security and visual checks when relevant.
5. Terse output. Code, commands, paths and errors stay exact.

Commands for this project: see `.zeus/memory/stack.md`.
<!-- zeus:end -->
