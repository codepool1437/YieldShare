import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../services/auth.service";
import { validateLogin } from "../utils/authValidation";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import { FormAlert, SessionLoading } from "../components/AuthFeedback";

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<ReturnType<typeof validateLogin>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const destination = from?.pathname?.startsWith("/") && !from.pathname.startsWith("//") &&
    !["/login", "/register"].includes(from.pathname) ? from.pathname + (from.search || "") : "/dashboard";

  if (isLoading) return <SessionLoading />;
  if (user) return <Navigate to={destination} replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const next = validateLogin(values);
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await login({ email: values.email.trim().toLowerCase(), password: values.password }); }
    catch (err) { setError(getAuthErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return <AuthLayout title="Welcome back." description="Sign in to your YieldShare account." footer={<>New to YieldShare? <Link to="/register">Create an account</Link></>}>
    <form className="auth-form" onSubmit={submit} noValidate>
      {error && <FormAlert message={error} />}
      <FormField label="Email address" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={values.email} error={errors.email}
        onChange={e => { setValues(v => ({ ...v, email: e.target.value })); setErrors(v => ({ ...v, email: undefined })); }} required disabled={busy} />
      <FormField label="Password" icon={LockKeyhole} type="password" autoComplete="current-password" placeholder="Enter your password" value={values.password} error={errors.password}
        onChange={e => { setValues(v => ({ ...v, password: e.target.value })); setErrors(v => ({ ...v, password: undefined })); }} required disabled={busy} />
      <button className="button-primary w-full" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="animate-spin" size={19} /> Signing in…</> : <>Sign in <ArrowRight size={19} /></>}</button>
    </form>
  </AuthLayout>;
}
