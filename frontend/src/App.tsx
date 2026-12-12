import { Sidebar } from "./components/Sidebar";

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 font-sans text-neutral-900 md:flex-row">
      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col gap-6 p-6 md:p-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Graph explorer</h1>
          <p className="mt-1 text-neutral-600">
            Select a service to see its blast radius: everything that breaks if it goes down.
          </p>
        </header>

        <section id="graph" className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Impact analysis</h2>
          <p className="mt-2 text-sm text-neutral-500">Coming next.</p>
        </section>

        <section id="critical" className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Critical services</h2>
          <p className="mt-2 text-sm text-neutral-500">Coming next.</p>
        </section>

        <section id="paths" className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Path finder</h2>
          <p className="mt-2 text-sm text-neutral-500">Coming next.</p>
        </section>
      </main>
    </div>
  );
}

export default App;
