"use client";

import { useFormState } from "react-dom";
import { loginAction, registerAction, updateProfileAction, changePasswordAction } from "@/app/actions/auth";
import { FormMessage, SubmitButton } from "./FormBits";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useFormState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full" pendingText="Logging in...">Log in</SubmitButton>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useFormState(registerAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="name">Your name</label>
        <input id="name" name="name" required minLength={2} autoComplete="name" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">WhatsApp / mobile number</label>
        <input id="phone" name="phone" inputMode="tel" autoComplete="tel" className="input" placeholder="10-digit number" />
      </div>
      <div>
        <label className="label" htmlFor="password">Create a password</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
        <p className="hint">At least 8 characters.</p>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full" pendingText="Creating account...">Create my account</SubmitButton>
    </form>
  );
}

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, action] = useFormState(updateProfileAction, null);
  return (
    <form action={action} className="card space-y-3">
      <h3>My details</h3>
      <div><label className="label" htmlFor="pname">Name</label><input id="pname" name="name" defaultValue={name} required className="input" /></div>
      <div><label className="label" htmlFor="pphone">Phone</label><input id="pphone" name="phone" defaultValue={phone} className="input" inputMode="tel" /></div>
      <FormMessage state={state} />
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useFormState(changePasswordAction, null);
  return (
    <form action={action} className="card space-y-3">
      <h3>Change password</h3>
      <div><label className="label" htmlFor="cur">Current password</label><input id="cur" name="current" type="password" required autoComplete="current-password" className="input" /></div>
      <div><label className="label" htmlFor="nw">New password</label><input id="nw" name="next" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      <FormMessage state={state} />
      <SubmitButton>Change password</SubmitButton>
    </form>
  );
}
