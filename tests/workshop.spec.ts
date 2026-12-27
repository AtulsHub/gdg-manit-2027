import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { computeCountdownState } from "../src/lib/date";
import { getDerivedRegistration } from "../src/lib/registration";

test.describe("GDG Agentic AI Workshop — UI & Accessibility", () => {
  test("renders hero, TBA states, navigation, and no horizontal overflow across breakpoints", async ({
    page,
  }) => {
    await page.goto("/");

    // Single H1 with expected title
    const h1 = page.locator("h1");
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText("Build the Future with Agentic AI");

    // Honest default TBA / coming soon states
    await expect(
      page.locator('[data-countdown-status="no_date"]'),
    ).toContainText("Event Date Coming Soon");
    await expect(
      page.locator('[data-registration-status="soon"]').first(),
    ).toBeDisabled();
    await expect(page.getByText("Proposed Syllabus")).toBeVisible();
    await expect(page.getByText("Sample Ideas")).toBeVisible();

    // Gallery hidden when empty
    await expect(page.locator("#gallery")).toHaveCount(0);

    // No dead "#" links anywhere
    const deadLinks = await page.locator('a[href="#"]').count();
    expect(deadLinks).toBe(0);

    // Responsive overflow check at 360, 768, 1024, 1440 px
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(false);
    }
  });

  test("mobile navigation menu opens, navigates, and closes with Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: /open navigation menu/i });
    await toggle.click();
    await expect(page.locator("#mobile-nav-menu")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav-menu")).toHaveCount(0);

    await toggle.click();
    await page
      .locator("#mobile-nav-menu")
      .getByRole("link", { name: "FAQ" })
      .click();
    await expect(page.locator("#mobile-nav-menu")).toHaveCount(0);
  });

  test("FAQ accordion toggles answers and shows TBA fallback copy", async ({
    page,
  }) => {
    await page.goto("/");

    const feeButton = page.getByRole("button", {
      name: /is there a registration fee/i,
    });
    await feeButton.click();
    await expect(feeButton).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Details will be announced soon").first()).toBeVisible();
  });

  test("passes automated axe accessibility checks", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(
      results.violations,
      results.violations
        .map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`)
        .join("\n"),
    ).toEqual([]);
  });
});

test.describe("Countdown & Registration state logic", () => {
  test("computes no_date, upcoming, live, and completed countdown states", () => {
    expect(computeCountdownState(null, null, Date.now())).toEqual({
      kind: "no_date",
    });

    const start = "2027-03-10T10:00:00+05:30";
    const end = "2027-03-10T16:00:00+05:30";
    const startMs = Date.parse(start);

    const upcoming = computeCountdownState(start, end, startMs - 90_061_000);
    expect(upcoming).toEqual({
      kind: "upcoming",
      days: 1,
      hours: 1,
      minutes: 1,
      seconds: 1,
    });

    expect(computeCountdownState(start, end, startMs + 60_000)).toEqual({
      kind: "live",
    });

    expect(computeCountdownState(start, end, Date.parse(end) + 1000)).toEqual({
      kind: "completed",
    });
  });

  test("derives soon, open, closed (including passed deadline), and full states", () => {
    expect(
      getDerivedRegistration({
        registrationStatus: "soon",
        registrationDeadline: null,
        unstopUrl: null,
      }).effectiveStatus,
    ).toBe("soon");

    expect(
      getDerivedRegistration({
        registrationStatus: "full",
        registrationDeadline: null,
        unstopUrl: null,
      }).effectiveStatus,
    ).toBe("full");

    expect(
      getDerivedRegistration(
        {
          registrationStatus: "open",
          registrationDeadline: "2027-03-01T23:59:59+05:30",
          unstopUrl: "https://unstop.com/events/example",
        },
        Date.parse("2027-02-15T12:00:00+05:30"),
      ),
    ).toMatchObject({
      effectiveStatus: "open",
      canRegister: true,
      href: "https://unstop.com/events/example",
    });

    // Passed deadline automatically transitions open -> closed
    expect(
      getDerivedRegistration(
        {
          registrationStatus: "open",
          registrationDeadline: "2027-03-01T23:59:59+05:30",
          unstopUrl: "https://unstop.com/events/example",
        },
        Date.parse("2027-03-02T00:00:00+05:30"),
      ),
    ).toMatchObject({
      effectiveStatus: "closed",
      canRegister: false,
      href: null,
    });
  });
});
