import "server-only";

import { and, asc, count, desc, eq, like, max, ne, or, sum } from "drizzle-orm";

import { db } from "@/db";
import { clientes, presupuestos, ventas } from "@/db/schema";

import type { TipoCliente } from "./tipos";

export const CLIENTES_POR_PAGINA = 25;
const ULTIMOS_MOVIMIENTOS = 10;

export type FiltrosClientes = {
  busqueda?: string;
  tipo?: TipoCliente;
  pagina?: number;
};

function condiciones({ busqueda, tipo }: FiltrosClientes) {
  const filtros = [eq(clientes.activo, true)];
  if (busqueda) {
    const texto = `%${busqueda}%`;
    filtros.push(
      or(
        like(clientes.nombre, texto),
        like(clientes.telefono, texto),
        like(clientes.email, texto),
        like(clientes.cuit, texto),
      )!,
    );
  }
  if (tipo) filtros.push(eq(clientes.tipo, tipo));
  return and(...filtros);
}

export async function listarClientes(filtros: FiltrosClientes) {
  const pagina = Math.max(1, filtros.pagina ?? 1);
  const donde = condiciones(filtros);

  const [filas, [{ total }]] = await Promise.all([
    db
      .select({
        id: clientes.id,
        nombre: clientes.nombre,
        tipo: clientes.tipo,
        telefono: clientes.telefono,
        email: clientes.email,
        compras: count(ventas.id),
        totalComprado: sum(ventas.total).mapWith(Number),
        ultimaCompra: max(ventas.fecha),
      })
      .from(clientes)
      .leftJoin(ventas, eq(ventas.clienteId, clientes.id))
      .where(donde)
      .groupBy(clientes.id)
      .orderBy(asc(clientes.nombre), asc(clientes.id))
      .limit(CLIENTES_POR_PAGINA)
      .offset((pagina - 1) * CLIENTES_POR_PAGINA),
    db.select({ total: count() }).from(clientes).where(donde),
  ]);

  return {
    clientes: filas,
    total,
    pagina,
    paginas: Math.max(1, Math.ceil(total / CLIENTES_POR_PAGINA)),
  };
}

export async function obtenerCliente(id: number) {
  const [cliente] = await db
    .select()
    .from(clientes)
    .where(eq(clientes.id, id))
    .limit(1);
  return cliente ?? null;
}

// Ficha del cliente: totales de compras y sus últimas ventas y presupuestos.
export async function historialCliente(id: number) {
  const [[resumen], ultimasVentas, ultimosPresupuestos] = await Promise.all([
    db
      .select({
        compras: count(),
        totalComprado: sum(ventas.total).mapWith(Number),
        ultimaCompra: max(ventas.fecha),
      })
      .from(ventas)
      .where(eq(ventas.clienteId, id)),
    db
      .select({
        id: ventas.id,
        fecha: ventas.fecha,
        medioPago: ventas.medioPago,
        total: ventas.total,
      })
      .from(ventas)
      .where(eq(ventas.clienteId, id))
      .orderBy(desc(ventas.fecha), desc(ventas.id))
      .limit(ULTIMOS_MOVIMIENTOS),
    db
      .select({
        id: presupuestos.id,
        fecha: presupuestos.fecha,
        validoHasta: presupuestos.validoHasta,
        estado: presupuestos.estado,
        total: presupuestos.total,
      })
      .from(presupuestos)
      .where(eq(presupuestos.clienteId, id))
      .orderBy(desc(presupuestos.fecha), desc(presupuestos.id))
      .limit(ULTIMOS_MOVIMIENTOS),
  ]);

  const compras = Number(resumen.compras);
  const totalComprado = resumen.totalComprado ?? 0;
  return {
    compras,
    totalComprado,
    ticketPromedio: compras ? totalComprado / compras : 0,
    ultimaCompra: resumen.ultimaCompra,
    ultimasVentas,
    ultimosPresupuestos,
  };
}

// Para los selectores de ventas y presupuestos.
export async function listarClientesParaElegir({
  incluirDadosDeBaja = false,
}: { incluirDadosDeBaja?: boolean } = {}) {
  return db
    .select({ id: clientes.id, nombre: clientes.nombre })
    .from(clientes)
    .where(incluirDadosDeBaja ? undefined : eq(clientes.activo, true))
    .orderBy(asc(clientes.nombre));
}

// Un CUIT repetido suele ser el mismo cliente cargado dos veces.
export async function buscarClientePorCuit(cuit: string, excepto?: number) {
  const [cliente] = await db
    .select({ id: clientes.id, nombre: clientes.nombre })
    .from(clientes)
    .where(
      and(
        eq(clientes.cuit, cuit),
        eq(clientes.activo, true),
        excepto ? ne(clientes.id, excepto) : undefined,
      ),
    )
    .limit(1);
  return cliente ?? null;
}
