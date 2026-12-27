"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type { CmsContentBundle } from "@/lib/cms-store";
import type {
  RegistrationStatus,
  ScheduleItem,
  TopicItem,
} from "@/config/schema";

type TabId = "event" | "venue" | "topics" | "schedule" | "faqs";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "event", label: "Event & Registration" },
  { id: "venue", label: "Venue & Contact" },
  { id: "topics", label: "Topics / Syllabus" },
  { id: "schedule", label: "Schedule" },
  { id: "faqs", label: "FAQs" },
];

const INPUT_CLASS =
  "mt-1.5 h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25";

const TEXTAREA_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/25";

const LABEL_CLASS =
  "block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-slate-300";

function emptyToNull(v: string): string | null {
  const t = v.trim();
  return t.length === 0 ? null : t;
}

export function CmsEditor({ initial }: { initial: CmsContentBundle }) {
  const [tab, setTab] = useState<TabId>("event");
  const [event, setEvent] = useState(initial.event);
  const [topics, setTopics] = useState(initial.topics);
  const [schedule, setSchedule] = useState(initial.schedule);
  const [faqs, setFaqs] = useState(initial.faqs);
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(
    initial.updatedAt
      ? {
          ok: true,
          text: `Last saved: ${new Date(initial.updatedAt).toLocaleString("en-IN")}`,
        }
      : null,
  );
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    setStatusMsg(null);
    setIsPending(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, topics, schedule, faqs }),
      });
      const result = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      setStatusMsg({
        ok: Boolean(res.ok && result.ok),
        text: result.message ?? "Could not save changes.",
      });
    } catch {
      setStatusMsg({ ok: false, text: "Network error while saving." });
    } finally {
      setIsPending(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all CMS edits back to default src/config files?")) {
      return;
    }
    setIsPending(true);
    try {
      const res = await fetch("/api/admin/cms", { method: "DELETE" });
      const result = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      setStatusMsg({
        ok: Boolean(res.ok && result.ok),
        text: result.message ?? "Could not reset overrides.",
      });
      if (res.ok && result.ok) {
        window.location.reload();
      }
    } catch {
      setStatusMsg({ ok: false, text: "Network error while resetting." });
    } finally {
      setIsPending(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob(
      [JSON.stringify({ event, topics, schedule, faqs }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gdg-cms-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top sticky action bar */}
      <div className="glass-surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-[#4285F4] text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={isPending}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#34A853] px-5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {isPending ? "Saving..." : "Save & Publish"}
          </button>
        </div>
      </div>

      {statusMsg ? (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            statusMsg.ok
              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-400/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {statusMsg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
          <span>{statusMsg.text}</span>
        </div>
      ) : null}

      {/* TAB: EVENT & REGISTRATION */}
      {tab === "event" ? (
        <section className="glass-surface grid gap-5 rounded-2xl p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Hero Title</label>
            <input
              value={event.title}
              onChange={(e) => setEvent({ ...event, title: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Subtitle</label>
            <input
              value={event.subtitle}
              onChange={(e) => setEvent({ ...event, subtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Badge Text</label>
            <input
              value={event.badgeText}
              onChange={(e) => setEvent({ ...event, badgeText: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Hero Description</label>
            <textarea
              rows={3}
              value={event.description}
              onChange={(e) =>
                setEvent({ ...event, description: e.target.value })
              }
              className={TEXTAREA_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Community Name</label>
            <input
              value={event.communityName}
              onChange={(e) =>
                setEvent({ ...event, communityName: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>College Name</label>
            <input
              value={event.collegeName ?? ""}
              onChange={(e) =>
                setEvent({ ...event, collegeName: emptyToNull(e.target.value) })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              Start Date (ISO +05:30, blank = TBA)
            </label>
            <input
              placeholder="2027-02-20T10:00:00+05:30"
              value={event.startDate ?? ""}
              onChange={(e) =>
                setEvent({ ...event, startDate: emptyToNull(e.target.value) })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              End Date (ISO +05:30, blank = TBA)
            </label>
            <input
              placeholder="2027-02-20T16:00:00+05:30"
              value={event.endDate ?? ""}
              onChange={(e) =>
                setEvent({ ...event, endDate: emptyToNull(e.target.value) })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Registration Status</label>
            <select
              value={event.registrationStatus}
              onChange={(e) =>
                setEvent({
                  ...event,
                  registrationStatus: e.target.value as RegistrationStatus,
                })
              }
              className={INPUT_CLASS}
            >
              <option value="soon">soon — Opening Soon</option>
              <option value="open">open — Active (requires Unstop URL)</option>
              <option value="closed">closed — Registration Closed</option>
              <option value="full">full — Seats Full</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Unstop Registration URL</label>
            <input
              placeholder="https://unstop.com/events/..."
              value={event.unstopUrl ?? ""}
              onChange={(e) =>
                setEvent({ ...event, unstopUrl: emptyToNull(e.target.value) })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>
              Registration Deadline (ISO +05:30)
            </label>
            <input
              placeholder="2027-02-18T23:59:59+05:30"
              value={event.registrationDeadline ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  registrationDeadline: emptyToNull(e.target.value),
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Fee</label>
              <input
                placeholder="Free / ₹100"
                value={event.fee ?? ""}
                onChange={(e) =>
                  setEvent({ ...event, fee: emptyToNull(e.target.value) })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Seats</label>
              <input
                type="number"
                placeholder="150"
                value={event.seats ?? ""}
                onChange={(e) =>
                  setEvent({
                    ...event,
                    seats: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Prerequisites</label>
            <textarea
              rows={2}
              value={event.prerequisites}
              onChange={(e) =>
                setEvent({ ...event, prerequisites: e.target.value })
              }
              className={TEXTAREA_CLASS}
            />
          </div>
        </section>
      ) : null}

      {/* TAB: VENUE & CONTACT */}
      {tab === "venue" ? (
        <section className="glass-surface grid gap-5 rounded-2xl p-6 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Venue Name</label>
            <input
              value={event.venue.name ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  venue: { ...event.venue, name: emptyToNull(e.target.value) },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>City</label>
            <input
              value={event.venue.city ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  venue: { ...event.venue, city: emptyToNull(e.target.value) },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Full Address</label>
            <input
              value={event.venue.address ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  venue: {
                    ...event.venue,
                    address: emptyToNull(e.target.value),
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Google Maps URL</label>
            <input
              value={event.venue.mapUrl ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  venue: { ...event.venue, mapUrl: emptyToNull(e.target.value) },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Contact Email</label>
            <input
              type="email"
              value={event.contact.email ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  contact: {
                    ...event.contact,
                    email: emptyToNull(e.target.value),
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Accessibility Notes</label>
            <input
              value={event.venue.accessibilityNotes ?? ""}
              onChange={(e) =>
                setEvent({
                  ...event,
                  venue: {
                    ...event.venue,
                    accessibilityNotes: emptyToNull(e.target.value),
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          {(
            ["instagram", "linkedin", "discord", "whatsapp", "github"] as const
          ).map((key) => (
            <div key={key}>
              <label className={LABEL_CLASS}>{key} URL</label>
              <input
                placeholder="https://..."
                value={event.contact.socials[key] ?? ""}
                onChange={(e) =>
                  setEvent({
                    ...event,
                    contact: {
                      ...event.contact,
                      socials: {
                        ...event.contact.socials,
                        [key]: emptyToNull(e.target.value),
                      },
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </section>
      ) : null}

      {/* TAB: TOPICS / SYLLABUS */}
      {tab === "topics" ? (
        <section className="space-y-4">
          <div className="glass-surface flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-slate-100">
              <input
                type="checkbox"
                checked={topics.isConfirmedSyllabus}
                onChange={(e) =>
                  setTopics({
                    ...topics,
                    isConfirmedSyllabus: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#34A853]"
              />
              Mark syllabus as confirmed (hides &ldquo;Proposed Syllabus&rdquo; badge)
            </label>
            <button
              type="button"
              onClick={() =>
                setTopics({
                  ...topics,
                  items: [
                    ...topics.items,
                    {
                      id: `topic-${Date.now()}`,
                      order: topics.items.length + 1,
                      title: "New Module",
                      phase: "Foundations",
                      summary: "Describe what participants will learn.",
                      tags: ["Agents"],
                    },
                  ],
                })
              }
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#4285F4] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Topic
            </button>
          </div>

          <div className="space-y-3">
            {topics.items.map((item, idx) => (
              <div
                key={item.id}
                className="glass-surface grid gap-4 rounded-2xl p-5 sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <label className={LABEL_CLASS}>#{idx + 1} Title</label>
                  <input
                    value={item.title}
                    onChange={(e) => {
                      const next = [...topics.items];
                      next[idx] = { ...item, title: e.target.value };
                      setTopics({ ...topics, items: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>Phase</label>
                  <select
                    value={item.phase}
                    onChange={(e) => {
                      const next = [...topics.items];
                      next[idx] = {
                        ...item,
                        phase: e.target.value as TopicItem["phase"],
                      };
                      setTopics({ ...topics, items: next });
                    }}
                    className={INPUT_CLASS}
                  >
                    <option value="Foundations">Foundations</option>
                    <option value="Core Mechanics">Core Mechanics</option>
                    <option value="Orchestration">Orchestration</option>
                    <option value="Production">Production</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>Tags (comma separated)</label>
                  <input
                    value={item.tags.join(", ")}
                    onChange={(e) => {
                      const next = [...topics.items];
                      next[idx] = {
                        ...item,
                        tags: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setTopics({ ...topics, items: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <button
                    type="button"
                    aria-label="Delete topic"
                    onClick={() =>
                      setTopics({
                        ...topics,
                        items: topics.items
                          .filter((_, i) => i !== idx)
                          .map((t, i) => ({ ...t, order: i + 1 })),
                      })
                    }
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="sm:col-span-12">
                  <label className={LABEL_CLASS}>Summary</label>
                  <input
                    value={item.summary}
                    onChange={(e) => {
                      const next = [...topics.items];
                      next[idx] = { ...item, summary: e.target.value };
                      setTopics({ ...topics, items: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB: SCHEDULE */}
      {tab === "schedule" ? (
        <section className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setSchedule([
                  ...schedule,
                  {
                    id: `session-${Date.now()}`,
                    startTime: null,
                    endTime: null,
                    timeLabel: null,
                    title: "New Session",
                    description: "Session description.",
                    speaker: null,
                    type: "talk",
                  },
                ])
              }
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#4285F4] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Session
            </button>
          </div>
          {schedule.map((item, idx) => (
            <div
              key={item.id}
              className="glass-surface grid gap-4 rounded-2xl p-5 sm:grid-cols-12"
            >
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Time (blank = TBA)</label>
                <input
                  placeholder="10:00 AM – 11:00 AM IST"
                  value={item.timeLabel ?? ""}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = {
                      ...item,
                      timeLabel: emptyToNull(e.target.value),
                    };
                    setSchedule(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-5">
                <label className={LABEL_CLASS}>Title</label>
                <input
                  value={item.title}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = { ...item, title: e.target.value };
                    setSchedule(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Type</label>
                <select
                  value={item.type}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = {
                      ...item,
                      type: e.target.value as ScheduleItem["type"],
                    };
                    setSchedule(next);
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="opening">opening</option>
                  <option value="talk">talk</option>
                  <option value="architecture">architecture</option>
                  <option value="orchestration">orchestration</option>
                  <option value="demo">demo</option>
                  <option value="hands-on">hands-on</option>
                  <option value="showcase">showcase</option>
                  <option value="qa">qa</option>
                  <option value="closing">closing</option>
                </select>
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <button
                  type="button"
                  aria-label="Delete session"
                  onClick={() =>
                    setSchedule(schedule.filter((_, i) => i !== idx))
                  }
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="sm:col-span-8">
                <label className={LABEL_CLASS}>Description</label>
                <input
                  value={item.description}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = { ...item, description: e.target.value };
                    setSchedule(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-4">
                <label className={LABEL_CLASS}>Speaker (optional)</label>
                <input
                  value={item.speaker ?? ""}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[idx] = {
                      ...item,
                      speaker: emptyToNull(e.target.value),
                    };
                    setSchedule(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {/* TAB: FAQS */}
      {tab === "faqs" ? (
        <section className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setFaqs([
                  ...faqs,
                  {
                    id: `faq-${Date.now()}`,
                    question: "New question?",
                    answer: null,
                  },
                ])
              }
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#4285F4] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add FAQ
            </button>
          </div>
          {faqs.map((item, idx) => (
            <div
              key={item.id}
              className="glass-surface grid gap-4 rounded-2xl p-5 sm:grid-cols-12"
            >
              <div className="sm:col-span-11">
                <label className={LABEL_CLASS}>Question</label>
                <input
                  value={item.question}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...item, question: e.target.value };
                    setFaqs(next);
                  }}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <button
                  type="button"
                  aria-label="Delete FAQ"
                  onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="sm:col-span-12">
                <label className={LABEL_CLASS}>
                  Answer (blank = &ldquo;Details will be announced soon&rdquo;)
                </label>
                <textarea
                  rows={2}
                  value={item.answer ?? ""}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...item, answer: emptyToNull(e.target.value) };
                    setFaqs(next);
                  }}
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
