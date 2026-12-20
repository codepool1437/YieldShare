import { AlertCircle, LoaderCircle } from "lucide-react";

export function SessionLoading() {
  return <main className="session-loading" role="status"><LoaderCircle size={26} className="animate-spin" /> Checking your session…</main>;
}
export function FormAlert({ message }: { message: string }) {
  return <div role="alert" className="form-alert"><AlertCircle size={19} className="shrink-0" /><span>{message}</span></div>;
}
