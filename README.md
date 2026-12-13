# The AI Advent Calendar

**24 days, 24 essential AI concepts**, from your first token to running agents.
By **Jérémie Kalonji**.

👉 Live: https://jkalonji.github.io/ai-advent-calendar/

Each door gives you:
- **What it is**: a plain-English definition
- **Why it matters**: a concrete example from day-to-day work with AI tools
- **Play with it**: an interactive, deterministic playground (no AI model runs in the browser, zero tokens)
- **Go hands-on**: a Colab notebook. Part 1 needs no model and runs anywhere; Part 2 (optional) uses a small open model

| Days | Theme | Concepts |
|---|---|---|
| 1–6 | Foundations | Tokens · Next-token prediction · Context window · System prompt · Temperature & top-p · Perplexity |
| 7–12 | Reliable answers | Embeddings · Hallucination · Reasoning · Structured output · RAG · Chunking & vector search |
| 13–20 | Agents | Tool calling · What is an agent? · The harness · MCP · Memory · Multi-agent · Evals · Prompt injection |
| 21–24 | Under the hood | Fine-tuning & LoRA · Quantization · GPUs, VRAM & KV cache · Local AI (Ollama & vLLM) |

## How the doors open
Days 1–14 are open from launch. From December 15, one new door opens each day at midnight, Paris time
(`OPEN_AT_LAUNCH` and `YEAR` in `js/app.js`). Add `?preview=all` to the URL to open every door,
and `?day=7` to link straight to a day.

## Structure
```
index.html, styles.css
js/ui.js            shared widget toolkit
js/days-*.js        content + playground of each day
js/app.js           calendar, unlock rules, routing
notebooks/dayNN-*.ipynb
```
No build step, no dependencies: it's a static site.

## Publish on GitHub Pages
1. Create a public repository named `ai-advent-calendar` on github.com/jkalonji.
2. Upload the content of this folder (or `git push` it) to the `main` branch.
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. After a minute, the site is live at https://jkalonji.github.io/ai-advent-calendar/

If you use another repository name, update `REPO` in `js/app.js`, `SITE` in the notebooks and the `og:url` in `index.html`.

© Jérémie Kalonji. Code under MIT licence; text and notebooks free to share with attribution.
