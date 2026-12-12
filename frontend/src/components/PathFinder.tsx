import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPath } from "../api/client";
import { ServicePicker } from "./ServicePicker";

type Request = { from: string; to: string };

export function PathFinder() {
  const [from, setFrom] = useState("webFrontend");
  const [to, setTo] = useState("configService");
  const [request, setRequest] = useState<Request | null>(null);

  const { data, isFetching, error } = useQuery({
    queryKey: ["path", request?.from, request?.to],
    queryFn: () => getPath(request!.from, request!.to),
    enabled: request !== null,
  });

  return (
    <section id="paths" className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold">Path finder</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Shortest dependency chain between two services, found with breadth-first search.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setRequest({ from, to });
        }}
        className="flex flex-wrap items-end gap-3">
        <div className="min-w-40 flex-1">
          <ServicePicker label="From" value={from} onChange={setFrom} />
        </div>
        <div className="min-w-40 flex-1">
          <ServicePicker label="To" value={to} onChange={setTo} />
        </div>
        <button
          type="submit"
          className="h-11 rounded-lg bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover">
          Find path
        </button>
      </form>

      {isFetching && <p className="text-sm text-neutral-500">Searching…</p>}
      {error && <p className="text-sm font-medium">⚠ {error.message}</p>}

      {data &&
        !isFetching &&
        (data.path.length === 0 ? (
          <p className="text-sm text-neutral-700">
            <span className="font-mono">{data.from}</span> does not depend on{" "}
            <span className="font-mono">{data.to}</span>, not even indirectly.
          </p>
        ) : (
          <div>
            <ol className="flex flex-col">
              {data.path.map((id, index) => (
                <li key={id} className="flex items-center gap-3">
                  <span className="flex flex-col items-center">
                    {index > 0 && <span aria-hidden="true" className="h-3 w-0.5 bg-neutral-300" />}
                    <span
                      aria-hidden="true"
                      className={`h-3 w-3 rounded-full border-2 border-neutral-900 ${
                        index === 0 || index === data.path.length - 1 ? "bg-neutral-900" : "bg-white"
                      }`}
                    />
                  </span>
                  <span className="font-mono text-sm">{id}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-neutral-600">
              {data.path.length - 1} {data.path.length - 1 === 1 ? "hop" : "hops"}
            </p>
          </div>
        ))}
    </section>
  );
}
