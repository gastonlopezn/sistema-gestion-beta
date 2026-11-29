import { notFound } from "next/navigation";

import { BotonDarDeBaja } from "@/components/panel/boton-dar-de-baja";
import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import {
  actualizarCliente,
  darDeBajaCliente,
} from "@/features/clientes/actions";
import { FormularioCliente } from "@/features/clientes/components/formulario-cliente";
import { obtenerCliente } from "@/features/clientes/queries";
import { requerirSesion } from "@/lib/sesion";

export default async function EditarClientePage({
  params,
}: PageProps<"/panel/clientes/[id]/editar">) {
  await requerirSesion();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const cliente = await obtenerCliente(id);
  if (!cliente || !cliente.activo) notFound();

  return (
    <>
      <EncabezadoPagina titulo={cliente.nombre} descripcion="Editar datos" />
      <FormularioCliente
        accion={actualizarCliente.bind(null, cliente.id)}
        inicial={cliente}
        textoBoton="Guardar cambios"
        volverA={`/panel/clientes/${cliente.id}`}
      />
      <div className="mt-8 max-w-3xl border-t pt-6">
        <BotonDarDeBaja
          accion={darDeBajaCliente.bind(null, cliente.id)}
          aviso="Deja de aparecer en la lista y al cargar ventas. Sus ventas y presupuestos se conservan."
        />
      </div>
    </>
  );
}
