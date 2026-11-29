import { ArrowLeft, FileText, Pencil, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { IconoWhatsapp } from "@/components/landing/icono-whatsapp";
import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import { buttonVariants } from "@/components/ui/button";
import {
  UltimasVentas,
  UltimosPresupuestos,
} from "@/features/clientes/components/historial-cliente";
import { TipoClienteBadge } from "@/features/clientes/components/tipo-cliente";
import { historialCliente, obtenerCliente } from "@/features/clientes/queries";
import { TarjetaEstadistica } from "@/features/estadisticas/components/tarjeta-estadistica";
import { telefonoParaWhatsApp } from "@/features/presupuestos/whatsapp";
import { hoyEnArgentina } from "@/lib/fechas";
import { formatearFecha, formatearPesos } from "@/lib/formato";
import { requerirSesion } from "@/lib/sesion";
import { cn } from "@/lib/utils";

export default async function FichaClientePage({
  params,
}: PageProps<"/panel/clientes/[id]">) {
  await requerirSesion();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [cliente, historial] = await Promise.all([
    obtenerCliente(id),
    historialCliente(id),
  ]);
  if (!cliente) notFound();

  const whatsapp = telefonoParaWhatsApp(cliente.telefono);
  const datos = [
    ["Teléfono", cliente.telefono],
    ["Email", cliente.email],
    ["CUIT", cliente.cuit],
    ["Dirección", cliente.direccion],
  ] as const;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <EncabezadoPagina
          titulo={cliente.nombre}
          descripcion={`Cliente desde el ${formatearFecha(cliente.creadoEn)}`}
        />
        <div className="flex items-center gap-2">
          <TipoClienteBadge tipo={cliente.tipo} />
          {!cliente.activo && (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              Dado de baja
            </span>
          )}
        </div>
      </div>

      {cliente.activo && (
        <div className="mb-6 flex flex-wrap gap-3">
          <Link
            href={`/panel/ventas/nueva?cliente=${cliente.id}`}
            className={buttonVariants({ size: "lg" })}
          >
            <ShoppingCart />
            Nueva venta
          </Link>
          <Link
            href={`/panel/presupuestos/nuevo?cliente=${cliente.id}`}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <FileText />
            Nuevo presupuesto
          </Link>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-[#25d366] text-white hover:bg-[#1ebe5b]",
              )}
            >
              <IconoWhatsapp className="size-4" />
              WhatsApp
            </a>
          )}
          <Link
            href={`/panel/clientes/${cliente.id}/editar`}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <Pencil />
            Editar
          </Link>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TarjetaEstadistica
          titulo="Compras"
          valor={String(historial.compras)}
        />
        <TarjetaEstadistica
          titulo="Total comprado"
          valor={formatearPesos(historial.totalComprado)}
        />
        <TarjetaEstadistica
          titulo="Ticket promedio"
          valor={formatearPesos(historial.ticketPromedio)}
        />
        <TarjetaEstadistica
          titulo="Última compra"
          valor={
            historial.ultimaCompra
              ? formatearFecha(historial.ultimaCompra)
              : "-"
          }
        />
      </div>

      <div className="mb-6 bg-white shadow-sm">
        <dl className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {datos.map(([titulo, valor]) => (
            <div key={titulo}>
              <dt className="text-muted-foreground text-xs uppercase">
                {titulo}
              </dt>
              <dd className="font-medium break-words">
                {valor ?? <span className="text-muted-foreground">-</span>}
              </dd>
            </div>
          ))}
        </dl>
        {cliente.notas && (
          <p className="text-muted-foreground border-t px-6 py-4 text-sm whitespace-pre-line">
            {cliente.notas}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <UltimasVentas
          clienteId={cliente.id}
          ventas={historial.ultimasVentas}
          total={historial.compras}
        />
        <UltimosPresupuestos
          presupuestos={historial.ultimosPresupuestos}
          hoy={hoyEnArgentina()}
        />
      </div>

      <Link
        href="/panel/clientes"
        className={`${buttonVariants({ variant: "outline" })} mt-6`}
      >
        <ArrowLeft />
        Volver a clientes
      </Link>
    </>
  );
}
