import { createEvent } from "@/lib/actions/event.actions";

export function CreateEventForm() {
  async function action(formData: FormData) {
    "use server";
    await createEvent(formData);
  }

  return (
    <form action={action} className="grid gap-3 rounded-3xl border border-border/80 bg-card/80 p-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="font-display text-lg font-black text-foreground">Host a curated event</h2>
        <p className="mt-1 text-xs text-muted-foreground">Roundtables, matching weeks, office hours, and workshops.</p>
      </div>
      <input name="title" required minLength={3} maxLength={120} placeholder="Event title" className={fieldClass} />
      <select name="event_type" defaultValue="roundtable" className={fieldClass}>
        <option value="roundtable">Roundtable</option>
        <option value="matching_week">Co-founder matching week</option>
        <option value="workshop">Workshop</option>
        <option value="office_hours">Office hours</option>
        <option value="meetup">Meetup</option>
      </select>
      <textarea name="description" maxLength={5000} placeholder="What attendees will learn or accomplish" className={`${fieldClass} min-h-24 sm:col-span-2`} />
      <select name="format" defaultValue="virtual" className={fieldClass}>
        <option value="virtual">Virtual</option>
        <option value="in_person">In person</option>
        <option value="hybrid">Hybrid</option>
      </select>
      <select name="visibility" defaultValue="members" className={fieldClass}>
        <option value="public">Public</option>
        <option value="members">Members only</option>
        <option value="private">Private</option>
      </select>
      <input name="starts_at" type="datetime-local" required className={fieldClass} />
      <input name="ends_at" type="datetime-local" required className={fieldClass} />
      <input name="capacity" type="number" min="1" max="10000" placeholder="Capacity (optional)" className={fieldClass} />
      <input name="meeting_url" type="url" placeholder="Meeting URL (optional)" className={fieldClass} />
      <input name="location" placeholder="Location (optional)" className={`${fieldClass} sm:col-span-2`} />
      <input type="hidden" name="status" value="published" />
      <button className="min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-black text-white sm:col-span-2 shadow-sm hover:bg-blue-700 transition-colors">
        Publish event
      </button>
    </form>
  );
}

const fieldClass =
  "min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground";
