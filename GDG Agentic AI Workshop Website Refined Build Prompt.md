# GDG Agentic AI Workshop Website: Refined Build Prompt

Paste everything below into your AI coding tool.

## 1. Role and goal

Act as a senior frontend engineer and UI/motion designer. Build a complete, production-ready, single-page website for a college-hosted Google Developer Group (GDG) workshop on Agentic AI. It should feel like a premium AI conference with a cinematic but restrained experience, not a basic college event template.

Event details are not final. Every detail must be editable in one configuration layer without touching components.

**Priority when requirements conflict:** accuracy of information, then accessibility, then performance, then visual effects.

## 2. Stack

- Next.js (App Router), React, strict TypeScript, Tailwind CSS. Use current stable versions and follow their current docs.
- Motion for UI transitions. GSAP with ScrollTrigger only for the learning journey and one pinned storytelling section. Never let both animate the same element.
- CSS and SVG for ambient effects and diagrams. Canvas 2D for particles. No Three.js or Spline in the first version.
- Lucide React for icons. Use local SVGs for brand icons such as LinkedIn and Instagram.
- Zod to validate the configuration at build time.
- No database, authentication or custom registration. Registration happens on Unstop.
- Deploy on Vercel, with static rendering wherever possible.

## 3. Design system

- Dark navy and black base, electric blue and violet gradients, subtle cyan. Google’s four colours only as small brand accents.
- Space Grotesk for headings and Inter for body text, loaded with `next/font`.
- Define colour, type, spacing, radius, shadow and motion tokens before building components.
- Fine grids, selective glassmorphism, generous spacing. No excessive neon or clutter.
- Meet WCAG 2.2 AA contrast, including text over gradients.
- Use only official GDG assets, unmodified, and follow the brand guidelines. Show a labelled placeholder until they are supplied. Do not imply the event is run by Google itself.

## 4. Page sections, in order

1. **Navbar:** logo, community name, About, Workshop, Speakers, Schedule, Sponsors, FAQ and Register. The logo returns to the top. Transparent at first, glass on scroll, active-section indicator, accessible mobile menu.
2. **Hero:** heading “Build the Future with Agentic AI”, supporting line “From AI Models to Autonomous Agents”, and this text: “Explore the next evolution of artificial intelligence. Learn how intelligent AI agents reason, plan, use tools, and execute real-world tasks through hands-on learning and live demonstrations.” Add GDG badge, college, date, venue, Register and Explore Workshop buttons. Visual: an agent orb with connected workflow nodes, code snippets, interface panels and light parallax.
3. **Countdown:** days, hours, minutes, seconds.
4. **About:** “AI That Doesn’t Just Think. It Acts.” Explain goals, reasoning, planning, tool use, multi-step execution, evaluation and adaptation. Animate the contrast between Prompt → Response and Goal → Reason → Plan → Tool → Action → Result, with a feedback loop back to Reason.
5. **Why attend:** foundations, autonomous workflows, practical applications, live demos, hands-on projects, mentors, modern tools, skills for future projects.
6. **Learning journey** (connected roadmap, editable): AI agents; LLMs and agent architectures; prompting and structured outputs; tool calling; memory and context; planning and reasoning; agentic workflows; LangGraph; RAG; multi-agent systems; building and deployment; use cases. Label it as a proposed syllabus until confirmed.
7. **Workshop experience:** interactive learning, live coding, demos, guided experimentation, Q&A, networking.
8. **Projects and demos:** AI Research Assistant, Autonomous Task Planner, AI Coding Assistant, Workflow Automation, Multi-Agent Collaboration. Each has image, description, technologies and optional links. Mark them as sample ideas.
9. **Speakers and mentors:** portrait, name, role, organisation, biography, expertise tags, social links.
10. **Schedule:** timeline covering welcome, introduction, architecture, tools and orchestration, demo, hands-on session, showcase, Q&A and closing. Each session has start, end, title, description, speaker and type. Unconfirmed times show “TBA”.
11. **Who should attend:** college students, MCA, BCA, BTech and CS students, developers, AI enthusiasts, beginners. Default prerequisite: “Basic programming knowledge is helpful. No prior experience building AI agents is required.”
12. **Before you come:** laptop, software, accounts and API keys needed, all editable and marked TBA.
13. **Registration:** “Ready to Build the Next Generation of AI?” with the line “Join us to explore intelligent systems, experiment with AI agents, and discover how autonomous AI can transform the way we build software.” Show event date, deadline, seats and fee only when confirmed.
14. **Sponsors and partners:** title, technology, community and supporting categories. Hide empty ones.
15. **Gallery:** event photos, hidden until photos exist.
16. **FAQ:** what Agentic AI is, who can attend, prior knowledge, beginner suitability, hands-on work, fee, certificates, what to bring, venue, contact. Unknown answers say “Details will be announced soon”.
17. **Venue and contact:** address, map link, accessibility notes, organisers, email, Instagram, LinkedIn, Discord or WhatsApp, contact button.
18. **Footer:** logo, names, navigation, socials, contact, Register, code of conduct, privacy, copyright.

## 5. Configuration and states

Store all content in typed files under `src/config/`: event, speakers, schedule, topics, projects, sponsors, FAQs, navigation and media.

- Use `null` or an empty list for unknown values. Never invent names, dates, seats, links, sponsors or credentials.
- Components must handle every missing value with a clear TBA state or by hiding the item. No `#` links or dead buttons.
- Store dates in ISO 8601 with an offset, and display them in `Asia/Kolkata` (IST).
- Countdown: no date shows “Event Date Coming Soon”; future date counts down; during the event shows “Happening now”; afterwards shows “Event completed”. Avoid hydration mismatches.
- Registration status is `soon`, `open`, `closed` or `full`. Every Register button follows it. A passed deadline counts as closed. An open status without a valid Unstop URL fails validation.
- Open Unstop in a new tab with safe `rel` attributes.
- After the event, allow the gallery, slides, repository and recording links to appear.
- Offer “Add to Calendar” (`.ics`) once date and time are confirmed.

## 6. Motion

- Motion handles entrances, staggered cards, menu, FAQ and buttons. CSS handles glow, float and gradients. SVG handles workflow paths.
- Add a scroll progress bar. Card tilt and cursor lighting work only with a fine pointer.
- With `prefers-reduced-motion`, turn off pinning, parallax, particles and looping effects.
- On mobile, do not pin sections, and reduce particle count.
- Pause offscreen and hidden-tab animations. Clean up GSAP instances on unmount.
- Content must remain visible if animation or JavaScript fails.

## 7. Performance, accessibility and SEO

- Server Components by default, with small client islands and lazy-loaded heavy visuals.
- Targets on mobile: Lighthouse 90+ in every category, LCP under 2.5 s, CLS under 0.1, INP under 200 ms. Lab tools cannot measure real INP, so report what was actually measured.
- Mobile-first, tested at 360, 768, 1024 and 1440 px with no horizontal overflow.
- Semantic HTML, one H1, skip link, visible focus, full keyboard support, 44 px touch targets, alt text.
- Metadata, Open Graph image, favicon, `sitemap.xml`, `robots.txt`, canonical URL. Add Event structured data only when required facts are confirmed.
- Provide custom 404 and error pages.

## 8. Media, privacy and security

- Use a reusable image component with `next/image` and Cloudinary delivery, with responsive sizes and fixed dimensions. Fall back to local placeholders if Cloudinary is not configured.
- Only the cloud name and site URL may be public. Never expose secrets. Include `.env.example`.
- Add basic security headers.
- No tracking by default. If analytics are added, describe them on the privacy page.
- Get consent before publishing photos or profiles of speakers and attendees.

## 9. Working method

1. Inspect the existing project, then write a short plan for architecture, design tokens and animation.
2. Build in this order: configuration, layout and static sections, interactions, animations, polish. Keep the build passing at each stage.
3. Choose sensible defaults and record them. Ask only if something blocks the work.
4. Run type checking, ESLint and a production build. Add Playwright tests for navigation, mobile menu, FAQ, registration states and countdown states, plus an automated accessibility check.
5. Add a README explaining how to edit content, set variables and deploy.

## 10. Done when

- Every section above works, including its empty state.
- Type checking, lint, build and tests pass.
- Nothing unconfirmed looks like a confirmed fact.
- The final report lists completed work, checks actually run with their results, known limitations, and every detail and environment variable still needed. Do not claim a test passed if it was not run.
