import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  eventConfig,
  faqsConfig,
  scheduleConfig,
  topicsConfig,
  type EventConfig,
  type FaqItem,
  type ScheduleItem,
  type TopicsConfig,
} from "@/config";
import {
  eventSchema,
  faqItemSchema,
  scheduleItemSchema,
  topicsConfigSchema,
} from "@/config/schema";

const OVERRIDES_PATH = path.join(process.cwd(), "data", "cms-overrides.json");

export interface CmsContentBundle {
  event: EventConfig;
  topics: TopicsConfig;
  schedule: ScheduleItem[];
  faqs: FaqItem[];
  updatedAt: string | null;
}

const partialOverridesSchema = z.object({
  event: eventSchema.optional(),
  topics: topicsConfigSchema.optional(),
  schedule: z.array(scheduleItemSchema).optional(),
  faqs: z.array(faqItemSchema).optional(),
  updatedAt: z.string().optional(),
});

function readOverrides(): z.infer<typeof partialOverridesSchema> {
  try {
    if (!fs.existsSync(OVERRIDES_PATH)) return {};
    const raw = fs.readFileSync(OVERRIDES_PATH, "utf8");
    const parsed = partialOverridesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function getLiveCmsBundle(): CmsContentBundle {
  const overrides = readOverrides();
  return {
    event: overrides.event ?? eventConfig,
    topics: overrides.topics ?? topicsConfig,
    schedule: overrides.schedule ?? scheduleConfig,
    faqs: overrides.faqs ?? faqsConfig,
    updatedAt: overrides.updatedAt ?? null,
  };
}

export function saveCmsOverrides(
  bundle: Omit<CmsContentBundle, "updatedAt">,
): { ok: true; updatedAt: string } {
  const validated = {
    event: eventSchema.parse(bundle.event),
    topics: topicsConfigSchema.parse(bundle.topics),
    schedule: z.array(scheduleItemSchema).parse(bundle.schedule),
    faqs: z.array(faqItemSchema).parse(bundle.faqs),
    updatedAt: new Date().toISOString(),
  };

  const dir = path.dirname(OVERRIDES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(validated, null, 2), "utf8");
  return { ok: true, updatedAt: validated.updatedAt };
}

export function resetCmsOverrides(): void {
  if (fs.existsSync(OVERRIDES_PATH)) {
    fs.unlinkSync(OVERRIDES_PATH);
  }
}
