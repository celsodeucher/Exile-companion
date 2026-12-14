import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { progress, describe } from "./guide";
import { widgetId, widgetSize } from "./spaceTarget";

export function Widget() {
  const state = useQuery({
    queryKey: ["state"],
    queryFn: () => api.getState({}),
  });

  if(state.isError) return <button onClick={()=>void state.refetch()}>Falha ao carregar. Tentar de novo</button>;
  if(!state.data)return <p>Carregando…</p>;
  const {profile,stage:id,doneSteps,current}=state.data;
  const {stages:STAGES,stage,next:nextStep,count:doneInStage}=progress(profile.archetype,id,doneSteps);
  const doneSet=new Set(doneSteps);
  const totalDone=STAGES.reduce((n,s)=>n+s.steps.filter(t=>doneSet.has(t.key)).length,0);
  const totalSteps=STAGES.reduce((n,s)=>n+s.steps.length,0);
  const stagePct=Math.round(doneInStage/stage.steps.length*100);
  const small = widgetSize === "small" || widgetSize === "watch" || widgetSize === "watch_round";
  const large = widgetSize === "large";

  return (
    <div
      className={`flex h-screen w-screen flex-col justify-center bg-[var(--bg)] text-[var(--text)] ${small ? "p-3" : "p-4"}`}
      data-widget={widgetId ?? "default"}
      data-widget-size={widgetSize ?? "small"}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--accent)] uppercase">
          {profile.name+" · "+stage.label}
        </p>
        {state.data?.charLevel != null && (
          <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-bold">
            Nv {state.data.charLevel}
          </span>
        )}
      </div>
      <p className="mt-1 text-[11px] font-bold tracking-[0.14em] text-[var(--faint)] uppercase">
        Próximo passo
      </p>
      {nextStep ? (
        <>
          <p className={`font-display mt-1 leading-snug font-bold ${small ? "line-clamp-3 text-[14px]" : "text-[22px]"}`}>
            {nextStep.title}
          </p>
          {large && (
            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[var(--dim)]">
              {describe(nextStep.detail,current?.stats,state.data.charLevel)}
            </p>
          )}
        </>
      ) : (
        <p className={`font-display mt-1 leading-snug font-bold ${small ? "line-clamp-3 text-[14px]" : "text-[22px]"}`}>
          {stage.label} completo
        </p>
      )}
      <div className={`flex items-center gap-2.5 ${small ? "mt-2" : "mt-3"}`}>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
          <div
            className="h-full rounded-full bg-[var(--done)]"
            style={{ width: `${stagePct}%` }}
          />
        </div>
        <p className="text-[11px] font-bold whitespace-nowrap">
          {stagePct}%
        </p>
      </div>
      <p className={`text-[11px] text-[var(--dim)] ${small ? "mt-1" : "mt-1.5"}`}>
        {doneInStage}/{stage.steps.length} nesta etapa · {totalDone}/{totalSteps} no total
      </p>
    </div>
  );
}
