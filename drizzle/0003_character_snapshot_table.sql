CREATE TABLE `character` (
	`id` integer PRIMARY KEY NOT NULL,
	`life` integer NOT NULL,
	`mana` integer NOT NULL,
	`energy_shield` integer NOT NULL,
	`spirit` integer NOT NULL,
	`spirit_free` integer NOT NULL,
	`res_fire` integer NOT NULL,
	`res_cold` integer NOT NULL,
	`res_lightning` integer NOT NULL,
	`res_chaos` integer NOT NULL,
	`updated_at` integer NOT NULL
);
