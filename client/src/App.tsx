import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  ArrowRight,
  Backpack,
  CircleAlert,
  CircleCheck,
  Copy,
  Check,
  Droplets,
  Flame,
  Gem,
  Heart,
  FlaskConical,
  Footprints,
  Import,
  Keyboard,
  Lightbulb,
  ListChecks,
  MapPin,
  Mouse,
  RotateCcw,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  TriangleAlert,
  Volume2,
  Wind,
  Zap,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import {
  ACT_BOSSES,
  GAMEPLAY_TIPS,
  ROTATION,
  dynamicGear,
  STAGES,
  dynamicFocus,
  dynamicStepDetail,
  nextStage,
  stageById,
} from "./guide";

const TIP_ICONS: Record<string, typeof Keyboard> = {
  wasd: Keyboard,
  "dodge-roll": Wind,
  sprint: Footprints,
  "flask-mouse": Mouse,
  "boss-telegraph": Volume2,
  checkpoint: MapPin,
  "flask-tier": FlaskConical,
  "resist-penalty": Shield,
};

const FIELDS = actionFields<typeof Actions>();

type StageId = "act1" | "act2" | "act3" | "act4" | "endgame" | "lowlife";

const RES_ICONS = [Flame, Snowflake, Zap, Skull];

function SectionHeading({
  icon,
  title,
  aside,
}: {
  icon: ReactNode;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
          {icon}
        </span>
        {title}
      </h2>
      {aside}
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [levelDraft, setLevelDraft] = useState<string>("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"guia" | "dicas" | "chefes">("guia");
  const [codeDraft, setCodeDraft] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<string | null>(null);

  const state = useQuery({
    queryKey: ["state"],
    queryFn: () => api.getState({}),
  });

  // O ato atual é o que está salvo e só muda pelo botão explícito de
  // definir. selectedStage é só a etapa em consulta na tela: clicar
  // numa etapa da Progressão nunca grava nada.
  const savedStageId = state.data?.stage ?? "act1";
  const savedStage = stageById(savedStageId);
  const stageId = selectedStage ?? savedStageId;
  const stage = stageById(stageId);
  const viewingOtherStage = stage.id !== savedStage.id;
  const doneSet = new Set(state.data?.doneSteps ?? []);
  const doneInStage = stage.steps.filter((s) => doneSet.has(s.key));
  const nextStep = stage.steps.find((s) => !doneSet.has(s.key)) ?? null;
  const nextStepIndex = nextStep ? stage.steps.indexOf(nextStep) : -1;
  const following = nextStage(stage.id);
  const totalDone = STAGES.reduce(
    (acc, s) => acc + s.steps.filter((st) => doneSet.has(st.key)).length,
    0,
  );
  const totalSteps = STAGES.reduce((acc, s) => acc + s.steps.length, 0);
  const totalPct = totalSteps ? Math.round((totalDone / totalSteps) * 100) : 0;
  const stagePct = stage.steps.length
    ? Math.round((doneInStage.length / stage.steps.length) * 100)
    : 0;

  useEffect(() => {
    if (state.data && state.data.charLevel != null) {
      setLevelDraft(String(state.data.charLevel));
    }
  }, [state.data?.charLevel]);

  const fail = (msg: string) => ({
    onError: () => setErrorMsg(msg),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["state"] });

  const stepMutation = useMutation({
    mutationFn: async (args: { stepKey: string; done: boolean }) =>
      await api.setStepDone(args),
    onSuccess: invalidate,
    ...fail("Não consegui salvar esse passo. Tenta de novo."),
  });

  const stageMutation = useMutation({
    mutationFn: async (id: string) => await api.setStage({ stage: id as StageId }),
    onSuccess: invalidate,
    ...fail("Não consegui definir seu ato atual. Tenta de novo."),
  });

  const levelMutation = useMutation({
    mutationFn: async (level: number | null) =>
      await api.setCharLevel({ level }),
    onSuccess: invalidate,
    ...fail("Não consegui salvar seu nível. Tenta de novo."),
  });

  const resetMutation = useMutation({
    mutationFn: async () => await api.resetProgress({}),
    onSuccess: () => {
      setConfirmReset(false);
      invalidate();
    },
    ...fail("Não consegui reiniciar o progresso. Tenta de novo."),
  });

  const importMutation = useMutation({
    mutationFn: async (code: string) =>
      await api.importCharacterFromCode({ code }),
    onSuccess: (data) => {
      setCodeDraft("");
      setImportError(null);
      setImportSummary(
        `Personagem atualizado: Dutchis nível ${data.charLevel}. Seu ato continua em ${stageById(data.stage).label}, como você deixou.`,
      );
      invalidate();
    },
    onError: (err) => {
      setImportSummary(null);
      setImportError(
        err instanceof Error && err.message
          ? err.message
          : "Não consegui importar esse código. Tenta de novo.",
      );
    },
  });

  const submitImport = () => {
    const code = codeDraft.trim();
    if (!code) {
      setImportError("Cola o código do poe.ninja no campo acima primeiro.");
      return;
    }
    setImportError(null);
    setImportSummary(null);
    importMutation.mutate(code);
  };

  const formatImportDate = (ms: number) =>
    new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));

  // Consultar uma etapa é só olhar: nunca grava o ato atual.
  const viewStage = (id: string) => {
    setSelectedStage(id);
  };

  // O ato atual só muda aqui, pelo controle explícito de definir.
  const defineCurrentStage = (id: string) => {
    setSelectedStage(id);
    stageMutation.mutate(id);
  };

  const saveLevel = () => {
    const trimmed = levelDraft.trim();
    if (trimmed === "") {
      levelMutation.mutate(null);
      return;
    }
    const n = Number(trimmed);
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      setErrorMsg("Nível precisa ser um número entre 1 e 100.");
      return;
    }
    setErrorMsg(null);
    levelMutation.mutate(n);
  };

  const copyRegex = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg("Não consegui copiar. Segura o dedo no texto para copiar manual.");
    }
  };

  const character = state.data?.character ?? null;
  const resistances = character
    ? ([
        ["Fogo", character.resFire],
        ["Frio", character.resCold],
        ["Elétrica", character.resLightning],
        ["Caos", character.resChaos],
      ] as [string, number][])
    : [];

  // Step copy that cites live character numbers (resistances today,
  // free spirit today) is re-read from the latest snapshot at render
  // time, so an import can never leave it stale behind the panel's
  // own numbers. The stage focus does the same with the character
  // level. Both helpers live in guide.ts so the widget agrees.
  const displayDetail = (key: string, detail: string): string =>
    dynamicStepDetail(key, detail, character);

  // "Ainda falta" lê as resistências do snapshot: aponta as mais
  // fracas hoje, para uma importação nunca deixar o aviso defasado.
  const weakest = character
    ? resistances
        .filter(([, v]) => v < 25)
        .sort((a, b) => a[1] - b[1])
        .map(([label, v]) => `${label} ${v}%`)
    : [];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-2xl px-4 pb-14 sm:px-6 lg:max-w-3xl">
        {/* ── Header ─────────────────────────────────────────── */}
        <header className="border-b border-[var(--border)] pt-6 pb-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[var(--accent)] uppercase">
              Path of Exile 2 · Guia de build
            </p>
            <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dim)]">
              1.0 · Conquerors of Wraeclast
            </span>
          </div>
          <h1 className="font-display mt-2.5 text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[36px]">
            Dutchis, o Assassino
          </h1>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[var(--dim)]">
            Sombra de duas adagas, veneno e Escuridão, do Ato 1 ao endgame.
            Um passo de cada vez, sempre sabendo o que fazer agora.
          </p>

          <div className="mt-5 flex flex-wrap items-stretch gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 shadow-[var(--shadow-card)]">
              <label
                htmlFor="char-level"
                className="block text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase"
              >
                Nível atual
              </label>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <input
                  id="char-level"
                  inputMode="numeric"
                  placeholder="—"
                  value={levelDraft}
                  onChange={(e) => setLevelDraft(e.target.value)}
                  onBlur={saveLevel}
                  {...FIELDS.setCharLevel.level}
                  className="tnum w-14 bg-transparent text-[22px] leading-none font-bold outline-none"
                />
                <span className="text-xs font-medium text-[var(--faint)]">/ 100</span>
              </div>
            </div>
            <div className="min-w-52 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 shadow-[var(--shadow-card)]">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                  Progresso da build
                </p>
                <p className="tnum text-sm font-bold">
                  {totalDone}
                  <span className="font-medium text-[var(--faint)]"> de {totalSteps} · </span>
                  {totalPct}%
                </p>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]"
                role="progressbar"
                aria-valuenow={totalDone}
                aria-valuemin={0}
                aria-valuemax={totalSteps}
                aria-label="Progresso total da build"
              >
                <div
                  className="h-full rounded-full bg-[var(--done)] transition-all duration-500"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-[var(--dim)]">
                Ato atual: <span className="font-semibold text-[var(--text)]">{savedStage.label}</span>
                {viewingOtherStage && (
                  <span> · consultando {stage.label}</span>
                )}
              </p>
            </div>
          </div>
        </header>

        {/* ── Tabs ─────────────────────────────────────────── */}
        <nav
          aria-label="Seções do guia"
          className="mt-5 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-card)]"
        >
          {(
            [
              { id: "guia", label: "Guia", icon: ListChecks },
              { id: "dicas", label: "Dicas", icon: Lightbulb },
              { id: "chefes", label: "Chefes", icon: Skull },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
                  active
                    ? "bg-[var(--accent-strong)] text-[var(--on-accent)] shadow-[var(--shadow-card)]"
                    : "text-[var(--dim)]"
                }`}
              >
                <Icon size={16} aria-hidden />
                {label}
              </button>
            );
          })}
        </nav>

        {errorMsg && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium"
          >
            <CircleAlert size={17} className="mt-0.5 shrink-0 text-[var(--danger)]" aria-hidden />
            {errorMsg}
          </p>
        )}

        {state.isPending ? (
          <div className="py-20 text-center">
            <div
              className="mx-auto h-8 w-8 animate-spin rounded-full border-[3px] border-[var(--surface-alt)] border-t-[var(--accent)]"
              aria-hidden
            />
            <p className="mt-4 text-sm text-[var(--dim)]">Carregando seu progresso…</p>
          </div>
        ) : state.isError ? (
          <div className="py-20 text-center">
            <CircleAlert size={28} className="mx-auto text-[var(--danger)]" aria-hidden />
            <p className="mt-3 text-sm text-[var(--dim)]">Não consegui carregar seu progresso.</p>
            <button
              type="button"
              onClick={() => state.refetch()}
              className="mt-4 rounded-xl bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-bold text-[var(--on-accent)] shadow-[var(--shadow-card)]"
            >
              Tentar de novo
            </button>
          </div>
        ) : (
          <>
            <div className={activeTab === "guia" ? undefined : "hidden"}>
            {/* ── NEXT STEP HERO ─────────────────────────────── */}
            <section
              aria-label="Próximo passo"
              className="mt-6 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-raised)] shadow-[var(--shadow-hero)]"
            >
              <div className="h-1 bg-[var(--accent-strong)]" aria-hidden />
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
                    <Target size={14} aria-hidden />
                    Próximo passo · {stage.label}
                    {viewingOtherStage && <span className="text-[var(--faint)]">· consulta</span>}
                  </p>
                  {nextStep && (
                    <span className="tnum rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)]">
                      Passo {nextStepIndex + 1} de {stage.steps.length}
                    </span>
                  )}
                </div>

                {viewingOtherStage && (
                  <p className="mt-3 rounded-xl bg-[var(--surface-sunken)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--dim)]">
                    Você está só consultando {stage.label}. Seu ato atual
                    continua {savedStage.label}, e nada muda até você definir
                    outro ato na Progressão da build.
                  </p>
                )}

                {nextStep ? (
                  <>
                    <h2 className="mt-3 text-[24px] leading-snug font-bold tracking-tight sm:text-[26px]">
                      {nextStep.title}
                    </h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--dim)]">
                      {displayDetail(nextStep.key, nextStep.detail)}
                    </p>
                    <button
                      type="button"
                      disabled={stepMutation.isPending}
                      onClick={() =>
                        stepMutation.mutate({ stepKey: nextStep.key, done: true })
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-4 py-3.5 text-base font-bold text-[var(--on-accent)] shadow-[var(--shadow-card)] transition-opacity disabled:opacity-60"
                    >
                      Feito, próximo
                      <ArrowRight size={18} aria-hidden />
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="mt-3 flex items-center gap-2.5 text-[24px] leading-snug font-bold tracking-tight sm:text-[26px]">
                      <CircleCheck size={26} className="shrink-0 text-[var(--done)]" aria-hidden />
                      {stage.label} completo
                    </h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--dim)]">
                      {following
                        ? `Você fechou esta etapa. Consulte ${following.label} e, quando estiver pronto, defina ele como seu ato atual na Progressão da build.`
                        : "Você fechou todas as etapas do guia. Agora é refinar gear e joias no seu ritmo."}
                    </p>
                    {following && (
                      <button
                        type="button"
                        onClick={() => viewStage(following.id)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-4 py-3.5 text-base font-bold text-[var(--on-accent)] shadow-[var(--shadow-card)]"
                      >
                        Consultar {following.label}
                        <ArrowRight size={18} aria-hidden />
                      </button>
                    )}
                  </>
                )}

                <div className="mt-5 grid gap-2.5 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3">
                    <TrendingUp size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                    <p className="text-sm leading-relaxed">
                      <span className="block text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                        Upar agora
                      </span>
                      <span className="font-semibold">{stage.gemPriority.join(" → ")}</span>
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3">
                    <Backpack size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                    <p className="text-sm leading-relaxed">
                      <span className="block text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                        Equipamento agora
                      </span>
                      <span className="font-semibold">{dynamicGear(stage.gear[0] ?? "", character)}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]"
                    role="progressbar"
                    aria-valuenow={doneInStage.length}
                    aria-valuemin={0}
                    aria-valuemax={stage.steps.length}
                    aria-label={`Progresso no ${stage.label}`}
                  >
                    <div
                      className="h-full rounded-full bg-[var(--done)] transition-all duration-500"
                      style={{ width: `${stagePct}%` }}
                    />
                  </div>
                  <p className="tnum shrink-0 text-xs font-semibold text-[var(--dim)]">
                    {doneInStage.length}/{stage.steps.length} · {stagePct}%
                  </p>
                </div>
              </div>
            </section>

            {/* ── Character snapshot ─────────────────────────── */}
            {character && (
              <section
                aria-label="Seu personagem agora"
                className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[15px] font-bold tracking-tight">Seu personagem</h2>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">
                      Dutchis · Sombra rumo a Assassino · nível{" "}
                      <span className="tnum font-semibold text-[var(--text)]">
                        {state.data?.charLevel ?? "—"}
                      </span>
                    </p>
                  </div>
                  {state.data?.lastImportAt != null && (
                    <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dim)]">
                      poe.ninja · {formatImportDate(state.data.lastImportAt)}
                    </span>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                  {(
                    [
                      { label: "Vida", value: character.life, icon: Heart },
                      { label: "Mana", value: character.mana, icon: Droplets },
                      { label: "Escudo de Energia", value: character.energyShield, icon: Shield },
                      {
                        label: "Espírito",
                        value: character.spirit,
                        note: `${character.spiritFree} livre`,
                        icon: Sparkles,
                      },
                    ] as { label: string; value: number; note?: string; icon: typeof Heart }[]
                  ).map(({ label, value, note, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3"
                    >
                      <dt className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-[var(--faint)] uppercase">
                        <Icon size={13} aria-hidden />
                        {label}
                      </dt>
                      <dd className="tnum mt-1 text-[20px] leading-none font-bold">
                        {value.toLocaleString("pt-BR")}
                        {note && (
                          <span className="ml-1.5 align-middle text-xs font-medium text-[var(--dim)]">
                            ({note})
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5">
                  <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                    Resistências
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {resistances.map(([label, value], i) => {
                      const Icon = RES_ICONS[i] ?? Flame;
                      const negative = value < 0;
                      const width = negative
                        ? Math.min(100, Math.abs(value))
                        : Math.min(100, (value / 75) * 100);
                      return (
                        <li key={label} className="flex items-center gap-3">
                          <span className="flex w-16 shrink-0 items-center gap-1.5 text-sm font-medium">
                            <Icon
                              size={14}
                              className={negative ? "text-[var(--danger)]" : "text-[var(--dim)]"}
                              aria-hidden
                            />
                            {label}
                          </span>
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                            <span
                              className={`block h-full rounded-full ${negative ? "bg-[var(--danger)]" : "bg-[var(--done)]"}`}
                              style={{ width: `${Math.max(4, width)}%` }}
                            />
                          </span>
                          <span
                            className={`tnum w-12 shrink-0 text-right text-sm font-bold ${negative ? "text-[var(--danger)]" : ""}`}
                          >
                            {value}%
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-1.5 text-right text-[11px] text-[var(--faint)]">
                    Barra cheia = teto de 75%
                  </p>
                </div>

                <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--gold-soft)] px-3.5 py-3 text-sm leading-relaxed">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
                  <span>
                    <span className="font-bold">Ainda falta: </span>
                    {weakest.length > 0
                      ? `vida máxima e resistência, começando pelas mais fracas (${weakest.join(", ")}). `
                      : "resistências em dia por agora; vida máxima continua primeiro. "}
                    Na campanha, base híbrida de evasão com escudo de energia
                    ou armadura com escudo de energia, botas com velocidade
                    de movimento em destaque e, então, adagas com dano físico
                    e velocidade nas duas mãos.
                  </span>
                </p>

                {character.gemLevels && character.gemLevels.length > 0 && (
                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                      <Gem size={13} aria-hidden />
                      Gemas principais
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {character.gemLevels.map((g) => (
                        <li
                          key={g.name}
                          className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pr-2.5 pl-3 text-xs font-semibold"
                        >
                          {g.name}
                          <span className="tnum rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            nv {g.level}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* ── Stage tracker ──────────────────────────────── */}
            <nav aria-label="Etapas da build" className="mt-8">
              <SectionHeading
                icon={<ListChecks size={16} aria-hidden />}
                title="Progressão da build"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {STAGES.map((s) => {
                  const doneCount = s.steps.filter((st) => doneSet.has(st.key)).length;
                  const complete = doneCount === s.steps.length;
                  const active = s.id === stage.id;
                  const isCurrent = s.id === savedStage.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Consultar ${s.label}${isCurrent ? " (seu ato atual)" : ""}`}
                      onClick={() => viewStage(s.id)}
                      className={`rounded-xl px-2 py-3 text-center transition-colors ${
                        active
                          ? "bg-[var(--accent-strong)] text-[var(--on-accent)] shadow-[var(--shadow-card)]"
                          : "border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]"
                      }`}
                    >
                      <span className="flex items-center justify-center gap-1 text-[13px] font-bold">
                        {complete && (
                          <CircleCheck
                            size={14}
                            className={active ? "" : "text-[var(--done)]"}
                            aria-hidden
                          />
                        )}
                        {s.shortLabel}
                      </span>
                      <span
                        className={`tnum mt-1 block text-[11px] font-medium ${active ? "opacity-80" : "text-[var(--faint)]"}`}
                      >
                        {complete ? "Completa" : doneCount > 0 ? `${doneCount} de ${s.steps.length}` : `${s.steps.length} passos`}
                      </span>
                      {isCurrent && (
                        <span
                          className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase ${
                            active
                              ? "bg-white/20 text-[var(--on-accent)]"
                              : "bg-[var(--accent-soft)] text-[var(--accent)]"
                          }`}
                        >
                          Ato atual
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="min-w-52 flex-1 text-sm leading-relaxed text-[var(--dim)]">
                  Tocar numa etapa é só consulta e não muda seu ato. Seu ato
                  atual é{" "}
                  <span className="font-semibold text-[var(--text)]">{savedStage.label}</span>
                  {viewingOtherStage
                    ? `; você está consultando ${stage.label}.`
                    : "."}
                </p>
                {viewingOtherStage && (
                  <button
                    type="button"
                    disabled={stageMutation.isPending}
                    onClick={() => defineCurrentStage(stage.id)}
                    className="rounded-xl bg-[var(--accent-strong)] px-4 py-2.5 text-sm font-bold text-[var(--on-accent)] shadow-[var(--shadow-card)] disabled:opacity-60"
                  >
                    {stageMutation.isPending
                      ? "Definindo…"
                      : `Definir ${stage.label} como meu ato atual`}
                  </button>
                )}
              </div>
              <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[var(--dim)]">
                <Swords size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                {dynamicFocus(stage.focus, state.data?.charLevel ?? null, character)}
              </p>
            </nav>

            {/* ── Checklist ──────────────────────────────────── */}
            <section aria-label={`Passos do ${stage.label}`} className="mt-7">
              <SectionHeading
                icon={<ListChecks size={16} aria-hidden />}
                title="Passos desta etapa"
                aside={
                  <span className="tnum rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)]">
                    {doneInStage.length} de {stage.steps.length} feitos
                  </span>
                }
              />
              <ol className="mt-3 space-y-2">
                {stage.steps.map((step, idx) => {
                  const done = doneSet.has(step.key);
                  const isNext = nextStep?.key === step.key;
                  return (
                    <li
                      key={step.key}
                      className={`rounded-xl border bg-[var(--surface)] shadow-[var(--shadow-card)] transition-colors ${
                        isNext
                          ? "border-[var(--accent)] ring-1 ring-[var(--ring)]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={(e) =>
                            stepMutation.mutate({ stepKey: step.key, done: e.target.checked })
                          }
                          className="peer sr-only"
                          aria-label={step.title}
                        />
                        <span
                          aria-hidden
                          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--ring)] ${
                            done
                              ? "border-[var(--done)] bg-[var(--done)] text-white"
                              : isNext
                                ? "border-[var(--accent)]"
                                : "border-[var(--border-strong)]"
                          }`}
                        >
                          {done ? (
                            <Check size={14} strokeWidth={3.5} />
                          ) : (
                            <span className="tnum text-[11px] font-bold text-[var(--faint)]">
                              {idx + 1}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`flex flex-wrap items-center gap-2 text-[15px] font-semibold ${done ? "text-[var(--faint)] line-through" : ""}`}
                          >
                            {step.title}
                            {isNext && (
                              <span className="rounded-full bg-[var(--accent-strong)] px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[var(--on-accent)] uppercase">
                                É este
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-[var(--dim)]">
                            {displayDetail(step.key, step.detail)}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* ── Gem priority ───────────────────────────────── */}
            <section
              aria-label="O que upar agora"
              className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
            >
              <SectionHeading
                icon={<TrendingUp size={16} aria-hidden />}
                title="O que upar agora"
              />
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Nível de gema é o maior ganho de dano da build. Nesta etapa, a
                ordem é:
              </p>
              <ol className="mt-4 space-y-1">
                {stage.gemPriority.map((gem, i) => (
                  <li
                    key={gem}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 odd:bg-[var(--surface-sunken)]"
                  >
                    <span
                      className={`tnum grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${
                        i === 0
                          ? "bg-[var(--gold-soft)] text-[var(--gold)] ring-1 ring-[var(--gold)]/40"
                          : "bg-[var(--surface-alt)] text-[var(--dim)]"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[15px] font-semibold">{gem}</span>
                    {i === 0 && (
                      <span className="ml-auto text-[11px] font-bold tracking-[0.08em] text-[var(--gold)] uppercase">
                        Prioridade
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3">
                <Swords size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                <p className="text-sm leading-relaxed text-[var(--dim)]">
                  <span className="font-bold text-[var(--text)]">Como joga: </span>
                  {ROTATION}
                </p>
              </div>
            </section>

            {/* ── Import ─────────────────────────────────────── */}
            <section
              aria-label="Atualizar personagem"
              className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
            >
              <SectionHeading
                icon={<Import size={16} aria-hidden />}
                title="Atualizar personagem"
                aside={
                  state.data?.lastImportAt != null ? (
                    <span className="text-xs text-[var(--faint)]">
                      Última: {formatImportDate(state.data.lastImportAt)}
                    </span>
                  ) : undefined
                }
              />
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Evoluiu no jogo? Gera um código novo no poe.ninja, cola aqui e o
                app lê seu personagem: nível, vida, resistências e nível das
                gemas. O ato e os passos marcados continuam exatamente como
                você deixou.
              </p>
              <label
                htmlFor="poe-code"
                className="mt-4 block text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase"
              >
                Código do poe.ninja
              </label>
              <textarea
                id="poe-code"
                rows={4}
                placeholder="Cola o código aqui"
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                {...FIELDS.importCharacterFromCode.code}
                className="mt-1.5 block w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 font-mono text-xs break-all placeholder:font-sans placeholder:text-sm placeholder:text-[var(--faint)]"
              />
              <button
                type="button"
                disabled={importMutation.isPending}
                onClick={submitImport}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-strong)] px-4 py-3 text-base font-bold text-[var(--on-accent)] shadow-[var(--shadow-card)] disabled:opacity-60"
              >
                <Import size={17} aria-hidden />
                {importMutation.isPending ? "Lendo seu personagem…" : "Importar personagem"}
              </button>
              {importError && (
                <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-medium text-[var(--danger)]">
                  <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
                  {importError}
                </p>
              )}
              {importSummary && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--done-soft)] px-3.5 py-2.5 text-sm font-medium">
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-[var(--done)]" aria-hidden />
                  {importSummary}
                </p>
              )}
            </section>

            {/* ── Reference details ──────────────────────────── */}
            <section aria-label="Detalhes da etapa" className="mt-5 space-y-3">
              <details className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
                <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-4 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                  <Gem size={17} className="text-[var(--accent)]" aria-hidden />
                  Gemas desta etapa
                  <ArrowRight
                    size={15}
                    className="ml-auto text-[var(--faint)] transition-transform group-open:rotate-90"
                    aria-hidden
                  />
                </summary>
                <ul className="space-y-3 border-t border-[var(--border)] px-5 py-4">
                  {stage.gems.map((g) => (
                    <li key={g.name}>
                      <p className="text-[15px] font-semibold">{g.name}</p>
                      {g.supports && (
                        <p className="mt-0.5 text-sm text-[var(--dim)]">
                          {g.supportsLabel ?? "Suportes"}: {g.supports}
                        </p>
                      )}
                      <p className="text-sm text-[var(--dim)]">{g.note}</p>
                    </li>
                  ))}
                </ul>
              </details>

              <details className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
                <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-4 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                  <Backpack size={17} className="text-[var(--accent)]" aria-hidden />
                  Prioridade de gear
                  <ArrowRight
                    size={15}
                    className="ml-auto text-[var(--faint)] transition-transform group-open:rotate-90"
                    aria-hidden
                  />
                </summary>
                <div className="border-t border-[var(--border)] px-5 py-4">
                  <ol className="space-y-2">
                    {stage.gear.map((item, i) => (
                      <li key={item} className="flex items-center gap-3 text-sm">
                        <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--surface-alt)] text-xs font-bold text-[var(--dim)]">
                          {i + 1}
                        </span>
                        {dynamicGear(item, character)}
                      </li>
                    ))}
                  </ol>
                  {stage.extra && (
                    <div className="mt-4 border-t border-[var(--border)] pt-4">
                      <p className="text-sm font-bold">{stage.extra.title}</p>
                      <p className="mt-2 rounded-lg bg-[var(--surface-sunken)] px-3 py-2.5 font-mono text-[13px] break-all">
                        {stage.extra.body}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyRegex(stage.extra!.body)}
                        className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold"
                      >
                        {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                        {copied ? "Copiado" : "Copiar regex"}
                      </button>
                    </div>
                  )}
                </div>
              </details>
            </section>
            </div>

            {/* ── Dicas de gameplay ──────────────────────────── */}
            {activeTab === "dicas" && (
              <section aria-label="Dicas de gameplay" className="mt-6">
                <SectionHeading
                  icon={<Lightbulb size={16} aria-hidden />}
                  title="Dicas que o jogo não conta"
                />
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--dim)]">
                  Coisas práticas que o jogo não explica na tela e que mudam a
                  campanha inteira quando você descobre. Curtas, uma por
                  cartão, para consultar em segundos.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {GAMEPLAY_TIPS.map((tip) => {
                    const Icon = TIP_ICONS[tip.key] ?? Lightbulb;
                    return (
                      <article
                        key={tip.key}
                        className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                            <Icon size={18} aria-hidden />
                          </span>
                          <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-[var(--dim)] uppercase">
                            {tip.category}
                          </span>
                        </div>
                        <h3 className="mt-3 text-[16px] leading-snug font-bold tracking-tight">
                          {tip.title}
                        </h3>
                        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--dim)]">
                          {tip.body}
                        </p>
                        <p className="mt-3.5 flex items-start gap-2 rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3 text-sm leading-relaxed">
                          <Target size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                          <span>
                            <span className="font-bold">Na prática: </span>
                            {tip.action}
                          </span>
                        </p>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ── Chefes finais de ato ───────────────────────── */}
            {activeTab === "chefes" && (
              <section aria-label="Chefes finais de ato" className="mt-6">
                <SectionHeading
                  icon={<Skull size={16} aria-hidden />}
                  title="Chefes finais de ato"
                />
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--dim)]">
                  Para cada chefe final: o dano principal, a resistência que
                  ajuda, a mecânica que mata e o que fazer na hora. O chefe
                  do seu ato atual vem destacado.
                </p>
                <div className="mt-4 space-y-4">
                  {ACT_BOSSES.map((boss) => {
                    const isCurrent = boss.stageId === (state.data?.stage ?? "act1");
                    return (
                      <article
                        key={boss.key}
                        className={`overflow-hidden rounded-2xl border bg-[var(--surface)] shadow-[var(--shadow-card)] ${
                          isCurrent
                            ? "border-[var(--accent)] ring-1 ring-[var(--ring)]"
                            : "border-[var(--border)]"
                        }`}
                      >
                        <div className="p-5 sm:p-6">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase">
                              {boss.actLabel} · nível {boss.areaLevel}
                            </span>
                            <span className="text-xs font-medium text-[var(--faint)]">
                              {boss.area}
                            </span>
                            {isCurrent && (
                              <span className="ml-auto rounded-full bg-[var(--accent-strong)] px-2.5 py-1 text-[11px] font-bold text-[var(--on-accent)]">
                                Seu chefe final deste ato
                              </span>
                            )}
                          </div>
                          <h3 className="font-display mt-3 text-[22px] leading-tight font-bold tracking-tight">
                            {boss.name}
                          </h3>

                          <dl className="mt-4 grid gap-2.5 sm:grid-cols-2">
                            <div className="rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3">
                              <dt className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-[var(--faint)] uppercase">
                                <Swords size={13} aria-hidden />
                                Dano principal
                              </dt>
                              <dd className="mt-1 text-[15px] font-bold">{boss.damage}</dd>
                            </div>
                            <div className="rounded-xl bg-[var(--surface-sunken)] px-3.5 py-3">
                              <dt className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-[var(--faint)] uppercase">
                                <Shield size={13} aria-hidden />
                                Resistência que ajuda
                              </dt>
                              <dd className="mt-1 text-[15px] font-bold">{boss.resistanceHelp}</dd>
                            </div>
                          </dl>
                          <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
                            {boss.resistanceDetail}
                          </p>

                          {isCurrent && character && (
                            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-[var(--surface-alt)] px-3.5 py-2.5 text-sm">
                              <span className="font-bold">Suas resistências hoje:</span>
                              {resistances.map(([label, value]) => (
                                <span
                                  key={label}
                                  className={`tnum font-semibold ${value < 0 ? "text-[var(--danger)]" : ""}`}
                                >
                                  {label} {value}%
                                </span>
                              ))}
                            </p>
                          )}

                          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--danger-soft)] px-3.5 py-3">
                            <Skull size={16} className="mt-0.5 shrink-0 text-[var(--danger)]" aria-hidden />
                            <p className="text-sm leading-relaxed">
                              <span className="block text-[11px] font-bold tracking-[0.12em] text-[var(--danger)] uppercase">
                                A mecânica que mata
                              </span>
                              <span className="font-bold">{boss.killerMechanic}. </span>
                              {boss.killerDetail}
                            </p>
                          </div>

                          <p className="mt-4 text-[11px] font-bold tracking-[0.12em] text-[var(--faint)] uppercase">
                            O que fazer na hora
                          </p>
                          <ul className="mt-2 space-y-2">
                            {boss.whatToDo.map((item) => (
                              <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
                                <CircleCheck size={15} className="mt-0.5 shrink-0 text-[var(--done)]" aria-hidden />
                                {dynamicGear(item, character)}
                              </li>
                            ))}
                          </ul>

                          <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--gold-soft)] px-3.5 py-3 text-sm leading-relaxed">
                            <Sparkles size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
                            <span>
                              <span className="font-bold">Antes da luta: </span>
                              {boss.prep}
                            </span>
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
                  Danos, fases e áreas dos chefes finais de ato, com nomes e
                  lugares na localização oficial em português do jogo. Confira
                  no jogo se algo mudar com atualizações da liga.
                </p>
              </section>
            )}

            {/* ── Footer ─────────────────────────────────────── */}
            <footer className="mt-10 border-t border-[var(--border)] pt-5">
              <p className="text-xs leading-relaxed text-[var(--dim)]">
                Guia do Dutchis montado a partir da conversa de build: Assassino
                de duas adagas, veneno e Escuridão, sem armadilhas. Nomes de
                habilidades, suportes e lugares na localização oficial em
                português do jogo. O ato e os passos marcados são sempre seus:
                importar o personagem nunca muda os dois.
              </p>
              {confirmReset ? (
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-3">
                  <p className="text-sm font-medium">Desmarcar todos os passos?</p>
                  <button
                    type="button"
                    onClick={() => resetMutation.mutate()}
                    className="rounded-lg bg-red-700 px-3.5 py-2 text-sm font-bold text-white"
                  >
                    Sim, reiniciar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-[var(--dim)] underline underline-offset-2"
                >
                  <RotateCcw size={14} aria-hidden />
                  Reiniciar progresso (nova liga ou novo personagem)
                </button>
              )}
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
