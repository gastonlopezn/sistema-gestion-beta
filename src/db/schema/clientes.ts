import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const tiposCliente = ["particular", "taller", "mayorista"] as const;

export const clientes = mysqlTable(
  "clientes",
  {
    id: int("id").autoincrement().primaryKey(),
    nombre: varchar("nombre", { length: 150 }).notNull(),
    tipo: mysqlEnum("tipo", tiposCliente).notNull().default("particular"),
    telefono: varchar("telefono", { length: 50 }),
    email: varchar("email", { length: 150 }),
    cuit: varchar("cuit", { length: 13 }),
    direccion: varchar("direccion", { length: 255 }),
    notas: text("notas"),
    // Baja lógica: el cliente deja de aparecer pero sus ventas y presupuestos lo siguen mostrando.
    activo: boolean("activo").notNull().default(true),
    creadoEn: timestamp("creado_en").notNull().defaultNow(),
    actualizadoEn: timestamp("actualizado_en")
      .notNull()
      .defaultNow()
      .onUpdateNow(),
  },
  (t) => [index("clientes_nombre_idx").on(t.nombre)],
);
