import {useState} from "react";
import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {SafeAreaTopScrim} from "@hatch/space-sdk/client";
import {BookOpen,Map,UserRound,Swords,Gem,ArrowRight} from "lucide-react";
import {api,type ApiRequest} from "./api";
import {ACT_BOSSES,GAMEPLAY_TIPS,describe,progress,present,resKeys,labels} from "./guide";
import {Character,Diary} from "./Character";
import {Gear,Gems,Routes,PatchReview} from "./Tools";
import type {Controls,Edit,State} from "./run";
import {stages,type StageId} from "../../server/src/model";
import "./companion.css";

const pages=[
  ["Personagem",UserRound],["Build",Gem],["Equipamentos",Swords],["Campanha",Map],["Biblioteca",BookOpen]
] as const;
type Page=typeof pages[number][0];
type Choice=ApiRequest<"selectProfile">["choice"];
function Profiles({data,switchTo,busy}:{data:State;switchTo:(choice:Choice)=>void;busy:boolean}){
 const [name,setName]=useState(""),[shadow,choose]=useState(false);
 return <div className="profiles"><select aria-label="Personagem ativo" disabled={busy} value={data.profile.id} onChange={e=>switchTo({id:e.target.value})}>
 {data.profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
 <details><summary>+ Personagem</summary>
 <form onSubmit={e=>{e.preventDefault();switchTo({name:name.trim(),archetype:shadow?"shadow":"general"});}}>
 <label>Nome no jogo<input required maxLength={64} value={name} onChange={e=>setName(e.target.value)}/></label>
 <label><input type="checkbox" checked={shadow} onChange={e=>choose(e.target.checked)}/> Usar o guia de Sombra com duas adagas</label>
 <p>Sem o guia, o perfil terá um roteiro geral de campanha e usará as gemas importadas.</p>
 <button disabled={busy||!name.trim()}>Criar perfil separado</button></form></details></div>;
}
function Campaign({data,save,busy}:Controls){
 const [view,show]=useState<StageId|null>(null),[reset,ask]=useState(false);
 const id=view??data.stage,readonly=id!==data.stage;
 const {stage,stages:all,count}=progress(data.profile.archetype,id,data.doneSteps);
 const boss=ACT_BOSSES.find(b=>b.stageId===id);
 const [copied,copy]=useState("");
 const reward="reward-"+id;
 return <>
   <section className="panel"><h2>Progressão · {count}/{stage.steps.length}</h2>
   <div className="row">{all.map((s,i)=><button key={s.id} aria-pressed={id===s.id} onClick={()=>{show(stages[i]!);ask(false);}}>{s.shortLabel}{s.id===data.stage?" ✓":""}</button>)}</div>
   {readonly&&<div className="notice">Somente consulta. A marca ✓ indica seu ato salvo.
   <button disabled={busy} onClick={()=>void save({kind:"stage",stage:id}).catch(()=>{})}>Definir {stage.label} como atual</button></div>}
   <p>{describe(stage.focus,data.current?.stats,data.charLevel)}</p>
   {stage.gemPriority.length>0&&<details><summary>Ordem de referência desta etapa</summary><p>{stage.gemPriority.join(" → ")}</p></details>}
    {stage.steps.map(s=><details key={s.key}><summary>{data.doneSteps.includes(s.key)?"✓ ":""}{s.title}</summary>
    <p>{describe(s.detail,data.current?.stats)}</p>
    <label><input type="checkbox" disabled={busy||readonly} checked={data.doneSteps.includes(s.key)} onChange={e=>void save({kind:"step",stage:id,key:s.key,done:e.target.checked}).catch(()=>{})}/> Concluído</label></details>)}
    <h3>Prioridades de equipamento</h3><ol>{stage.gear.map(g=><li key={g}>{describe(g,data.current?.stats)}</li>)}</ol>
    {stage.extra&&<details><summary>{stage.extra.title}</summary><pre>{stage.extra.body}</pre>
    <button onClick={()=>void navigator.clipboard.writeText(stage.extra!.body).then(()=>copy("Copiado")).catch(()=>copy("Selecione o texto para copiar"))}>{copied||"Copiar busca"}</button></details>}
   </section>
   {boss&&<section className="panel"><h2>{boss.name}</h2><p>{boss.area} · Nv. {boss.areaLevel} · {boss.damage}</p>
     <h3>Preparação · {boss.resistanceHelp}</h3><p>{boss.resistanceDetail}</p>
     <p>{resKeys.map(k=>labels[k]+" "+present(data.current?.stats[k],"%")).join(" · ")}</p>
     <p>{boss.prep}</p>
     <label><input type="checkbox" disabled={busy||readonly} checked={data.doneSteps.includes(reward)} onChange={e=>void save({kind:"step",stage:id,key:reward,done:e.target.checked}).catch(()=>{})}/> Conferi a recompensa permanente deste guia</label>
     <h3>{boss.killerMechanic}</h3><p>{boss.killerDetail}</p><ul>{boss.whatToDo.map(t=><li key={t}>{t}</li>)}</ul>
   </section>}
   {!readonly&&<section className="panel">{reset?<div className="row">Desmarcar todos os passos e recompensas deste perfil?
    <button disabled={busy} onClick={()=>void save({kind:"reset"}).then(()=>ask(false)).catch(()=>{})}>Sim, desmarcar</button>
    <button onClick={()=>ask(false)}>Cancelar</button></div>:<button onClick={()=>ask(true)}>Reiniciar checklist</button>}</section>}
 </>;
}
function Library(){
 const [term,search]=useState("");
 const results=[...GAMEPLAY_TIPS.map(t=>({title:t.title,text:t.body+" "+t.action,tag:t.category})),
 ...ACT_BOSSES.map(b=>({title:b.name,text:[b.area,b.damage,b.resistanceDetail,b.killerDetail,...b.whatToDo,b.prep].join(" "),tag:b.actLabel}))];
 const norm=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const list=results.filter(r=>norm(Object.values(r).join(" ")).includes(norm(term)));
 return <section className="panel"><h2>Dicas e chefes</h2>
 <input aria-label="Buscar na biblioteca" type="search" placeholder="Gelo, frasco, Geonor…" value={term} onChange={e=>search(e.target.value)}/>
 {!list.length&&<p>Nenhuma dica encontrada.</p>}
 {list.map(r=><details key={r.title}><summary>{r.title}</summary><small>{r.tag}</small><p>{r.text}</p></details>)}
 <p>Guia de referência 1.0 · Confira mudanças de patch no jogo.</p></section>;
}

function Dashboard({data,save,busy,switchTo}:{switchTo:(c:Choice)=>void}&Controls){
 const [page,open]=useState<Page>("Personagem");
 const {profile,stage:id,current}=data;
 const {stage,next,count}=progress(profile.archetype,id,data.doneSteps);
 const controls={data,save,busy};
 return <>
 <header><div className="line"><span className="eyebrow">Exile Companion · PoE 2</span><Profiles data={data} switchTo={switchTo} busy={busy}/></div>
 <h1>{profile.name}</h1>
 <div className="line"><p>{profile.archetype==="shadow"?"Sombra · Duas adagas":"Guia geral"} · {stage.label}</p>
 <form key={String(data.charLevel)} className="row" onSubmit={e=>{e.preventDefault();const v=new FormData(e.currentTarget).get("nivel");void save({kind:"level",level:v?Number(v):null}).catch(()=>{});}}>
 <label>Nv. <input type="number" name="nivel" aria-label="Nível atual" min="1" max="100" defaultValue={data.charLevel??""}/></label><button disabled={busy}>Salvar</button></form></div></header>
 <nav aria-label="Seções">{pages.map(([name,Icon])=><button key={name} aria-pressed={page===name} onClick={()=>open(name)}><Icon size={19} aria-hidden/>{name}</button>)}</nav>
 <div hidden={page!=="Personagem"}>
 <section className="panel lead">
 <div className="line"><span className="eyebrow">Próximo passo · {stage.label}</span><span>{count}/{stage.steps.length}</span></div>
 <progress value={count} max={stage.steps.length}/>
 <h2>{next?.title??stage.label+" completo"}</h2>
 {next?<><p>{describe(next.detail,current?.stats,data.charLevel)}</p>
 <button className="primary" disabled={busy} onClick={()=>void save({kind:"step",stage:id,key:next.key,done:true}).catch(()=>{})}>Feito, próximo <ArrowRight size={16}/></button></>:
 <button className="primary" onClick={()=>open("Campanha")}>Revisar campanha</button>}
 <div className="row quick"><button onClick={()=>open("Build")}>Recebi uma gema</button><button onClick={()=>open("Equipamentos")}>Achei um item</button><button onClick={()=>open("Campanha")}>Ver chefe</button></div>
 </section>
 <Character {...controls}/><Diary {...controls}/>
 </div>
 <div hidden={page!=="Build"}><Gems data={data} stage={stage}/><Routes key={current?.at??"empty"} data={data}/></div>
 <div hidden={page!=="Equipamentos"}><Gear key={current?.at??"empty"} data={data}/></div>
 {page==="Campanha"&&<Campaign {...controls}/>}
 <div hidden={page!=="Biblioteca"}><Library/><PatchReview data={data}/></div>
 </>;
}
export function App(){
 const cache=useQueryClient();
 const query=useQuery({queryKey:["state"],queryFn:()=>api.getState({})});
 const refresh=()=>cache.invalidateQueries({queryKey:["state"]});
 const mutation=useMutation({
  mutationFn:(op:{choice:Choice}|{change:ApiRequest<"updateRun">})=>"choice" in op?api.selectProfile(op):api.updateRun(op.change),
  onSettled:refresh
 });
 const data=query.data;
 const save=async(edit:Edit)=>{
  if(!data)throw Error("Ficha indisponível.");
  await mutation.mutateAsync({change:{id:data.profile.id,revision:data.revision,edit}});
 };
 return <div className="companion"><SafeAreaTopScrim backgroundColor="var(--bg)"/><main>
 {mutation.isError&&<div className="notice" role="alert">{mutation.error.message} <button onClick={()=>mutation.reset()}>Fechar</button></div>}
 {query.isError&&<p role="alert">Não foi possível atualizar a ficha. <button onClick={()=>void query.refetch()}>Tentar novamente</button></p>}
 {query.isPending?<p>Carregando personagem…</p>:data?<Dashboard key={data.profile.id} data={data} save={save} busy={mutation.isPending||query.isError} switchTo={choice=>mutation.mutate({choice})}/>:null}
 <div className="feedback" role="status">{mutation.isPending?"Salvando…":mutation.isSuccess?"Alteração salva":""}</div>
 </main></div>;
}
