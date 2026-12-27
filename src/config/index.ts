import { z } from "zod";
import { eventData } from "./event";
import { faqsData } from "./faqs";
import { mediaData } from "./media";
import { navigationData } from "./navigation";
import { projectsData } from "./projects";
import { scheduleData } from "./schedule";
import {
  eventSchema,
  faqItemSchema,
  mediaConfigSchema,
  navigationItemSchema,
  projectsConfigSchema,
  scheduleItemSchema,
  speakerSchema,
  sponsorSchema,
  topicsConfigSchema,
} from "./schema";
import { speakersData } from "./speakers";
import { sponsorsData } from "./sponsors";
import { topicsData } from "./topics";

/**
 * Validated configuration singletons.
 * Any schema mismatch (e.g. open registration without a valid Unstop URL)
 * throws a descriptive error during build / startup.
 */
export const eventConfig = eventSchema.parse(eventData);
export const navigationConfig = z.array(navigationItemSchema).parse(navigationData);
export const topicsConfig = topicsConfigSchema.parse(topicsData);
export const projectsConfig = projectsConfigSchema.parse(projectsData);
export const speakersConfig = z.array(speakerSchema).parse(speakersData);
export const scheduleConfig = z.array(scheduleItemSchema).parse(scheduleData);
export const sponsorsConfig = z.array(sponsorSchema).parse(sponsorsData);
export const faqsConfig = z.array(faqItemSchema).parse(faqsData);
export const mediaConfig = mediaConfigSchema.parse(mediaData);

export type * from "./schema";
