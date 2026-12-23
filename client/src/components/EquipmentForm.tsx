import EquipmentImage from "./EquipmentImage";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ImagePlus, LoaderCircle, MapPin, Tractor } from "lucide-react";
import { Link } from "react-router-dom";
import FormField from "./FormField";
import { EQUIPMENT_CATEGORIES, type EquipmentCategory, type EquipmentInput } from "../types/equipment";

const emptyEquipment: EquipmentInput = {
  name: "",
  description: "",
  category: "Other",
  location: "",
  imageUrl: "",
};

export default function EquipmentForm({
  initialValue = emptyEquipment,
  submitLabel,
  submittingLabel,
  onSubmit,
}: {
  initialValue?: EquipmentInput;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (input: EquipmentInput) => Promise<void>;
}) {
  const [values, setValues] = useState<EquipmentInput>(initialValue);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof EquipmentInput, string>>>({});
  const [busy, setBusy] = useState(false);

  const update = <K extends keyof EquipmentInput>(key: K, value: EquipmentInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors(current => ({ ...current, [key]: undefined }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");

    const name = values.name.trim();
    const description = values.description.trim();
    const location = values.location.trim();
    const imageUrl = values.imageUrl?.trim() ?? "";
    const errors: Partial<Record<keyof EquipmentInput, string>> = {};
    if (!name || name.length > 120) errors.name = "Enter a name (1–120 characters).";
    if (!description || description.length > 3000) errors.description = "Enter a description (1–3000 characters).";
    if (!location || location.length > 160) errors.location = "Enter a location (1–160 characters).";
    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl);
        if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || imageUrl.length > 2048) {
          errors.imageUrl = "Use a public HTTP or HTTPS image URL without credentials (max 2048 characters).";
        }
      } catch { errors.imageUrl = "Enter a valid image URL, or leave this field empty."; }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setBusy(true);
    try {
      await onSubmit({
        name,
        description,
        location,
        category: values.category,
        ...(imageUrl ? { imageUrl } : {}),
        ...(!imageUrl && initialValue.imageUrl ? { imageUrl: "" } : {}),
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save this listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="editgrid"><form className="equipment-form dashboard-card" onSubmit={submit} noValidate>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <FormField
        label="Equipment name"
        error={fieldErrors.name}
        icon={Tractor}
        autoComplete="off"
        maxLength={120}
        placeholder="e.g. 45 HP utility tractor"
        required
        value={values.name}
        onChange={(event) => update("name", event.target.value)}
        disabled={busy}
      />
      <div className="field">
        <label htmlFor="equipment-description">Description</label>
        <textarea
          id="equipment-description"
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "description-error" : "description-count"}
          className="form-input equipment-textarea"
          maxLength={3000}
          placeholder="Describe its condition, capabilities, and any useful details."
          required
          rows={5}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          disabled={busy}
        />
        {fieldErrors.description ? <p id="description-error" className="field-error">{fieldErrors.description}</p> : <p id="description-count" className="field-hint">{values.description.length}/3000 characters</p>}
      </div>
      <div className="equipment-form-grid">
        <div className="field">
          <label htmlFor="equipment-category">Category</label>
          <select
            id="equipment-category"
            className="form-input"
            value={values.category}
            onChange={(event) => update("category", event.target.value as EquipmentCategory)}
            disabled={busy}
          >
            {EQUIPMENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <FormField
          label="Location"
          error={fieldErrors.location}
          icon={MapPin}
          autoComplete="address-level2"
          maxLength={160}
          placeholder="Town or region"
          required
          value={values.location}
          onChange={(event) => update("location", event.target.value)}
          disabled={busy}
        />
      </div>
      <FormField
        label="Image URL (optional)"
        error={fieldErrors.imageUrl}
        maxLength={2048}
        icon={ImagePlus}
        type="url"
        autoComplete="url"
        placeholder="https://example.com/equipment.jpg"
        value={values.imageUrl ?? ""}
        onChange={(event) => update("imageUrl", event.target.value)}
        disabled={busy}
        hint="Use an existing public HTTP or HTTPS image URL. Uploads are not supported."
      />
      <div className="equipment-form-actions">
        <Link className="button-secondary" to="/equipment/mine">
          <ArrowLeft aria-hidden="true" size={17} />
          Cancel
        </Link>
        <button className="button-primary" disabled={busy} type="submit">
          {busy ? <><LoaderCircle aria-hidden="true" className="animate-spin" size={18} /> {submittingLabel}</> : submitLabel}
        </button>
      </div>
    </form><aside className="preview dashboard-card"><small>LISTING PREVIEW</small><EquipmentImage src={values.imageUrl} alt={values.name} category={values.category} className="equipment-card-image"/><h2>{values.name.trim()?values.name:"Equipment name"}</h2><p>{values.category} · {values.location}</p><p>{values.description}</p><hr/><strong>Before you publish</strong><p>Include working width or horsepower, transport arrangements and any fuel requirements. Keep personal details out of public listings.</p></aside></div>
  );
}
