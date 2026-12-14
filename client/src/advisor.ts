import type {Gem,Stats} from "../../server/src/model";
export function orderGems(priority:string[],gems:Gem[],uncut:number|null){
  const rows=priority.map(name=>({name,level:gems.find(g=>g.name===name)?.level??null}));
  if(!gems.length)return rows;
  // Keep guide order as a tiebreaker. Unknown levels cannot be assumed to be zero.
  const score=(lv:number|null)=>lv===null?1000:uncut===null?lv:lv>=uncut?500:0;
  return rows.sort((a,b)=>score(a.level)-score(b.level));
}
export const metrics={
  life:"Vida máxima",resFire:"Fogo",resCold:"Gelo",resLightning:"Raio",resChaos:"Caos",
  all:"Todas as elementais",dex:"Destreza",str:"Força",int:"Inteligência",move:"Movimento",
  spirit:"Espírito",es:"Escudo local",armour:"Armadura local",evasion:"Evasão local",
  physical:"Dano físico médio",aps:"Ataques/s",dps:"DPS físico da arma"
};
type Key=keyof typeof metrics;
export type Values=Partial<Record<Key,number>>;
const patterns:[Key,RegExp][]=[
 ["life",/^\+(\d+) (?:to maximum life|(?:a |de )?vida maxima)$/],
 ["str",/^\+(\d+) (?:to |de |a )?(?:strength|forca)$/],
 ["dex",/^\+(\d+) (?:to |de |a )?(?:dexterity|destreza)$/],
 ["int",/^\+(\d+) (?:to |de |a )?(?:intelligence|inteligencia)$/],
 ["spirit",/^\+(\d+) (?:to |de |a )?(?:spirit|espirito)$/],
 ["move",/^(\d+)% (?:increased movement speed|velocidade de movimento aumentada)$/],
 ["es",/^(?:energy shield|escudo de energia):\s*(\d+)$/],
 ["armour",/^(?:armour|armadura):\s*(\d+)$/],
 ["evasion",/^(?:evasion(?: rating)?|evasao):\s*(\d+)$/],
 ["aps",/^(?:attacks per second|ataques por segundo):\s*(\d+(?:[.,]\d+)?)$/]
];
const elements:Record<string,Key>={fire:"resFire",fogo:"resFire",cold:"resCold",frio:"resCold",gelo:"resCold",
  lightning:"resLightning",raio:"resLightning",eletrica:"resLightning",chaos:"resChaos",caos:"resChaos"};
export function readItem(text:string){
  const values:Values={},unknown:string[]=[];
  for(const raw of text.split(/\r?\n/)){
    const line=raw.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
      .replace(/\s*\((augmented|aumentad[oa]|implicit|implicito|rune|runa)\)/g,"").trim();
    if(!/\d/.test(line))continue;
    const damage=line.match(/^(?:physical damage|dano fisico):\s*(\d+)\s*[-–]\s*(\d+)$/);
    if(damage){values.physical=(Number(damage[1])+Number(damage[2]))/2;continue;}
    const res=line.match(/^([+-]\d+)% (?:to (fire|cold|lightning|chaos) resistance|(?:de |a )?resistencia (?:a |ao |contra )?(fogo|frio|gelo|raio|eletrica|caos))$/);
    const all=line.match(/^([+-]\d+)% (?:to all elemental resistances|(?:a |para )?todas (?:as )?resistencias elementais)$/);
    if(res||all){
      const key=all?"all":elements[res![2]??res![3]!]!;
      values[key]=(values[key]??0)+Number((res??all)![1]);continue;
    }
    const found=patterns.find(([,pattern])=>pattern.test(line));
    if(!found){unknown.push(raw);continue;}
    const [key,pattern]=found;
    values[key]=(values[key]??0)+Number(line.match(pattern)![1]!.replace(",","."));
  }
  if(values.aps && values.physical!=null)values.dps=Number((values.aps*values.physical).toFixed(2));
  return {values,unknown};
}
export function scenario(before:Values,after:Values,stats:Stats|null){
  const keys=["resFire","resCold","resLightning","resChaos","dex","str","int","spirit"] as const;
  return keys.flatMap(key=>{
    const added=(v:Values)=>(v[key]??0)+(["resFire","resCold","resLightning"].includes(key)?v.all??0:0);
    const delta=added(after)-added(before);
    const current=stats?.[key];
    return delta?[{key,delta,total:current==null?null:current+delta}]:[];
  });
}
