ALTER TABLE `clientes` ADD `notas` text;--> statement-breakpoint
ALTER TABLE `clientes` ADD `activo` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `clientes` ADD `actualizado_en` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
CREATE INDEX `clientes_nombre_idx` ON `clientes` (`nombre`);