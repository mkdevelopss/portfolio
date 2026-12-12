import type { Profile } from "./types";

/**
 * Everything personal lives here. Empty strings and empty arrays are hidden
 * by the UI, so nothing shows until you fill it in.
 */
export const profile: Profile = {
  name: "Muzammil Khalid",
  shortName: "MK",
  title: "Software engineering student · AI/ML experience at Devsinc",
  headline: "I build machine learning models and the full-stack apps that put them to use.",
  intro:
    "Software engineering student at UMT in Lahore, with AI/ML experience at Devsinc. I build LLM apps with FastAPI, train deep learning models in PyTorch and TensorFlow, and ship web apps people can use.",
  about: [
    "I am a BS Software Engineering student at UMT, graduating in February 2028. My AI/ML experience at Devsinc includes working with a professional engineering team.",
    "I learn by building. My recent work covers a Groq-powered chatbot running live on Render, GAN and DCGAN image generators trained from scratch, and SpanScaleNet, a CNN architecture I am designing and testing for a research paper.",
    "I want to become a full-stack AI developer: someone who can take a model from a notebook to a product people use, and later move toward research on how those models are built.",
  ],
  principles: [
    {
      title: "Ship it",
      body: "A project counts when it runs somewhere other than my laptop.",
    },
    {
      title: "Label the work honestly",
      body: "Every project here says whether it is completed, in progress or planned.",
    },
    {
      title: "Debug from the error",
      body: "Read the traceback, form a hypothesis, test it, then ask for help.",
    },
  ],
  location: "Lahore, Pakistan",
  education: [
    {
      institution: "University of Management and Technology (UMT), Lahore",
      degree: "BS",
      field: "Software Engineering",
      dates: "Expected graduation February 2028",
      coursework: [
        "Machine Learning",
        "Artificial Intelligence",
        "Operating Systems",
        "Analysis of Algorithms",
        "Software Design and Architecture",
        "Object-oriented programming (Java)",
        "Database Systems",
      ],
    },
  ],
  certifications: [],
  achievements: [],
  learningInterests: [
    "Retrieval-augmented generation",
    "Language models from scratch",
    "Natural language processing",
    "Full-stack AI products",
  ],
  now: [
    { label: "Building", value: "LLM apps and full-stack AI projects" },
    { label: "Researching", value: "SpanScaleNet, a new CNN architecture" },
    { label: "Learning", value: "Karpathy's Zero to Hero and NLP" },
  ],
  availability: {
    open: true,
    text: "Open to internships, freelance and remote work",
  },
  links: {
    email: "muzammilkhalid7861@gmail.com",
    github: "https://github.com/mkdevelopss",
    linkedin: "https://www.linkedin.com/in/muzammil-khalid-7b856b301",
    resume: "/documents/Muzammil_Khalid_CV.pdf",
  },
  contact: {
    invitation:
      "I am looking for internships, freelance projects and remote roles in AI and full-stack development. Send a message here or email me directly.",
    preferences: "",
    formEndpoint: "",
  },
  siteUrl: "https://muzammil-khalid.vercel.app",
};
