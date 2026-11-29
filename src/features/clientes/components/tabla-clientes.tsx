import Link from "next/link";

import { formatearFechaHora, formatearPesos } from "@/lib/formato";

import type { listarClientes } from "../queries";
import { TipoClienteBadge } from "./tipo-cliente";

type Fila = Awaited<ReturnType<typeof listarClientes>>["clientes"][number];

export function TablaClientes({ clientes }: { clientes: Fila[] }) {
  if (clientes.length === 0) {
    return (
      <p className="text-muted-foreground bg-white p-8 text-center text-sm shadow-sm">
        No hay clientes que coincidan con la búsqueda.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="text-muted-foreground border-b bg-neutral-50 text-left text-xs uppercase">
          <tr>
            <th className="px-4 py-3">Cliente</th>
            <th className="px-4 py-3">Tipo</th>
            <th className="hidden px-4 py-3 md:table-cell">Contacto</th>
            <th className="hidden px-4 py-3 text-right sm:table-cell">
              Compras
            </th>
            <th className="px-4 py-3 text-right">Total comprado</th>
            <th className="hidden px-4 py-3 lg:table-cell">Última compra</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {clientes.map((c) => (
            <tr key={c.id} className="hover:bg-neutral-50">
              <td className="px-4 py-3">
                <Link
                  href={`/panel/clientes/${c.id}`}
                  className="hover:text-marca-rojo font-medium hover:underline"
                >
                  {c.nombre}
                </Link>
              </td>
              <td className="px-4 py-3">
                <TipoClienteBadge tipo={c.tipo} />
              </td>
              <td className="text-muted-foreground hidden px-4 py-3 md:table-cell">
                <p>{c.telefono}</p>
                {c.email && <p className="text-xs">{c.email}</p>}
              </td>
              <td className="hidden px-4 py-3 text-right sm:table-cell">
                {c.compras}
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                {formatearPesos(c.totalComprado ?? 0)}
              </td>
              <td className="text-muted-foreground hidden px-4 py-3 whitespace-nowrap lg:table-cell">
                {c.ultimaCompra ? formatearFechaHora(c.ultimaCompra) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
