import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { changeUserRole, createUserAction, grantAccessAction, resetUserPassword, toggleUserActive } from "@/app/actions/admin";
import { ROLES, ROLE_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Flash } from "@/components/ui";
import { SubmitButton } from "@/components/FormBits";

export default async function AdminUsers({ searchParams }: { searchParams: { role?: string; q?: string; err?: string; ok?: string } }) {
  const actor = await requireAdmin();
  const role = ROLES.includes(searchParams.role as (typeof ROLES)[number]) ? searchParams.role : "";
  const q = (searchParams.q ?? "").trim();
  const [users, courses] = await Promise.all([
    prisma.user.findMany({
      where: { ...(role ? { role } : {}), ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}) },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { enrollments: { include: { course: { select: { title: true } } } }, _count: { select: { orders: true } } },
    }),
    prisma.course.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
  ]);
  const here = `/admin/users${role ? `?role=${role}` : ""}`;
  const creatable = actor.role === "SUPERUSER" ? ROLES : (["TEACHER", "STUDENT"] as const);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">People</h1>
        <a href="/api/admin/export?type=students" className="btn btn-outline btn-sm">Download CSV</a>
      </div>
      <Flash searchParams={searchParams} />

      <details className="card" open={!!searchParams.err}>
        <summary className="cursor-pointer font-bold">+ Add a teacher, student or admin</summary>
        <form action={createUserAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="back" value={here} />
          <div><label className="label" htmlFor="u-name">Name</label><input id="u-name" name="name" required className="input" /></div>
          <div><label className="label" htmlFor="u-email">Email (their login)</label><input id="u-email" name="email" type="email" required className="input" /></div>
          <div><label className="label" htmlFor="u-phone">Phone</label><input id="u-phone" name="phone" className="input" /></div>
          <div><label className="label" htmlFor="u-role">Role</label><select id="u-role" name="role" defaultValue="TEACHER" className="input">{creatable.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="u-pw">Temporary password (min 8)</label><input id="u-pw" name="password" required minLength={8} className="input" autoComplete="off" /><p className="hint">Share it with the person; they can change it in My account.</p></div>
          <div className="sm:col-span-2"><SubmitButton>Create account</SubmitButton></div>
        </form>
      </details>

      <div className="flex flex-wrap items-center gap-2">
        {[["", "Everyone"], ...ROLES.map((r) => [r, ROLE_LABEL[r]])].map(([v, l]) => (
          <Link key={l} href={v ? `/admin/users?role=${v}` : "/admin/users"} className={`btn btn-sm ${role === v ? "btn-primary" : "btn-outline"}`}>{l}</Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/users">
          {role && <input type="hidden" name="role" value={role} />}
          <input name="q" defaultValue={q} placeholder="Search name or email" className="input !py-1.5" aria-label="Search people" />
          <button className="btn btn-outline btn-sm" type="submit">Search</button>
        </form>
      </div>

      <div className="space-y-3">
        {users.map((u) => {
          const editable = actor.role === "SUPERUSER" || u.role === "TEACHER" || u.role === "STUDENT";
          return (
            <details key={u.id} className="card !p-0">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-5 py-3 marker:hidden">
                <span className="min-w-0 flex-1"><span className="font-semibold">{u.name}</span><br /><span className="text-xs text-ink/60">{u.email}{u.phone ? ` · ${u.phone}` : ""}</span></span>
                <span className={`chip ${u.role === "STUDENT" ? "" : u.role === "TEACHER" ? "chip-amber" : "chip-green"}`}>{ROLE_LABEL[u.role]}</span>
                {!u.active && <span className="chip chip-red">Deactivated</span>}
                <span className="text-xs text-ink/50">Joined {formatDate(u.createdAt)}</span>
              </summary>
              <div className="space-y-4 border-t border-primary/10 px-5 py-4 text-sm">
                <p><strong>Courses:</strong> {u.enrollments.filter((e) => e.status === "active").map((e) => e.course.title).join(", ") || "none"} · <strong>Orders:</strong> {u._count.orders}</p>
                {editable ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <form action={grantAccessAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="userId" value={u.id} /><input type="hidden" name="back" value={here} />
                      <div className="min-w-[160px] flex-1"><label className="label">Give free course access</label><select name="courseId" className="input">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                      <button className="btn btn-outline btn-sm" type="submit">Grant</button>
                    </form>
                    <form action={resetUserPassword} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="userId" value={u.id} /><input type="hidden" name="back" value={here} />
                      <div className="min-w-[160px] flex-1"><label className="label">Reset password</label><input name="password" minLength={8} required placeholder="New password" className="input" autoComplete="off" /></div>
                      <button className="btn btn-outline btn-sm" type="submit">Reset</button>
                    </form>
                    {actor.role === "SUPERUSER" && u.id !== actor.id && (
                      <form action={changeUserRole} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="userId" value={u.id} /><input type="hidden" name="back" value={here} />
                        <div className="min-w-[160px] flex-1"><label className="label">Change role</label><select name="role" defaultValue={u.role} className="input">{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
                        <button className="btn btn-outline btn-sm" type="submit">Change</button>
                      </form>
                    )}
                    {u.id !== actor.id && (
                      <form action={toggleUserActive} className="flex items-end">
                        <input type="hidden" name="userId" value={u.id} /><input type="hidden" name="back" value={here} />
                        <button className={`btn btn-sm ${u.active ? "btn-danger" : "btn-primary"}`} type="submit">{u.active ? "Deactivate account" : "Activate account"}</button>
                      </form>
                    )}
                  </div>
                ) : <p className="text-ink/60">Only the Superuser can change this account.</p>}
              </div>
            </details>
          );
        })}
        {users.length === 0 && <div className="card text-sm text-ink/70">No people found.</div>}
      </div>
    </div>
  );
}
