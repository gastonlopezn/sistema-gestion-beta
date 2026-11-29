import { Search } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { FiltrosClientes as Filtros } from "../queries";
import { opcionesTipoCliente } from "../tipos";

// Formulario GET, igual que en stock: los filtros quedan en la URL.
export function FiltrosClientes({ filtros }: { filtros: Filtros }) {
  return (
    <form
      action="/panel/clientes"
      className="mb-4 flex flex-wrap items-center gap-3 bg-white p-4 shadow-sm"
    >
      <div className="relative min-w-60 flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          name="q"
          defaultValue={filtros.busqueda}
          placeholder="Nombre, teléfono, email o CUIT"
          className="pl-9"
          aria-label="Buscar clientes"
        />
      </div>
      <select
        name="tipo"
        defaultValue={filtros.tipo ?? ""}
        aria-label="Tipo de cliente"
        className="border-input h-9 rounded-lg border bg-transparent px-3 text-sm"
      >
        <option value="">Todos los tipos</option>
        {opcionesTipoCliente.map(([tipo, nombre]) => (
          <option key={tipo} value={tipo}>
            {nombre}
          </option>
        ))}
      </select>
      <Button type="submit">Buscar</Button>
      <Link
        href="/panel/clientes"
        className="text-muted-foreground text-sm hover:underline"
      >
        Limpiar
      </Link>
    </form>
  );
}
