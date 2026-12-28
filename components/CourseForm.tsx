import { saveCourse } from "@/app/actions/admin";
import { SubmitButton } from "./FormBits";

interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  audience: string;
  priceMaterial: number;
  priceWebinar: number;
  status: string;
  sortOrder: number;
  learnText: string;
  outlineText: string;
  faqText: string;
  heroImage: string;
  seoTitle: string;
  seoDescription: string;
}

export function CourseForm({ course, teachers, assigned }: { course?: Course; teachers: { id: string; name: string; email: string }[]; assigned: string[] }) {
  const c = course;
  return (
    <form action={saveCourse} encType="multipart/form-data" className="card grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <div className="sm:col-span-2"><label className="label" htmlFor="title">Course title</label><input id="title" name="title" required defaultValue={c?.title} className="input" /></div>
      <div><label className="label" htmlFor="slug">Web address (slug)</label><input id="slug" name="slug" defaultValue={c?.slug} className="input" placeholder="auto from title" /><p className="hint">aividyalayam.com/courses/<em>{c?.slug || "your-slug"}</em></p></div>
      <div><label className="label" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={c?.status ?? "draft"} className="input"><option value="live">Live (visible, can be bought)</option><option value="coming_soon">Coming soon (waiting list)</option><option value="draft">Draft (hidden)</option></select></div>
      <div><label className="label" htmlFor="pm">Study material price (₹)</label><input id="pm" name="priceMaterial" inputMode="decimal" defaultValue={c ? c.priceMaterial / 100 : 199} className="input" /></div>
      <div><label className="label" htmlFor="pw">Live webinar price per session (₹)</label><input id="pw" name="priceWebinar" inputMode="decimal" defaultValue={c ? c.priceWebinar / 100 : 499} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="subtitle">Sub-headline</label><input id="subtitle" name="subtitle" defaultValue={c?.subtitle} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="summary">Short summary (shown on cards)</label><textarea id="summary" name="summary" rows={2} defaultValue={c?.summary} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="description">About this course</label><textarea id="description" name="description" rows={5} defaultValue={c?.description} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="audience">Who is it for?</label><textarea id="audience" name="audience" rows={2} defaultValue={c?.audience} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="learn">What you will learn (one point per line)</label><textarea id="learn" name="learnText" rows={6} defaultValue={c?.learnText} className="input font-mono text-sm" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="outline">Course outline (one module per line: <code>Title :: short description</code>)</label><textarea id="outline" name="outlineText" rows={6} defaultValue={c?.outlineText} className="input font-mono text-sm" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="faq">FAQ (one per line: <code>Question :: Answer</code>)</label><textarea id="faq" name="faqText" rows={6} defaultValue={c?.faqText} className="input font-mono text-sm" /></div>
      <div className="sm:col-span-2 border-t border-primary/10 pt-4"><p className="font-bold">Search engines (SEO)</p></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="seot">Page title for Google</label><input id="seot" name="seoTitle" defaultValue={c?.seoTitle} className="input" maxLength={160} /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="seod">Description for Google (about 150 characters)</label><textarea id="seod" name="seoDescription" rows={2} defaultValue={c?.seoDescription} className="input" maxLength={320} /></div>
      <div><label className="label" htmlFor="hero">Course image (optional, max 2 MB)</label><input id="hero" name="heroFile" type="file" accept="image/*" className="input !py-2" />{c?.heroImage && <img src={c.heroImage} alt="" className="mt-2 h-16 rounded-lg" />}</div>
      <div><label className="label" htmlFor="sort">Order on the website (1 = first)</label><input id="sort" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 99} className="input" /></div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Teachers for this course</legend>
        {teachers.length === 0 ? <p className="hint">No teacher accounts yet - create them under People.</p> : (
          <div className="flex flex-wrap gap-3">{teachers.map((t) => (
            <label key={t.id} className="flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3 py-1.5 text-sm"><input type="checkbox" name="teacherIds" value={t.id} defaultChecked={assigned.includes(t.id)} /> {t.name}</label>
          ))}</div>
        )}
      </fieldset>
      <div className="sm:col-span-2"><SubmitButton>{c ? "Save changes" : "Create course"}</SubmitButton></div>
    </form>
  );
}
