import type { EventConfig } from "./schema";

/**
 * Single source of truth for GENX 2027: Agentic AI & Automation Workshop.
 * Keep unknown values as `null` or `[]` so the UI never invents details.
 */
export const eventData: EventConfig = {
  title: "GENX 2027",
  subtitle: "16 January 2027 · 12:00 PM – 4:00 PM IST",
  description:
    "You've asked a chatbot questions. Now see what happens when AI can actually do the task. Join us for an afternoon on AI agents.",
  badgeText: "AGENTIC AI & AUTOMATION WORKSHOP",
  communityName: "DataBiz × GDG Bhopal · MANIT",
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
  notifyUrl: null,
  durationLabel: "4 hours",
  fee: null,
  seats: null,
  venue: {
    name: "LRC Building, MANIT Bhopal",
    address:
      "Energy Center Road, Maulana Azad National Institute of Technology, Bhopal, Madhya Pradesh 462003",
    city: "Bhopal",
    mapUrl:
      "https://www.google.com/maps/dir/?api=1&destination=23.216644,77.409330",
    accessibilityNotes: null,
    coordinates: {
      lat: 23.216644,
      lng: 77.40933,
    },
    mainGateCoordinates: {
      lat: 23.220933,
      lng: 77.404044,
    },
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
    "For MBA, B.Tech, M.Tech and external participants. Basic programming knowledge is helpful. No experience building AI agents is needed.",
  beforeYouCome: [],
  postEvent: {
    slidesUrl: null,
    repoUrl: null,
    recordingUrl: null,
  },
  legal: {
    copyrightHolder: "DataBiz × GDG Bhopal · MANIT",
    disclaimer:
      "DataBiz × GDG Bhopal · MANIT is an independent student developer community collaboration. This event is not officially run, organised, or endorsed by Google LLC.",
  },
};
