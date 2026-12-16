# Local micro models (T1, zero paid tokens)

Run small models on your own machine for jobs that do not need a hosted model.

## Setup

1. Install Ollama: https://ollama.com
2. Pull a small model, for example `ollama pull qwen2.5-coder:1.5b` (check `models/registry.yaml` for current picks).
3. Test: `sh micro-models/local/ask.sh "Write a commit message for: fix null check in parser"`

## Good jobs for T1

Commit messages, labels and classification, short summaries, regex, simple extraction from text.

## Not for T1

Multi-file code changes, security review, anything a wrong answer makes costly.

If Ollama is not running, `ask.sh` exits 2 and the router falls back to T2.
