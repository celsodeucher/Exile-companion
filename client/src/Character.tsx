import {useState} from "react";
import {api} from "./api";
import type {Controls} from "./run";
import {parseExport} from "./importer";
import {validateIdentity,type Sheet,type Stats} from "../../server/src/model";
import {ACT_BOSSES,labels,present,resKeys,weakest} from "./guide";
const fields:[keyof Stats,string][]=[["life","Vida"],["mana","Mana"],["energyShield","Escudo"],["spirit","Espírito"],["spiritFree","Livre"],["evasion","Evasão"],["armour","Armadura"],["str","Força"],["dex","Destreza"],["int","Inteligência"],...resKeys.map(k=>[k,labels[k]] as [keyof Stats,string])];
function date(at:number){return new Date(at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});}
function Numbers({sheet,previous}:{sheet:Sheet;previous?:Sheet|null}){
  return <dl className="numbers">{fields.map(([key,label])=>{
    const value=sheet.stats[key],old=previous?.stats[key],diff=value!=null&&old!=null?value-old:null;
    return <div key={key}><dt>{label}</dt><dd className={value!=null&&value<0?"loss":""}>{present(value,key.startsWith("res")?"%":"")}
      {diff!=null&&diff!==0&&<small className={diff>0?"gain":"loss"}> {diff>0?"+":""}{present(diff)}</small>}</dd></div>;
  })}</dl>;
}
export function Character({data,save,busy}:Controls){
  const {current,profile,history}=data;
  const [code,setCode]=useState(""),[reading,read]=useState(false),[error,report]=useState("");
  const [preview,set]=useState<{sheet:Sheet;revision:number}|null>(null);
  const [confirmed,confirm]=useState(false);
  const [restore,select]=useState<number|null>(null);
  async function inspect(){
    read(true);report("");set(null);confirm(false);
    try{
      const raw=code.trim();
      const sheet=parseExport(raw.startsWith("<")?raw:(await api.decodeExport({code:raw})).payload);
      validateIdentity(profile.name,profile.archetype,sheet);
      set({sheet,revision:data.revision});
    }catch(e){report(e instanceof Error?e.message:"Não foi possível ler o arquivo.");}
    finally{read(false);}
  }
  const boss=ACT_BOSSES.find(b=>b.stageId===data.stage);
  const risks=current?weakest(current.stats).filter(r=>r.value<25).slice(0,2):[];
  return <>
    {current&&<section className="panel"><h2>Última ficha</h2>
      <p>{current.source==="pob"?"Simulação do PoB2":"Registro anterior"} · {date(current.at)} · Nv. {present(current.level)}</p>
      {data.charLevel!==current.level&&<p className="notice">O nível manual mudou. Atualize a exportação para rever os atributos.</p>}
      <Numbers sheet={current} previous={history[0]}/>
      <p className="caption">? = sem informação. {history.length>0?"Variações em relação à ficha anterior. ":""}Confirme os valores no jogo.</p>
      <h3>Revisar antes de avançar</h3>
      <ul>{current.stats.spiritFree!=null&&current.stats.spiritFree>0&&<li>{current.stats.spiritFree} de Espírito livre na simulação. Confira se há uma reserva útil que caiba nesse saldo.</li>}
      {risks.map(r=><li key={r.key}>Confira {labels[r.key]} ({r.value}%) nas próximas trocas de equipamento.</li>)}
      {boss&&<li>{boss.name} · {boss.resistanceHelp}. {boss.prep}</li>}
      {current.gems.some(g=>g.supports?.length===0)&&<li>Sem reforço no arquivo · {current.gems.filter(g=>g.supports?.length===0).map(g=>g.name).join(", ")}. Confira os encaixes.</li>}
      {!risks.length&&!boss&&<li>Confira os limites de resistência no painel do jogo.</li>}</ul>
      <small>O alerta abaixo de 25% serve para triagem, sem indicar um limite seguro.</small>
    </section>}
    <section className="panel" id="importar"><h2>Atualizar personagem</h2>
      <p>Cole o código do poe.ninja ou o XML do PoB2. O ato e o checklist ficam como estão.</p>
      <textarea aria-label="Código ou XML" value={code} rows={3} disabled={reading||busy} maxLength={2000000}
        placeholder="Código de exportação" onChange={e=>{setCode(e.target.value);set(null);report("");}}/>
      <button disabled={!code.trim()||reading||busy} onClick={inspect}>{reading?"Lendo…":"Conferir dados"}</button>
      {error&&<p className="loss" role="alert">{error}</p>}
      {preview&&<div><h3>Prévia · {preview.sheet.identity??"Nome ausente"} · Nv. {preview.sheet.level}</h3>
        <p>{preview.sheet.className??"Classe ausente"} · {preview.sheet.gems.length} gemas · {preview.sheet.gear.length} peças · {preview.sheet.nodes.length} passivas</p>
        <Numbers sheet={preview.sheet} previous={current}/>
        <p>{preview.sheet.gems.map(g=>g.name+" "+g.level).join(" · ")}</p>
        <details><summary>Conferir equipamentos e reforços</summary>
        {preview.sheet.gear.map((item,i)=><div key={i}><h3>{item.slot}</h3><pre>{item.text}</pre></div>)}
        {preview.sheet.gems.map(g=><p key={g.name}>{g.name} · {g.supports?.join(", ")||"sem reforços registrados"}</p>)}</details>
        <p>Campos ausentes ficam desconhecidos. A ficha anterior vai para o histórico.</p>
        {preview.revision!==data.revision?<p role="alert">A ficha mudou. Confira os dados novamente.</p>:<>
          <label><input type="checkbox" checked={confirmed} onChange={e=>confirm(e.target.checked)}/> Confirmo que esta ficha é de {profile.name}.</label>
          <button className="primary" disabled={busy||!confirmed} onClick={()=>void save({kind:"import",sheet:preview.sheet,confirmedName:profile.name}).then(()=>{setCode("");set(null);}).catch(()=>{})}>Salvar ficha</button>
        </>}
      </div>}
    </section>
    <section className="panel"><h2>Histórico · {history.length}/12</h2>
      {!history.length&&<p>A próxima atualização guardará a ficha anterior aqui.</p>}
      {history.map((s,i)=><details key={s.at}><summary>{date(s.at)} · Nv. {present(s.level)} · Vida {present(s.stats.life)}</summary>
        <Numbers sheet={s} previous={current}/><p>Diferença se restaurar esta ficha. Ato e passos serão mantidos.</p>
        {restore===s.at?<div className="row"><button disabled={busy} onClick={()=>void save({kind:"restore",index:i}).then(()=>select(null)).catch(()=>{})}>Confirmar restauração</button><button onClick={()=>select(null)}>Cancelar</button></div>:<button onClick={()=>select(s.at)}>Restaurar</button>}
      </details>)}
    </section>
  </>;
}
export function Diary({data,save,busy}:Controls){
 const [area,setArea]=useState(""),[cause,setCause]=useState("Desconhecida"),[note,setNote]=useState("");
 const counts=new Map<string,number>();
 for(const d of data.deaths.slice(0,10))counts.set(d.cause,(counts.get(d.cause)??0)+1);
 return <section className="panel"><h2>Diário de mortes</h2>
 <p>Últimos {Math.min(data.deaths.length,10)} registros · {[...counts].map(([c,n])=>c+" ("+n+")").join(", ")||"nenhuma morte registrada"}</p>
 <form onSubmit={e=>{e.preventDefault();void save({kind:"death",death:{area,cause,note}}).then(()=>setNote("")).catch(()=>{});}}>
 <label>Região ou chefe<input maxLength={80} required value={area} onChange={e=>setArea(e.target.value)}/></label>
 <label>Causa percebida<select value={cause} onChange={e=>setCause(e.target.value)}>{["Desconhecida","Físico","Fogo","Gelo","Raio","Caos","Posicionamento"].map(n=><option key={n}>{n}</option>)}</select></label>
 <label>O que aconteceu?<input maxLength={200} value={note} onChange={e=>setNote(e.target.value)}/></label>
 <button disabled={busy||!area.trim()}>Registrar morte</button></form>
 {data.deaths.map((d,i)=><details key={i}><summary>{d.area} · {d.cause} · {date(d.at)}</summary><p>{d.note}</p><small>{d.sheetAt?"Ficha de "+date(d.sheetAt):"Sem ficha"}</small></details>)}
 </section>;
}
