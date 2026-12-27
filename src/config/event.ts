import type { EventConfig } from "./schema";

/**
 * Single source of truth for event details.
 * Keep unknown values as `null` or `[]` so the UI renders honest TBA / empty states.
 * Dates MUST use ISO 8601 format with an explicit offset (e.g. "2027-02-20T10:00:00+05:30").
 */
export const eventData: EventConfig = {
  title: "Build the Future with Agentic AI",
  subtitle: "From AI Models to Autonomous Agents",
  description:
    "Explore the next evolution of artificial intelligence. Learn how intelligent AI agents reason, plan, use tools, and execute real-world tasks through hands-on learning and live demonstrations.",
  badgeText: "GDG Community Workshop",
  communityName: "GDG on Campus — MANIT",
  collegeName: "MANIT Bhopal",
  collegeShortName: "MANIT",
  gdgLogoPublicId: null,
  gdgLogoAlt: "Official GDG logo placeholder",
  isGdgLogoConfirmed: false,
  startDate: null,
  endDate: null,
  registrationDeadline: null,
  timezone: "Asia/Kolkata",
  registrationStatus: "soon",
  unstopUrl: null,
  fee: null,
  seats: null,
  venue: {
    name: null,
    address: null,
    city: null,
    mapUrl: null,
    accessibilityNotes: null,
  },
  contact: {
    email: null,
    organisers: [],
    socials: {
      instagram: null,
      linkedin: null,
      discord: null,
      whatsapp: null,
      github: null,
      website: null,
    },
  },
  prerequisites:
    "Basic programming knowledge is helpful. No prior experience building AI agents is required.",
  beforeYouCome: [
    {
      id: "laptop",
      category: "hardware",
      title: "Laptop & Charger",
      detail: null,
      isConfirmed: false,
    },
    {
      id: "software",
      category: "software",
      title: "Development Environment & Runtime",
      detail: null,
      isConfirmed: false,
    },
    {
      id: "accounts",
      category: "accounts",
      title: "Required Developer Accounts",
      detail: null,
      isConfirmed: false,
    },
    {
      id: "api-keys",
      category: "api-keys",
      title: "LLM / Tool API Keys",
      detail: null,
      isConfirmed: false,
    },
  ],
  postEvent: {
    slidesUrl: null,
    repoUrl: null,
    recordingUrl: null,
  },
  legal: {
    copyrightHolder: "GDG on Campus — MANIT",
    disclaimer:
      "GDG on Campus is an independent student developer community. This event is not officially run, organized, or endorsed by Google LLC.",
  },
};
