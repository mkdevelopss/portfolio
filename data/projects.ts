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
    slug:"hal-pk", title:"Hal.pk", category:"web", status:"in-progress", featured:false,visual:"website",
    image:{src:"/images/hal-pk.webp",width:1440,height:900,alt:"Hal.pk shopping catalogue"},
    summary:"A shopping catalogue for comparing products, saving favourites and checking delivery eligibility.",
    problem:"Shipping can change the cost of a purchase at checkout.",
    solution:"Let shoppers narrow results to free delivery, save an option and check the cart.",
    technologies:["JavaScript","HTML","CSS"], features:["Delivery filter","Saved items","Cart summary"]
  },
  {
    slug: "support-rag-chatbot",
    image: {src: "/images/inkwell.webp", width: 1440, height: 900, alt: "Inkwell chat workspace using a sample employee session"},
    title: "Inkwell · Document Q&A",
    repoUrl: "https://github.com/mkdevelopss/Rag-bot",
    summary:
      "A document assistant that searches a shared company library and streams answers with source citations. The preview uses a demo session.",
    status: "in-progress",
    featured: true,
    category: "ai",
    solution:
      "PDF text extraction, chunking, embeddings and ChromaDB similarity search feed grounded answers from Groq or Gemini, served by FastAPI.",
    features: [
      "Upload PDFs and policies",
      "Answers grounded in retrieved text",
      "States when the answer is not in the documents",
    ],
    technologies: ["Python", "FastAPI", "React", "ChromaDB", "Sentence Transformers", "Gemini API"],
    visual: "pipeline",
  },
  {
    slug: "jazan-contractor",
    title: "Jazan Contractor",
    summary: "A UAE construction portfolio where clients can explore completed builds, estimate a budget and request a quote.",
    status: "completed",
    featured: false,
    category: "web",
    problem: "A villa owner and an industrial client need different evidence before they contact a contractor.",
    solution: "I grouped projects by type and put a cost planner next to the enquiry flow. The public site sends requests to a separate team inbox.",
    features: [
      "Project photography and service pages",
      "Interactive cost estimates",
      "Enquiry form and private inbox"
    ],
    technologies: [
      "JavaScript",
      "Cloudflare Workers",
      "D1"
    ],
    visual: "website",
    image: {
      src: "/images/jazan.webp",
      width: 1040,
      height: 650,
      alt: "Jazan’s construction site with the projects link and quote request"
    },
    demoUrl: "https://jazancontractor.hhdcga.workers.dev"
  },
  {
    slug: "marketbid",
    title: "MarketBid",
    summary: "A Lahore marketplace for comparing repair quotes, finding local shops and buying or selling electronics.",
    status: "completed",
    featured: true,
    category: "web",
    problem: "A low repair price can hide differences in parts and warranty coverage.",
    solution: "I brought the price, part quality and warranty into a single comparison and built separate flows for customers and repair shops.",
    features: [
      "Repair requests and quote comparison",
      "Shop profiles and job tracking",
      "Urdu and English layouts"
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Supabase"
    ],
    visual: "website",
    image: {
      src: "/images/marketbid.webp",
      width: 1440,
      height: 900,
      alt: "MarketBid repair search and phone marketplace"
    },
    demoUrl: "https://marketbid-nine.vercel.app"
  },
  {
    slug: "fooddora",
    title: "FoodDora",
    summary: "Restaurant discovery, table bookings and QR ordering for diners in Pakistan, connected to the kitchen and billing desk.",
    status: "completed",
    featured: true,
    category: "web",
    problem: "Several diners can order separately at one table. The kitchen and cashier still need a consistent view of the order.",
    solution: "A table QR code opens a guest menu on each phone. Staff see the same service through role-specific views for ordering, preparation and billing.",
    features: [
      "Location-based discovery",
      "QR menus and shared tables",
      "Kitchen and cashier views"
    ],
    technologies: [
      "React",
      "FastAPI",
      "PostgreSQL"
    ],
    visual: "website",
    image: {
      src: "/images/fooddora.webp",
      width: 1440,
      height: 900,
      alt: "FoodDora’s local restaurant discovery page"
    },
    demoUrl: "https://fooddora.app"
  },
  {
    slug: "justclip",
    title: "JustClip",
    summary: "A tool for turning live streams into captioned vertical clips that keep the speaker in frame.",
    status: "completed",
    featured: false,
    category: "ai",
    problem: "A fixed portrait crop can cut the speaker out of a wide livestream.",
    solution: "I extended the open-source PeakCut project by haziqahmedqasmi with face tracking and a Groq Whisper transcription option.",
    features: [
      "Speaker-following vertical crop",
      "Caption generation",
      "YouTube, Twitch and Kick inputs"
    ],
    technologies: [
      "Python",
      "Whisper",
      "FFmpeg"
    ],
    visual: "website",
    image: {
      src: "/images/justclip.webp",
      width: 1440,
      height: 900,
      alt: "JustClip landing page with vertical clip previews"
    },
    demoUrl: "https://justclip.onrender.com"
  },
  {
    slug: "distributionos",
    title: "DistributionOS",
    summary: "A workspace for Pakistani distributors to manage inventory, retailer credit, orders and deliveries.",
    status: "in-progress",
    featured: false,
    category: "web",
    problem: "Dispatchers, sales staff and owners need different views of the same stock and outstanding balances.",
    solution: "Company-specific dashboards connect order entry, warehouse movements and field collections. The preview uses the sample company.",
    features: [
      "Warehouse stock and purchases",
      "Retailer balances and collections",
      "Delivery and sales workflows"
    ],
    technologies: [
      "FastAPI",
      "React",
      "PostgreSQL"
    ],
    visual: "website",
    image: {
      src: "/images/distributionos.webp",
      width: 1440,
      height: 900,
      alt: "DistributionOS owner dashboard with sample company data"
    }
  },
  {
    slug: "ai-pr-reviewer",
    title: "AI PR Reviewer",
    summary: "A pull request reviewer that checks code changes against the acceptance criteria in a linked ticket.",
    status: "completed",
    featured: false,
    category: "ai",
    problem: "A passing test suite alone cannot tell a reviewer whether the change meets the brief.",
    solution: "A GitHub webhook connects a diff to its Jira or Azure DevOps ticket. Uncertain checks stop the automatic merge and produce review feedback.",
    features: [
      "Ticket lookup",
      "Diff review against acceptance criteria",
      "Status checks and feedback"
    ],
    technologies: [
      "Python",
      "GitHub Webhooks",
      "Jira"
    ],
    visual: "website",
    image: {
      src: "/images/ai-pr-reviewer.webp",
      width: 1360,
      height: 850,
      alt: "Review activity and acceptance checks dashboard"
    },
    repoUrl: "https://github.com/mkdevelopss/ai-pr-reviewer"
  },
  {
    slug: "repo-analyzer",
    title: "GitHub Repository Analyzer",
    summary: "A guided first look at an unfamiliar repository, from its technology stack to the files worth reading first.",
    status: "completed",
    featured: false,
    category: "web",
    problem: "Getting oriented in a new codebase often means opening many manifests and configuration files.",
    solution: "The analyzer gathers evidence from the repository and presents the stack, structure and comparisons in a report.",
    features: [
      "Stack detection with evidence",
      "Repository structure report",
      "Side-by-side comparisons"
    ],
    technologies: [
      "Python",
      "GitHub API"
    ],
    visual: "website",
    image: {
      src: "/images/repo-analyzer.webp",
      width: 1360,
      height: 850,
      alt: "Repository Analyzer reporting on the public Requests project"
    },
    repoUrl: "https://github.com/mkdevelopss/github-repo-analyzer"
  },
  {
    slug: "brief-to-tickets",
    title: "Brief to Jira Tickets",
    summary: "A planning tool that turns a client brief into development tickets and flags open questions.",
    status: "completed",
    featured: false,
    category: "ai",
    problem: "An incomplete brief can turn guesses into requirements before a developer sees it.",
    solution: "The tool separates proposed tickets from questions so a team can review the assumptions before creating Jira issues.",
    features: [
      "Brief analysis",
      "Clarification questions",
      "Ticket previews"
    ],
    technologies: [
      "Python",
      "Groq",
      "Jira"
    ],
    visual: "website",
    image: {
      src: "/images/brief-to-jira.webp",
      width: 1360,
      height: 850,
      alt: "Proposed tickets and clarification questions for a sample brief"
    },
    repoUrl: "https://github.com/mkdevelopss/brief-to-jira-tickets"
  },

  {
    slug: "groq-chatbot",
    title: "Groq Chatbot",
    summary:
      "A full-stack chat app on the Groq API: switch between open models, set your own system prompt and temperature, and keep chat history. FastAPI and SQLite backend, deployed on Render.",
    status: "completed",
    featured: false,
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
    image: { src: "/images/spanscalenet.webp", width: 1280, height: 800, alt: "CIFAR-10 test accuracy from the reported research results" },
    title: "SpanScaleNet",
    summary:
      "Research on a fourth way to scale CNNs: connection span, how many earlier blocks each block reads. 51 training runs on CIFAR-10, a pre-registered test, and a paper reporting the honest result.",
    status: "in-progress",
    featured: false,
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
    image: {src: "/images/gan.webp", width: 1440, height: 900, alt: "Streamlit running the trained DCGAN cat generator"},
    title: "GAN vs DCGAN Cat Faces",
    summary:
      "Two image generators, a plain GAN and a DCGAN, trained from scratch on cat faces from the AFHQ dataset and compared side by side.",
    status: "completed",
    featured: false,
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
    image: {src: "/images/classifier-training.webp", width: 996, height: 622, alt: "Training and validation accuracy and loss from the classifier notebook"},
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
    slug: "insurance-claim-prediction",
    image: {src: "/images/insurance-claims.webp", width: 868, height: 563, alt: "Notebook chart of claim counts by area cluster"},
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
    image: { src: "/images/skillswap-ai.webp", width: 1280, height: 800, alt: "UI concept for matching mentors and learners" },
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
    image: { src: "/images/netpulse.webp", width: 1280, height: 800, alt: "UI concept with illustrative network health data" },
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
    image: { src: "/images/realtime-chat-in-c.webp", width: 1280, height: 800, alt: "Illustrative terminal conversation between two chat processes" },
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
    image: { src: "/images/java-quiz-app.webp", width: 1280, height: 800, alt: "UI concept showing a Java inheritance quiz" },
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
    image: { src: "/images/portfolio.webp", width: 1440, height: 900, alt: "Muzammil Khalid portfolio with the Neural Bloom animation" },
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
