"use client";

import { startTransition, useActionState, useEffect, useState, useTransition } from "react";
import { deleteEvent, saveEvent } from "@/app/admin/eventActions";
import {
  checkSchedule,
  clockLabel,
  dateLabel,
  latestDate,
  todaySa,
  type EventFormValues,
} from "@/lib/events";

const card = "rounded-2xl border border-gold-soft bg-white p-6 shadow-sm";
const input =
  "w-full rounded-lg border border-[#cfc2a5] bg-white px-3 py-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-gold";
const label = "flex flex-col gap-1.5 text-sm font-semibold";

export default function AdminEventForm({ initial }: { initial: EventFormValues }) {
  const [state, formAction, saving] = useActionState(saveEvent, { message: "" });
  const [deleting, startDelete] = useTransition();
  const [deleteMessage, setDeleteMessage] = useState("");
  const [values, setValues] = useState(initial);
  const [preview, setPreview] = useState("");
  const busy = saving || deleting;

  // Free the temporary picture address when it changes or the form closes
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function set(key: keyof EventFormValues) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.value;
      setValues((current) => ({ ...current, [key]: next }));
    };
  }

  // Submitting this way keeps the chosen file if there is an error to fix
  function submit(event: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => formAction(data));
  }

  function remove() {
    if (!window.confirm(`Delete "${initial.title}"? This cannot be undone.`)) return;
    startDelete(async () => {
      const result = await deleteEvent(initial.id);
      if (result) setDeleteMessage(result.message);
    });
  }

  // Warn straight away, before anything is saved
  const scheduleTouched =
    values.date !== initial.date || values.start !== initial.start || values.end !== initial.end;
  const complete = values.date && values.start && values.end;
  const scheduleError =
    scheduleTouched && complete ? checkSchedule(values, initial, false).error : null;

  const poster = preview || values.imageUrl;
  const fee = Number(values.fee.replace(",", "."));

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <input type="hidden" name="id" value={initial.id} />

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <section className={card}>
            <h2 className="font-serif text-xl font-bold text-forest">Poster</h2>
            <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gold p-6 text-center">
              <span className="font-semibold">{poster ? "Change poster" : "Choose your poster"}</span>
              <span className="text-sm">JPG, PNG or WebP, up to 2 MB. Portrait (4:5) looks best.</span>
              <input
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setPreview(file ? URL.createObjectURL(file) : "");
                }}
                className="max-w-full text-sm"
              />
            </label>
          </section>

          <section className={`${card} flex flex-col gap-4`}>
            <h2 className="font-serif text-xl font-bold text-forest">Details</h2>

            <label className={label}>
              Event name
              <input className={input} name="title" value={values.title} onChange={set("title")} maxLength={100} required />
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className={label}>
                Date
                <input className={input} type="date" name="date" min={todaySa()} max={latestDate()} value={values.date} onChange={set("date")} />
              </label>
              <label className={label}>
                Starts
                <input className={input} type="time" name="start" value={values.start} onChange={set("start")} />
              </label>
              <label className={label}>
                Ends
                <input className={input} type="time" name="end" value={values.end} onChange={set("end")} />
              </label>
            </div>
            <p className="text-sm">An end time earlier than the start means it ends the next day.</p>
            {scheduleError && (
              <p role="alert" className="text-sm font-semibold text-red-700">{scheduleError}</p>
            )}

            <label className={label}>
              Venue
              <input className={input} name="venue" value={values.venue} onChange={set("venue")} maxLength={150} />
            </label>

            <label className={label}>
              Entry fee in rands (0 = free)
              <input className={input} name="fee" inputMode="decimal" value={values.fee} onChange={set("fee")} />
            </label>

            <label className={label}>
              Ticket link (optional)
              <input className={input} type="url" name="ticket_url" placeholder="https://" value={values.ticketUrl} onChange={set("ticketUrl")} maxLength={300} />
            </label>

            <label className={label}>
              Description
              <textarea className={input} name="description" rows={4} value={values.description} onChange={set("description")} maxLength={1000} />
            </label>
          </section>
        </div>

        <aside className="flex-[1_1_260px] lg:sticky lg:top-24">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]">Live preview</p>
          <div className="overflow-hidden rounded-2xl border border-gold bg-black text-[#f5f5f5]">
            <div className="flex aspect-[4/5] items-center justify-center bg-neutral-900 text-sm">
              {poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster} alt="Poster preview" className="h-full w-full object-cover" />
              ) : (
                "Your poster"
              )}
            </div>
            <div className="flex flex-col gap-2 break-words p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">
                {values.date ? dateLabel(values.date) : "Date"}
                {values.start && values.end && ` · ${clockLabel(values.start)} to ${clockLabel(values.end)}`}
              </p>
              <p className="font-serif text-2xl">{values.title || "Event name"}</p>
              <p className="text-sm text-neutral-300">{values.venue || "Venue"}</p>
              <p className="whitespace-pre-line text-sm text-neutral-300">{values.description}</p>
              <p className="text-sm text-gold">{fee > 0 ? `Entry R${values.fee}` : "Free entry"}</p>
            </div>
          </div>
        </aside>
      </div>

      <p role="alert" className="mt-4 min-h-6 text-sm font-semibold text-red-700">
        {state.message || deleteMessage}
      </p>

      <div className="mt-2 flex flex-wrap justify-end gap-3 border-t border-gold-soft pt-5">
        {initial.id && (
          <button type="button" onClick={remove} disabled={busy} className="mr-auto rounded-lg px-4 py-3 text-sm font-semibold text-red-700 disabled:opacity-50">
            {deleting ? "Deleting..." : "Delete"}
          </button>
        )}
        <button type="submit" name="intent" value="draft" disabled={busy || !!scheduleError} className="rounded-lg border border-black px-6 py-3 font-semibold disabled:opacity-50">
          {initial.status === "published" ? "Move to drafts" : "Save draft"}
        </button>
        <button type="submit" name="intent" value="publish" disabled={busy || !!scheduleError} className="rounded-lg border border-gold bg-black px-8 py-3 font-semibold text-gold disabled:opacity-50">
          {saving ? "Saving..." : initial.status === "published" ? "Save changes" : "Publish event"}
        </button>
      </div>
    </form>
  );
}