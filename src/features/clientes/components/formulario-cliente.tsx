"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { EstadoFormulario } from "../schema";
import { opcionesTipoCliente } from "../tipos";

type Valores = {
  nombre?: string;
  tipo?: string;
  telefono?: string | null;
  email?: string | null;
  cuit?: string | null;
  direccion?: string | null;
  notas?: string | null;
};

type Props = {
  accion: (
    estado: EstadoFormulario,
    formData: FormData,
  ) => Promise<EstadoFormulario>;
  inicial?: Valores;
  textoBoton: string;
  volverA: string;
};

export function FormularioCliente({
  accion,
  inicial = {},
  textoBoton,
  volverA,
}: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const valor = (campo: keyof Valores) =>
    estado.valores?.[campo] ?? inicial[campo] ?? "";

  const error = (campo: keyof Valores) =>
    estado.errores?.[campo] && (
      <p className="text-destructive text-xs">{estado.errores[campo]}</p>
    );

  const campo = (
    nombre: keyof Valores,
    etiqueta: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={nombre}>{etiqueta}</Label>
      <Input
        id={nombre}
        name={nombre}
        defaultValue={valor(nombre)}
        aria-invalid={Boolean(estado.errores?.[nombre])}
        {...props}
      />
      {error(nombre)}
    </div>
  );

  return (
    <form
      action={enviar}
      className="grid max-w-3xl gap-5 bg-white p-6 shadow-sm sm:grid-cols-2"
    >
      {campo("nombre", "Nombre o razón social", {
        required: true,
        placeholder: "Taller Rodríguez",
      })}
      <div className="flex flex-col gap-2">
        <Label htmlFor="tipo">Tipo</Label>
        {/* React resetea el formulario después de cada envío: la key vuelve a
            montar el select para que muestre lo que se había elegido. */}
        <select
          key={valor("tipo")}
          id="tipo"
          name="tipo"
          defaultValue={valor("tipo") || "particular"}
          className="border-input h-9 rounded-lg border bg-transparent px-3 text-sm"
        >
          {opcionesTipoCliente.map(([tipo, nombre]) => (
            <option key={tipo} value={tipo}>
              {nombre}
            </option>
          ))}
        </select>
        {error("tipo")}
      </div>
      {campo("telefono", "Teléfono", {
        type: "tel",
        placeholder: "351 555-1234",
      })}
      {campo("email", "Email", { type: "email" })}
      {campo("cuit", "CUIT", { placeholder: "30-12345678-9" })}
      {campo("direccion", "Dirección")}
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="notas">Notas</Label>
        <textarea
          id="notas"
          name="notas"
          rows={3}
          maxLength={500}
          defaultValue={valor("notas")}
          placeholder="Vehículos que trae, condiciones de pago, horarios..."
          className="border-input rounded-lg border bg-transparent px-3 py-2 text-sm"
        />
        {error("notas")}
      </div>
      {estado.errores?.general && (
        <p className="text-destructive text-sm sm:col-span-2">
          {estado.errores.general}
        </p>
      )}
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" size="lg" disabled={enviando}>
          {enviando ? "Guardando..." : textoBoton}
        </Button>
        <Link
          href={volverA}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
