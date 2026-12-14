import type { Sheet, Stats, Gem } from "../../server/src/model";
export const names=new Map(Object.entries({
 "Viper Strike":"Golpe da Víbora","Ethereal Knives":"Facas Etéreas","Blade of Night":"Lâmina da Noite",
 "Shroud":"Mortalha","Pestilent Volley":"Saraivada Pestilenta"
}));
const fields={
  life:"Life",mana:"Mana",energyShield:"EnergyShield",spirit:"Spirit",spiritFree:"SpiritUnreserved",
  resFire:"FireResist",resCold:"ColdResist",resLightning:"LightningResist",resChaos:"ChaosResist",
  str:"Str",dex:"Dex",int:"Int",armour:"Armour",evasion:"Evasion"
} as const;
function number(s:string|null){
  return s?.trim() && Number.isFinite(Number(s))?Number(s):null;
}
function active(parent:Element|null,tag:string,key:string){
  if(!parent)return null;
  const sets=Array.from(parent.children).filter(s=>s.tagName===tag);
  if(!sets.length)return parent;
  const id=parent.getAttribute(key);
  const chosen=id?sets.find(s=>s.getAttribute("id")===id)??sets[Number(id)-1]:sets[0];
  if(!chosen)throw Error("Não encontrei o conjunto ativo de "+tag+".");
  return chosen;
}
export function parseExport(xml:string):Sheet{
  if(xml.length>2000000 || /<!DOCTYPE|<!ENTITY/i.test(xml))throw Error("XML incompatível ou muito grande.");
  const doc=new DOMParser().parseFromString(xml,"application/xml");
  const build=doc.querySelector("PathOfBuilding2 > Build");
  if(!build || doc.querySelector("parsererror") || doc.documentElement.tagName!=="PathOfBuilding2")
    throw Error("Esperava uma exportação XML do Path of Building 2.");
  const level=number(build.getAttribute("level"));
  if(!level|| !Number.isInteger(level)||level<1||level>100) throw Error("Nível inválido.");
  const stats=Object.fromEntries(Object.entries(fields).map(([key,attr])=>[
    key,number(build.querySelector('PlayerStat[stat="'+attr+'"]')?.getAttribute("value")??null)
  ])) as Stats;
  if(!Object.values(stats).some(v=>typeof v==="number"))throw Error("O XML não traz atributos calculados. A ficha foi preservada.");
  const skills=active(doc.querySelector("Skills"),"SkillSet","activeSkillSet");
  const gems:Gem[]=[];
  for(const group of Array.from(skills?.querySelectorAll("Skill")??[])){
    if(group.getAttribute("enabled")==="false")continue;
    const entries=Array.from(group.querySelectorAll("Gem")).filter(g=>g.getAttribute("enabled")!=="false");
    const isSupport=(g:Element)=>g.getAttribute("support")==="true" || /support/i.test([g.getAttribute("gemId"),g.getAttribute("skillId")].join(" "));
    const label=(g:Element)=>(g.getAttribute("nameSpec")||g.getAttribute("name")||"").trim();
    const supports=entries.filter(isSupport).map(label).filter(Boolean);
    for(const g of entries){
      const raw=label(g),lv=number(g.getAttribute("level"));
      if(!raw||isSupport(g)||!lv||!Number.isInteger(lv))continue;
      const name=names.get(raw)??raw;
      const i=gems.findIndex(x=>x.name===name);
      if(i<0)gems.push({name,level:lv,supports});
      else if(gems[i]!.level<lv)gems[i]={name,level:lv,supports};
    }
  }
  const items=doc.querySelector("Items"),slots=active(items,"ItemSet","activeItemSet");
  const byId=new Map(Array.from(items?.querySelectorAll("Item")??[]).map(i=>[i.getAttribute("id"),i.textContent?.trim()]));
  const gear:Sheet["gear"]=[];
  for(const el of Array.from(slots?.querySelectorAll("Slot")??[])){
    const slot=el.getAttribute("name"),id=el.getAttribute("itemId"),text=id&&byId.get(id);
    if(slot&&text)gear.push({slot,text});
  }
  const spec=active(doc.querySelector("Tree"),"Spec","activeSpec");
  const nodes=(spec?.getAttribute("nodes")||"").split(/[,\s]+/).filter(Boolean);
  return {level,at:0,source:"pob",identity:build.getAttribute("characterName")?.trim()||undefined,
    className:build.getAttribute("className")?.trim()||undefined,stats,gems,gear,nodes};
}
