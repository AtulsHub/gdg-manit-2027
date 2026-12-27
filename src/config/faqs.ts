import type { FaqItem } from "./schema";

/**
 * Set `answer: null` for details that are not finalized yet.
 * The UI automatically displays "Details will be announced soon".
 */
export const faqsData: FaqItem[] = [
  {
    id: "what-is-agentic-ai",
    question: "What is Agentic AI?",
    answer:
      "Agentic AI refers to AI systems that go beyond single-turn prompt-and-response chat. Given a goal, an agent can reason, plan steps, invoke external tools or APIs, inspect results, and adapt its next action until the task is complete.",
  },
  {
    id: "who-can-attend",
    question: "Who can attend this workshop?",
    answer:
      "Open to all! Including MBA, B.Tech, M.Tech students, developers, AI enthusiasts, and external participants. Our participation target is 300+ attendees.",
  },
  {
    id: "prior-knowledge",
    question: "What prior knowledge is required?",
    answer:
      "Basic programming knowledge is helpful. No prior experience building AI agents is required.",
  },
  {
    id: "beginner-friendly",
    question: "Is this workshop suitable for beginners?",
    answer:
      "Yes. We start with core foundations and mental models before gradually moving into live demos, tool calling, orchestration, and guided hands-on experimentation.",
  },
  {
    id: "hands-on",
    question: "Will there be hands-on work?",
    answer:
      "Yes. The proposed format includes live demonstrations alongside a guided hands-on lab where participants can experiment with agent workflows and get mentor support.",
  },
  {
    id: "fee",
    question: "Is there a registration fee?",
    answer: null,
  },
  {
    id: "certificates",
    question: "Will participants receive certificates?",
    answer: null,
  },
  {
    id: "what-to-bring",
    question: "What should I bring to the workshop?",
    answer: null,
  },
  {
    id: "venue",
    question: "Where is the venue?",
    answer:
      "MANIT Bhopal (subject to final approval). Exact auditorium/hall details will be announced soon.",
  },
  {
    id: "contact",
    question: "How can I contact the organizers?",
    answer: null,
  },
];
