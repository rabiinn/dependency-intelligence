import { useQuery } from "@tanstack/react-query";
import { getImpact } from "../api/client";

type Props = {
  serviceId: string;
};

export function ImpactPanel({ serviceId }: Props) {
  const { data, isPending, error } = useQuery({
    queryKey: ["impact", serviceId],
    queryFn: () => getImpact(serviceId),
  });

  if (isPending) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (error) return <p className="text-sm font-medium">⚠ {error.message}</p>;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border border-neutral-900 p-4">
        <span className="text-4xl font-bold leading-none">{data.affectedServices.length}</span>
        <p className="mt-1 text-sm text-neutral-700">
          services affected if <span className="font-mono font-medium">{data.service}</span> goes down, owned by{" "}
          {data.affectedTeams.length} teams
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Affected services</h3>
        {data.affectedServices.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">Nothing depends on this service.</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {data.affectedServices.map((id) => (
              <li key={id} className="rounded-md border border-neutral-300 bg-neutral-100 px-2 py-1 font-mono text-xs">
                {id}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold">Teams to notify</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {data.affectedTeams.map((team) => (
            <li key={team} className="rounded-full bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white">
              {team}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
