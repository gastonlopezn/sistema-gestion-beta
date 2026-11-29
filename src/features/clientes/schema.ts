import { z } from "zod";

import { tiposCliente } from "@/db/schema/clientes";

const opcional = (maximo: number) =>
  z
    .string()
    .trim()
    .max(maximo, `Máximo ${maximo} caracteres`)
    .transform((v) => v || null);

// Acepta el CUIT con o sin guiones y lo guarda como 20-12345678-9.
const cuit = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.-]/g, ""))
  .refine((v) => v === "" || /^\d{11}$/.test(v), "El CUIT tiene 11 números")
  .transform((v) =>
    v ? `${v.slice(0, 2)}-${v.slice(2, 10)}-${v.slice(10)}` : null,
  );

export const clienteSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribí el nombre o la razón social")
    .max(150),
  tipo: z.enum(tiposCliente, { error: "Elegí un tipo de cliente" }),
  telefono: opcional(50),
  email: z
    .string()
    .trim()
    .max(150)
    .refine(
      (v) => v === "" || z.email().safeParse(v).success,
      "El email no es válido",
    )
    .transform((v) => v.toLowerCase() || null),
  cuit,
  direccion: opcional(255),
  notas: opcional(500),
});

export type ClienteForm = z.infer<typeof clienteSchema>;

export type EstadoFormulario = {
  errores?: Partial<Record<keyof ClienteForm | "general", string>>;
  valores?: Record<string, string>;
};
