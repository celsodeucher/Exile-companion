import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { emptyRun, validateIdentity, toggleStep, replaceSheet, restoreSheet } from "../server/src/model.ts";
import { orderGems, readItem, scenario } from "../client/src/advisor.ts";
import { mentions, triage } from "../client/src/review.ts";
import { graph } from "../client/src/routes.ts";
import { describe, progress } from "../client/src/guide.ts";

test("ordem considera níveis e não presume que uma gema ausente está no nível zero",()=>{
  const levels=[{name:"A",level:9},{name:"B",level:6}];
  assert.equal(orderGems(["A","C","B"],levels,8)[0].name,"B");
  assert.equal(orderGems(["A","B"],levels,10)[0].name,"A");
  assert.equal(orderGems(["A","B"],levels,null)[0].name,"B");
});
test("ficha trocada preserva progresso e restauração não perde a ficha anterior",()=>{
  const original=toggleStep(emptyRun(),"act1","d1-viper",true);
  const run=replaceSheet(replaceSheet(original,{level:10,at:1}),{level:12,at:2});
  const restored=restoreSheet({...run,stage:"act3"},0);
  assert.equal(restored.charLevel,10);
  assert.equal(restored.history[0].level,12);
  assert.equal(restored.stage,"act3");
  assert.deepEqual(restored.doneSteps,["d1-viper"]);
  assert.equal(emptyRun().doneSteps.length,0);
});
test("limite do histórico",()=>{
  let r=emptyRun();
  for(let i=1;i<=20;i++)r=replaceSheet(r,{at:i,level:i});
  assert.equal(r.history.length,12);
  assert.equal(r.history[11].at,8);
  assert.throws(()=>restoreSheet(r,12));
});
test("consulta de outro ato não grava passos",()=>{
  assert.throws(()=>toggleStep(emptyRun(),"act3","d3-gems",true));
});
test("nome e classe divergentes não são aceitos",()=>{
  assert.throws(()=>validateIdentity("Dutchis","shadow",{identity:"Sucta"}));
  assert.throws(()=>validateIdentity("Dutchis","shadow",{className:"Witch"}));
  validateIdentity("Dutchis","shadow",{identity:"dutchis",className:"Shadow"});
});
test("DPS da peça em português e inglês",()=>{
  assert.equal(readItem("Dano Físico: 32-52\nAtaques por segundo: 1,45").values.dps,60.9);
  assert.equal(readItem("Physical Damage: 48-68 (augmented)\nAttacks per Second: 1.60").values.dps,92.8);
  assert.equal(readItem("Dano Físico: 10-20").values.dps,undefined);
});
test("ignora condições e preserva linhas incertas",()=>{
  const item=readItem("+12 de Destreza\n+20% to Fire Resistance while moving\n+30 de Vida Máxima");
  assert.deepEqual(item.values,{dex:12,life:30});
  assert.equal(item.unknown.length,1);
});
test("todas as elementais, bônus individual e perda de atributo",()=>{
  const result=scenario(readItem("+12 to Dexterity").values,readItem("+10% to all Elemental Resistances\n+5% de Resistência a Fogo").values,{resFire:-5,dex:32});
  assert.deepEqual(result.map(r=>r.delta),[15,10,10,-12]);
  assert.deepEqual(result.map(r=>r.total),[10,null,null,20]);
});
test("rota começa na rede conectada e exclui ascendência",()=>{
  const tree={tree:"Default",classes:[{name:"Shadow"}],nodes:{
    1:{name:"start",classStartIndex:[0]},2:{name:"A"},3:{name:"B"},4:{name:"C"},5:{name:"D",ascendancyId:"X"}
  },edges:[{from:1,to:2},{from:2,to:3},{from:3,to:4},{from:1,to:5}]};
  const plan=graph(tree,"Shadow",["2","4"]);
  assert.deepEqual(plan.route("4"),["3","4"]);
  assert.equal(plan.ignored,1);
  assert.equal(plan.targets.includes("5"),false);
  assert.throws(()=>graph(tree,"Witch",[]));
});
test("sem ficha, sem números inventados ou guia da classe errada",()=>{
  assert.equal(describe("Nível {nivel} · {fogo}%",null,null),"Nível ? · ?");
  assert.equal(progress("shadow","act1",["d1-viper"]).next.key,"d1-shroud");
  assert.equal(progress("general","act1",[]).next.key,"act1-gear");
});
test("notas de patch ignoram acentos e não tratam termos como expressões",()=>{
  assert.deepEqual(mentions("Mortalha\nGolpe da Vibora\nOutra linha",["Golpe da Víbora",".*"]),["Golpe da Vibora"]);
});
test("triagem sinaliza perdas mesmo com DPS maior",()=>{
  assert.equal(triage({dps:20},{dps:35},false,true).startsWith("Guarde"),true);
  assert.equal(triage({dps:20},{dps:35},true,false).startsWith("Revise"),true);
});
for(const legacy of [true,false])test("migração SQLite: "+(legacy?"com ficha":"instalação limpa"),()=>{
  const db=new DatabaseSync(":memory:");
  const read=p=>readFileSync(new URL("../drizzle/"+p,import.meta.url),"utf8");
  const journal=JSON.parse(read("meta/_journal.json"));
  for(const {idx,tag} of journal.entries){
    if(idx===4&&legacy)db.exec("INSERT INTO profile(id,stage,char_level,updated_at) VALUES (1,'act2',19,123); INSERT INTO step_progress VALUES ('d2-boots',1,456); INSERT INTO character VALUES (1,200,90,70,30,10,-5,10,15,20,789,'[]');");
    db.exec(read(tag+".sql"));
  }
  const doc=JSON.parse(db.prepare("SELECT data FROM runs WHERE id='dutchis'").get().data);
  assert.equal(doc.stage,legacy?"act2":"act1");
  assert.deepEqual(doc.doneSteps,legacy?["d2-boots"]:[]);
  assert.equal(doc.current?.stats.resFire,legacy?-5:undefined);
  assert.equal(db.prepare("SELECT count(*) AS n FROM character").get().n,legacy?1:0);
  db.close();
});
