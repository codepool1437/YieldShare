import { Sprout } from "lucide-react";

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 text-center">
      <section className="max-w-lg">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
          <Sprout aria-hidden="true" size={30} />
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
          YieldShare
        </h1>
        <p className="mt-4 text-lg leading-7 text-stone-600">
          A peer-to-peer exchange for agricultural equipment and produce.
        </p>
        <p className="mt-3 text-sm text-stone-500">Coming soon</p>
      </section>
    </main>
  );
}
