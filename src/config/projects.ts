import type { ProjectsConfig } from "./schema";

export const projectsData: ProjectsConfig = {
  isSampleIdeas: true,
  note: "Sample project ideas shown for illustration. Final hands-on build tracks will be confirmed closer to the event.",
  items: [
    {
      id: "research-assistant",
      title: "AI Research Assistant",
      description:
        "An autonomous agent that breaks down a research question, searches trusted sources, extracts citations, and synthesizes a structured brief.",
      technologies: ["LLM", "Web Search Tool", "Agentic RAG", "Structured Output"],
      imagePublicId: null,
      localPlaceholder: "research",
      imageAlt: "Conceptual diagram of an AI Research Assistant workflow",
      demoUrl: null,
      repoUrl: null,
      accent: "blue",
    },
    {
      id: "task-planner",
      title: "Autonomous Task Planner",
      description:
        "Turns a high-level goal into a prioritized action plan with milestones, dependency checks, and adaptive replanning when constraints change.",
      technologies: ["Task Decomposition", "State Graph", "JSON Schema", "Memory"],
      imagePublicId: null,
      localPlaceholder: "planner",
      imageAlt: "Conceptual diagram of an Autonomous Task Planner workflow",
      demoUrl: null,
      repoUrl: null,
      accent: "violet",
    },
    {
      id: "coding-assistant",
      title: "AI Coding Assistant",
      description:
        "Reads repository context, proposes targeted patches, executes test commands, and iterates on errors before summarizing changes.",
      technologies: ["Tool Calling", "AST / Search", "Feedback Loop", "Guardrails"],
      imagePublicId: null,
      localPlaceholder: "coding",
      imageAlt: "Conceptual diagram of an AI Coding Assistant workflow",
      demoUrl: null,
      repoUrl: null,
      accent: "cyan",
    },
    {
      id: "workflow-automation",
      title: "Workflow Automation Agent",
      description:
        "Connects docs, emails, calendars, and issue trackers to automate repetitive multi-step operations with human approval gates.",
      technologies: ["API Connectors", "Routing", "Human-in-the-Loop", "Retries"],
      imagePublicId: null,
      localPlaceholder: "automation",
      imageAlt: "Conceptual diagram of a Workflow Automation Agent pipeline",
      demoUrl: null,
      repoUrl: null,
      accent: "blue",
    },
    {
      id: "multi-agent-collab",
      title: "Multi-Agent Collaboration",
      description:
        "A coordinated crew of specialized agents—planner, researcher, builder, and critic—collaborating through typed handoffs to solve complex tasks.",
      technologies: ["LangGraph", "Supervisor Pattern", "Shared State", "Evaluation"],
      imagePublicId: null,
      localPlaceholder: "multi-agent",
      imageAlt: "Conceptual diagram of Multi-Agent Collaboration architecture",
      demoUrl: null,
      repoUrl: null,
      accent: "violet",
    },
  ],
};
