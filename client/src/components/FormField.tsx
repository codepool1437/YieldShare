import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
}
export default function FormField({ label, icon: Icon, error, hint, type = "text", id, ...props }: Props) {
  const generated = useId();
  const inputId = id || generated;
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const description = error || hint;
  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <div className={`field-wrap ${Icon ? "has-icon" : ""} ${password ? "has-action" : ""}`}>
        {Icon && <span className="field-icon" aria-hidden><Icon size={19} /></span>}
        <input {...props} id={inputId} type={password && visible ? "text" : type}
          aria-invalid={Boolean(error)} aria-describedby={description ? inputId + "-description" : undefined} className="form-input" />
        {password && <button className="field-action" type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(v => !v)}>
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>}
      </div>
      {description && <p id={inputId + "-description"} className={error ? "field-error" : "field-hint"}>{description}</p>}
    </div>
  );
}
