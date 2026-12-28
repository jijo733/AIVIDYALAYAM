/** Launch courses. To add a new course later: use Admin -> Courses -> New course (no code needed). */
export interface SeedCourse {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  audience: string;
  learn: string[];
  outline: [string, string][];
  faq: [string, string][];
  seoTitle: string;
  seoDescription: string;
}

const commonFaq: [string, string][] = [
  ["Do I need any technical knowledge?", "No. The material starts from zero and uses simple language and everyday examples."],
  ["How do I get the material after paying?", "Pay by GPay/UPI, submit your transaction number, and we verify it (usually within a few hours). Your course then opens in your dashboard."],
  ["What is the ₹499 webinar?", "An optional live, interactive session with the founder where you can ask questions and practise. It is open to learners who already have the ₹199 material."],
  ["Can I study on my phone?", "Yes. The whole website and the study material work on mobile phones."],
];

export const SEED_COURSES: SeedCourse[] = [
  {
    slug: "ai-basics",
    title: "AI Basics",
    subtitle: "Understand AI in plain language - no technical background needed.",
    summary: "A gentle start: what AI is, how it works, what it can and cannot do, and how to use it safely.",
    description:
      "AI Basics is built for complete beginners. You will learn what artificial intelligence really is, how tools like ChatGPT work in simple terms, where AI is used in daily life and government work, and how to use it responsibly. By the end you will feel confident talking about AI and trying it yourself.",
    audience: "Government employees, students, homemakers, job seekers and anyone with zero knowledge of AI.",
    learn: [
      "What AI, machine learning and generative AI mean - in simple words",
      "How chatbots like ChatGPT understand and answer questions",
      "Where AI is already used in offices, banks, hospitals and schools",
      "How to write clear instructions (prompts) and get better answers",
      "Privacy, safety and honest use of AI at work and study",
      "A simple roadmap for what to learn next",
    ],
    outline: [
      ["What is AI?", "Plain-language definitions and real-life examples"],
      ["How AI learns", "Data, patterns and prediction without maths"],
      ["Generative AI and chatbots", "Text, image and voice AI explained"],
      ["Your first prompts", "Ask better questions, get better results"],
      ["AI at work and study", "Practical use cases for office staff and students"],
      ["Using AI safely", "Privacy, mistakes and responsible use"],
    ],
    faq: [...commonFaq],
    seoTitle: "AI Basics Course for Beginners in India | AI Vidyalayam",
    seoDescription: "Learn AI from zero in simple language. Self-paced AI basics study material for just ₹199, with optional live webinars. Made for beginners, students and government employees.",
  },
  {
    slug: "ai-tools",
    title: "AI Tools",
    subtitle: "Use the best everyday AI tools to save hours of work.",
    summary: "Hands-on guide to practical AI tools for writing, research, presentations, images and office work.",
    description:
      "AI Tools shows you the most useful AI tools and exactly how to use them for real tasks - drafting letters and reports, summarising documents, creating presentations, translating, researching and more. Every lesson is step by step, with ready-to-use prompt templates.",
    audience: "Office staff, government employees, teachers, students and professionals who want to work faster.",
    learn: [
      "The best free and low-cost AI tools and what each is good for",
      "Write, edit and translate letters, notes and reports with AI",
      "Summarise long documents, PDFs and meetings in minutes",
      "Create presentations, images and simple designs with AI",
      "Ready-made prompt templates for office and study tasks",
      "How to check AI answers so you can trust the result",
    ],
    outline: [
      ["Choosing the right AI tool", "A simple map of the AI tool landscape"],
      ["AI for writing and translation", "Letters, notes, emails and local-language help"],
      ["AI for research and summaries", "Read faster and understand more"],
      ["AI for presentations and images", "Slides and visuals without design skills"],
      ["Prompt templates", "Copy-paste prompts that work"],
      ["Checking and trusting AI output", "Spot mistakes before they matter"],
    ],
    faq: [...commonFaq],
    seoTitle: "AI Tools Course - Learn ChatGPT & Practical AI Tools | AI Vidyalayam",
    seoDescription: "Learn to use practical AI tools for writing, research, presentations and office work. Self-paced study material for ₹199 with optional live webinars.",
  },
  {
    slug: "ai-rag-pipeline",
    title: "AI RAG Pipeline",
    subtitle: "Build an AI assistant that answers from your own documents.",
    summary: "Learn Retrieval-Augmented Generation (RAG): how to make AI answer accurately from your own files.",
    description:
      "Retrieval-Augmented Generation (RAG) lets an AI assistant answer questions using your own documents instead of guessing. This course explains the idea in simple language and walks through the pipeline - documents, chunking, embeddings, vector search and answer generation - so you can plan and build your own document assistant.",
    audience: "IT staff, developers, analysts and curious learners who already know the basics of AI.",
    learn: [
      "What RAG is and why it reduces wrong answers",
      "The RAG pipeline: load, split, embed, store, retrieve, answer",
      "Embeddings and vector databases explained simply",
      "Designing a document Q&A assistant step by step",
      "Testing quality and avoiding common mistakes",
      "Privacy and cost considerations for real projects",
    ],
    outline: [
      ["Why AI needs your data", "The problem RAG solves"],
      ["Documents and chunking", "Preparing content for AI"],
      ["Embeddings and vector search", "How the right passage is found"],
      ["Putting the pipeline together", "From question to grounded answer"],
      ["Testing and improving", "Measure quality and fix weak answers"],
      ["Going to production", "Privacy, cost and maintenance"],
    ],
    faq: [
      ["Do I need to be a programmer?", "Basic computer comfort is enough to follow the concepts. Some lessons show code samples, but the material explains every step in plain language."],
      ...commonFaq.slice(1),
    ],
    seoTitle: "AI RAG Pipeline Course - Build a Document Q&A Assistant | AI Vidyalayam",
    seoDescription: "Learn Retrieval-Augmented Generation (RAG) step by step: chunking, embeddings, vector search and grounded answers. Self-paced material for ₹199.",
  },
  {
    slug: "n8n-automation",
    title: "n8n Automation",
    subtitle: "Automate repetitive work with n8n - no heavy coding.",
    summary: "Learn the n8n workflow tool to connect apps, move data and automate daily tasks.",
    description:
      "n8n is a powerful workflow automation tool. This course teaches you to build automations visually: triggers, nodes, data mapping, webhooks, scheduling and connecting AI to your workflows. You will build useful automations such as form-to-sheet, email alerts and AI-assisted replies.",
    audience: "Office professionals, freelancers, small business owners and IT beginners.",
    learn: [
      "What n8n is and how to set it up",
      "Triggers, nodes, expressions and data flow",
      "Connect Google Sheets, email, WhatsApp-style messaging and forms",
      "Use webhooks and schedules to run automations on their own",
      "Add AI steps to summarise, classify and reply",
      "Handle errors and keep workflows reliable",
    ],
    outline: [
      ["Getting started with n8n", "Set-up options and the editor tour"],
      ["Your first workflow", "Trigger, action, test and activate"],
      ["Working with data", "Mapping fields and simple expressions"],
      ["Connecting your apps", "Sheets, email, forms and more"],
      ["Adding AI to workflows", "Summaries, classification and replies"],
      ["Reliable automations", "Error handling, scheduling and monitoring"],
    ],
    faq: [...commonFaq],
    seoTitle: "n8n Automation Course for Beginners | AI Vidyalayam",
    seoDescription: "Learn n8n workflow automation from scratch: triggers, webhooks, apps and AI steps. Self-paced study material for ₹199 with optional live webinars.",
  },
  {
    slug: "workflow-automation",
    title: "Workflow Automation",
    subtitle: "Turn your daily office routines into smooth automated workflows.",
    summary: "Learn to find, design and automate repetitive processes using no-code and AI tools.",
    description:
      "Workflow Automation teaches you how to spot tasks worth automating, map them step by step, and automate them with no-code tools and AI. It focuses on practical thinking - process mapping, choosing tools, testing and measuring time saved - so it works for any office, business or department.",
    audience: "Government and corporate office staff, managers, entrepreneurs and students.",
    learn: [
      "How to find tasks that are worth automating",
      "Map any process into simple steps and decision points",
      "Choose between no-code tools, spreadsheets and AI",
      "Build, test and roll out a first automation",
      "Measure time and cost saved",
      "Keep data secure while automating",
    ],
    outline: [
      ["Thinking in workflows", "Triggers, steps and outcomes"],
      ["Finding what to automate", "A simple scoring method"],
      ["Mapping your process", "Diagrams anyone can draw"],
      ["No-code tools and AI helpers", "Picking the right tool"],
      ["Build and test", "From idea to working automation"],
      ["Measure and improve", "Prove the value and keep improving"],
    ],
    faq: [...commonFaq],
    seoTitle: "Workflow Automation Course - Automate Office Work | AI Vidyalayam",
    seoDescription: "Learn to map and automate repetitive office workflows with no-code tools and AI. Self-paced study material for ₹199, plus optional live webinars.",
  },
];
