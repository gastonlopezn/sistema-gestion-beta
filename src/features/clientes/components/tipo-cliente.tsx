import { cn } from "@/lib/utils";

import { nombresTipoCliente, type TipoCliente } from "../tipos";

const colores: Record<TipoCliente, string> = {
  particular: "bg-neutral-200 text-neutral-700",
  taller: "bg-sky-100 text-sky-800",
  mayorista: "bg-violet-100 text-violet-800",
};

export function TipoClienteBadge({ tipo }: { tipo: TipoCliente }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        colores[tipo],
      )}
    >
      {nombresTipoCliente[tipo]}
    </span>
  );
}
