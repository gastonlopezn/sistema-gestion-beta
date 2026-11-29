import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import { listarClientesParaElegir } from "@/features/clientes/queries";
import { FormularioVenta } from "@/features/ventas/components/formulario-venta";
import { requerirSesion } from "@/lib/sesion";

export default async function NuevaVentaPage({
  searchParams,
}: PageProps<"/panel/ventas/nueva">) {
  await requerirSesion();
  const [clientes, { cliente }] = await Promise.all([
    listarClientesParaElegir(),
    searchParams,
  ]);
  // Desde la ficha del cliente se llega con ?cliente=ID para dejarlo elegido.
  const clienteInicial = clientes.find((c) => c.id === Number(cliente))?.id;

  return (
    <>
      <EncabezadoPagina
        titulo="Nueva venta"
        descripcion="El stock se descuenta al registrarla"
      />
      <FormularioVenta clientes={clientes} clienteInicial={clienteInicial} />
    </>
  );
}
