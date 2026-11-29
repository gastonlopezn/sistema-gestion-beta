import Link from "next/link";

import { EstadoPresupuestoBadge } from "@/features/presupuestos/components/estado-presupuesto";
import { estadoVisible } from "@/features/presupuestos/estados";
import { nombresMedioDePago } from "@/features/ventas/medios-de-pago";
import { formatearFechaHora, formatearPesos } from "@/lib/formato";

import type { historialCliente } from "../queries";

type Historial = Awaited<ReturnType<typeof historialCliente>>;

function Seccion({
  titulo,
  enlace,
  children,
}: {
  titulo: string;
  enlace?: { href: string; texto: string };
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="font-heading text-marca-azul text-lg font-bold uppercase italic">
          {titulo}
        </h2>
        {enlace && (
          <Link
            href={enlace.href}
            className="text-muted-foreground text-sm hover:underline"
          >
            {enlace.texto}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const vacio = (texto: string) => (
  <p className="text-muted-foreground p-6 text-center text-sm">{texto}</p>
);

export function UltimasVentas({
  clienteId,
  ventas,
  total,
}: {
  clienteId: number;
  ventas: Historial["ultimasVentas"];
  total: number;
}) {
  return (
    <Seccion
      titulo="Últimas compras"
      enlace={
        total > ventas.length
          ? {
              href: `/panel/ventas?cliente=${clienteId}`,
              texto: `Ver las ${total}`,
            }
          : undefined
      }
    >
      {ventas.length === 0 ? (
        vacio("Todavía no tiene compras registradas.")
      ) : (
        <table className="w-full text-sm">
          <tbody className="divide-y">
            {ventas.map((v) => (
              <tr key={v.id} className="hover:bg-neutral-50">
                <td className="px-4 py-2.5 font-mono text-xs">
                  <Link
                    href={`/panel/ventas/${v.id}`}
                    className="font-medium hover:underline"
                  >
                    #{v.id}
                  </Link>
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  {formatearFechaHora(v.fecha)}
                </td>
                <td className="text-muted-foreground hidden px-4 py-2.5 sm:table-cell">
                  {nombresMedioDePago[v.medioPago]}
                </td>
                <td className="px-4 py-2.5 text-right font-medium">
                  {formatearPesos(v.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Seccion>
  );
}

export function UltimosPresupuestos({
  presupuestos,
  hoy,
}: {
  presupuestos: Historial["ultimosPresupuestos"];
  hoy: string;
}) {
  return (
    <Seccion titulo="Presupuestos">
      {presupuestos.length === 0 ? (
        vacio("No tiene presupuestos.")
      ) : (
        <table className="w-full text-sm">
          <tbody className="divide-y">
            {presupuestos.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className="px-4 py-2.5 font-mono text-xs">
                  <Link
                    href={`/panel/presupuestos/${p.id}`}
                    className="font-medium hover:underline"
                  >
                    #{p.id}
                  </Link>
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  {formatearFechaHora(p.fecha)}
                </td>
                <td className="px-4 py-2.5">
                  <EstadoPresupuestoBadge
                    estado={estadoVisible(p.estado, p.validoHasta, hoy)}
                  />
                </td>
                <td className="px-4 py-2.5 text-right font-medium">
                  {formatearPesos(p.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Seccion>
  );
}
