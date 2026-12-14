// Drizzle schema for this space.
// User-owned state only: which guide steps Celso has checked off, and his
// current stage / character level. The build guide content itself is static
// reference data shipped in the client (client/src/guide.ts).

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const stepProgress = sqliteTable("step_progress", {
  stepKey: text("step_key").primaryKey(),
  done: integer("done").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  stage: text("stage").notNull().default("act1"),
  charLevel: integer("char_level"),
  lastImportAt: integer("last_import_at", { mode: "timestamp_ms" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Snapshot of the user's real character, decoded from the poe.ninja export
// code he pasted (Dec 5, 2026). One row; replaced wholesale on a new import.
// gemLevels is a JSON array of { name, level } for the main skill gems,
// with names in the official pt-BR localization; null for snapshots taken
// before gem levels were recorded.
export const character = sqliteTable("character", {
  id: integer("id").primaryKey(),
  life: integer("life").notNull(),
  mana: integer("mana").notNull(),
  energyShield: integer("energy_shield").notNull(),
  spirit: integer("spirit").notNull(),
  spiritFree: integer("spirit_free").notNull(),
  resFire: integer("res_fire").notNull(),
  resCold: integer("res_cold").notNull(),
  resLightning: integer("res_lightning").notNull(),
  resChaos: integer("res_chaos").notNull(),
  gemLevels: text("gem_levels"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** One versioned document per run. The tables above are the pre-7 archive. */
export const runs = sqliteTable("runs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  archetype: text("archetype").notNull(),
  revision: integer("revision").notNull().default(0),
  selected: integer("selected").notNull(),
  data: text("data").notNull(),
});
