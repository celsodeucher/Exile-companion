type NodeData={name:string;stats?:string[];classStartIndex?:number[];ascendancyId?:string;isProxy?:boolean;isMastery?:boolean;isMultipleChoice?:boolean;isMultipleChoiceOption?:boolean;isMultipleChoiceVariant?:boolean};
type Tree={tree:string;nodes:Record<string,NodeData>;edges:{from:string;to:string}[];classes:{name:string;overridePairs?:Record<string,string>}[];skillOverrides?:Record<string,NodeData>};
export function graph(tree:Tree,cls:string,allocated:string[]){
  if(tree.tree!=="Default"||!Array.isArray(tree.edges)||tree.edges.length>60000||Object.keys(tree.nodes).length>15000)
    throw Error("Esperava o arquivo data.json da árvore padrão.");
  const index=tree.classes.findIndex(c=>c.name.toLowerCase()===cls.toLowerCase());
  if(index<0)throw Error("Classe ausente. Confira o nome em inglês e a versão da árvore.");
  const links=new Map<string,string[]>(),labels=new Map<string,string>();
  let start="";
  for(const [id,n] of Object.entries(tree.nodes)){
    if(!/^\d+$/.test(id)||n.ascendancyId||n.isMastery||n.isProxy||n.isMultipleChoice||n.isMultipleChoiceOption||n.isMultipleChoiceVariant)continue;
    if(n.classStartIndex?.length){
      if(!n.classStartIndex.includes(index))continue;
      start=id;
    }
    const override=tree.classes[index]?.overridePairs?.[id];
    const real=override?tree.skillOverrides?.[override]:n;
    if(!real||typeof real.name!=="string")continue;
    links.set(id,[]);labels.set(id,[real.name,...(real.stats??[])].join(" · "));
  }
  if(!links.has(start))throw Error("Início da classe ausente.");
  for(const e of tree.edges){
    const a=String(e.from),b=String(e.to);
    if(links.has(a)&&links.has(b)){links.get(a)!.push(b);links.get(b)!.push(a);}
  }
  const owned=new Set(allocated),seen=new Set([start]),queue=[start];
  for(const id of queue)for(const next of links.get(id)!)if(owned.has(next)&&!seen.has(next)){seen.add(next);queue.push(next);}
  const ignored=[...owned].filter(id=>!seen.has(id)).length;
  const previous=new Map<string,string>();
  for(const id of queue)for(const next of links.get(id)!)if(!seen.has(next)){
    seen.add(next);previous.set(next,id);queue.push(next);
  }
  function route(id:string){
    const path:string[]=[];
    while(previous.has(id)){path.push(id);id=previous.get(id)!;}
    return path.reverse();
  }
  return {labels,route,ignored,targets:[...previous.keys()]};
}
