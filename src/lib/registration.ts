import type { EventConfig, RegistrationStatus } from "@/config/schema";

export interface DerivedRegistration {
  effectiveStatus: RegistrationStatus;
  label: string;
  canRegister: boolean;
  href: string | null;
  helperText: string;
}

/**
 * Derives the effective registration state.
 * A passed deadline automatically transitions an open event to "closed".
 */
export function getDerivedRegistration(
  event: Pick<
    EventConfig,
    "registrationStatus" | "registrationDeadline" | "unstopUrl"
  >,
  nowMs: number = Date.now(),
): DerivedRegistration {
  let effectiveStatus: RegistrationStatus = event.registrationStatus;

  if (
    effectiveStatus === "open" &&
    event.registrationDeadline &&
    nowMs > Date.parse(event.registrationDeadline)
  ) {
    effectiveStatus = "closed";
  }

  switch (effectiveStatus) {
    case "open": {
      if (!event.unstopUrl) {
        return {
          effectiveStatus: "soon",
          label: "Registration Coming Soon",
          canRegister: false,
          href: null,
          helperText: "Unstop registration link will be published soon.",
        };
      }
      return {
        effectiveStatus: "open",
        label: "Register on Unstop",
        canRegister: true,
        href: event.unstopUrl,
        helperText: "Opens official registration on Unstop in a new tab.",
      };
    }
    case "full":
      return {
        effectiveStatus: "full",
        label: "Seats Full",
        canRegister: false,
        href: null,
        helperText: "All seats have been filled. Watch our channels for updates.",
      };
    case "closed":
      return {
        effectiveStatus: "closed",
        label: "Registration Closed",
        canRegister: false,
        href: null,
        helperText: "Registration for this workshop is no longer open.",
      };
    case "soon":
    default:
      return {
        effectiveStatus: "soon",
        label: "Registration Opening Soon",
        canRegister: false,
        href: null,
        helperText: "Registration on Unstop will open once details are finalized.",
      };
  }
}
