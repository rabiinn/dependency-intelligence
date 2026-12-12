import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { CriticalServices } from "./components/CriticalServices";
import { ServicePicker } from "./components/ServicePicker";
import { ImpactPanel } from "./components/ImpactPanel";
function App() {
  const [selected, setSelected] = useState("postgresDb");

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

        <section id="graph" className="flex flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-lg font-semibold">Impact analysis</h2>
            <div className="w-full sm:w-64">
              <ServicePicker value={selected} onChange={setSelected} />
            </div>
          </div>
          <ImpactPanel serviceId={selected} />
        </section>

        <CriticalServices />

        <section id="paths" className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Path finder</h2>
          <p className="mt-2 text-sm text-neutral-500">Coming next.</p>
        </section>
      </main>
    </div>
  );
}

export default App;
