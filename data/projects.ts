import type { Project, ProjectCategory, ProjectStatus } from "./types";

export const categoryLabels: Record<ProjectCategory, string> = {
  web: "Full stack",
  ai: "AI and ML",
  systems: "Systems",
  experiments: "Research and learning",
};

export const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  planned: "Planned",
};

/**
 * Add a project by appending an object here. Optional fields are hidden when
 * empty. Status, featured, hidden and summary can also be changed from /admin
 * without editing this file.
 */
export const projects: Project[] = [
  {
    slug: "groq-chatbot",
    title: "Groq Chatbot",
    summary:
      "A full-stack chat app on the Groq API: switch between open models, set your own system prompt and temperature, and keep chat history. FastAPI and SQLite backend, deployed on Render.",
    status: "completed",
    featured: true,
    category: "web",
    problem: "I wanted a chat app I built end to end, instead of only calling an API from a notebook.",
    solution:
      "The browser talks to a FastAPI backend, which stores conversations in SQLite and sends prompts to large language models through the Groq API.",
    features: [
      "Model switcher: GPT-OSS 120B, GPT-OSS 20B, Qwen and ALLaM",
      "Custom system prompt and temperature control",
      "Chat history saved in SQLite, with delete",
      "Markdown answers with formatted code blocks",
      "REST API built with FastAPI",
      "Deployed and running on Render",
    ],
    technologies: ["Python", "FastAPI", "SQLite", "JavaScript", "Groq API", "Render"],
    contribution: "Built and deployed the full stack myself. A senior engineer reviewed and tested it.",
    decisions: [
      "FastAPI for a small, typed REST backend.",
      "SQLite to keep history persistent without running a separate database server.",
      "Let the user pick the model, trading speed against quality per conversation.",
    ],
    learned: ["Deploying a Python backend, handling API keys safely and serving a frontend from it."],
    repoUrl: "https://github.com/mkdevelopss/groq-chatbot",
    demoUrl: "https://groq-chatbot-dhcy.onrender.com",
    image: {
      src: "/images/groq-chatbot.webp",
      alt: "Groq Chat screenshots: a conversation explaining RAG, the model picker listing GPT-OSS 120B, ALLaM, GPT-OSS 20B and Qwen, and the settings panel with system prompt and temperature",
      width: 1600,
      height: 1000,
    },
    visual: "chat-app",
  },
  {
    slug: "spanscalenet",
    title: "SpanScaleNet",
    summary:
      "Research on a fourth way to scale CNNs: connection span, how many earlier blocks each block reads. 51 training runs on CIFAR-10, a pre-registered test, and a paper reporting the honest result.",
    status: "in-progress",
    featured: true,
    category: "experiments",
    context: "Research paper, under senior review",
    problem:
      "EfficientNet scales depth, width and resolution together, but keeps how layers connect fixed: residual (ResNet) or dense (DenseNet). Should a bigger network also connect its layers differently?",
    motivation:
      "In a short stage there is little history to reuse; in a deep stage, a block that sees further back has more to work with. If the best span grows with size, connectivity should be scaled, not fixed.",
    solution:
      "A Span-MBConv block reads the last s outputs of its stage through a cheap low-rank fusion, plus an identity skip. Span 1 is a residual block; unbounded span is DenseNet-style. It combines span-limited concatenation (DenseNet), identity skips (ResNet), MBConv with squeeze-and-excitation (EfficientNet), stacked 3x3 depthwise filters (VGG) and dropout before the classifier (AlexNet). A four-dimensional rule grows span with model size.",
    features: [
      "Connection span as a tunable, scalable dimension",
      "Low-rank fusion keeps long spans cheap",
      "Same-FLOPs controls and five reference networks",
      "Pre-registered decision rule, 3 seeds per setting",
    ],
    technologies: ["Python", "PyTorch", "CIFAR-10", "Google Colab", "Kaggle"],
    results: [
      "Best SpanScaleNet: 92.94 ± 0.08% test accuracy on CIFAR-10 (3 seeds, 10.7M parameters).",
      "At about 4M parameters and 230 MFLOPs: 92.48 ± 0.06%, against 91.93% for EfficientNet-B0 trained in the same setup (one seed).",
      "ResNet-18 (94.07%) and DenseNet-121 (94.77%) scored higher in the same setup.",
      "Pre-registered test: no demonstrated benefit of span above 1 at any model size. Reported as a negative result.",
      "Low-rank fusion limits the cost of unbounded span to +10.8% FLOPs at the largest size, and about 2% training throughput.",
    ],
    learned: [
      "Designing fair comparisons: same-FLOPs controls, multiple seeds, and validation-only model selection.",
      "Deciding the success rule before seeing results, and reporting a negative result honestly.",
    ],
    challenges: ["Running 51 training runs on free GPU time from Colab and Kaggle."],
    visual: "multiscale",
  },
  {
    slug: "gan-vs-dcgan",
    title: "GAN vs DCGAN Cat Faces",
    summary:
      "Two image generators, a plain GAN and a DCGAN, trained from scratch on cat faces from the AFHQ dataset and compared side by side.",
    status: "completed",
    featured: true,
    category: "ai",
    problem: "How much do convolutional layers improve a GAN's images compared with fully connected ones?",
    solution:
      "Train both generators from scratch on the same AFHQ cat images, then compare the samples they produce.",
    features: [
      "Fully connected GAN baseline",
      "Convolutional DCGAN",
      "Trained from scratch on AFHQ cats",
      "Side-by-side comparison of generated images",
    ],
    technologies: ["Python", "TensorFlow", "Keras"],
    repoUrl: "https://github.com/mkdevelopss/gan-vs-dcgan",
    visual: "gan",
  },
  {
    slug: "cats-vs-dogs",
    title: "Cats vs Dogs Classifier",
    summary:
      "An image classifier using MobileNetV2 transfer learning that also detects pictures that are neither a cat nor a dog, with a web UI.",
    status: "completed",
    featured: false,
    category: "ai",
    features: [
      "MobileNetV2 transfer learning",
      "Out-of-distribution detection for other images",
      "Streamlit and Gradio interface",
    ],
    technologies: ["Python", "TensorFlow", "MobileNetV2", "Streamlit", "Gradio"],
    repoUrl: "https://github.com/mkdevelopss/cats-vs-dogs-classifier-cnn-ood",
    visual: "classifier",
  },
  {
    slug: "support-rag-chatbot",
    title: "AI Customer Support Chatbot (RAG)",
    summary:
      "A support assistant that answers only from uploaded PDFs and policies, and says clearly when the answer is not in the documents.",
    status: "in-progress",
    featured: false,
    category: "ai",
    solution:
      "PDF text extraction, chunking, embeddings and ChromaDB similarity search feed grounded answers from Gemini, served by FastAPI.",
    features: [
      "Upload PDFs and policies",
      "Answers grounded in retrieved text",
      "States when the answer is not in the documents",
    ],
    technologies: ["Python", "FastAPI", "LangChain", "ChromaDB", "Sentence Transformers", "Gemini API"],
    visual: "pipeline",
  },
  {
    slug: "insurance-claim-prediction",
    title: "Car Insurance Claim Prediction",
    summary:
      "An end-to-end classification pipeline that predicts insurance claims on a real-world, highly imbalanced dataset.",
    status: "completed",
    featured: false,
    category: "ai",
    features: [
      "Exploratory data analysis and preprocessing",
      "SMOTE oversampling for class imbalance",
      "Five models compared",
    ],
    technologies: ["Python", "Pandas", "scikit-learn", "XGBoost", "LightGBM"],
    challenges: ["Far fewer policyholders file claims than not, so the classes are highly imbalanced."],
    repoUrl: "https://github.com/mkdevelopss/Car-Insurance-Claim-Prediction-Model",
    visual: "model-compare",
  },
  {
    slug: "skillswap-ai",
    title: "SkillSwap AI",
    summary:
      "A multi-page platform for exchanging skills, with AI-based matching between learners and mentors, live session rooms, community feeds and real-time messaging.",
    status: "completed",
    featured: false,
    category: "web",
    features: ["AI-based skill matching", "Live session rooms", "Community feed", "Real-time messaging"],
    technologies: [],
    visual: "matching",
  },
  {
    slug: "netpulse",
    title: "NetPulse",
    summary:
      "Is your internet actually down? A clickable prototype for Lahore that combines community outage reports, an ISP health score, an outage map, ISP comparison and a speed test.",
    status: "in-progress",
    featured: false,
    category: "web",
    context: "Prototype with demo data",
    problem: "When the internet stops working, people cannot tell whether it is their router, their area or their ISP.",
    solution:
      "Community reports are grouped into incidents with a confidence level, and each ISP gets a health score that weighs reliability, measured speed, outages, latency, packet loss and complaint resolution, not star ratings alone.",
    features: [
      "ISP directory with a weighted health score",
      "Automatic incident detection from user reports",
      "Outage map that shows areas, never exact locations",
      "Side-by-side ISP comparison",
      "Speed test with a plain-language diagnosis",
    ],
    technologies: ["JavaScript", "Tailwind CSS"],
    visual: "status",
  },
  {
    slug: "realtime-chat-in-c",
    title: "Real-time Chat System in C",
    summary:
      "A multi-user chat system where processes communicate through POSIX shared memory, with semaphores and threads preventing race conditions.",
    status: "completed",
    featured: false,
    category: "systems",
    context: "Operating Systems lab, UMT",
    features: [
      "Inter-process communication through shared memory",
      "Semaphore synchronization",
      "Threads for concurrent send and receive",
    ],
    technologies: ["C", "POSIX", "Linux"],
    visual: "shared-memory",
  },
  {
    slug: "java-quiz-app",
    title: "AI-Powered Java Quiz App",
    summary: "An interactive quiz app that uses an LLM API to generate and evaluate Java OOP questions.",
    status: "completed",
    featured: false,
    category: "web",
    features: ["Generates Java OOP questions", "Evaluates answers with an LLM"],
    technologies: ["React", "Anthropic API"],
    visual: "quiz",
  },
  {
    slug: "portfolio-site",
    title: "This Portfolio",
    summary:
      "The site you are on: Next.js and MongoDB, with live GitHub data, a contact form that saves and emails messages, a private admin dashboard and an AI assistant.",
    status: "completed",
    featured: false,
    category: "web",
    features: [
      "Live GitHub repositories",
      "Contact form saved to MongoDB and emailed",
      "Password-protected admin dashboard",
      "AI assistant that answers from this page",
    ],
    technologies: ["Next.js", "React", "TypeScript", "MongoDB", "Groq API", "Vercel"],
    repoUrl: "https://github.com/mkdevelopss/portfolio",
    visual: "website",
  },
];
