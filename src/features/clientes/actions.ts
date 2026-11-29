"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { clientes } from "@/db/schema";
import { requerirSesion } from "@/lib/sesion";

import { buscarClientePorCuit } from "./queries";
import { clienteSchema, type EstadoFormulario } from "./schema";

async function leerFormulario(formData: FormData, excepto?: number) {
  const valores = Object.fromEntries(
    [...formData.entries()].map(([clave, valor]) => [clave, String(valor)]),
  );
  const resultado = clienteSchema.safeParse(valores);
  if (!resultado.success) {
    const errores: EstadoFormulario["errores"] = {};
    for (const issue of resultado.error.issues) {
      const campo = issue.path[0] as keyof NonNullable<
        EstadoFormulario["errores"]
      >;
      errores[campo] ??= issue.message;
    }
    return { ok: false as const, estado: { errores, valores } };
  }

  if (resultado.data.cuit) {
    const repetido = await buscarClientePorCuit(resultado.data.cuit, excepto);
    if (repetido) {
      return {
        ok: false as const,
        estado: {
          errores: { cuit: `Ya está cargado como ${repetido.nombre}` },
          valores,
        },
      };
    }
  }
  return { ok: true as const, datos: resultado.data };
}

export async function crearCliente(
  _anterior: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await requerirSesion();
  const lectura = await leerFormulario(formData);
  if (!lectura.ok) return lectura.estado;

  const [{ id }] = await db
    .insert(clientes)
    .values(lectura.datos)
    .$returningId();

  revalidatePath("/panel/clientes");
  redirect(`/panel/clientes/${id}`);
}

export async function actualizarCliente(
  id: number,
  _anterior: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await requerirSesion();
  const lectura = await leerFormulario(formData, id);
  if (!lectura.ok) return lectura.estado;

  await db.update(clientes).set(lectura.datos).where(eq(clientes.id, id));

  revalidatePath("/panel/clientes");
  redirect(`/panel/clientes/${id}`);
}

// Baja lógica: deja de aparecer en el listado y en los selectores, pero sus
// ventas y presupuestos lo siguen mostrando.
export async function darDeBajaCliente(id: number) {
  await requerirSesion();
  await db.update(clientes).set({ activo: false }).where(eq(clientes.id, id));
  revalidatePath("/panel/clientes");
  redirect("/panel/clientes");
}
