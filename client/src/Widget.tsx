import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { STAGES, dynamicStepDetail, stageById } from "./guide";
import { widgetId, widgetSize } from "./spaceTarget";

export function Widget() {
  const state = useQuery({
    queryKey: ["state"],
    queryFn: () => api.getState({}),
  });

  const stage = stageById(state.data?.stage ?? "act1");
  const doneSet = new Set(state.data?.doneSteps ?? []);
  const nextStep = stage.steps.find((s) => !doneSet.has(s.key)) ?? null;
  const doneInStage = stage.steps.filter((s) => doneSet.has(s.key)).length;
  const totalDone = STAGES.reduce(
    (acc, s) => acc + s.steps.filter((st) => doneSet.has(st.key)).length,
    0,
  );
  const totalSteps = STAGES.reduce((acc, s) => acc + s.steps.length, 0);
  const stagePct = stage.steps.length
    ? Math.round((doneInStage / stage.steps.length) * 100)
    : 0;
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
          {small ? `Dutchis · ${stage.label}` : `Dutchis · Assassino · ${stage.label}`}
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
      {state.isPending ? (
        <p className="mt-1.5 text-sm text-[var(--dim)]">Carregando…</p>
      ) : nextStep ? (
        <>
          <p className={`font-display mt-1 leading-snug font-bold ${small ? "line-clamp-3 text-[14px]" : "text-[22px]"}`}>
            {nextStep.title}
          </p>
          {large && (
            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[var(--dim)]">
              {dynamicStepDetail(nextStep.key, nextStep.detail, state.data?.character ?? null)}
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
