import type { TopicsConfig } from "./schema";

export const topicsData: TopicsConfig = {
  isConfirmedSyllabus: false,
  note: "Proposed syllabus — final modules and pacing will be confirmed ahead of the workshop.",
  items: [
    {
      id: "ai-agents",
      order: 1,
      title: "Introduction to AI Agents",
      phase: "Foundations",
      summary:
        "How autonomous agents differ from single-turn chat models across goals, agency, and feedback loops.",
      tags: ["Agency", "Mental Model"],
    },
    {
      id: "llms-architectures",
      order: 2,
      title: "LLMs & Agent Architectures",
      phase: "Foundations",
      summary:
        "Core building blocks: model reasoning engine, system instructions, tool registries, state, and orchestration loops.",
      tags: ["ReAct", "Architecture"],
    },
    {
      id: "prompting-structured",
      order: 3,
      title: "Prompting & Structured Outputs",
      phase: "Foundations",
      summary:
        "Designing reliable instructions and typed JSON schemas so agent outputs can drive downstream code safely.",
      tags: ["Schemas", "Reliability"],
    },
    {
      id: "tool-calling",
      order: 4,
      title: "Tool Calling & Function Execution",
      phase: "Core Mechanics",
      summary:
        "Connecting models to APIs, search, calculators, and code execution with clear contracts and validation.",
      tags: ["APIs", "Validation"],
    },
    {
      id: "memory-context",
      order: 5,
      title: "Memory & Context Management",
      phase: "Core Mechanics",
      summary:
        "Handling short-term scratchpads, conversation state, and long-term retrieval without overflowing context windows.",
      tags: ["State", "Context"],
    },
    {
      id: "planning-reasoning",
      order: 6,
      title: "Planning & Reasoning",
      phase: "Core Mechanics",
      summary:
        "Task decomposition, step verification, self-reflection, and recovering gracefully when tool calls fail.",
      tags: ["Planning", "Reflection"],
    },
    {
      id: "agentic-workflows",
      order: 7,
      title: "Agentic Workflows",
      phase: "Orchestration",
      summary:
        "Combining deterministic control flow with LLM decision nodes for predictable routing, retries, and guardrails.",
      tags: ["Routing", "Guardrails"],
    },
    {
      id: "langgraph",
      order: 8,
      title: "LangGraph & Stateful Graphs",
      phase: "Orchestration",
      summary:
        "Modeling cyclical multi-step agents as explicit graphs with typed state, checkpoints, and human-in-the-loop pauses.",
      tags: ["Graphs", "Checkpoints"],
    },
    {
      id: "rag",
      order: 9,
      title: "Agentic RAG",
      phase: "Orchestration",
      summary:
        "Grounding agents in external documents with query rewriting, hybrid retrieval, and relevance checks.",
      tags: ["Retrieval", "Grounding"],
    },
    {
      id: "multi-agent",
      order: 10,
      title: "Multi-Agent Systems",
      phase: "Production",
      summary:
        "Coordinating specialized roles such as planners, researchers, coders, and reviewers across shared workflows.",
      tags: ["Collaboration", "Handoffs"],
    },
    {
      id: "building-deployment",
      order: 11,
      title: "Building, Evaluation & Deployment",
      phase: "Production",
      summary:
        "Tracing agent runs, evaluating task completion, controlling latency and token cost, and shipping safely.",
      tags: ["Eval", "Observability"],
    },
    {
      id: "use-cases",
      order: 12,
      title: "Real-World Use Cases",
      phase: "Production",
      summary:
        "Applying agentic patterns to software engineering, research automation, campus projects, and operations.",
      tags: ["Impact", "Shipping"],
    },
  ],
};
