import type {Values} from "./advisor";
const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function mentions(text:string,terms:string[]){
  const keys=[...new Set(terms.map(normalize).filter(t=>t.length>=3))];
  return text.split(/\r?\n/).filter(s=>{
    const line=normalize(s);
    return keys.some(k=>line.includes(k));
  }).slice(0,40);
}
export function triage(before:Values,after:Values,uncertain:boolean,loss:boolean){
  if(!Object.keys(after).length)return "Revisão manual · faltam valores reconhecidos.";
  if(loss)return "Guarde para testar depois de compensar as perdas nos valores comparados.";
  if(uncertain)return "Revise os efeitos não calculados antes de decidir. Mantenha a peça atual.";
  if(before.dps!=null&&after.dps!=null&&after.dps>before.dps)
    return "Candidata para teste · o DPS físico desta arma aumentou. Confira os efeitos sobre sua habilidade.";
  if((after.life??0)>(before.life??0)||(after.move??0)>(before.move??0))
    return "Candidata defensiva · confira vida e movimento no painel com a troca.";
  return "Sem vantagem clara nas linhas lidas. Compare os demais efeitos antes de descartar.";
}
