import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";
import { PasswordForm, ProfileForm } from "@/components/AuthForms";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/account");
  return (
    <>
      <PageHeader eyebrow={ROLE_LABEL[user.role]} title="My account" sub={user.email} />
      <section className="section">
        <div className="container-x grid max-w-3xl gap-6 md:grid-cols-2">
          <ProfileForm name={user.name} phone={user.phone ?? ""} />
          <PasswordForm />
        </div>
      </section>
    </>
  );
}
