export const stages = ["act1","act2","act3","act4","endgame"] as const;
export type StageId = typeof stages[number];
export type Archetype = "shadow" | "general";
export type Gem = { name:string; level:number; supports?:string[] };
export type Stats = {
  life:number|null; mana:number|null; energyShield:number|null; spirit:number|null; spiritFree:number|null;
  resFire:number|null; resCold:number|null; resLightning:number|null; resChaos:number|null;
  str?:number|null; dex?:number|null; int?:number|null; evasion?:number|null; armour?:number|null;
};
export type Sheet = {
  level:number|null; stats:Stats; gems:Gem[]; gear:{slot:string;text:string}[]; nodes:string[];
  at:number; source:"legacy"|"pob"; identity?:string; className?:string;
};
export type Run = {
  stage:StageId; charLevel:number|null; doneSteps:string[];
  current:Sheet|null; history:Sheet[];
  deaths:{at:number; area:string; cause:string; note:string; sheetAt:number|null}[];
};
export function emptyRun():Run {
  return {stage:"act1",charLevel:null,doneSteps:[],current:null,history:[],deaths:[]};
}
export function validateIdentity(name:string, archetype:Archetype, sheet:Pick<Sheet,"identity"|"className">){
  const norm=(s:string)=>s.trim().normalize("NFC").toLowerCase();
  if(sheet.identity && norm(sheet.identity)!==norm(name)) throw Error("O nome no arquivo não corresponde ao perfil selecionado.");
  if(archetype==="shadow" && sheet.className && !["shadow","sombra","assassin","assassino"].includes(norm(sheet.className)))
    throw Error("A classe no arquivo não corresponde ao guia de Sombra.");
}
export function replaceSheet(run:Run, next:Sheet):Run {
  const history=run.current?[run.current,...run.history]:run.history;
  return {...run,charLevel:next.level,current:next,history:history.slice(0,12)};
}
export function restoreSheet(run:Run,index:number){
  const next=run.history[index];
  if(!next) throw Error("Registro indisponível.");
  return replaceSheet({...run,history:run.history.filter((_,i)=>i!==index)},next);
}
export function toggleStep(run:Run,stage:StageId,key:string,done:boolean):Run{
  if(stage!==run.stage) throw Error("Esta etapa está em modo de consulta.");
  const steps=new Set(run.doneSteps);
  if(done) steps.add(key); else steps.delete(key);
  return {...run,doneSteps:[...steps]};
}
