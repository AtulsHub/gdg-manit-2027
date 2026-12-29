import { z } from "zod";

/**
 * ISO 8601 datetime string with an explicit UTC offset (e.g. 2027-02-15T09:30:00+05:30 or Z).
 */
export const isoWithOffsetSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/,
    "Date must be ISO 8601 with an explicit timezone offset (e.g. +05:30 or Z).",
  )
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid ISO 8601 date value.",
  });

export const safeUrlSchema = z
  .string()
  .url("Must be a valid URL.")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "URL must use http or https.",
  );

export const unstopUrlSchema = safeUrlSchema.refine(
  (val) => {
    try {
      const host = new URL(val).hostname.toLowerCase();
      return host === "unstop.com" || host.endsWith(".unstop.com");
    } catch {
      return false;
    }
  },
  "Open registration requires a valid unstop.com URL.",
);

export const registrationStatusSchema = z.enum(["soon", "open", "closed", "full"]);

export const eventSchema = z
  .object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
    description: z.string().min(1),
    badgeText: z.string().min(1),
    communityName: z.string().min(1),
    collegeName: z.string().nullable(),
    collegeShortName: z.string().nullable(),
    gdgLogoPublicId: z.string().nullable(),
    gdgLogoAlt: z.string().min(1),
    isGdgLogoConfirmed: z.boolean(),
    startDate: isoWithOffsetSchema.nullable(),
    endDate: isoWithOffsetSchema.nullable(),
    registrationDeadline: isoWithOffsetSchema.nullable(),
    timezone: z.literal("Asia/Kolkata"),
    registrationStatus: registrationStatusSchema,
    unstopUrl: safeUrlSchema.nullable(),
    notifyUrl: safeUrlSchema.nullable(),
    durationLabel: z.string().nullable(),
    fee: z.string().nullable(),
    seats: z.number().int().positive().nullable(),
    venue: z.object({
      name: z.string().nullable(),
      address: z.string().nullable(),
      city: z.string().nullable(),
      mapUrl: safeUrlSchema.nullable(),
      accessibilityNotes: z.string().nullable(),
      coordinates: z
        .object({
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
        })
        .nullable()
        .optional(),
      mainGateCoordinates: z
        .object({
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
        })
        .nullable()
        .optional(),
    }),
    contact: z.object({
      email: z.string().email().nullable(),
      organisers: z.array(
        z.object({
          name: z.string().min(1),
          role: z.string().nullable(),
          email: z.string().email().nullable(),
        }),
      ),
      socials: z.object({
        instagram: safeUrlSchema.nullable(),
        linkedin: safeUrlSchema.nullable(),
        discord: safeUrlSchema.nullable(),
        whatsapp: safeUrlSchema.nullable(),
        github: safeUrlSchema.nullable(),
        website: safeUrlSchema.nullable(),
      }),
    }),
    prerequisites: z.string().min(1),
    beforeYouCome: z.array(
      z.object({
        id: z.string().min(1),
        category: z.enum(["hardware", "software", "accounts", "api-keys"]),
        title: z.string().min(1),
        detail: z.string().nullable(),
        isConfirmed: z.boolean(),
      }),
    ),
    postEvent: z.object({
      slidesUrl: safeUrlSchema.nullable(),
      repoUrl: safeUrlSchema.nullable(),
      recordingUrl: safeUrlSchema.nullable(),
    }),
    legal: z.object({
      copyrightHolder: z.string().min(1),
      disclaimer: z.string().min(1),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.registrationStatus === "open") {
      if (!data.unstopUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["unstopUrl"],
          message:
            'When registrationStatus is "open", a valid unstopUrl on unstop.com is required.',
        });
      } else {
        const parsed = unstopUrlSchema.safeParse(data.unstopUrl);
        if (!parsed.success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["unstopUrl"],
            message: parsed.error.issues[0]?.message ?? "Invalid Unstop URL.",
          });
        }
      }
    }

    if (data.startDate && data.endDate) {
      if (Date.parse(data.endDate) <= Date.parse(data.startDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "endDate must be after startDate.",
        });
      }
    }
  });

export const navigationItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  href: z.string().regex(/^#[a-z0-9-]+$/, "Navigation href must be a section hash."),
});

export const topicSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  phase: z.enum(["Foundations", "Core Mechanics", "Orchestration", "Production"]),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)),
});

export const topicsConfigSchema = z.object({
  isConfirmedSyllabus: z.boolean(),
  note: z.string().min(1),
  items: z.array(topicSchema),
});

export const projectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  technologies: z.array(z.string().min(1)),
  imagePublicId: z.string().nullable(),
  localPlaceholder: z.string().min(1),
  imageAlt: z.string().min(1),
  demoUrl: safeUrlSchema.nullable(),
  repoUrl: safeUrlSchema.nullable(),
  accent: z.enum(["blue", "violet", "cyan"]),
});

export const projectsConfigSchema = z.object({
  isSampleIdeas: z.boolean(),
  note: z.string().min(1),
  items: z.array(projectSchema),
});

export const speakerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().nullable(),
  organisation: z.string().nullable(),
  bio: z.string().nullable(),
  portraitPublicId: z.string().nullable(),
  portraitAlt: z.string().min(1),
  expertise: z.array(z.string().min(1)),
  socials: z.object({
    linkedin: safeUrlSchema.nullable(),
    github: safeUrlSchema.nullable(),
    website: safeUrlSchema.nullable(),
  }),
  consentConfirmed: z.boolean(),
});

export const scheduleSessionTypeSchema = z.enum([
  "opening",
  "talk",
  "architecture",
  "orchestration",
  "demo",
  "hands-on",
  "showcase",
  "qa",
  "closing",
]);

export const scheduleItemSchema = z.object({
  id: z.string().min(1),
  startTime: isoWithOffsetSchema.nullable(),
  endTime: isoWithOffsetSchema.nullable(),
  timeLabel: z.string().nullable(),
  title: z.string().min(1),
  description: z.string().min(1),
  speaker: z.string().nullable(),
  type: scheduleSessionTypeSchema,
});

export const sponsorCategorySchema = z.enum([
  "title",
  "technology",
  "community",
  "supporting",
]);

export const sponsorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: sponsorCategorySchema,
  logoPublicId: z.string().nullable(),
  logoAlt: z.string().min(1),
  websiteUrl: safeUrlSchema.nullable(),
});

export const faqItemSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().nullable(),
});

export const galleryPhotoSchema = z.object({
  id: z.string().min(1),
  publicId: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().nullable(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  consentConfirmed: z.boolean(),
});

export const mediaConfigSchema = z.object({
  cloudinaryCloudName: z.string().nullable(),
  ogImageAlt: z.string().min(1),
  gallery: z.array(galleryPhotoSchema),
});

export type EventConfig = z.infer<typeof eventSchema>;
export type RegistrationStatus = z.infer<typeof registrationStatusSchema>;
export type NavigationItem = z.infer<typeof navigationItemSchema>;
export type TopicItem = z.infer<typeof topicSchema>;
export type TopicsConfig = z.infer<typeof topicsConfigSchema>;
export type ProjectItem = z.infer<typeof projectSchema>;
export type ProjectsConfig = z.infer<typeof projectsConfigSchema>;
export type SpeakerItem = z.infer<typeof speakerSchema>;
export type ScheduleItem = z.infer<typeof scheduleItemSchema>;
export type SponsorCategory = z.infer<typeof sponsorCategorySchema>;
export type SponsorItem = z.infer<typeof sponsorSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type GalleryPhoto = z.infer<typeof galleryPhotoSchema>;
export type MediaConfig = z.infer<typeof mediaConfigSchema>;
