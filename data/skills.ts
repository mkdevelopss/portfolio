import type { SkillGroup, SkillStatus } from "./types";

/** The basis for the labels. Nothing here is a percentage or a self-rating. */
export const skillStatusLabels: Record<SkillStatus, { label: string; basis: string }> = {
  project: { label: "In a project", basis: "Used in a project on this page." },
  coursework: { label: "Coursework and practice", basis: "Used in classes or practice work." },
  learning: { label: "Learning now", basis: "Actively studying, not yet shipped." },
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    items: [
      { name: "Python", status: "project", note: "Groq chatbot backend, SpanScaleNet, GANs, insurance claim pipeline." },
      { name: "JavaScript and TypeScript", status: "project", note: "Groq chatbot frontend and this site." },
      { name: "C", status: "project", note: "Real-time chat system with shared memory, semaphores and threads." },
      { name: "SQL", status: "project", note: "SQLite in the Groq chatbot, MySQL in coursework." },
      { name: "C++", status: "coursework", note: "Data structures and algorithms." },
      { name: "Java", status: "coursework", note: "Object-oriented programming coursework." },
      { name: "Dart", status: "coursework", note: "Flutter app development practice." },
    ],
  },
  {
    title: "Machine learning",
    items: [
      { name: "scikit-learn, Pandas, NumPy", status: "project", note: "Insurance claim prediction pipeline." },
      { name: "XGBoost and LightGBM", status: "project", note: "Compared against three other models on imbalanced data." },
      { name: "Imbalanced data (SMOTE)", status: "project", note: "Oversampling the rare claim class." },
      { name: "EDA and model evaluation", status: "project" },
    ],
  },
  {
    title: "Deep learning",
    items: [
      { name: "PyTorch", status: "project", note: "SpanScaleNet implementation and CIFAR-10 experiments." },
      { name: "TensorFlow and Keras", status: "project", note: "GAN, DCGAN and the cats vs dogs classifier." },
      { name: "CNNs and transfer learning", status: "project", note: "MobileNetV2 classifier and SpanScaleNet." },
      { name: "GANs and DCGANs", status: "project", note: "Cat-face generators trained from scratch." },
    ],
  },
  {
    title: "LLMs and generative AI",
    items: [
      { name: "LLM APIs (Groq, Gemini, OpenAI, Anthropic)", status: "project", note: "Groq chatbot, this site's assistant and the Java quiz app." },
      { name: "Retrieval-augmented generation", status: "project", note: "This site's assistant retrieves from the portfolio before answering. A document chatbot is in progress." },
      { name: "LangChain, ChromaDB, Sentence Transformers", status: "learning", note: "Support chatbot in progress." },
      { name: "Prompt engineering", status: "project" },
    ],
  },
  {
    title: "Web and backend",
    items: [
      { name: "FastAPI", status: "project", note: "Groq chatbot REST API." },
      { name: "React and Next.js", status: "project", note: "This site and the Java quiz app." },
      { name: "MongoDB", status: "project", note: "Contact messages and site settings on this site." },
      { name: "HTML and CSS", status: "project" },
      { name: "Flutter", status: "coursework" },
    ],
  },
  {
    title: "Tools and deployment",
    items: [
      { name: "Git and GitHub", status: "project", note: "All public projects, and Git workflows at Devsinc." },
      { name: "Render and Vercel", status: "project", note: "Groq chatbot on Render, this site on Vercel." },
      { name: "Linux and POSIX threads", status: "project" },
      { name: "Google Colab, Kaggle, Jupyter", status: "project", note: "Model training on free GPUs." },
    ],
  },
];
