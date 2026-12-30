import type { CSSProperties } from "react";
import type { NowConfig } from "@/lib/content/now";
import type { ActivityEntry, ActivityType, TodoItem, WorkStatus } from "@/lib/data/now-data";

/** How each status finishes the word "Now". */
export const NOW_LINE: Record<WorkStatus, string> = {
  "deep-work": "Deep work.",
  meetings: "In meetings.",
  resting: "Resting.",
  sick: "Off sick.",
  traveling: "Traveling.",
  offline: "Offline.",
};

const KINDS: Record<ActivityType, { name: string; color: string }> = {
  design: { name: "Design", color: "#ff8fc7" },
  code: { name: "Code", color: "#3f6bff" },
  writing: { name: "Writing", color: "#ffd12e" },
  planning: { name: "Planning", color: "#c79bff" },
  research: { name: "Research", color: "#7fd6ff" },
};
const TODO: Record<TodoItem["category"], string> = { design: "Design", code: "Code", writing: "Writing", admin: "Admin", meeting: "Meeting" };

const lagos = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(d);
const say = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${iso}T00:00:00Z`));

/** The last 14 days, today last. */
const fortnight = (today: string) =>
  Array.from({ length: 14 }, (_, i) => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 13 + i);
    return d.toISOString().slice(0, 10);
  });

function Fortnight({ activity, today }: { activity: ActivityEntry[]; today: string }) {
  const days = fortnight(today).map((date) => ({ date, did: activity.filter((a) => a.date === date) }));
  const kinds = [...new Set(days.flatMap((d) => d.did.map((a) => a.type)))];
  const busy = days.filter((d) => d.did.length);
  if (!busy.length) return null;
  return (
    <section className="nw" data-in>
      <h2>The last two weeks</h2>
      <div>
        <div className="nw-days" aria-hidden="true" style={{ "--most": Math.min(5, Math.max(...busy.map((d) => d.did.length))) } as CSSProperties}>
          {days.map(({ date, did }) => (
            <div key={date} className={date === today ? "today" : undefined}>
              <span>{did.length ? did.slice(0, 5).map((a) => <i key={a.id} style={{ background: KINDS[a.type]?.color }} />) : <i className="none" />}</span>
              <em>{say(date, { weekday: "narrow" })}</em>
            </div>
          ))}
        </div>
        <ul className="nw-key" aria-hidden="true">
          {kinds.map((k) => (
            <li key={k}>
              <i style={{ background: KINDS[k]?.color }} />
              {KINDS[k]?.name}
            </li>
          ))}
        </ul>
        <dl className="nw-log">
          {[...busy].reverse().map(({ date, did }) => (
            <div key={date}>
              <dt>{say(date, { month: "short", day: "numeric" })}</dt>
              <dd>
                {did.map((a) => (
                  <p key={a.id}>
                    {a.description} <span>{[a.tool, a.duration].filter(Boolean).join(", ")}</span>
                  </p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function List({ todos, isToday }: { todos: TodoItem[]; isToday: boolean }) {
  const list = todos.filter((t) => t.text.trim());
  if (!list.length) return null;
  const done = list.filter((t) => t.completed).length;
  return (
    <section className="nw" data-in>
      <div>
        <h2>{isToday ? "Today" : "On my list"}</h2>
        {done > 0 && (
          <p className="nw-count">
            {done} of {list.length} done
          </p>
        )}
      </div>
      <ul className="nw-list">
        {list.map((t) => (
          <li key={t.id} className={t.completed ? "done" : undefined}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8.25" />
              {t.completed && <path d="m6.4 10.3 2.4 2.4 4.8-5.2" />}
            </svg>
            <p>
              {t.text.trim()}
              {t.completed && <span className="sr-only"> (done)</span>}
            </p>
            <span>{[isToday && [t.startTime, t.endTime].filter(Boolean).join("–"), TODO[t.category]].filter(Boolean).join(", ")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NowView({ now }: { now: NowConfig }) {
  const today = lagos(new Date());
  const updated = now.updated?.slice(0, 10);
  const tools = now.toolsToday.filter(Boolean);
  const facts = [
    { label: "Working on", value: now.focus.trim() },
    { label: "Tools", value: tools.length ? new Intl.ListFormat("en-GB").format(tools) : "" },
    { label: "Streak", value: now.streak > 1 ? `${now.streak} days in a row` : "" },
    { label: "Updated", value: updated ? say(updated, { month: "long", day: "numeric", year: "numeric" }) : "" },
  ].filter((f) => f.value);
  return (
    <>
      <dl className="cs-facts nw-facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <Fortnight activity={now.activity} today={today} />
      <List todos={now.todos} isToday={updated === today} />
    </>
  );
}
