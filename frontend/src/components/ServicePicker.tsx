import { useQuery } from "@tanstack/react-query";
import { getServices } from "../api/client";

type Props = {
  value: string;
  onChange: (serviceId: string) => void;
  label?: string;
};

export function ServicePicker({ value, onChange, label = "Service" }: Props) {
  const { data: services = [] } = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
  });

  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-lg border border-neutral-300 bg-white px-3 font-mono text-sm text-neutral-900">
        {services.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
    </label>
  );
}
