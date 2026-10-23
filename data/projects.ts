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
      "A full-stack chatbot on the Groq API with a FastAPI backend, saved chat history in SQLite and a JavaScript frontend. Deployed on Render.",
    status: "completed",
    featured: true,
    category: "web",
    problem: "I wanted a chat app I built end to end, instead of only calling an API from a notebook.",
    solution:
      "The browser talks to a FastAPI backend, which stores conversations in SQLite and sends prompts to large language models through the Groq API.",
    features: [
      "Chat with fast open-source LLMs through Groq",
      "Conversation history stored in SQLite",
      "REST API built with FastAPI",
      "Deployed and running on Render",
    ],
    technologies: ["Python", "FastAPI", "SQLite", "JavaScript", "Groq API", "Render"],
    contribution: "Built and deployed the full stack myself. A senior engineer reviewed and tested it.",
    decisions: [
      "FastAPI for a small, typed REST backend.",
      "SQLite to keep history persistent without running a separate database server.",
    ],
    learned: ["Deploying a Python backend, handling API keys safely and serving a frontend from it."],
    repoUrl: "https://github.com/mkdevelopss/groq-chatbot",
    demoUrl: "https://groq-chatbot-dhcy.onrender.com",
    visual: "chat-app",
  },
  {
    slug: "spanscalenet",
    title: "SpanScaleNet",
    summary:
      "A new CNN architecture that combines ideas from VGG, AlexNet, ResNet, DenseNet and EfficientNet, tested on CIFAR-10 for a research paper.",
    status: "in-progress",
    featured: true,
    category: "experiments",
    context: "Research, reviewed by a senior engineer",
    problem:
      "Classic CNN families each solve one problem well: depth, gradient flow, feature reuse or efficient scaling. The question is whether their strengths can be combined in one design.",
    solution:
      "Study each architecture, combine the parts that work into a new architecture, implement it in PyTorch and compare it on CIFAR-10. The results will go into a paper.",
    features: [
      "Architecture design drawing on five CNN families",
      "PyTorch implementation",
      "CIFAR-10 training experiments",
      "Research paper in progress",
    ],
    technologies: ["Python", "PyTorch", "CIFAR-10", "Google Colab", "Kaggle"],
    challenges: ["Training experiments on free GPU time from Colab and Kaggle."],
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
    visual: "generic",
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
    repoUrl: "",
    visual: "generic",
  },
];
