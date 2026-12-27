import type { EventConfig } from "./schema";

/**
 * Single source of truth for event details.
 * Keep unknown values as `null` or `[]` so the UI renders honest TBA / empty states.
 * Dates MUST use ISO 8601 format with an explicit offset (e.g. "2027-01-16T12:00:00+05:30").
 */
export const eventData: EventConfig = {
  title: "GENX 2027 – The Next Era of AI",
  subtitle: "Think. Build. Automate.",
  description:
    "GENX 2027 is an AI- and technology-focused event bringing together students, developers, and technology enthusiasts for learning, innovation, and networking. Tentative duration: 3–4 hours (12:00 PM IST onwards).",
  badgeText: "DataBiz × GDG Bhopal",
  communityName: "DataBiz × GDG Bhopal",
  collegeName: "MANIT Bhopal",
  collegeShortName: "MANIT",
  gdgLogoPublicId: null,
  gdgLogoAlt: "Official GDG logo placeholder",
  isGdgLogoConfirmed: false,
  startDate: "2027-01-16T12:00:00+05:30",
  endDate: "2027-01-16T16:00:00+05:30",
  registrationDeadline: null,
  timezone: "Asia/Kolkata",
  registrationStatus: "soon",
  unstopUrl: null,
  fee: null,
  seats: 300,
  venue: {
    name: "MANIT Bhopal (subject to approval)",
    address: "Maulana Azad National Institute of Technology",
    city: "Bhopal",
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
    "Open to all — including MBA, B.Tech, M.Tech students and external participants. Basic curiosity about AI is all you need.",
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
    copyrightHolder: "DataBiz × GDG Bhopal",
    disclaimer:
      "GDG Bhopal is an independent developer community collaborating with DataBiz for GENX 2027. This event is not officially run, organized, or endorsed by Google LLC.",
  },
};
