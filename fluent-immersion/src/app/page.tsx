/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { learningPath, type Lesson, type Level } from "../data/learningPath";
import { usePersistentState } from "../hooks/usePersistentState";

type LessonStatus = "todo" | "in-progress" | "done";

const statusConfig: Record<
  LessonStatus,
  { label: string; color: string; bg: string; description: string }
> = {
  todo: {
    label: "Planejar",
    color: "text-slate-300",
    bg: "hover:bg-slate-800/70",
    description: "Ainda não iniciado",
  },
  "in-progress": {
    label: "Estudando",
    color: "text-sky-300",
    bg: "bg-sky-500/10 hover:bg-sky-500/20",
    description: "Em andamento",
  },
  done: {
    label: "Concluído",
    color: "text-emerald-300",
    bg: "bg-emerald-500/15 hover:bg-emerald-500/25",
    description: "Finalizado",
  },
};

const defaultProgressState = learningPath.reduce<Record<string, LessonStatus>>((acc, level) => {
  level.lessons.forEach((lesson) => {
    acc[lesson.id] = "todo";
  });
  return acc;
}, {});

const focusAreas = [
  {
    id: "fluency",
    title: "Imersão falada",
    description: "Pratique 5 minutos de shadowing com diálogos rápidos guiados por Marcelo.",
  },
  {
    id: "grammar",
    title: "Refino gramatical",
    description: "Revisite 3 estruturas-chave e produza frases próprias em voz alta.",
  },
  {
    id: "vocab",
    title: "Vocabulário ativo",
    description: "Traga 10 palavras novas para o seu caderno digital e use-as em uma pergunta.",
  },
];

function calculateLevelMetrics(level: Level, progress: Record<string, LessonStatus>) {
  const totalLessons = level.lessons.length;
  const completed = level.lessons.filter((lesson) => progress[lesson.id] === "done").length;
  const inProgress = level.lessons.filter((lesson) => progress[lesson.id] === "in-progress").length;
  const totalMinutes = level.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);
  const spentMinutes = level.lessons
    .filter((lesson) => progress[lesson.id] === "done")
    .reduce((sum, lesson) => sum + lesson.durationMinutes, 0);

  return {
    completionRate: totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100),
    completed,
    inProgress,
    totalLessons,
    totalMinutes,
    spentMinutes,
  };
}

function overallSnapshot(progress: Record<string, LessonStatus>) {
  const lessons = learningPath.flatMap((level) => level.lessons);
  const total = lessons.length;
  const completed = lessons.filter((lesson) => progress[lesson.id] === "done").length;
  const inProgress = lessons.filter((lesson) => progress[lesson.id] === "in-progress").length;
  const minutesTotal = lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);
  const minutesDone = lessons
    .filter((lesson) => progress[lesson.id] === "done")
    .reduce((sum, lesson) => sum + lesson.durationMinutes, 0);

  return {
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    completed,
    inProgress,
    total,
    minutesDone,
    minutesTotal,
  };
}

function StatusPill({ status }: { status: LessonStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide ${config.color}`}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}

function LessonCard({
  lesson,
  status,
  onStatusChange,
}: {
  lesson: Lesson;
  status: LessonStatus;
  onStatusChange: (next: LessonStatus) => void;
}) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-sky-400/60 hover:bg-white/8">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">{lesson.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{lesson.description}</p>
          </div>
          <StatusPill status={status} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
          <span className="rounded-full border border-white/10 px-3 py-1 uppercase tracking-wide text-slate-200">
            {lesson.focus}
          </span>
          <span className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1">
            <span className="inline-block h-2 w-2 rounded-full bg-sky-300" />
            {lesson.durationMinutes} min guiados
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onStatusChange("todo")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              status === "todo"
                ? "border border-white/20 bg-white/10 text-white"
                : "border border-transparent bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            Planejar
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("in-progress")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              status === "in-progress"
                ? "border border-sky-400/60 bg-sky-500/20 text-sky-100"
                : "border border-transparent bg-sky-500/10 text-sky-200 hover:bg-sky-500/15"
            }`}
          >
            Estudando
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("done")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              status === "done"
                ? "border border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                : "border border-transparent bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15"
            }`}
          >
            Concluído
          </button>
        </div>
        <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Recursos recomendados</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {lesson.resources.map((resource) => (
              <li key={resource.url}>
                <Link
                  href={resource.url}
                  className="inline-flex items-center gap-2 text-sky-200 underline-offset-4 transition hover:text-sky-100 hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span aria-hidden>↗</span>
                  {resource.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [progress, setProgress] = usePersistentState<Record<string, LessonStatus>>(
    "fi-progress",
    defaultProgressState,
  );
  const [activeLevelId, setActiveLevelId] = usePersistentState<string>("fi-active-level", learningPath[0].id);
  const [focusId, setFocusId] = usePersistentState<string>("fi-focus", focusAreas[0].id);

  const activeLevel = useMemo(
    () => learningPath.find((level) => level.id === activeLevelId) ?? learningPath[0],
    [activeLevelId],
  );

  const activeMetrics = useMemo(() => calculateLevelMetrics(activeLevel, progress), [activeLevel, progress]);
  const snapshot = useMemo(() => overallSnapshot(progress), [progress]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden pb-24">
      <span className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/40 blur-3xl" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-12 md:pt-16">
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-white/10 via-white/5 to-transparent p-8 shadow-lg shadow-sky-950/40 md:p-12">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.35),_transparent_60%)]" />
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-slate-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200">
                Fluent Immersion
              </div>
              <h1 className="text-3xl font-semibold leading-tight text-white md:text-4xl">
                Sua jornada completa de inglês A1 → C2 guiada por Teacher Marcelo
              </h1>
              <p className="max-w-2xl text-base text-slate-200 md:text-lg">
                Organize estudos, acompanhe o progresso em tempo real e receba micro intervenções personalizadas
                para dominar todas as habilidades com fluidez e confiança.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveLevelId(activeLevel.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/70 bg-sky-500/20 px-6 py-2 text-sm font-semibold text-sky-50 transition hover:bg-sky-500/30"
                >
                  Continuar {activeLevel.name}
                  <span aria-hidden>→</span>
                </button>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3">
                  <img
                    src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=facearea&w=80&h=80&q=80"
                    alt="Teacher Marcelo"
                    className="h-10 w-10 rounded-full border border-white/40 object-cover"
                  />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-300">Mentor exclusivo</p>
                    <p className="text-sm font-semibold text-white">Teacher Marcelo</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950/60 p-6">
              <p className="text-xs uppercase tracking-wide text-slate-400">Progresso global</p>
              <h2 className="mt-3 text-4xl font-semibold text-white">{snapshot.completionRate}%</h2>
              <p className="mt-1 text-sm text-slate-200">
                {snapshot.completed} lições concluídas · {snapshot.inProgress} em andamento · {snapshot.total} no total
              </p>
              <div className="mt-6 h-2 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-sky-500 to-emerald-400 transition-all"
                  style={{ width: `${snapshot.completionRate}%` }}
                />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-slate-200">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Minutos dedicados</p>
                  <p className="mt-1 text-lg font-semibold text-white">{snapshot.minutesDone}</p>
                  <span className="text-xs text-slate-400">de {snapshot.minutesTotal} planejados</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Trilhas ativas</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {learningPath.filter((level) => calculateLevelMetrics(level, progress).inProgress > 0).length || 1}
                  </p>
                  <span className="text-xs text-slate-400">de 6 níveis</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          {focusAreas.map((focus) => {
            const isActive = focusId === focus.id;
            return (
              <button
                key={focus.id}
                type="button"
                onClick={() => setFocusId(focus.id)}
                className={`relative h-full rounded-3xl border border-white/10 p-6 text-left transition hover:-translate-y-1 hover:border-sky-400/60 hover:bg-white/8 ${
                  isActive ? "bg-sky-500/15" : "bg-white/5"
                }`}
              >
                <span className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-white/10 via-transparent to-transparent" />
                <p className="text-xs uppercase tracking-wide text-slate-300">Focus de hoje</p>
                <h3 className="mt-2 text-lg font-semibold text-white">{focus.title}</h3>
                <p className="mt-2 text-sm text-slate-200">{focus.description}</p>
                <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-sky-200">
                  {isActive ? "Ativo" : "Selecionar"} <span aria-hidden>→</span>
                </div>
              </button>
            );
          })}
        </section>

        <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 md:grid-cols-[280px_1fr] md:p-10">
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Linha de aprendizagem</p>
              <h2 className="text-2xl font-semibold text-white">6 níveis do zero à fluência</h2>
              <p className="mt-2 text-sm text-slate-200">
                Navegue entre os níveis A1 → C2, veja metas, resultados esperados e ative a trilha ideal com um clique.
              </p>
            </div>
            <ul className="space-y-3">
              {learningPath.map((level) => {
                const metrics = calculateLevelMetrics(level, progress);
                const isCurrent = level.id === activeLevel.id;
                return (
                  <li key={level.id}>
                    <button
                      type="button"
                      onClick={() => setActiveLevelId(level.id)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                        isCurrent
                          ? "border-sky-400/70 bg-sky-500/20 text-white shadow-lg shadow-sky-950/40"
                          : "border-white/10 bg-slate-950/50 text-slate-200 hover:bg-slate-900/70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{level.name}</span>
                        <span className="text-xs text-slate-300">{metrics.completionRate}%</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                          style={{ width: `${metrics.completionRate}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-slate-300">
                        {metrics.completed} de {metrics.totalLessons} lições · {metrics.totalMinutes} min
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-8 rounded-3xl border border-white/10 bg-slate-950/60 p-6 md:p-8">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Metas do nível</p>
              <h2 className="text-xl font-semibold text-white">{activeLevel.name}</h2>
              <p className="mt-2 text-sm text-slate-200">{activeLevel.overview}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-200">
                {activeLevel.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3">
                    <span className="mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-emerald-400" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-400">Ritmo sugerido</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {(activeMetrics.totalMinutes / activeMetrics.totalLessons).toFixed(0)} min · 3x semana
                </p>
                <p className="mt-1 text-xs text-slate-300">Mini blocos com feedback assíncrono do Marcelo.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-400">Estado atual</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {activeMetrics.completed} concluídas · {activeMetrics.inProgress} estudando
                </p>
                <p className="mt-1 text-xs text-slate-300">Continue avançando para liberar o próximo desafio.</p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {activeLevel.lessons.map((lesson) => (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  status={progress[lesson.id] ?? "todo"}
                  onStatusChange={(next) =>
                    setProgress((prev) => ({
                      ...prev,
                      [lesson.id]: next,
                    }))
                  }
                />
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 md:grid-cols-3 md:p-10">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">Check-in de fluência</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Envie um áudio para Marcelo</h3>
            <p className="mt-2 text-sm text-slate-200">
              Grave 60 segundos sobre suas últimas conquistas em inglês. Receba retorno com pointers de pronúncia e vocabulário.
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
            >
              Enviar áudio agora
            </button>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">Trilha complementar</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Lab de cultura & séries</h3>
            <p className="mt-2 text-sm text-slate-200">
              Receba semanalmente seleções de clipes com roteiros anotados, quizzes e desafios de fala para ampliar repertório.
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Assinar gratuitamente
            </button>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">Trilha social</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Café com Marcelo</h3>
            <p className="mt-2 text-sm text-slate-200">
              Lives quinzenais com feedback coletivo e simulações de situações reais para destravar a conversação.
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-sky-400/70 bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-100 transition hover:bg-sky-500/30"
            >
              Reservar próxima sessão
            </button>
          </div>
        </section>

        <footer className="pb-10 text-center text-xs text-slate-400">
          Fluent Immersion · Construído para acelerar sua fluência com apoio contínuo do Teacher Marcelo.
        </footer>
      </main>
    </div>
  );
}
