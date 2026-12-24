import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CircleCheck, Heart, Sprout, TriangleAlert } from "lucide-react";

export const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Keep the underline continuous across pages that mount separate layout instances.
let lastTab: DOMRect | undefined;
export function useTabMotion(path: string) {
  useLayoutEffect(() => {
    const tab = document.querySelector<HTMLElement>(".topbar nav a.active");
    const box = tab?.getBoundingClientRect();
    if (box?.width && lastTab && tab && !reduceMotion() && tab.animate) {
      const dx = lastTab.left - box.left;
      if (dx && typeof KeyframeEffect !== "undefined" && "pseudoElement" in KeyframeEffect.prototype)
        tab.animate(
          [
            {
              transform:
                "translateX(" +
                dx +
                "px) scaleX(" +
                lastTab.width / box.width +
                ")",
              transformOrigin: "left",
            },
            { transform: "none", transformOrigin: "left" },
          ],
          {
            duration: 340,
            easing: "cubic-bezier(.22,.75,.25,1)",
            pseudoElement: "::after",
          },
        );
    }
    lastTab = box?.width ? box : undefined;
  }, [path]);
}

export function SavedNotice() {
  const [note, setNote] = useState<{ added: boolean; stamp: number }>();
  useEffect(() => {
    let timer: number;
    function onChange(event: Event) {
      const added = (event as CustomEvent<boolean>).detail;
      setNote({ added, stamp: performance.now() });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setNote(undefined), 1900);
      const icon = document.querySelector<HTMLElement>(".hearts svg");
      if (!reduceMotion())
        icon?.animate?.(
          [{ scale: "1" }, { scale: "1.32", color: "#af4327" }, { scale: "1" }],
          { duration: 450 },
        );
    }
    window.addEventListener("saved", onChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("saved", onChange);
    };
  }, []);
  return (
    <div role="status" className="ys-feedback">
      {note && (
        <div key={note.stamp}>
          <Heart size={17} fill={note.added ? "currentColor" : "none"} />
          {note.added ? "Equipment saved" : "Removed from saved"}
        </div>
      )}
    </div>
  );
}

export function Count({ value }: { value?: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!value || reduceMotion()) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let frame: number;
    function tick(t: number) {
      const fraction = Math.min(1, Math.max(0, (t - start) / 520));
      setShown(Math.round(value! * (1 - (1 - fraction) ** 3)));
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <strong>
      <span aria-hidden>{shown ?? "—"}</span>
      <span className="sr-only">{value ?? "Loading"}</span>
    </strong>
  );
}

export function FieldLoader() {
  return (
    <div className="ys-loader" role="status">
      <Sprout size={30} aria-hidden /> Loading equipment…
      <span />
    </div>
  );
}

const actions = {
  accepted: [
    "Accept offer",
    "This will reserve the equipment for the requested day.",
  ],
  rejected: [
    "Reject offer",
    "This decision is final. The day will remain open to other requests.",
  ],
  cancelled: ["Cancel exchange", "Any reserved date will be released."],
  deactivate: [
    "Deactivate listing",
    "The listing will be hidden from the marketplace and kept in your history.",
  ],
};
type Choice = keyof typeof actions;
export function useDecision() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, select] = useState<Choice>("accepted");
  const resolve = useRef<((ok: boolean) => void) | null>(null);
  useEffect(
    () => () => {
      resolve.current?.(false);
      resolve.current = null;
    },
    [],
  );
  function ask(next: Choice) {
    const box = dialog.current;
    if (!box || resolve.current) return Promise.resolve(false);
    select(next);
    return new Promise<boolean>((done) => {
      resolve.current = done;
      box.returnValue = "";
      box.showModal();
      box.querySelector("button")?.focus();
    });
  }
  const [label, description] = actions[choice];
  const DecisionIcon = choice === "accepted" ? CircleCheck : TriangleAlert;
  const modal = (
    <dialog
      className="ys-confirm"
      ref={dialog}
      aria-labelledby="ys-choice"
      aria-describedby="ys-impact"
      onClose={(e) => {
        resolve.current?.(e.currentTarget.returnValue === "yes");
        resolve.current = null;
      }}
    >
      <form method="dialog">
        <DecisionIcon
          size={30}
          color={choice === "accepted" ? "#175a3b" : "#a6422b"}
        />
        <h2 id="ys-choice">{label}?</h2>
        <p id="ys-impact">{description}</p>
        <div>
          <button className="button-secondary" value="no">
            Go back
          </button>
          <button
            className="button-primary"
            value="yes"
            data-caution={choice !== "accepted"}
          >
            {label}
          </button>
        </div>
      </form>
    </dialog>
  );
  return { ask, modal };
}
