import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, MapPin, UserRound } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../services/auth.service";
import { validateRegistration } from "../utils/authValidation";
import type { RegisterCredentials } from "../types/auth";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import { FormAlert, SessionLoading } from "../components/AuthFeedback";

export default function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const [values, setValues] = useState<RegisterCredentials>({ name: "", email: "", location: "", password: "" });
  const [errors, setErrors] = useState<ReturnType<typeof validateRegistration>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (isLoading) return <SessionLoading />;
  if (user) return <Navigate to="/dashboard" replace />;
  const change = (key: keyof RegisterCredentials, value: string) => {
    setValues(v => ({ ...v, [key]: value }));
    setErrors(v => ({ ...v, [key]: undefined }));
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const next = validateRegistration(values);
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await register({ ...values, name: values.name.trim(), email: values.email.trim().toLowerCase(), location: values.location.trim() }); }
    catch (err) { setError(getAuthErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return <AuthLayout title="Create your account." description="Join a community that shares equipment and agricultural produce." footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
    <form className="auth-form register-form" onSubmit={submit} noValidate>
      {error && <FormAlert message={error} />}
      <FormField label="Full name" icon={UserRound} autoComplete="name" placeholder="e.g. Aarav Patil" value={values.name} error={errors.name} onChange={e => change("name", e.target.value)} disabled={busy} required />
      <FormField label="Email address" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={values.email} error={errors.email} onChange={e => change("email", e.target.value)} disabled={busy} required />
      <FormField label="Location" icon={MapPin} autoComplete="address-level2" placeholder="Town or region" value={values.location} error={errors.location} onChange={e => change("location", e.target.value)} disabled={busy} required />
      <FormField label="Password" icon={LockKeyhole} type="password" autoComplete="new-password" placeholder="Create a password" hint="At least 12 characters." value={values.password} error={errors.password} onChange={e => change("password", e.target.value)} disabled={busy} required />
      <button className="button-primary w-full" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="animate-spin" size={19} /> Creating account…</> : <>Create account <ArrowRight size={19} /></>}</button>
    </form>
  </AuthLayout>;
}
