import type { ScheduleItem } from "./schema";

/**
 * Set startTime and endTime using ISO 8601 with offset once finalized.
 * Unconfirmed sessions display "TBA" automatically.
 */
export const scheduleData: ScheduleItem[] = [
  {
    id: "welcome",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Welcome & Check-In",
    description:
      "Opening remarks, community introduction, workshop goals, and environment sanity check.",
    speaker: null,
    type: "opening",
  },
  {
    id: "intro-agentic",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Introduction to Agentic AI",
    description:
      "Why autonomous agents matter, where they outperform standard prompting, and real-world expectations.",
    speaker: null,
    type: "talk",
  },
  {
    id: "architecture",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Agent Architectures & Reasoning Loops",
    description:
      "Breaking down goal framing, reasoning, planning, memory, and feedback-driven execution.",
    speaker: null,
    type: "architecture",
  },
  {
    id: "tools-orchestration",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Tools, RAG & Workflow Orchestration",
    description:
      "Connecting models to external tools, structured outputs, retrieval, and stateful graphs.",
    speaker: null,
    type: "orchestration",
  },
  {
    id: "live-demo",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Live Agent Build Demonstration",
    description:
      "Step-by-step walkthrough building and tracing an autonomous agent from scratch.",
    speaker: null,
    type: "demo",
  },
  {
    id: "hands-on",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Guided Hands-On Lab",
    description:
      "Build and experiment with your own tool-using AI agent workflow with mentor support.",
    speaker: null,
    type: "hands-on",
  },
  {
    id: "showcase",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Participant Showcase & Feedback",
    description:
      "Demo working prototypes, share learnings, and discuss next steps for campus and open-source projects.",
    speaker: null,
    type: "showcase",
  },
  {
    id: "qa",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Open Q&A & Mentorship",
    description:
      "Answers on agent architecture, careers in AI engineering, evaluation, and project ideas.",
    speaker: null,
    type: "qa",
  },
  {
    id: "closing",
    startTime: null,
    endTime: null,
    timeLabel: null,
    title: "Closing Remarks & Networking",
    description:
      "Wrap-up, resource sharing, community links, and post-workshop collaboration.",
    speaker: null,
    type: "closing",
  },
];
