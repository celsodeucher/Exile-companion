import {useState} from "react";
import type {State} from "./run";
import {metrics,orderGems,readItem,scenario} from "./advisor";
import {present,ROTATION,type Stage} from "./guide";
import {mentions,triage} from "./review";
import {names} from "./importer";
import {graph} from "./routes";

export function Gear({data}:{data:State}){
  const items=data.current?.gear??[];
  const [slot,pick]=useState(0),[manual,set]=useState(""),[candidate,test]=useState("");
  const original=items[slot]?.text??manual;
  const a=readItem(original),b=readItem(candidate);
  const keys=(Object.keys(metrics) as (keyof typeof metrics)[]).filter(k=>a.values[k]!=null||b.values[k]!=null);
  const changes=scenario(a.values,b.values,data.current?.stats??null);
  return <section className="panel"><h2>Vale a troca?</h2>
    <p>Compare a peça encontrada com cada mão ou outro espaço da ficha. Use o texto completo do item, em português ou inglês.</p>
    <label>Peça equipada<select value={items[slot]?slot:-1} onChange={e=>pick(Number(e.target.value))}>
      <option value={-1}>Colar manualmente</option>{items.map((i,n)=><option key={n} value={n}>{i.slot}</option>)}
    </select></label>
    <div className="pair"><label>Atual<textarea rows={5} maxLength={12000} readOnly={!!items[slot]} value={original} onChange={e=>set(e.target.value)}/></label>
    <label>Encontrada<textarea rows={5} maxLength={12000} value={candidate} onChange={e=>test(e.target.value)}/></label></div>
    {original.trim()&&candidate.trim()&&<>
      <div className="notice">{triage(a.values,b.values,!!(a.unknown.length+b.unknown.length),changes.some(c=>c.delta<0) || (a.values.life??0)>(b.values.life??0) || (a.values.move??0)>(b.values.move??0))}</div>
      {!keys.length?<p>Nenhum valor simples reconhecido. Confira as linhas abaixo.</p>:<table>
      <thead><tr><th>Atributo</th><th>Atual</th><th>Nova</th><th>Variação</th></tr></thead>
      <tbody>{keys.map(k=>{const x=a.values[k],y=b.values[k],d=x!=null&&y!=null?y-x:null;
        return <tr key={k}><td>{metrics[k]}</td><td>{present(x)}</td><td>{present(y)}</td>
        <td className={d==null||!d?"":d>0?"gain":"loss"}>{d==null?"?":(d>0?"+":"")+present(d)}</td></tr>})}</tbody></table>}
      {a.values.dps!=null&&a.values.dps>0&&b.values.dps!=null&&<p className="notice">Variação do DPS físico desta arma · {present(100*(b.values.dps/a.values.dps-1))}%. O dano da habilidade e o veneno dependem de outros efeitos.</p>}
      {!!changes.length&&<><h3>Se trocar esta peça</h3>
        <p>Estimativa linear com os bônus reconhecidos. Linhas ausentes contam como zero nesta simulação. Limites e multiplicadores podem alterar o resultado.</p>
        {changes.map(c=><p key={c.key}>{metrics[c.key]} · {c.delta>0?"+":""}{c.delta} · estimativa {present(c.total)}</p>)}
        {changes.some(c=>c.delta<0)&&<p className="notice">Há perdas. Confira requisitos das gemas, reservas e resistências antes de trocar ou descartar.</p>}</>}
      <p>O comparador não soma afixos locais ao dano exibido. ? indica valor sem leitura. Sem os números da arma, cole os dados exibidos no jogo.</p>
      {[a,b].map((item,i)=>item.unknown.length?<details key={i}><summary>{i?"Nova":"Atual"} · {item.unknown.length} linhas numéricas para conferir</summary><pre>{item.unknown.join("\n")}</pre></details>:null)}
    </>}
  </section>;
}

export function Gems({data,stage}:{data:State;stage:Stage}){
  const [value,change]=useState(""),[cost,setCost]=useState("");
  const level=Number(value),gems=data.current?.gems??[];
  const valid=Number.isInteger(level)&&level>=1&&level<=40;
  const rows=orderGems(stage.gemPriority.length?stage.gemPriority:gems.map(g=>g.name),gems,valid?level:null);
  const first=rows.find(g=>g.level!=null&&valid&&g.level<level);
  return <section className="panel"><h2>O que upar agora?</h2>
    <label>Nível da gema bruta de habilidade<input type="number" min={1} max={40} placeholder="Ex. 8" value={value} onChange={e=>change(e.target.value)}/></label>
    {value&&!valid?<p>Informe um nível inteiro de 1 a 40.</p>:valid?<p className="notice">{first?"Confira primeiro "+first.name+" (nível "+first.level+").":"Nenhuma gema registrada abaixo desse nível na lista."} Confira requisitos e opções na lapidação antes de gastar.</p>:
      <p>{gems.length?"Níveis menores primeiro. Em empate, vale a ordem do guia ou da exportação.":"Ordem do guia. Importe uma ficha para comparar os níveis."}</p>}
    {rows.map(g=>{
      const target=stage.gems.find(t=>t.name===g.name),actual=gems.find(t=>t.name===g.name);
      return <details key={g.name}><summary>{g.name} · {g.level==null?"sem registro":"Nv. "+g.level}</summary>
        {target&&<><p>{target.note}</p><p>Reforços do guia · {target.supports}</p></>}
        <p>Reforços importados · {actual?.supports?.join(" · ")||"sem registro"}</p></details>;
    })}
    <details><summary>Simular uma reserva adicional de Espírito</summary>
    <label>Custo mostrado no jogo<input type="number" min={0} max={10000} value={cost} onChange={e=>setCost(e.target.value)}/></label>
    <p>{data.current?.stats.spiritFree==null?"Espírito livre desconhecido.":cost&&Number(cost)>0?
      Number(cost)>data.current.stats.spiritFree?"Faltam "+(Number(cost)-data.current.stats.spiritFree)+" de Espírito.":"Restariam "+(data.current.stats.spiritFree-Number(cost))+" de Espírito.":"Livre na ficha · "+data.current.stats.spiritFree}</p>
    <small>Use apenas para uma reserva nova. Confira o conjunto ativo e os requisitos no jogo.</small></details>
    {stage.gems.length>0&&<><h3>Rotação do guia</h3><p>{ROTATION}</p></>}
    {gems.some(g=>!rows.some(r=>r.name===g.name))&&<details><summary>Outras gemas no arquivo</summary>
      {gems.filter(g=>!rows.some(r=>r.name===g.name)).map(g=><p key={g.name}>{g.name} · {g.level} · {g.supports?.join(", ")}</p>)}</details>}
  </section>;
}

export function Routes({data}:{data:State}){
  const [tree,setTree]=useState<ReturnType<typeof graph>|null>(null);
  const [cls,change]=useState(data.current?.className||(data.profile.archetype==="shadow"?"Shadow":""));
  const [term,search]=useState(""),[error,report]=useState(""),[target,select]=useState(""),[budget,limit]=useState(5);
  const path=tree?.route(target)??[];
  const matches=tree?.targets.filter(id=>(tree.labels.get(id)+" "+id).toLowerCase().includes(term.toLowerCase())).slice(0,40)??[];
  return <section className="panel"><h2>Rota de passivas</h2>
    <p>Use o data.json da <a href="https://github.com/grindinggear/poe2-skilltree-export" target="_blank" rel="noreferrer">árvore da GGG</a> do mesmo patch da ficha. O arquivo fica nesta aba. A versão precisa ser conferida manualmente.</p>
    <label>Classe em inglês<input value={cls} onChange={e=>{change(e.target.value);setTree(null);}}/></label>
    <label>Árvore padrão · JSON<input key={cls} type="file" accept=".json" disabled={!cls.trim()} onChange={async e=>{
      const f=e.target.files?.[0];if(!f)return;
      setTree(null);select("");report("");
      try{
        if(f.size>12000000)throw Error("Limite de 12 MB.");
        setTree(graph(JSON.parse(await f.text()),cls.trim(),data.current?.nodes??[]));
      }catch(err){report(err instanceof Error?err.message:"Falha na leitura.");}
    }}/></label>
    {error&&<p className="loss">{error}</p>}
    {tree&&<>
      <p>{tree.ignored} pontos importados fora da rede conectada. Sem pontos reconhecidos a rota parte da classe. Apenas caminhos comuns, sem ascendência, custos especiais ou conjuntos de armas.</p>
      <label>Nome, efeito ou ID<input placeholder="Poison, evasion…" value={term} onChange={e=>{search(e.target.value);select("");}}/></label>
      <label>Destino · até 40 resultados<select value={target} onChange={e=>select(e.target.value)}><option value="">Escolha uma passiva</option>{matches.map(id=><option key={id} value={id}>{tree.labels.get(id)} #{id}</option>)}</select></label>
      <label>Pontos para simular<select value={budget} onChange={e=>limit(Number(e.target.value))}>{[5,10,15].map(n=><option key={n}>{n}</option>)}</select></label>
      {path.length>0&&<><h3>{path.length} nós no caminho · {Math.max(0,path.length-budget)} além do orçamento</h3>
      <ol>{path.map((id,i)=><li key={id} className={i<budget?"gain":""}>{tree.labels.get(id)} #{id}</li>)}</ol></>}
    </>}
  </section>;
}
export function PatchReview({data}:{data:State}){
 const [notes,change]=useState("");
 const [extra,include]=useState("");
 const terms=(data.current?.gems??[]).flatMap(g=>[g.name,...(g.supports??[])]);
 for(const [english,pt] of names)if(terms.includes(pt))terms.push(english);
 const search=terms.concat(extra.split(",").map(t=>t.trim()).filter(Boolean));
 const hits=mentions(notes,search);
 return <section className="panel">
 <h2>O que mudou na minha build?</h2>
 <p>Cole as notas de atualização. A busca destaca menções às gemas e aos reforços da ficha. Não calcula impacto nem atualiza o guia.</p>
 <p>{terms.length?terms.join(" · "):"Sem gemas importadas. Inclua termos abaixo."}</p>
 <label>Outros nomes, separados por vírgula<input maxLength={500} placeholder="Veneno, poison, Mãos Ágeis" value={extra} onChange={e=>include(e.target.value)}/></label>
 <label>Notas do patch<textarea rows={5} maxLength={150000} value={notes} onChange={e=>change(e.target.value)}/></label>
 {notes&&<><h3>{hits.length} linhas encontradas · até 40</h3>
 {hits.length?<ul>{hits.map((t,i)=><li key={i}>{t}</li>)}</ul>:<p>Não houve correspondência direta. Confira também termos em inglês e mudanças gerais.</p>}</>}
 </section>;
}
