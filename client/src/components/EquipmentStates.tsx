import { AlertCircle, LoaderCircle, SearchX } from "lucide-react";

export function EquipmentLoading() {
  return (
    <div className="equipment-state" role="status">
      <LoaderCircle aria-hidden="true" className="animate-spin" size={26} />
      <p>Loading equipment…</p>
    </div>
  );
}

export function EquipmentError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="equipment-state equipment-state-error" role="alert">
      <AlertCircle aria-hidden="true" size={25} />
      <p>{message}</p>
      <button className="button-secondary" onClick={onRetry} type="button">Try again</button>
    </div>
  );
}

export function EquipmentEmpty({ message }: { message: string }) {
  return (
    <div className="equipment-state">
      <SearchX aria-hidden="true" size={30} />
      <p>{message}</p>
    </div>
  );
}
