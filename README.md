# The AI Advent Calendar

**24 days, 24 essential AI concepts**, from your first token to running agents.
By **Jérémie Kalonji**.

👉 Live: https://jkalonji.github.io/ai-advent-calendar/

Each gift gives you:
- **What it is**: a plain-English definition
- **Why it matters**: a concrete example from day-to-day work with AI tools
- **Play with it**: an interactive playground. Most of them take your own prompt and call a real open model (`gpt-oss-120b` on Groq) through a small proxy; days 3, 15, 16, 18 and 21–24 are deterministic simulators
- **Go hands-on**: a Colab notebook. Part 1 needs no model and runs anywhere; Part 2 (optional) uses a small open model

| Days | Theme | Concepts |
|---|---|---|
| 1–6 | Foundations | Tokens · Next-token prediction · Context window · System prompt · Temperature & top-p · Perplexity |
| 7–12 | Reliable answers | Embeddings · Hallucination · Reasoning · Structured output · RAG · Chunking & vector search |
| 13–20 | Agents | Tool calling · What is an agent? · The harness · MCP · Memory · Multi-agent · Evals · Prompt injection |
| 21–24 | Under the hood | Fine-tuning & LoRA · Quantization · GPUs, VRAM & KV cache · Local AI (Ollama & vLLM) |

## How the gifts open
Days 1–14 are open from launch. From December 15, one new gift opens each day at midnight, Paris time
(`OPEN_AT_LAUNCH` and `YEAR` in `js/app.js`). Add `?preview=all` to the URL to open every gift,
and `?day=7` to link straight to a day.

## Structure
```
index.html, styles.css
js/llm.js           live-model client (calls the proxy)
js/ui.js            shared widget toolkit
js/days-*.js        content + playground of each day
js/app.js           calendar, unlock rules, routing
notebooks/dayNN-*.ipynb
worker/             Cloudflare Worker: Groq proxy that keeps the API key secret
```
No build step, no dependencies: it's a static site.

## The live model (Groq proxy)
The site is static, so it can't hold an API key: anything shipped to the browser is public.
The playgrounds call `worker/`, a Cloudflare Worker that keeps `GROQ_API_KEY`, forces the model
(`openai/gpt-oss-120b`), caps each call (2,048 output tokens) and rate-limits each visitor (40 calls/minute).

1. `cd worker && npx wrangler login`
2. `npx wrangler secret put GROQ_API_KEY` and paste your Groq key
3. `npx wrangler deploy`, then copy the URL it prints (`https://ai-advent-proxy.<you>.workers.dev`)
4. Put that URL followed by `/chat` in `DEFAULT_ENDPOINT` in `js/llm.js`, then push

Allowed sites are listed in `ALLOWED_ORIGINS` in `worker/wrangler.toml`. To test locally, serve the
folder on port 8000, run `npx wrangler dev` in `worker/` (with the key in `worker/.dev.vars`:
`GROQ_API_KEY=...`) and open `http://localhost:8000/?api=http://localhost:8787/chat`.
Also set a spending limit in the Groq console.

## Publish on GitHub Pages
Every push to `main` deploys the site with the GitHub Actions workflow in `.github/workflows/static.yml`
(Settings → Pages → Source: *GitHub Actions*). It's live at https://jkalonji.github.io/ai-advent-calendar/

If you use another repository name, update `REPO` in `js/app.js`, `SITE` in the notebooks and the `og:url` in `index.html`.

© Jérémie Kalonji. Code under MIT licence; text and notebooks free to share with attribution.
