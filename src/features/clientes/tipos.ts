import { tiposCliente } from "@/db/schema/clientes";

export type TipoCliente = (typeof tiposCliente)[number];

export const nombresTipoCliente: Record<TipoCliente, string> = {
  particular: "Particular",
  taller: "Taller",
  mayorista: "Mayorista",
};

export const opcionesTipoCliente = Object.entries(nombresTipoCliente) as [
  TipoCliente,
  string,
][];

export function esTipoCliente(valor: unknown): valor is TipoCliente {
  return typeof valor === "string" && Object.hasOwn(nombresTipoCliente, valor);
}
