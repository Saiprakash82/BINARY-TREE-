import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  buildSimulation,
  PHASE_LABELS,
  PHASE_TABS,
  PRESETS,
} from './simulator/engine';
import type { MessageToken, Phase, SimulationData } from './simulator/types';
import { TreeCanvas } from './components/TreeCanvas';
import { StateInspector } from './components/StateInspector';

const INITIAL_INORDER = 'DBEAFC';
const INITIAL_PREORDER = 'ABDECF';

const SPEED_OPTIONS = [
  { label: '0.5×', ms: 1600 },
  { label: '1×', ms: 900 },
  { label: '2×', ms: 420 },
] as const;

function renderToken(token: MessageToken, index: number) {
  switch (token.kind) {
    case 'code':
      return (
        <code
          key={index}
          className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[13px] font-medium text-sky-300"
        >
          {token.text}
        </code>
      );
    case 'amber':
      return (
        <span key={index} className="font-mono font-semibold text-amber-400">
          {token.text}
        </span>
      );
    case 'sky':
      return (
        <span key={index} className="font-mono font-semibold text-sky-400">
          {token.text}
        </span>
      );
    case 'emerald':
      return (
        <span key={index} className="font-mono font-semibold text-emerald-400">
          {token.text}
        </span>
      );
    case 'violet':
      return (
        <span key={index} className="font-mono font-semibold text-purple-400">
          {token.text}
        </span>
      );
    default:
      return <span key={index}>{token.text}</span>;
  }
}

export default function App() {
  const initialSim = useMemo(() => {
    const res = buildSimulation(INITIAL_INORDER, INITIAL_PREORDER);
    if (!res.ok) {
      throw new Error(res.error);
    }
    return res.data;
  }, []);

  const [inorderInput, setInorderInput] = useState(INITIAL_INORDER);
  const [preorderInput, setPreorderInput] = useState(INITIAL_PREORDER);
  const [sim, setSim] = useState<SimulationData>(initialSim);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(900);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const totalSteps = sim.steps.length;
  const currentStep = sim.steps[Math.min(stepIndex, totalSteps - 1)];
  const isFinalStep = stepIndex === totalSteps - 1;

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const goToStep = useCallback(
    (target: number) => {
      setStepIndex(Math.max(0, Math.min(totalSteps - 1, target)));
    },
    [totalSteps],
  );

  const loadSequences = useCallback((inStr: string, preStr: string) => {
    setIsPlaying(false);
    const result = buildSimulation(inStr, preStr);
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setErrorMsg('');
    setSim(result.data);
    setStepIndex(0);
  }, []);

  const handleLoadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadSequences(inorderInput, preorderInput);
  };

  const handleSelectPreset = (inStr: string, preStr: string) => {
    setInorderInput(inStr);
    setPreorderInput(preStr);
    loadSequences(inStr, preStr);
  };

  const handleJumpPhase = useCallback(
    (phase: Phase) => {
      stopPlayback();
      goToStep(sim.phaseStarts[phase]);
    },
    [goToStep, sim.phaseStarts, stopPlayback],
  );

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (prev) return false;
      if (stepIndex >= totalSteps - 1) {
        setStepIndex(0);
      }
      return true;
    });
  }, [stepIndex, totalSteps]);

  // Playback interval
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speedMs, totalSteps]);

  // Keyboard shortcuts when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopPlayback();
        goToStep(stepIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopPlayback();
        goToStep(stepIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'Home') {
        e.preventDefault();
        stopPlayback();
        goToStep(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        stopPlayback();
        goToStep(totalSteps - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToStep, handleTogglePlay, stepIndex, stopPlayback, totalSteps]);

  const phase2Pct = totalSteps > 1 ? (sim.phaseStarts[2] / (totalSteps - 1)) * 100 : 0;
  const phase3Pct = totalSteps > 1 ? (sim.phaseStarts[3] / (totalSteps - 1)) * 100 : 0;

  const activePresetId = PRESETS.find(
    (p) => p.inorder === sim.inorder && p.preorder === sim.preorder,
  )?.id;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      {/* Top Bar: strict 3-zone contract */}
      <header className="border-b border-slate-800/90 bg-[#0B1120]/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <h1 className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-100 sm:text-lg">
            Binary Tree Simulator
          </h1>

          <nav
            aria-label="Simulation phases"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            {PHASE_TABS.map((tab) => {
              const isCurrent = currentStep.ph === tab.phase;
              return (
                <button
                  key={tab.phase}
                  type="button"
                  onClick={() => handleJumpPhase(tab.phase)}
                  className={`relative shrink-0 whitespace-nowrap py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 ${
                    isCurrent
                      ? 'text-sky-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.shortLabel}
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-sky-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                goToStep(0);
              }}
              disabled={stepIndex === 0 && !isPlaying}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {/* Sequence Input & Preset Bar */}
        <section
          aria-label="Sequence inputs"
          className="mb-5 rounded-xl border border-slate-800 bg-[#111827] p-4"
        >
          <form
            onSubmit={handleLoadSubmit}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400">
                <span>Inorder sequence</span>
                <input
                  type="text"
                  value={inorderInput}
                  onChange={(e) => setInorderInput(e.target.value)}
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={12}
                  aria-label="Inorder traversal sequence"
                  className="h-10 w-44 rounded-lg border border-slate-700 bg-[#0B1120] px-3 font-mono text-sm font-semibold tracking-[0.14em] text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400">
                <span>Preorder sequence</span>
                <input
                  type="text"
                  value={preorderInput}
                  onChange={(e) => setPreorderInput(e.target.value)}
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={12}
                  aria-label="Preorder traversal sequence"
                  className="h-10 w-44 rounded-lg border border-slate-700 bg-[#0B1120] px-3 font-mono text-sm font-semibold tracking-[0.14em] text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
              </label>

              <button
                type="submit"
                className="h-10 shrink-0 whitespace-nowrap rounded-lg bg-sky-400 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                Load / Rebuild
              </button>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Examples:</span>
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B1120] p-1">
                {PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.inorder, preset.preorder)}
                      className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                        isSelected
                          ? 'bg-slate-800 text-sky-300'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-lg border border-red-500/50 bg-red-950/40 px-3.5 py-2.5 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <div>
                <span className="font-semibold text-red-300">Invalid input: </span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}
        </section>

        {/* Two-Zone Sandbox Layout */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]">
          {/* Left Zone: Interactive Stage */}
          <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-800 bg-[#111827] p-5">
            {/* Phase Segmented Control + Unboxed Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Simulation phases"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B1120] p-1"
              >
                {PHASE_TABS.map((tab) => {
                  const isActive = currentStep.ph === tab.phase;
                  return (
                    <button
                      key={tab.phase}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleJumpPhase(tab.phase)}
                      className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                        isActive
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                <span className="font-medium text-purple-300">
                  {PHASE_LABELS[currentStep.ph]}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>
                  {sim.inorder.length} {sim.inorder.length === 1 ? 'node' : 'nodes'}
                </span>
              </div>
            </div>

            {/* Step Narration Callout (clean hairline border, no border-l-4) */}
            <div
              aria-live="polite"
              className="min-h-[64px] rounded-lg border border-amber-500/25 bg-[#0B1120] px-4 py-3 text-sm leading-relaxed text-slate-200"
            >
              <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-amber-400/90 tabular-nums">
                <span>Step {stepIndex + 1}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-400">
                  {currentStep.ph === 1
                    ? 'Recursive Tree Construction'
                    : currentStep.ph === 2
                      ? 'Recursive Postorder Traversal'
                      : 'Breadth-First Queue Traversal'}
                </span>
              </div>
              <p>{currentStep.tokens.map((tok, i) => renderToken(tok, i))}</p>
            </div>

            {/* SVG Tree Canvas */}
            <TreeCanvas
              step={currentStep}
              root={sim.root}
              parents={sim.parents}
              positions={sim.positions}
              nodeCount={sim.inorder.length}
            />

            {/* Step Timeline Scrubber */}
            <div className="pt-1">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, totalSteps - 1)}
                  value={stepIndex}
                  onChange={(e) => {
                    stopPlayback();
                    goToStep(Number(e.target.value));
                  }}
                  aria-label="Simulation step timeline"
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-sky-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                />
              </div>
              <svg
                viewBox="0 0 100 3"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-slate-800/70"
              >
                <rect x="0" y="0" width={phase2Pct} height="3" fill="#38BDF8" fillOpacity="0.45" />
                <rect
                  x={phase2Pct}
                  y="0"
                  width={Math.max(0, phase3Pct - phase2Pct)}
                  height="3"
                  fill="#A855F7"
                  fillOpacity="0.5"
                />
                <rect
                  x={phase3Pct}
                  y="0"
                  width={Math.max(0, 100 - phase3Pct)}
                  height="3"
                  fill="#22C55E"
                  fillOpacity="0.45"
                />
              </svg>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleJumpPhase(1)}
                    className="transition-colors hover:text-sky-400"
                  >
                    1. Build (step {sim.phaseStarts[1] + 1})
                  </button>
                  <span aria-hidden="true" className="text-slate-700">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => handleJumpPhase(2)}
                    className="transition-colors hover:text-purple-400"
                  >
                    2. Postorder (step {sim.phaseStarts[2] + 1})
                  </button>
                  <span aria-hidden="true" className="text-slate-700">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => handleJumpPhase(3)}
                    className="transition-colors hover:text-emerald-400"
                  >
                    3. Level Order (step {sim.phaseStarts[3] + 1})
                  </button>
                </div>
                <span className="hidden text-slate-600 sm:inline">
                  Keys: ←/→ step · Space play
                </span>
              </div>
            </div>

            {/* Playback Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    goToStep(stepIndex - 1);
                  }}
                  disabled={stepIndex === 0}
                  className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-sky-400 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex h-10 min-w-[96px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-400 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    goToStep(stepIndex + 1);
                  }}
                  disabled={isFinalStep}
                  className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-sky-400 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    goToStep(0);
                  }}
                  disabled={stepIndex === 0}
                  className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 text-sm font-semibold text-slate-300 transition-colors hover:border-sky-400 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Speed Selector */}
                <div
                  role="group"
                  aria-label="Playback speed"
                  className="flex items-center gap-0.5 rounded-lg bg-[#0B1120] p-1"
                >
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSpeedMs(opt.ms)}
                      className={`h-8 shrink-0 whitespace-nowrap rounded-md px-2.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                        speedMs === opt.ms
                          ? 'bg-slate-800 text-sky-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <span className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold tabular-nums text-slate-400">
                  Step {stepIndex + 1} / {totalSteps}
                </span>
              </div>
            </div>
          </section>

          {/* Right Zone: State & Data Structure Inspector */}
          <StateInspector
            step={currentStep}
            inorder={sim.inorder}
            preorder={sim.preorder}
            isFinalStep={isFinalStep}
          />
        </div>
      </main>
    </div>
  );
}
