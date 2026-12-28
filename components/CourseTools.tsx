import { FileText, Trash2, Video } from "lucide-react";
import { addMaterial, cancelSession, createSession, deleteMaterial } from "@/app/actions/manage";
import { formatDateTime, formatINR } from "@/lib/format";
import { MATERIAL_TYPES } from "@/lib/constants";
import { SubmitButton } from "./FormBits";

interface Props {
  course: { id: string; priceWebinar: number };
  materials: { id: string; title: string; type: string; url: string | null; mediaId: string | null; isPreview: boolean }[];
  sessions: { id: string; title: string; startsAt: Date; durationMin: number; capacity: number; status: string; price: number | null; meetingUrl: string; _count: { bookings: number } }[];
  students: { id: string; name: string; email: string; phone: string | null; grantedAt: Date }[];
  back: string;
  /** Admins can pick which teacher runs a session. */
  teachers?: { id: string; name: string }[];
  /** Show only the webinar-session section (used on Admin -> Webinars). */
  sessionsOnly?: boolean;
}

/** Materials, webinar sessions and student list for ONE course - used by teachers and admins. */
export function CourseTools({ course, materials, sessions, students, back, teachers, sessionsOnly = false }: Props) {
  return (
    <div className="space-y-10">
      {/* Materials */}
      {!sessionsOnly && <div>
        <h2 className="mb-4 flex items-center gap-2 text-xl"><FileText className="text-primary" /> Study materials ({materials.length})</h2>
        {materials.length > 0 && (
          <ul className="mb-4 space-y-2">
            {materials.map((m) => (
              <li key={m.id} className="card flex flex-wrap items-center gap-3 !p-3">
                <span className="chip chip-grey uppercase">{m.type}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{m.title}{m.isPreview && <span className="chip chip-green ml-2">free preview</span>}</span>
                <a href={`/api/materials/${m.id}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary">Open</a>
                <form action={deleteMaterial}>
                  <input type="hidden" name="materialId" value={m.id} />
                  <input type="hidden" name="back" value={back} />
                  <button type="submit" className="btn btn-ghost btn-sm !text-red-600" aria-label={`Delete ${m.title}`}><Trash2 size={16} /></button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <form action={addMaterial} encType="multipart/form-data" className="card grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="courseId" value={course.id} />
          <input type="hidden" name="back" value={back} />
          <div className="sm:col-span-2"><label className="label" htmlFor="m-title">Title</label><input id="m-title" name="title" required className="input" placeholder="e.g. Lesson 1 - What is AI?" /></div>
          <div><label className="label" htmlFor="m-type">Type</label>
            <select id="m-type" name="type" className="input">{MATERIAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
          <div><label className="label" htmlFor="m-url">Link (YouTube, Google Drive, website...)</label><input id="m-url" name="url" type="url" className="input" placeholder="https://" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="m-file">...or upload a PDF / image (max 4 MB)</label><input id="m-file" name="file" type="file" accept="application/pdf,image/*" className="input !py-2" />
            <p className="hint">Tip: for videos, upload to YouTube (unlisted) and paste the link here.</p></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPreview" className="h-4 w-4" /> Free preview (visible without buying)</label>
          <div className="sm:text-right"><SubmitButton>Add material</SubmitButton></div>
        </form>
      </div>}

      {/* Webinars */}
      <div>
        <h2 className="mb-4 flex items-center gap-2 text-xl"><Video className="text-primary" /> Live webinar sessions</h2>
        {sessions.length > 0 && (
          <div className="table-wrap mb-4">
            <table className="table">
              <thead><tr><th>Session</th><th>When (IST)</th><th>Booked</th><th>Price</th><th /></tr></thead>
              <tbody>
                {sessions.map((x) => (
                  <tr key={x.id}>
                    <td className="font-medium">{x.title}{x.status === "cancelled" && <span className="chip chip-red ml-2">cancelled</span>}</td>
                    <td>{formatDateTime(x.startsAt)}<br /><span className="text-xs text-ink/60">{x.durationMin} min</span></td>
                    <td>{x._count.bookings}{x.capacity > 0 ? ` / ${x.capacity}` : ""}</td>
                    <td>{formatINR(x.price ?? course.priceWebinar)}</td>
                    <td>{x.status === "scheduled" && (
                      <form action={cancelSession}><input type="hidden" name="sessionId" value={x.id} /><input type="hidden" name="back" value={back} /><button className="btn btn-ghost btn-sm !text-red-600" type="submit">Cancel</button></form>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <form action={createSession} className="card grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="courseId" value={course.id} />
          <input type="hidden" name="back" value={back} />
          <div className="sm:col-span-2"><label className="label" htmlFor="s-title">Session title</label><input id="s-title" name="title" required className="input" placeholder="e.g. Live Q&A - AI Basics (Batch 1)" /></div>
          <div><label className="label" htmlFor="s-when">Date and time (IST)</label><input id="s-when" name="startsAt" type="datetime-local" required className="input" /></div>
          <div><label className="label" htmlFor="s-dur">Duration (minutes)</label><input id="s-dur" name="durationMin" type="number" min={15} max={480} defaultValue={60} className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="s-url">Meeting link (Zoom / Google Meet)</label><input id="s-url" name="meetingUrl" type="url" className="input" placeholder="https://meet.google.com/..." /></div>
          <div><label className="label" htmlFor="s-cap">Seats (0 = unlimited)</label><input id="s-cap" name="capacity" type="number" min={0} defaultValue={0} className="input" /></div>
          <div><label className="label" htmlFor="s-price">Price in ₹ (empty = {formatINR(course.priceWebinar)})</label><input id="s-price" name="price" inputMode="decimal" className="input" /></div>
          {teachers && (
            <div className="sm:col-span-2"><label className="label" htmlFor="s-teacher">Trainer</label>
              <select id="s-teacher" name="teacherId" className="input"><option value="">Founder / unassigned</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          )}
          <div className="sm:col-span-2 sm:text-right"><SubmitButton>Schedule session</SubmitButton></div>
        </form>
      </div>

      {/* Students */}
      {!sessionsOnly && <div>
        <h2 className="mb-4 text-xl">Enrolled students ({students.length})</h2>
        {students.length === 0 ? <div className="card text-sm text-ink/70">No students yet.</div> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th></tr></thead>
            <tbody>{students.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.phone ?? "-"}</td></tr>)}</tbody>
          </table></div>
        )}
      </div>}
    </div>
  );
}
