import { getCriticalServices } from "../api/client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
export function CriticalServices() {
  const {
    data: items = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["critical-services"],
    queryFn: getCriticalServices,
  });
  const TOP_COUNT = 10;
  const [showAll, setShowAll] = useState(false);
  const visibleItems = showAll ? items : items.slice(0, TOP_COUNT);
  const hiddenCount = items.length - TOP_COUNT;

  const max = items[0]?.dependents || 1;

  return (
    <section id="critical" className="rounded-2xl border border-neutral-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Critical services</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Ranked by blast radius: how many services depend on each one, directly or indirectly.
      </p>

      {isPending && <p className="mt-4 text-sm text-neutral-500">Loading…</p>}
      {error && <p className="mt-4 text-sm font-medium text-neutral-900">⚠ {error.message}</p>}

      {!isPending && !error && (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-left text-xs text-neutral-500">
                  <th scope="col" className="w-10 py-2 pr-3 font-medium">
                    #
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Service
                  </th>
                  <th scope="col" className="w-1/2 py-2 font-medium">
                    Dependents
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item, index) => (
                  <tr key={item.service} className="border-b border-neutral-100 last:border-0">
                    <td className="py-3 pr-3 text-neutral-500">{index + 1}</td>
                    <th scope="row" className="py-3 pr-3 text-left font-mono font-medium">
                      {item.service}
                    </th>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-full bg-neutral-100">
                          <div
                            className="h-2 rounded-full bg-neutral-900"
                            style={{ width: `${(item.dependents / max) * 100}%` }}
                          />
                        </div>
                        <span className="w-6 text-right font-semibold">{item.dependents}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((current) => !current)}
              aria-expanded={showAll}
              className="mt-3 h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-800 hover:bg-neutral-100">
              {showAll ? `Show top ${TOP_COUNT}` : `Show all ${items.length} services`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
