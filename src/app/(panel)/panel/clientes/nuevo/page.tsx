import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import { crearCliente } from "@/features/clientes/actions";
import { FormularioCliente } from "@/features/clientes/components/formulario-cliente";
import { requerirSesion } from "@/lib/sesion";

export default async function NuevoClientePage() {
  await requerirSesion();

  return (
    <>
      <EncabezadoPagina
        titulo="Nuevo cliente"
        descripcion="Solo el nombre es obligatorio"
      />
      <FormularioCliente
        accion={crearCliente}
        textoBoton="Crear cliente"
        volverA="/panel/clientes"
      />
    </>
  );
}
