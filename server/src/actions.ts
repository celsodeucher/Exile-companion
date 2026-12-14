// Actions for Exile Companion: the user's own progression state for the
// Dutchis, Sombra rumo a Assassino (duas adagas, veneno e Escuridão). The guide content is static reference data in the
// client; these actions only persist what Celso has done and where he is.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import { privileged } from "@space/privileged";
import * as schema from "./schema";

const STAGES = ["act1", "act2", "act3", "act4", "endgame", "lowlife"] as const;

const okResponse = z.object({ ok: z.boolean() });

const characterShape = z.object({
  life: z.number().int().min(0).max(1000000),
  mana: z.number().int().min(0).max(1000000),
  energyShield: z.number().int().min(0).max(1000000),
  spirit: z.number().int().min(0).max(10000),
  spiritFree: z.number().int().min(0).max(10000),
  resFire: z.number().int().min(-200).max(200),
  resCold: z.number().int().min(-200).max(200),
  resLightning: z.number().int().min(-200).max(200),
  resChaos: z.number().int().min(-200).max(200),
});

const gemLevelShape = z.object({
  name: z.string().min(1).max(80),
  level: z.number().int().min(1).max(40),
});

async function loadProfile(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.profile).limit(1);
  return rows[0] ?? null;
}

async function markStepsDone(ctx: Ctx, stepKeys: string[]) {
  const db = ctx.db<typeof schema>();
  for (const stepKey of stepKeys) {
    await db
      .insert(schema.stepProgress)
      .values({ stepKey, done: 1 })
      .onConflictDoUpdate({
        target: schema.stepProgress.stepKey,
        set: { done: 1, updatedAt: new Date() },
      });
  }
}

function parseGemLevels(raw: string | null): z.infer<typeof gemLevelShape>[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    const result = z.array(gemLevelShape).safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

const extractionSchema = z.object({
  charLevel: z.number().int().min(1).max(100),
  life: z.number().int().min(0).max(1000000),
  mana: z.number().int().min(0).max(1000000),
  energyShield: z.number().int().min(0).max(1000000),
  spirit: z.number().int().min(0).max(10000),
  spiritFree: z.number().int().min(0).max(10000),
  resFire: z.number().int().min(-200).max(200),
  resCold: z.number().int().min(-200).max(200),
  resLightning: z.number().int().min(-200).max(200),
  resChaos: z.number().int().min(-200).max(200),
  gems: z.array(gemLevelShape).max(30),
});

const importSummaryResponse = z.object({
  ok: z.literal(true),
  charLevel: z.number(),
  stage: z.string(),
});

const EXTRACTION_PROMPT = `Você vai receber o conteúdo decodificado de um código de personagem de Path of Exile 2 exportado pelo poe.ninja. O conteúdo é um XML do Path of Building 2. Extraia os dados do personagem exatamente como estão no XML, sem inventar nem arredondar valores.

Onde encontrar cada dado:
- Nível do personagem: atributo level da tag <Build>.
- Vida, Mana, Escudo de Energia, Espírito total e Espírito livre (não reservado), e as resistências a Fogo, Gelo, Raio e Caos: tags <PlayerStat> com stat="Life", "Mana", "EnergyShield", "Spirit", "SpiritUnreserved", "FireResist", "ColdResist", "LightningResist", "ChaosResist". Use os valores calculados dessas tags.
- Gemas principais: na seção <Skills>, os elementos <Gem> cujo skillId NÃO contém "Support" são as gemas de habilidade; os que contêm "Support" são gemas de suporte e devem ficar de fora. Ignore gemas com nameSpec vazio. Se a mesma gema aparecer mais de uma vez, liste uma vez só, com o maior nível. Para cada gema principal, retorne o nível (atributo level) e o nome na localização oficial em português do jogo, usando este mapa para as gemas desta build: Viper Strike = Golpe da Víbora; Ethereal Knives = Facas Etéreas; Blade of Night = Lâmina da Noite; Shroud = Mortalha; Pestilent Volley = Saraivada Pestilenta. Para qualquer outra gema principal fora do mapa, use o nome oficial em português se souber; se não souber, mantenha o nome do XML.
Conteúdo decodificado:
`;

export const Actions = {
  getState: defineAction({
    description:
      "Returns the user's build progression: current stage, character level, the step keys already marked done, the latest character snapshot (with main gem levels) and when it was last imported.",
    request: z.object({}),
    response: z.object({
      stage: z.string(),
      charLevel: z.number().nullable(),
      doneSteps: z.array(z.string()),
      character: characterShape
        .extend({ gemLevels: z.array(gemLevelShape).nullable() })
        .nullable(),
      lastImportAt: z.number().nullable(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const profileRow = await loadProfile(ctx);
      const progress = await db.select().from(schema.stepProgress);
      const charRows = await db.select().from(schema.character).limit(1);
      const c = charRows[0] ?? null;
      return {
        stage: profileRow?.stage ?? "act1",
        charLevel: profileRow?.charLevel ?? null,
        doneSteps: progress.filter((r) => r.done === 1).map((r) => r.stepKey),
        character: c
          ? {
              life: c.life,
              mana: c.mana,
              energyShield: c.energyShield,
              spirit: c.spirit,
              spiritFree: c.spiritFree,
              resFire: c.resFire,
              resCold: c.resCold,
              resLightning: c.resLightning,
              resChaos: c.resChaos,
              gemLevels: parseGemLevels(c.gemLevels),
            }
          : null,
        lastImportAt: profileRow?.lastImportAt
          ? profileRow.lastImportAt.getTime()
          : null,
      };
    },
  }),

  importCharacter: defineAction({
    description:
      "Stores a decoded poe.ninja character snapshot and positions the progression at that point: sets the character level and current stage, and marks the given earlier steps as done without unmarking anything.",
    request: z.object({
      charLevel: z.number().int().min(1).max(100),
      stage: z.enum(STAGES),
      markDoneStepKeys: z.array(z.string().min(1).max(80)).max(200),
      character: characterShape,
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const existing = await loadProfile(ctx);
      if (existing) {
        await db
          .update(schema.profile)
          .set({ stage: args.stage, charLevel: args.charLevel, updatedAt: new Date() })
          .where(eq(schema.profile.id, existing.id));
      } else {
        await db
          .insert(schema.profile)
          .values({ id: 1, stage: args.stage, charLevel: args.charLevel });
      }
      await db
        .insert(schema.character)
        .values({ id: 1, ...args.character })
        .onConflictDoUpdate({
          target: schema.character.id,
          set: { ...args.character, updatedAt: new Date() },
        });
      await markStepsDone(ctx, args.markDoneStepKeys);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  importCharacterFromCode: defineAction({
    description:
      "Imports a poe.ninja character code pasted by the user: decodes it on the host, extracts level, stats, resistances and main gem levels, and stores the new snapshot. It never changes the campaign stage the user set manually and never marks or unmarks any guide step.",
    request: z.object({
      code: z.string().trim().min(20).max(200000),
    }),
    response: importSummaryResponse,
    privileged: [privileged.decodePoeCode],
    handler: async (
      ctx,
      args,
    ): Promise<z.infer<typeof importSummaryResponse>> => {
      let payload: string;
      try {
        const decoded = await ctx.executePrivileged(privileged.decodePoeCode, {
          code: args.code,
        });
        payload = decoded.payload;
      } catch {
        throw new Error(
          "Não consegui ler esse código. Confere se você copiou o código inteiro do poe.ninja e tenta de novo.",
        );
      }
      if (!payload.includes("PathOfBuilding") || !payload.includes("<Build")) {
        throw new Error(
          "Esse código não parece ser de um personagem do poe.ninja. Copia o código completo e tenta de novo.",
        );
      }

      let extracted: z.infer<typeof extractionSchema>;
      try {
        extracted = await ctx.inference.complete(EXTRACTION_PROMPT + payload, {
          schema: extractionSchema,
          timeout_secs: 120,
        });
      } catch {
        throw new Error(
          "Li o código, mas não consegui interpretar os dados do personagem. Tenta importar de novo.",
        );
      }

      const character = {
        life: extracted.life,
        mana: extracted.mana,
        energyShield: extracted.energyShield,
        spirit: extracted.spirit,
        spiritFree: extracted.spiritFree,
        resFire: extracted.resFire,
        resCold: extracted.resCold,
        resLightning: extracted.resLightning,
        resChaos: extracted.resChaos,
      };

      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await loadProfile(ctx);
      // The stage is the user's own call: an import only refreshes the
      // character level and the snapshot, never the stage he set manually.
      const stage = existing?.stage ?? "act1";
      if (existing) {
        await db
          .update(schema.profile)
          .set({
            charLevel: extracted.charLevel,
            lastImportAt: now,
            updatedAt: now,
          })
          .where(eq(schema.profile.id, existing.id));
      } else {
        await db.insert(schema.profile).values({
          id: 1,
          charLevel: extracted.charLevel,
          lastImportAt: now,
        });
      }
      await db
        .insert(schema.character)
        .values({
          id: 1,
          ...character,
          gemLevels: JSON.stringify(extracted.gems),
        })
        .onConflictDoUpdate({
          target: schema.character.id,
          set: {
            ...character,
            gemLevels: JSON.stringify(extracted.gems),
            updatedAt: now,
          },
        });

      // Steps are only ever checked or unchecked by the user himself in
      // the checklist; an import never marks anything by inference.
      ctx.invalidateQueries();
      return { ok: true, charLevel: extracted.charLevel, stage };
    },
  }),

  setStepDone: defineAction({
    description: "Marks one guide step as done or not done.",
    request: z.object({
      stepKey: z.string().min(1).max(80),
      done: z.boolean(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.stepProgress)
        .values({ stepKey: args.stepKey, done: args.done ? 1 : 0 })
        .onConflictDoUpdate({
          target: schema.stepProgress.stepKey,
          set: { done: args.done ? 1 : 0, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setStage: defineAction({
    description: "Sets the build stage the user is currently playing.",
    request: z.object({ stage: z.enum(STAGES) }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const existing = await loadProfile(ctx);
      if (existing) {
        await db
          .update(schema.profile)
          .set({ stage: args.stage, updatedAt: new Date() })
          .where(eq(schema.profile.id, existing.id));
      } else {
        await db.insert(schema.profile).values({ id: 1, stage: args.stage });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setCharLevel: defineAction({
    description: "Sets the user's current character level, or clears it.",
    request: z.object({
      level: z.number().int().min(1).max(100).nullable(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const existing = await loadProfile(ctx);
      if (existing) {
        await db
          .update(schema.profile)
          .set({ charLevel: args.level, updatedAt: new Date() })
          .where(eq(schema.profile.id, existing.id));
      } else {
        await db
          .insert(schema.profile)
          .values({ id: 1, stage: "act1", charLevel: args.level });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  startNewCharacter: defineAction({
    description:
      "Replaces the saved character with a new one: clears all checked steps, sets stage and level, and stores the new snapshot. Used once when the user starts a new character and retires the old guide.",
    request: z.object({
      charLevel: z.number().int().min(1).max(100),
      stage: z.enum(STAGES),
      character: characterShape,
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.stepProgress);
      const existing = await loadProfile(ctx);
      if (existing) {
        await db
          .update(schema.profile)
          .set({ stage: args.stage, charLevel: args.charLevel, lastImportAt: null, updatedAt: new Date() })
          .where(eq(schema.profile.id, existing.id));
      } else {
        await db.insert(schema.profile).values({ id: 1, stage: args.stage, charLevel: args.charLevel });
      }
      await db
        .insert(schema.character)
        .values({ id: 1, ...args.character, gemLevels: null })
        .onConflictDoUpdate({
          target: schema.character.id,
          set: { ...args.character, gemLevels: null, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetProgress: defineAction({
    description: "Clears all checked steps so the run can start over.",
    request: z.object({}),
    response: okResponse,
    handler: async (ctx): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.stepProgress);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
