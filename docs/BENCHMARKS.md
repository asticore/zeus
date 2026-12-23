# Benchmarks

Zeus claims to save tokens. This file holds the numbers, good or bad.

## How to run

```
node bench/run.mjs --model haiku --runs 3 --tag v1
```

Each task in `bench/tasks.json` runs in a fresh copy of `bench/fixture/` twice: plain Claude Code (`base`) and Claude Code with the Zeus plugin and `zeus-init.sh` applied (`zeus`). User settings and other plugins are skipped (`--setting-sources project`), so Zeus is the only difference. Rows go to `bench/results/`. It spends real tokens.

## 2026-12-16, Claude Code 2.1.348, Haiku, 3 runs per task

All 30 runs passed their checks in both rounds. Cost is the mean per task.

| task | base | Zeus v0 | Zeus v1 |
|------|------|---------|---------|
| bugfix | $0.0031 | $0.0055 | $0.0040 |
| feature | $0.0033 | $0.0045 | $0.0046 |
| explain | $0.0016 | $0.0023 | $0.0021 |
| review | $0.0020 | $0.0029 | $0.0026 |
| commit | $0.0017 | $0.0025 | $0.0023 |
| **total vs base** | | **+52%** | **+36%** |

- **v0** (first scaffold): Zeus read every memory file, logged fixed bugs to memory, and wrote long reports. Twice the output tokens on bugfix.
- **v1**: rule 0 "scale to the task" (small tasks skip plan, questions and memory writes), save to memory only what git cannot show, reports in 5 lines or fewer, shorter skill descriptions. Output tokens now close to base, except `feature`.

## What the numbers say

- Zeus adds a fixed **~2,100 tokens per request**: ~1,600 from the plugin (rules, skill and micro model listings) and ~400 from the project block and memory index. Measured with a one-word prompt: base 21,761, Zeus 23,865.
- On small tasks that overhead is most of the cost, so Zeus costs more. These five tasks are small on purpose: they are the worst case.
- Zeus should save tokens where routing matters: long tasks, many files, log reading and review done by micro models instead of the main model. The harness has no such task yet (see `TASKS.md`, v0.3).
- Haiku runs both arms here. On a top-tier main model, moving work to Haiku-class micro models is where savings should show. That still needs measuring.

## 2026-12-21, Zeus v0.6 with always-on bolt, Haiku, 3 runs per task

All 30 runs passed. Mean per task (`bench/results/2026-12-21-haiku-v2.jsonl`).

| task | base cost | Zeus v2 cost | base output | Zeus v2 output |
|------|-----------|--------------|-------------|----------------|
| bugfix | $0.0043 | $0.0036 | 1,030 | 1,069 |
| feature | $0.0038 | $0.0041 | 1,838 | 1,721 |
| explain | $0.0016 | $0.0020 | 204 | 223 |
| review | $0.0020 | $0.0024 | 947 | 1,068 |
| commit | $0.0017 | $0.0021 | 387 | 429 |
| **total vs base** | | **+5.8%** (v1: +36%) | | **+2%** (v1: +24%) |

- The gap to plain Claude Code fell from +36% to +5.8% on the worst case: five small tasks where fixed overhead dominates. Bugfix is now cheaper with Zeus.
- Bolt brought output tokens back to about the same as base (v1 wrote 24% more). It did not yet cut output below base on Haiku: most output here is tool calls, which the voice leaves alone. `review` still writes 13% more.
- Next: tighten the review report format, and measure on Sonnet and Opus, where prose answers are longer.

## 2026-12-21, Zeus v0.6.1, compact review format, Haiku, Sonnet and Opus

`core/BOLT.md` gained one line: reviews and findings go one per line as `path:line problem. fix.`, worst first, with no intro or summary. Fixed overhead is now +1,203 tokens (was +1,165).

Haiku, 3 runs per task (`bench/results/2026-12-21-haiku-v3.jsonl`):

| task | base output | Zeus output | base cost | Zeus cost |
|------|-------------|-------------|-----------|-----------|
| bugfix | 818 | 1,046 | $0.0027 | $0.0037 |
| feature | 1,948 | 1,806 | $0.0040 | $0.0041 |
| explain | 199 | 234 | $0.0016 | $0.0020 |
| review | 1,017 | 995 | $0.0020 | $0.0024 |
| commit | 406 | 408 | $0.0017 | $0.0021 |

Review output is now 2% under base (it was 13% over). A separate 3-run review-only check gave 1,010 against 1,071. Total cost was +19.5% against +5.8% in the v2 run the same day. The extra comes from the bugfix task, where Zeus took 6 turns against 5; the one added BOLT line cannot explain a gap of that size, so treat 3 runs on Haiku as noisy.

Sonnet and Opus, 1 run per task (`2026-12-21-sonnet-v3.jsonl`, `2026-12-21-opus-v3.jsonl`). All 20 runs passed.

| main model | base cost | Zeus cost | change | review output, base vs Zeus |
|------------|-----------|-----------|--------|-----------------------------|
| sonnet | $0.2513 | $0.2093 | -16.7% | 669 vs 479 |
| opus | $0.4118 | $0.4655 | +13.0% | 982 vs 700 |

On both bigger models Zeus wrote 28 to 29% less review output. The Sonnet saving comes mostly from bugfix, where the base run spent $0.11 against Zeus's $0.05 (one turn more and a larger cache write). On Opus, Zeus's feature run read 34,000 more input tokens. One run per task cannot separate these from noise; the next step is 3 runs per model.

## 2026-12-21, Zeus v0.7.0, Sonnet, 3 runs per task

All 30 runs passed (`2026-12-21-sonnet-v4.jsonl`). Total cost: base $0.1812, Zeus $0.2098 (+15.8%; v0.6.1 was +18.3%).

| task | base cost | Zeus cost | base turns | Zeus turns | base output | Zeus output |
|------|-----------|-----------|------------|------------|-------------|-------------|
| bugfix | $0.0477 | $0.0478 | 6.7 | 4.3 | 774 | 554 |
| feature | $0.0487 | $0.0563 | 7.3 | 6.3 | 1,228 | 1,256 |
| explain | $0.0273 | $0.0349 | 2.0 | 2.0 | 250 | 251 |
| review | $0.0317 | $0.0366 | 2.0 | 2.0 | 720 | 456 |
| commit | $0.0257 | $0.0342 | 2.0 | 2.3 | 103 | 112 |

Why a 2-turn task still costs about $0.007 more: Zeus's text lands in the part of the prompt that is written to the cache fresh each session. On `explain`, Zeus writes about 1,880 more cache tokens per run and reads only about 735 more. A cache write costs 1.25 times the input price and a cache read 0.1 times, so the fixed text costs most in the first turn of a session and little after. Zeus pays back on longer sessions and on tasks where it saves turns (bugfix: 4.3 turns against 6.7, same cost).

## 2026-12-21, Zeus v0.7.0, fixed overhead

Measured by removing one part at a time from v0.6.1 (+1,203): SessionStart hook text 668, 6 listed micro models 326 (about 55 each), listed skills 121, the rest about 90.
v0.7.0 folds `sentinel` into `critic` and `scribe` into `coder`, and shortens the core rules, voice rules and descriptions: +987 tokens (+1,298 in a project set up with `zeus-init.sh`).
Merged evals: coder 10/10 ($0.015), critic 10/10 ($0.22).

## 2026-12-21, Zeus v0.6.1, Sonnet and Opus, 3 runs per task

All 60 runs passed (`2026-12-21-sonnet-v3-3run.jsonl`, `2026-12-21-opus-v3-3run.jsonl`). These replace the 1-run numbers above, which were noise.

| task | Sonnet base | Sonnet Zeus | Opus base | Opus Zeus |
|------|-------------|-------------|-----------|-----------|
| bugfix | $0.0490, 6.3 turns | $0.0521, 5.0 turns | $0.1033, 6.7 turns | $0.1022, 5.0 turns |
| feature | $0.0441 | $0.0525 | $0.1176 | $0.1350 |
| explain | $0.0281 | $0.0357 | $0.0565 | $0.0725 |
| review | $0.0323, 705 out | $0.0377, 468 out | $0.0734, 1,148 out | $0.0792, 662 out |
| commit | $0.0265 | $0.0350 | $0.0546 | $0.0700 |
| total | $0.1799 | $0.2129 (+18.3%) | $0.4053 | $0.4589 (+13.2%) |

What it shows: Zeus writes less (review output 34 to 42% under base) and finishes bugfix in fewer turns, but on these small tasks the fixed context of about 1,200 tokens per request costs more than that saves. Each 2-turn task pays about 3,000 extra input tokens, mostly as a cache write. The bench has no task long enough for the routing and the shorter output to pay back the fixed cost. The next lever is the fixed overhead itself, and the next measurement is a large task.

## 2026-12-20, fixed overhead, Claude Code 2.1.353, Haiku

`sh bench/overhead.sh` counts input tokens for the prompt "hi" in an empty folder.

| setup | tokens | vs base |
|-------|--------|---------|
| plain Claude Code | 21,767 | |
| Zeus v0.1 plugin | 23,388 | +1,621 |
| Zeus v0.5 plugin | 22,756 | +989 |
| Zeus v0.6 plugin (saved APIs, learn, improve, refs) | 22,740 | +974 |
| Zeus v0.6 plugin with always-on `bolt` voice | 22,931 | **+1,165** |
| Zeus v0.5 plugin, project with its own `CLAUDE.md`, after `zeus-init.sh` | 22,957 (base with that `CLAUDE.md`: 21,895) | +1,062 |
| Zeus v0.5 plugin, project with no `CLAUDE.md`, after `zeus-init.sh` | 23,070 | +1,304 |

Where the v0.5 tokens go (measured by removing one part at a time): SessionStart hook with `core/ZEUS.md` about 400, 7 micro model listings about 500, all 17 skills and commands about 90. With no `CLAUDE.md`, Claude Code reads `AGENTS.md` instead, which adds about 240.

What cut it: 9 of 13 skills and all 4 commands carry `disable-model-invocation: true`, so their descriptions stay out of context until a person runs them. Shorter core rules and micro model descriptions. `checker` and `tester` folded into `critic` and `coder` (each listed agent costs about 70 tokens). `zeus-init.sh` no longer writes to `CLAUDE.md` by default.

The v0.5 plugin adds the slop rules, web guidance and the architect, coder and critic roles, and still costs 39% less per request than v0.1.

## 2026-12-20, micro model evals

`node micro-models/evals/run.mjs <name>`: 5 cases each, run headless in a copy of `bench/fixture/` as the plugin agent.

| micro model | model | passed | cost for 5 |
|-------------|-------|--------|------------|
| architect | opus | 5/5 | $0.311 |
| coder | haiku | 5/5 | $0.009 |
| critic | sonnet | 5/5 | $0.114 |
| scout | haiku | 5/5 | $0.005 |
| scribe | haiku | 5/5 | $0.004 |
| sentinel | sonnet | 5/5 | $0.080 |
| lens | haiku | not run | needs screenshot fixtures |

Coder on Haiku passed every spec'd step, including the case where it must stop and say `blocked` instead of inventing a missing helper. That is the basis for "think high, type low": an Opus spec costs about $0.06, and Haiku builds each step for about $0.002.

## 2026-12-22, big work, Sonnet, against plain Claude Code and caveman

`node bench/big.mjs` (tasks in `bench/big-tasks.json`, hidden checks in `bench/checks/`). 3 runs per cell, 2 for two caveman and lean cells. Every run passed every check. Mean cost in USD, change against plain Claude Code.

| task | plain | caveman 5.1.0 plugin | Zeus 0.9.0 | Zeus 0.9.0 + lean |
|------|-------|----------------------|------------|-------------------|
| multi-file feature | 0.182 | 0.171 (-6%) | 0.162 (-11%) | 0.160 (-12%) |
| 5,000-line log triage | 0.163 | 0.169 (+4%) | 0.119 (-27%) | 0.121 (-26%) |
| 22-prompt session | 0.559 | 0.520 (-7%) | 0.513 (-8%) | 0.490 (-12%) |

Zeus 0.8.0 on the same tasks (`2026-12-22-big-sonnet-v080-*.jsonl`, an earlier batch) cost 0.175, 0.149 and 0.547, against caveman's 0.182, 0.191 and 0.519.

Limits:

- The session gap between Zeus and caveman (1%) is inside run-to-run noise. The log gap is not.
- Zeus still writes about 5% more output than caveman in the session (17,400 tokens against 16,500).
- caveman here is its Claude Code plugin (the voice). Its separate proxy, which shrinks what the model reads, was not tested.
- Lean mode is a Claude Code setting and would lower caveman's cost too.
- Headless runs have no question tool, so the check-in question costs nothing here. In a live session it adds a turn per task.
- Opus was not run. Raw rows: `bench/results/2026-12-22-big-sonnet-v090.jsonl`.

## 2026-12-22, 0.10.0 output shortening, replayed offline

The hook's `shrink` run over the tool output recorded in the big-work runs above (plain and caveman arms), in characters.

| task | recorded | shortened | change |
|------|----------|-----------|--------|
| log triage | 547,635 | 432,142 | -21% |
| feature | 218,380 | 218,380 | 0% |
| session | 381,115 | 381,115 | 0% |

The feature and session tasks read source code, which Zeus does not shorten, and their commands already cut test output with `tail`. No new paid benchmark was run. A live check on Haiku confirmed Claude Code accepts the shortened `Read` and `Bash` output.

## Next measurements

1. Add 2 large tasks (multi-file feature, log triage over a 5,000-line log).
2. A long session (20 or more turns) where the cache write is amortised.
3. A run where architect, coder and critic split a large feature, against the main model doing it alone.

## 2026-12-22, Zeus v0.8.0, smoke run, Sonnet, 1 run per task

Checks that the new check-in rule does not stall runs with nobody to answer (`claude -p`). All 6 runs passed
(`bench/results/2026-12-22-sonnet-v5-smoke.jsonl`). One run per task is too few to compare cost with v0.7.0.

| task | base cost | Zeus cost | base turns | Zeus turns |
|------|-----------|-----------|------------|------------|
| bugfix | $0.0519 | $0.0526 | 4 | 4 |
| feature | $0.0487 | $0.0680 | 6 | 8 |
| explain | $0.0289 | $0.0347 | 2 | 2 |

Fixed overhead: +1,000 tokens (v0.7.0: +987).

## 2026-12-23, Zeus v0.13, `/zeus` on the cheapest model

One run each, so read them as direction, not proof. Prompt: "which functions does src/pricing.js export", correct in every run.

| Session model | Case | Plain or session model | With `/zeus` |
|---------------|------|------------------------|--------------|
| Opus | New session, cache warm | $0.0166 | $0.0025 |
| Opus | Added to a session with about 25,000 tokens of reading in it | $0.0107 | $0.0054 |

The second row matters because a change of model loses the prompt cache. Haiku still cost half.

The multi-file feature typed as `/zeus ...` in a Sonnet session. Every run passed all 12 hidden checks. Plain Claude Code: $0.182 (mean of 3, 2026-12-22).

| Who did it | Cost |
|------------|------|
| Haiku leads a full crew: Opus plans, Haiku codes, Sonnet reviews | $0.63 |
| Haiku leads one Sonnet agent in the background | $0.23 |
| Haiku leads one Sonnet agent in the foreground (what 0.13.0 does) | $0.18 |

So a crew is now kept for work where it pays: many files, parallel parts, or costly mistakes. On a feature this size `/zeus` costs the same as
plain Claude Code. It saves on simple prompts.

## 2026-12-23, 0.13.0, typing `/zeus` on small tasks

`node bench/run.mjs --model sonnet --runs 3 --slash`. The Zeus arm types `/zeus <prompt>`, so the turn runs on Haiku. The plain arm runs on Sonnet. Mean of 3 runs, new session each time.

| task | plain pass | plain cost | plain s | `/zeus` pass | `/zeus` cost | `/zeus` s |
|------|-----------|-----------|---------|-------------|-------------|----------|
| bugfix | 3/3 | $0.0440 | 7.3 | 3/3 | $0.0047 | 11.7 |
| feature | 3/3 | $0.0572 | 10.8 | 3/3 | $0.0045 | 12.3 |
| explain | 3/3 | $0.0276 | 2.8 | 3/3 | $0.0024 | 4.4 |
| review | 3/3 | $0.0372 | 7.4 | 3/3 | $0.0028 | 8.2 |
| commit | 3/3 | $0.0270 | 2.7 | 3/3 | $0.0026 | 6.3 |
| total | 15/15 | $0.1930 | 31.0 | 15/15 | $0.0170 (-91%) | 42.9 (+38%) |

Limits:

- The saving comes from the cheaper model, not from fewer tokens. Haiku wrote more output and took more turns, which is why it was slower.
- The tasks are small and the checks are simple. They show the work passed, not that the prose is as good.
- Each run is a new session. In a long session Haiku must first read the conversation, so the saving is smaller.

Raw rows: `bench/results/2026-12-23-sonnet-slash-v0130.jsonl`.

## 2026-12-23, 0.14.0, `/zeus` made faster and cheaper

Same method as the section above, plus `node bench/big.mjs --slash`, which types `/zeus` before every prompt. Plain runs on Sonnet, `/zeus` on Haiku.

| task | plain runs | plain cost | plain s | `/zeus` runs | `/zeus` cost | `/zeus` s | `/zeus` checks |
|------|-----------|-----------|---------|-------------|-------------|----------|----------------|
| 5 small tasks, summed | 15 | $0.184 | 30.1 | 15 | $0.017 (-91%) | 37.9 (+26%) | 15/15 |
| log triage | 3 | $0.159 | 27.3 | 2 | $0.010 (-94%) | 31.0 (+14%) | 6/6 each |
| 5-file feature | 3 | $0.171 | 48.7 | 4 | $0.016 (-90%) | 61.2 (+26%) | 12/12 each |
| 22-prompt session | 2 | $0.545 | 182 | 2 | $0.088 (-84%) | 191.5 (+5%) | 14/14 each |

What was tried:

| change | result |
|--------|--------|
| `effort: low` in the skill | kept: small tasks 42.9 s to 35.5 s |
| "do it now" rule placed before the routing table | kept: fewer turns on the bug fix, otherwise a tie |
| Haiku does clear multi-file work, no Sonnet agent | kept: $0.18 to $0.02, same checks |
| "do not draft in your head, write the main file first" | kept: feature 75.7 s to 61.2 s |
| `MAX_THINKING_TOKENS=0` | dropped: Haiku wrote as many tokens |

Limits:

- `/zeus` is still slower than plain. On the feature, Haiku spends 11 to 46 seconds thinking before its first edit, and no skill setting turned that off.
- Few runs, and small gaps move between them. One set of small tasks summed to 34.0 s, the shipped one to 37.9 s.
- Plain and `/zeus` runs were taken minutes apart, not always side by side, with up to 5 running at once.
- The specs here are clear and have tests. Two unclear or risky prompts ("make checkout better", "add password login") were tried once each: both stopped to ask before editing.
- One sentence, about the check-in question, was added after the runs. Five more runs with it gave the same results.

Raw rows: `bench/results/2026-12-23-sonnet-slash-v0140.jsonl` and `bench/results/2026-12-23-big-sonnet-slash-v0140.jsonl`.
