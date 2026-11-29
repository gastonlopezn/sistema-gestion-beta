import { Plus } from "lucide-react";
import Link from "next/link";

import { EncabezadoPagina } from "@/components/panel/encabezado-pagina";
import { Paginacion } from "@/components/panel/paginacion";
import { buttonVariants } from "@/components/ui/button";
import { FiltrosClientes } from "@/features/clientes/components/filtros-clientes";
import { TablaClientes } from "@/features/clientes/components/tabla-clientes";
import { listarClientes } from "@/features/clientes/queries";
import { esTipoCliente } from "@/features/clientes/tipos";
import { requerirSesion } from "@/lib/sesion";

const texto = (valor: string | string[] | undefined) =>
  typeof valor === "string" && valor.trim() ? valor.trim() : undefined;

export default async function ClientesPage({
  searchParams,
}: PageProps<"/panel/clientes">) {
  await requerirSesion();
  const parametros = await searchParams;
  const filtros = {
    busqueda: texto(parametros.q),
    tipo: esTipoCliente(parametros.tipo) ? parametros.tipo : undefined,
    pagina: Number(texto(parametros.pagina) ?? 1) || 1,
  };

  const resultado = await listarClientes(filtros);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <EncabezadoPagina
          titulo="Clientes"
          descripcion="Particulares, talleres y mayoristas con su historial de compras"
        />
        <Link
          href="/panel/clientes/nuevo"
          className={buttonVariants({ size: "lg" })}
        >
          <Plus />
          Nuevo cliente
        </Link>
      </div>
      <FiltrosClientes filtros={filtros} />
      <TablaClientes clientes={resultado.clientes} />
      <Paginacion
        ruta="/panel/clientes"
        pagina={resultado.pagina}
        paginas={resultado.paginas}
        total={resultado.total}
        parametros={{ q: filtros.busqueda, tipo: filtros.tipo }}
      />
    </>
  );
}
