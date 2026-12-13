// "Resources" section of each day: videos to watch, open-access papers to read, things to explore.
// Every link was checked when added (YouTube oEmbed for videos, the arXiv API for papers).
// Videos: { id (YouTube), title, by, note }   Papers: { title, authors, year, url, note }   Explore: { title, by, url, note, kind }
const yt = (id, title, by, note) => ({ id, title, by, note });
const arxiv = (id, title, authors, year, note) => ({ title, authors, year, url: `https://arxiv.org/abs/${id}`, note });
const link = (url, title, by, note, kind = "Interactive") => ({ url, title, by, note, kind });

const BBYCROFT = link("https://bbycroft.net/llm", "LLM Visualization", "Brendan Bycroft", "Fly through a GPT in 3D and watch every matrix multiplication, from embeddings to attention to the output probabilities.");
const TRANSFORMER_EXPLAINER = link("https://poloclub.github.io/transformer-explainer/", "Transformer Explainer", "Georgia Tech Polo Club", "A live GPT-2 in your browser: type a prompt and watch attention and next-token probabilities, with a temperature slider.");

window.RESOURCES = {
  1: {
    videos: [yt("zduSFxRajkE", "Let's build the GPT Tokenizer", "Andrej Karpathy", "Builds a BPE tokenizer from scratch and shows how many LLM quirks (spelling, arithmetic, non-English text) come from tokenization.")],
    papers: [arxiv("2112.10508", "Between words and characters: A Brief History of Open-Vocabulary Modeling and Tokenization in NLP", "Mielke et al.", 2021, "Survey: defines word, subword (BPE, WordPiece, Unigram) and byte-level tokenization, where each is used, and their known weaknesses.")],
    explore: [
      link("https://tiktokenizer.vercel.app/", "Tiktokenizer", "dqbd", "Paste any text and see exactly how GPT-style tokenizers cut it, with token ids and counts."),
      link("https://huggingface.co/spaces/Xenova/the-tokenizer-playground", "The Tokenizer Playground", "Hugging Face · Xenova", "Compare the tokenizers of several open models on the same text."),
    ],
  },
  2: {
    videos: [
      yt("LPZh9BOjkQs", "Large Language Models explained briefly", "3Blue1Brown", "A short, visual answer to 'what does an LLM actually do?': predict the next token, over and over."),
      yt("wjZofJX0v4M", "Transformers, the tech behind LLMs", "3Blue1Brown", "The longer version: how a transformer turns a text into a probability distribution over the next token."),
    ],
    papers: [arxiv("2303.18223", "A Survey of Large Language Models", "Zhao et al.", 2023, "Broad, regularly updated survey: pre-training by next-token prediction, adaptation, uses and open limitations.")],
    explore: [BBYCROFT, TRANSFORMER_EXPLAINER],
  },
  3: {
    videos: [yt("-QVoIxEpFkM", "What is a Context Window? Unlocking LLM Secrets", "IBM Technology", "What fits in a context window, how it is counted in tokens, and the trade-offs of very long windows.")],
    papers: [
      arxiv("2402.02244", "Beyond the Limits: A Survey of Techniques to Extend the Context Length in Large Language Models", "Wang et al.", 2024, "Survey: why context is limited, the techniques used to extend it, and their costs."),
      arxiv("2307.03172", "Lost in the Middle: How Language Models Use Long Contexts", "Liu et al.", 2023, "A key limit: models use information at the start and end of a long context better than in the middle."),
    ],
    explore: [link("https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", "Effective context engineering for AI agents", "Anthropic", "How to treat context as a finite budget: what to put in, what to leave out, and when to compact.", "Guide"), TRANSFORMER_EXPLAINER],
  },
  4: {
    videos: [yt("T9aRN5JkmL8", "AI prompt engineering: A deep dive", "Anthropic", "Anthropic's prompt engineers discuss how they write prompts and system instructions, and what actually makes them work.")],
    papers: [arxiv("2406.06608", "The Prompt Report: A Systematic Survey of Prompt Engineering Techniques", "Schulhoff et al.", 2024, "Systematic survey: vocabulary, a taxonomy of prompting techniques, applications and the risks of prompting.")],
    explore: [link("https://github.com/anthropics/prompt-eng-interactive-tutorial", "Prompt engineering interactive tutorial", "Anthropic", "Step-by-step notebooks with exercises, including how to use roles and system prompts.")],
  },
  5: {
    videos: [
      yt("6n6fO35QjIg", "How ChatGPT picks its next word (temperature, top-k and top-p, explained visually)", "Data Science Academia", "Temperature, top-k and top-p shown on real next-word probabilities."),
      yt("wjZofJX0v4M", "Transformers, the tech behind LLMs", "3Blue1Brown", "Includes a visual explanation of softmax and what the temperature does to it."),
    ],
    papers: [arxiv("1904.09751", "The Curious Case of Neural Text Degeneration", "Holtzman et al.", 2019, "The paper that introduced top-p (nucleus) sampling: why greedy decoding degenerates, how sampling strategies compare, and their limits.")],
    explore: [TRANSFORMER_EXPLAINER],
  },
  6: {
    videos: [yt("OjkGMxBNDwU", "What Perplexity Actually Measures", "DataMListic", "Derives perplexity from cross-entropy and explains what the number means.")],
    papers: [
      { title: "Speech and Language Processing, Chapter 3: N-gram Language Models", authors: "Jurafsky & Martin", year: 2025, url: "https://web.stanford.edu/~jurafsky/slp3/3.pdf", note: "Free textbook chapter: the reference definition of perplexity, how it is used to evaluate language models, and its pitfalls." },
      arxiv("2410.23771", "What is Wrong with Perplexity for Long-context Language Modeling?", "Fang et al.", 2024, "A limit of perplexity: why it can miss whether a model really uses a long context."),
    ],
    explore: [link("https://huggingface.co/docs/transformers/perplexity", "Perplexity of fixed-length models", "Hugging Face", "How perplexity is actually computed on a real model, with the sliding-window trick and code.", "Guide")],
  },
  7: {
    videos: [
      yt("viZrOnJclY0", "Word Embedding and Word2Vec, Clearly Explained!!!", "StatQuest with Josh Starmer", "How words become vectors, and how a network learns them, step by step."),
      yt("wjZofJX0v4M", "Transformers, the tech behind LLMs", "3Blue1Brown", "Its embedding section shows directions in the vector space that carry meaning."),
    ],
    papers: [arxiv("1901.09069", "Word Embeddings: A Survey", "Almeida & Xexéo", 2019, "Survey: definitions, prediction-based vs count-based embeddings, uses and limitations.")],
    explore: [
      link("https://moebio.com/mind/", "Mind", "Moebio", "Explore how tokens sit in a model's latent space and which ones are neighbours."),
      link("https://projector.tensorflow.org/", "Embedding Projector", "TensorFlow", "Rotate a 3D projection of word embeddings and search for a word's nearest neighbours."),
      link("https://jalammar.github.io/illustrated-word2vec/", "The Illustrated Word2vec", "Jay Alammar", "A visual walkthrough of embeddings, from personality vectors to word2vec.", "Guide"),
    ],
  },
  8: {
    videos: [yt("cfqtFvWOfg0", "Why Large Language Models Hallucinate", "IBM Technology", "Where hallucinations come from and practical ways to reduce them.")],
    papers: [arxiv("2311.05232", "A Survey on Hallucination in Large Language Models: Principles, Taxonomy, Challenges, and Open Questions", "Huang et al.", 2023, "Survey: a taxonomy of hallucinations, their causes, detection and mitigation methods, and open problems.")],
    explore: [link("https://github.com/vectara/hallucination-leaderboard", "Hallucination Leaderboard", "Vectara", "How often popular models add unsupported facts when summarizing a document, model by model.")],
  },
  9: {
    videos: [yt("RveLjcNl0ds", "How to Train LLMs to \"Think\" (o1 & DeepSeek-R1)", "Shaw Talebi", "Test-time compute, thinking tokens, and how reinforcement learning taught models to reason.")],
    papers: [arxiv("2201.11903", "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", "Wei et al.", 2022, "The paper that named chain-of-thought: what it is, where it helps (math, commonsense, symbolic tasks) and its limitations.")],
    explore: [link("https://www.anthropic.com/research/tracing-thoughts-language-model", "Tracing the thoughts of a large language model", "Anthropic", "Interpretability research with diagrams of what happens inside a model as it reasons, including when its written reasoning isn't what it actually did.", "Guide")],
  },
  10: {
    videos: [yt("F8wawX4YOTg", "How LLMs Are Forced to Output Valid JSON", "Tales Of Tensors", "Why asking nicely isn't enough, and how constrained decoding makes invalid output impossible.")],
    papers: [
      arxiv("2307.09702", "Efficient Guided Generation for Large Language Models", "Willard & Louf", 2023, "How to constrain generation to a regex or JSON schema by masking tokens (the method behind Outlines)."),
      arxiv("2408.02442", "Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models", "Tam et al.", 2024, "The limit: strict formats can lower reasoning quality, and how to mitigate it."),
    ],
    explore: [link("https://json-schema.org/learn/getting-started-step-by-step", "JSON Schema: getting started", "json-schema.org", "Write your first schema step by step: the same format AI APIs use for structured output and tools.", "Guide")],
  },
  11: {
    videos: [yt("T-D1OfcDW1M", "What is Retrieval-Augmented Generation (RAG)?", "IBM Technology", "A clear whiteboard explanation of why and how RAG grounds answers in your documents.")],
    papers: [
      arxiv("2312.10997", "Retrieval-Augmented Generation for Large Language Models: A Survey", "Gao et al.", 2023, "Survey: naive, advanced and modular RAG, its components, applications, evaluation and open challenges."),
      arxiv("2005.11401", "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", "Lewis et al.", 2020, "The original RAG paper."),
    ],
    explore: [link("https://www.anthropic.com/news/contextual-retrieval", "Introducing Contextual Retrieval", "Anthropic", "A concrete way to cut retrieval failures, with measured results.", "Guide")],
  },
  12: {
    videos: [
      yt("aExSNbSC1f8", "How Vector Databases Power AI", "IBM Technology", "Embeddings, similarity measures and how vector databases search them."),
      yt("GYj4Ay7SdWw", "Text Chunking in RAG: Essential Guide with Anton from ChromaDB", "Jason Liu", "Chunking strategies for RAG, explained by Chroma's co-founder."),
    ],
    papers: [
      arxiv("2310.14021", "Survey of Vector Database Management Systems", "Pan, Wang & Li", 2023, "Survey: how vector search works (indexes, quantization, similarity), where it's used, and open problems."),
      arxiv("1603.09320", "Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs", "Malkov & Yashunin", 2016, "HNSW, the index behind most vector databases."),
    ],
    explore: [
      link("https://chunkviz.up.railway.app/", "ChunkViz", "Greg Kamradt", "Paste a text and see how different chunk sizes, overlaps and splitters cut it."),
      link("https://www.pinecone.io/learn/series/faiss/hnsw/", "Hierarchical Navigable Small Worlds (HNSW)", "Pinecone", "An illustrated explanation of the graph index that makes vector search fast.", "Guide"),
    ],
  },
  13: {
    videos: [yt("h8gMhXYAv1k", "What is Tool Calling? Connecting LLMs to Your Data", "IBM Technology", "How a model asks your application to run a function, and what comes back.")],
    papers: [arxiv("2405.17935", "Tool Learning with Large Language Models: A Survey", "Qu et al.", 2024, "Survey: why and how models use tools, the stages of tool use, benchmarks, and open challenges.")],
    explore: [
      link("https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview", "Tool use with Claude", "Anthropic", "The tool-calling loop in practice: schemas, tool_use and tool_result messages.", "Guide"),
      link("https://www.anthropic.com/engineering/writing-tools-for-agents", "Writing effective tools for AI agents", "Anthropic", "How to design and describe tools so models call them well.", "Guide"),
    ],
  },
  14: {
    videos: [
      yt("F8NKVhkZZWI", "What are AI Agents?", "IBM Technology", "From a single model call to systems that reason, act and observe."),
      yt("uhJJgc-0iTQ", "Building more effective AI agents", "Anthropic", "Anthropic's team on workflows vs agents and when an agent is worth it."),
    ],
    papers: [arxiv("2308.11432", "A Survey on Large Language Model based Autonomous Agents", "Wang et al.", 2023, "Survey: a unified framework for agents (profile, memory, planning, action), applications, evaluation and challenges.")],
    explore: [link("https://www.anthropic.com/engineering/building-effective-agents", "Building effective agents", "Anthropic", "The reference article on agent patterns, from simple workflows to autonomous agents.", "Guide")],
  },
  15: {
    videos: [yt("hUCn9ZnXujQ", "Build a Coding Agent Harness From an Empty Loop", "AI Engineer · Tejas Kumar (IBM)", "Grows a harness from an empty loop into a working coding agent, piece by piece.")],
    papers: [arxiv("2405.15793", "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering", "Yang et al.", 2024, "Shows that the interface around the model (the harness) changes results as much as the model, with an analysis of failure modes.")],
    explore: [link("https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents", "Effective harnesses for long-running agents", "Anthropic", "How a harness keeps an agent on track across many context windows.", "Guide")],
  },
  16: {
    videos: [yt("kQmXtrmQ5Zg", "Building Agents with Model Context Protocol (full workshop)", "AI Engineer · Mahesh Murag (Anthropic)", "MCP explained by one of its creators: why it exists, how it works, and how to build with it.")],
    papers: [arxiv("2503.23278", "Model Context Protocol (MCP): Landscape, Security Threats, and Future Research Directions", "Hou et al.", 2025, "Survey: MCP's architecture and lifecycle, the ecosystem, and its security risks.")],
    explore: [
      link("https://modelcontextprotocol.io/", "Model Context Protocol", "Official site", "The specification, concepts and SDKs.", "Guide"),
      link("https://github.com/modelcontextprotocol/inspector", "MCP Inspector", "Model Context Protocol", "A visual tool to connect to any MCP server, list its tools and call them by hand."),
    ],
  },
  17: {
    videos: [yt("BacJ6sEhqMo", "The Four Types of Memory Every AI Agent Needs", "IBM Technology", "Working, semantic, procedural and episodic memory for agents.")],
    papers: [arxiv("2404.13501", "A Survey on the Memory Mechanism of Large Language Model based Agents", "Zhang et al.", 2024, "Survey: what agent memory is, how it is stored and used, applications and limitations.")],
    explore: [link("https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", "Effective context engineering for AI agents", "Anthropic", "Compaction, note-taking and memory tools in practice.", "Guide")],
  },
  18: {
    videos: [yt("sWH0T4Zez6I", "Multi Agent Systems Explained: How AI Agents & LLMs Work Together", "IBM Technology", "Topologies (linear, mesh, hierarchy) and their trade-offs.")],
    papers: [
      arxiv("2402.01680", "Large Language Model based Multi-Agents: A Survey of Progress and Challenges", "Guo et al.", 2024, "Survey: how multi-agent systems are built, what they're used for, and their challenges."),
      arxiv("2503.13657", "Why Do Multi-Agent LLM Systems Fail?", "Cemri et al.", 2025, "The limits, measured: a taxonomy of failure modes across real multi-agent systems."),
    ],
    explore: [link("https://www.anthropic.com/engineering/multi-agent-research-system", "How we built our multi-agent research system", "Anthropic", "A real orchestrator-worker system: what worked, what broke, and what it costs.", "Guide")],
  },
  19: {
    videos: [yt("trfUBIDeI1Y", "LLM as a Judge: Scaling AI Evaluation Strategies", "IBM Technology", "How to use a model to grade another model's answers, and its biases.")],
    papers: [
      arxiv("2307.03109", "A Survey on Evaluation of Large Language Models", "Chang et al.", 2023, "Survey: what to evaluate, where, and how, plus the open challenges of evaluation."),
      arxiv("2306.05685", "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", "Zheng et al.", 2023, "When an LLM judge agrees with humans, and its biases (position, verbosity, self-preference)."),
    ],
    explore: [
      link("https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", "Demystifying evals for AI agents", "Anthropic", "How to build evals for agents, from the first tasks to graders.", "Guide"),
      link("https://hamel.dev/blog/posts/evals/", "Your AI Product Needs Evals", "Hamel Husain", "A practitioner's guide to building evals that drive improvements.", "Guide"),
    ],
  },
  20: {
    videos: [
      yt("rAEqP9VEhe8", "Generative AI's Greatest Flaw", "Computerphile", "Mike Pound explains indirect prompt injection and why it resembles SQL injection."),
      yt("jrHRe9lSqqA", "What Is a Prompt Injection Attack?", "IBM Technology", "Direct and indirect injection, with defences."),
    ],
    papers: [arxiv("2302.12173", "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection", "Greshake et al.", 2023, "Defines indirect prompt injection, demonstrates it on real applications, and discusses why defences are hard.")],
    explore: [
      link("https://gandalf.lakera.ai/", "Gandalf", "Lakera", "A game: trick a model into revealing a password, level after level, as its defences improve."),
      link("https://simonwillison.net/series/prompt-injection/", "Prompt injection series", "Simon Willison", "The writing that named prompt injection, with years of examples.", "Guide"),
    ],
  },
  21: {
    videos: [yt("PXWYUTMt-AU", "LoRA: Low-Rank Adaptation of Large Language Models, explained visually", "Umar Jamil", "The low-rank idea drawn out, then coded from scratch in PyTorch.")],
    papers: [arxiv("2106.09685", "LoRA: Low-Rank Adaptation of Large Language Models", "Hu et al.", 2021, "The original paper: the method, where it matches full fine-tuning, and its limitations.")],
    explore: [
      link("https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms", "Practical Tips for Finetuning LLMs Using LoRA", "Sebastian Raschka", "What rank, alpha and which layers, from hundreds of experiments.", "Guide"),
      link("https://huggingface.co/docs/peft/main/en/conceptual_guides/lora", "LoRA conceptual guide", "Hugging Face PEFT", "How LoRA is used in practice with the PEFT library.", "Guide"),
    ],
  },
  22: {
    videos: [yt("0VdNflU08yA", "Quantization explained with PyTorch", "Umar Jamil", "Number formats, post-training quantization and quantization-aware training, with code.")],
    papers: [arxiv("2103.13630", "A Survey of Quantization Methods for Efficient Neural Network Inference", "Gholami et al.", 2021, "Survey: the basic concepts, the main methods, their uses and their accuracy trade-offs.")],
    explore: [link("https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-quantization", "A Visual Guide to Quantization", "Maarten Grootendorst", "Dozens of illustrations: from FP32 to 4-bit, GPTQ and GGUF.", "Guide")],
  },
  23: {
    videos: [yt("80bIUggRJf4", "The KV Cache: Memory Usage in Transformers", "Efficient NLP", "Why the KV cache exists and how much GPU memory it takes.")],
    papers: [arxiv("2309.06180", "Efficient Memory Management for Large Language Model Serving with PagedAttention", "Kwon et al.", 2023, "The vLLM paper: how KV-cache memory is wasted, and how paging it fixes serving throughput.")],
    explore: [link("https://huggingface.co/spaces/hf-accelerate/model-memory-usage", "Model Memory Calculator", "Hugging Face", "Estimate the VRAM needed to load a given model at each precision."), BBYCROFT],
  },
  24: {
    videos: [yt("5RIOQuHOihY", "What is Ollama? Running Local LLMs Made Simple", "IBM Technology", "Running open models on your own machine with Ollama.")],
    papers: [arxiv("2409.00088", "On-Device Language Models: A Comprehensive Review", "Xu et al.", 2024, "Review: why run models locally, the techniques that make it possible, applications and current limits.")],
    explore: [
      link("https://ollama.com/", "Ollama", "ollama.com", "The simplest way to download and run an open model on your laptop.", "Tool"),
      link("https://lmstudio.ai/", "LM Studio", "lmstudio.ai", "A desktop app to browse, download and chat with local models.", "Tool"),
      link("https://docs.vllm.ai/", "vLLM documentation", "vLLM", "The high-throughput server for running open models on GPUs.", "Guide"),
    ],
  },
};
