import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq } from "drizzle-orm";
import { privileged } from "@space/privileged";
import * as schema from "./schema";
import { emptyRun, replaceSheet, restoreSheet, stages, toggleStep, validateIdentity, type Run } from "./model";

const id=z.string().min(1).max(64);
const name=z.string().trim().min(1).max(80);
const archetype=z.enum(["shadow","general"]);
const stage=z.enum(stages);
const level=z.number().int().min(1).max(100);
const value=z.number().min(0).max(10000000).nullable();
const resistance=z.number().min(-1000).max(2000).nullable();
const sheet=z.object({
  level:level.nullable(),at:z.number(),source:z.enum(["legacy","pob"]),
  identity:name.optional(),className:name.optional(),
  stats:z.object({
    life:value,mana:value,energyShield:value,spirit:value,spiritFree:value,
    resFire:resistance,resCold:resistance,resLightning:resistance,resChaos:resistance,
    str:value.optional(),dex:value.optional(),int:value.optional(),armour:value.optional(),evasion:value.optional()
  }),
  gems:z.array(z.object({name,level:z.number().int().min(1).max(100),supports:z.array(name).max(20).optional()})).max(80),
  gear:z.array(z.object({slot:name,text:z.string().max(6000)})).max(40),
  nodes:z.array(z.string().max(80)).max(600)
});
const death=z.object({area:name,cause:name,note:z.string().trim().max(200)});
const data=z.object({
  stage,charLevel:level.nullable(),doneSteps:z.array(z.string()),current:sheet.nullable(),
  history:z.array(sheet),deaths:z.array(death.extend({at:z.number(),sheetAt:z.number().nullable()}))
});
const profile=z.object({id,name,archetype});
const ok=z.object({ok:z.boolean()});
const edit=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("step"),stage,key:name,done:z.boolean()}),
  z.object({kind:z.literal("stage"),stage}),
  z.object({kind:z.literal("level"),level:level.nullable()}),
  z.object({kind:z.literal("import"),sheet,confirmedName:name}),
  z.object({kind:z.literal("restore"),index:z.number().int().min(0).max(11)}),
  z.object({kind:z.literal("death"),death}),
  z.object({kind:z.literal("reset")})
]);
const runs=schema.runs;
async function readRun(ctx:Ctx,selectedId?:string){
  const [row]=await ctx.db<typeof schema>().select().from(runs)
    .where(selectedId?eq(runs.id,selectedId):undefined).orderBy(desc(runs.selected)).limit(1);
  if(!row) throw Error("Perfil não encontrado. Atualize a página.");
  return {row,run:data.parse(JSON.parse(row.data))};
}
export const Actions={
  getState:defineAction({
    description:"Read the active character and the available profiles.",
    request:z.object({}),
    response:data.extend({profile,profiles:z.array(profile),revision:z.number().int()}),
    async handler(ctx){
      const {row,run}=await readRun(ctx);
      const profiles=await ctx.db<typeof schema>().select({id:runs.id,name:runs.name,archetype:runs.archetype}).from(runs).orderBy(desc(runs.selected));
      return {...run,profile:profile.parse(row),profiles:z.array(profile).parse(profiles),revision:row.revision};
    }
  }),
  selectProfile:defineAction({
    description:"Select an existing profile or add a separate character without replacing any saved run.",
    request:z.object({choice:z.union([z.object({id}),z.object({name,archetype})])}),response:ok,
    async handler(ctx,{choice}){
      const db=ctx.db<typeof schema>();
      const selected=Date.now();
      if("id" in choice){
        await db.update(runs).set({selected}).where(eq(runs.id,choice.id));
      }else{
        const key=choice.name.normalize("NFC").toLowerCase();
        if(key.length>64) throw Error("Use até 64 caracteres no nome.");
        const added=await db.insert(runs).values({id:key,name:choice.name,archetype:choice.archetype,selected,data:JSON.stringify(emptyRun())})
          .onConflictDoNothing().returning({id:runs.id});
        if(!added.length) throw Error("Já existe um personagem com esse nome.");
      }
      ctx.invalidateQueries();
      return {ok:true};
    }
  }),
  decodeExport:defineAction({
    description:"Decode a PoB2 code for preview only. Does not save the code.",
    request:z.object({code:z.string().trim().min(20).max(200000)}),
    response:z.object({payload:z.string().max(2000000)}),privileged:[privileged.decodePoeCode],
    async handler(ctx,args){
      try {return await ctx.executePrivileged(privileged.decodePoeCode,args);}
      catch {throw Error("Não consegui abrir esse código. Copie a exportação completa do poe.ninja.");}
    }
  }),
  updateRun:defineAction({
    description:"Apply one explicit change to one profile. Imports preserve campaign progress.",
    request:z.object({id,revision:z.number().int().nonnegative(),edit}),response:ok,
    async handler(ctx,args){
      const {row,run}=await readRun(ctx,args.id);
      const conflict="A ficha mudou em outra janela. Confira os dados atualizados antes de tentar de novo.";
      if(row.revision!==args.revision)throw Error(conflict);
      const change=args.edit;
      let next:Run=run;
      switch(change.kind){
        case "step":next=toggleStep(run,change.stage,change.key,change.done);break;
        case "stage":next={...run,stage:change.stage};break;
        case "level":next={...run,charLevel:change.level};break;
        case "reset":next={...run,doneSteps:[]};break;
        case "death":next={...run,deaths:[{...change.death,at:Date.now(),sheetAt:run.current?.at??null},...run.deaths].slice(0,100)};break;
        case "restore":next=restoreSheet(run,change.index);break;
        case "import":{
          const incoming=change.sheet;
          validateIdentity(row.name,archetype.parse(row.archetype),incoming);
          if(change.confirmedName!==row.name || !incoming.level || incoming.source!=="pob" ||
              !Object.values(incoming.stats).some(v=>typeof v==="number"))throw Error("Confira o perfil e os dados da exportação.");
          if(JSON.stringify(incoming).length>80000)throw Error("A ficha excede o limite de armazenamento.");
          next=replaceSheet(run,{...incoming,at:Date.now()});
          break;
        }
      }
      // The current sheet, previous sheet and level change together, or not at all.
      const changed=await ctx.db<typeof schema>().update(runs).set({data:JSON.stringify(data.parse(next)),revision:row.revision+1})
        .where(and(eq(runs.id,args.id),eq(runs.revision,row.revision))).returning({id:runs.id});
      if(!changed.length) throw Error(conflict);
      ctx.invalidateQueries();
      return {ok:true};
    }
  })
} satisfies ActionsModule;
