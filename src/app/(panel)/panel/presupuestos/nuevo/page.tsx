import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import { listarClientesParaElegir } from "@/features/clientes/queries";
import { FormularioPresupuesto } from "@/features/presupuestos/components/formulario-presupuesto";
import { DIAS_DE_VALIDEZ } from "@/features/presupuestos/estados";
import { hoyEnArgentina, sumarDias } from "@/lib/fechas";
import { requerirSesion } from "@/lib/sesion";

export default async function NuevoPresupuestoPage({
  searchParams,
}: PageProps<"/panel/presupuestos/nuevo">) {
  await requerirSesion();
  const [clientes, { cliente }] = await Promise.all([
    listarClientesParaElegir(),
    searchParams,
  ]);
  // Desde la ficha del cliente se llega con ?cliente=ID para dejarlo elegido.
  const clienteInicial = clientes.find((c) => c.id === Number(cliente))?.id;
  const hoy = hoyEnArgentina();

  return (
    <>
      <EncabezadoPagina
        titulo="Nuevo presupuesto"
        descripcion="Los precios quedan fijos hasta la fecha de validez. No descuenta stock."
      />
      <FormularioPresupuesto
        clientes={clientes}
        clienteInicial={clienteInicial}
        hoy={hoy}
        validoHastaSugerido={sumarDias(hoy, DIAS_DE_VALIDEZ)}
      />
    </>
  );
}
