import { getSettings } from "@/lib/settings";
import { SETTING_FIELDS, SETTING_GROUPS } from "@/lib/siteConfig";
import { saveSettings } from "@/app/actions/admin";
import { Flash } from "@/components/ui";
import { SubmitButton } from "@/components/FormBits";

export default async function AdminSettings({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const s = await getSettings();
  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Site settings</h1>
      <p className="mb-4 mt-1 text-sm text-ink/70">Change your logo, banners, texts, colours, contact details and tracking IDs. Changes go live immediately.</p>
      <Flash searchParams={searchParams} />
      <form action={saveSettings} encType="multipart/form-data" className="space-y-8">
        {SETTING_GROUPS.map((group) => (
          <fieldset key={group} className="card space-y-5">
            <legend className="px-2 text-lg font-bold">{group}</legend>
            {SETTING_FIELDS.filter((f) => f.group === group).map((f) => (
              <div key={f.key}>
                <label className="label" htmlFor={f.key}>{f.label}</label>
                {f.type === "text" && <input id={f.key} name={f.key} defaultValue={s[f.key]} className="input" />}
                {f.type === "textarea" && <textarea id={f.key} name={f.key} rows={3} defaultValue={s[f.key]} className="input" />}
                {f.type === "color" && (
                  <div className="flex items-center gap-3">
                    <input id={f.key} name={f.key} type="color" defaultValue={s[f.key]} className="h-11 w-16 cursor-pointer rounded-lg border border-ink/15 bg-white p-1" />
                    <code className="text-sm text-ink/60">{s[f.key]}</code>
                  </div>
                )}
                {f.type === "toggle" && (
                  <label className="flex items-center gap-2 text-sm"><input id={f.key} type="checkbox" name={f.key} value="true" defaultChecked={s[f.key] === "true"} className="h-5 w-5" /> Yes, show it</label>
                )}
                {f.type === "image" && (
                  <div className="flex flex-wrap items-center gap-4">
                    {s[f.key] ? <img src={s[f.key]} alt="" className="h-16 max-w-[220px] rounded-lg border border-primary/10 bg-white object-contain p-1" /> : <span className="text-sm text-ink/50">No image set</span>}
                    <div className="min-w-[200px] flex-1">
                      <input id={f.key} name={`file:${f.key}`} type="file" accept="image/*" className="input !py-2" />
                      <label className="mt-2 flex items-center gap-2 text-xs text-ink/60"><input type="checkbox" name={`reset:${f.key}`} /> Go back to the original</label>
                    </div>
                  </div>
                )}
                {f.help && <p className="hint">{f.help}</p>}
              </div>
            ))}
          </fieldset>
        ))}
        <div className="sticky bottom-16 z-10 md:bottom-4"><SubmitButton className="btn btn-primary w-full shadow-soft sm:w-auto">Save all changes</SubmitButton></div>
      </form>
    </div>
  );
}
