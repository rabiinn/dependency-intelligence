import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCriticalServices } from "../api/client";

const TOP_COUNT = 10;

const CRITICALITY_STYLES: Record<string, string> = {
  high: "bg-neutral-900 text-white",
  medium: "bg-neutral-200 text-neutral-900",
  low: "border border-neutral-300 text-neutral-700",
};

// "teamPlatform" -> "Platform"
function teamName(teamId: string): string {
  return teamId.replace(/^team/, "");
}

export function CriticalServices() {
  const {
    data: items = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ["critical-services"],
    queryFn: getCriticalServices,
  });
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
                  <th scope="col" className="w-2/5 py-2 pr-3 font-medium">
                    Dependents
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Labelled criticality
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Owner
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
                    <td className="py-3 pr-3">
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
                    <td className="py-3 pr-3">
                      {item.criticality ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            CRITICALITY_STYLES[item.criticality] ?? ""
                          }`}>
                          {item.criticality}
                        </span>
                      ) : (
                        <span className="text-neutral-400">–</span>
                      )}
                    </td>
                    <td className="py-3 text-neutral-700">{teamName(item.team)}</td>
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
