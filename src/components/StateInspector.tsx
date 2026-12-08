import { Check } from 'lucide-react';
import type { SimStep } from '../simulator/types';

interface StateInspectorProps {
  step: SimStep;
  inorder: string;
  preorder: string;
  isFinalStep: boolean;
}

export function StateInspector({
  step,
  inorder,
  preorder,
  isFinalStep,
}: StateInspectorProps) {
  const fmt = (val: number | null) => (val === null ? '—' : String(val));

  const registers = [
    { label: 'preIndex', value: String(step.pi), active: step.ph === 1 },
    { label: 'start', value: fmt(step.s), active: step.s !== null },
    { label: 'end', value: fmt(step.e), active: step.e !== null },
    { label: 'pos', value: fmt(step.pos), active: step.pos !== null, accent: 'amber' as const },
  ];

  const stackReversed = [...step.stack].reverse();

  return (
    <aside className="flex min-w-0 flex-col gap-5 rounded-xl border border-slate-800 bg-[#111827] p-5">
      {/* Registers */}
      <div>
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-xs font-semibold text-slate-400">State Registers</h2>
          <span className="text-xs text-slate-500">Current frame indices</span>
        </div>
        <div className="grid grid-cols-4 gap-2.5 font-mono tabular-nums">
          {registers.map((reg) => (
            <div
              key={reg.label}
              className={`rounded-lg border px-2.5 py-2 text-center transition-colors duration-150 ${
                reg.accent === 'amber' && reg.active
                  ? 'border-amber-500/50 bg-amber-500/10'
                  : reg.active
                    ? 'border-slate-700 bg-[#0B1120]'
                    : 'border-slate-800/80 bg-[#0B1120]/60'
              }`}
            >
              <div className="text-[11px] text-slate-400">{reg.label}</div>
              <div
                className={`mt-0.5 text-lg font-semibold ${
                  reg.accent === 'amber' && reg.active
                    ? 'text-amber-400'
                    : reg.active
                      ? 'text-sky-400'
                      : 'text-slate-500'
                }`}
              >
                {reg.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* inorder[] array */}
      <div className="border-t border-slate-800/80 pt-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold text-slate-300">inorder[]</h3>
          <span className="text-[11px] text-slate-500">
            {step.s !== null && step.e !== null
              ? step.s <= step.e
                ? `Active slice [${step.s}..${step.e}]`
                : `Empty slice (${step.s} > ${step.e})`
              : 'Subtree partition reference'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono tabular-nums">
          {[...inorder].map((char, idx) => {
            const inRange =
              step.s !== null && step.e !== null && step.s <= step.e && idx >= step.s && idx <= step.e;
            const isPivot = step.pos === idx;

            let cellStyle = 'border-slate-800 bg-[#0B1120] text-slate-300';
            let charStyle = 'text-slate-200';
            if (inRange) {
              cellStyle = 'border-sky-500/60 bg-sky-950/50 text-sky-300';
              charStyle = 'text-sky-300';
            }
            if (isPivot) {
              cellStyle = 'border-amber-400 bg-amber-950/60 text-amber-300';
              charStyle = 'text-amber-300';
            }

            const marker = isPivot
              ? 'pos'
              : step.s === idx && step.e === idx
                ? 's,e'
                : step.s === idx
                  ? 's'
                  : step.e === idx
                    ? 'e'
                    : null;

            return (
              <div
                key={`in-${idx}-${char}`}
                className={`flex w-10 flex-col items-center rounded-lg border py-1.5 transition-colors duration-150 ${cellStyle}`}
              >
                <span className="text-[10px] leading-none text-slate-500">{idx}</span>
                <span className={`mt-1 text-base font-semibold leading-none ${charStyle}`}>
                  {char}
                </span>
                <span
                  className={`mt-1 h-3 text-[9px] font-medium leading-none ${
                    isPivot ? 'text-amber-400' : marker ? 'text-sky-400' : 'text-transparent'
                  }`}
                >
                  {marker ?? '·'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* preorder[] array */}
      <div className="border-t border-slate-800/80 pt-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-mono text-xs font-semibold text-slate-300">preorder[]</h3>
          <span className="text-[11px] text-slate-500">
            {step.ph === 1
              ? step.pi < preorder.length
                ? `Next root at index ${step.pi}`
                : 'All nodes consumed'
              : 'All nodes allocated'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono tabular-nums">
          {[...preorder].map((char, idx) => {
            const isConsumed = step.ph !== 1 || idx < step.pi;
            const isCurrent = step.ph === 1 && idx === step.pi;

            let cellStyle = 'border-slate-800 bg-[#0B1120] text-slate-300';
            let charStyle = 'text-slate-200';
            if (isConsumed) {
              cellStyle = 'border-emerald-500/45 bg-emerald-950/35 text-emerald-300';
              charStyle = 'text-emerald-300';
            } else if (isCurrent) {
              cellStyle = 'border-amber-400 bg-amber-950/60 text-amber-300';
              charStyle = 'text-amber-300';
            }

            return (
              <div
                key={`pre-${idx}-${char}`}
                className={`flex w-10 flex-col items-center rounded-lg border py-1.5 transition-colors duration-150 ${cellStyle}`}
              >
                <span className="text-[10px] leading-none text-slate-500">{idx}</span>
                <span className={`mt-1 text-base font-semibold leading-none ${charStyle}`}>
                  {char}
                </span>
                <span
                  className={`mt-1 h-3 text-[9px] font-medium leading-none ${
                    isCurrent
                      ? 'text-amber-400'
                      : isConsumed
                        ? 'text-emerald-500/80'
                        : 'text-transparent'
                  }`}
                >
                  {isCurrent ? 'pi' : isConsumed ? 'done' : '·'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Call Stack or FIFO Queue */}
      <div className="border-t border-slate-800/80 pt-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-300">
            {step.showQ
              ? `FIFO Queue · front = ${step.front}, rear = ${step.rear}`
              : step.ph === 1
                ? 'Call Stack · buildTree'
                : 'Call Stack · postorder'}
          </h3>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {step.showQ
              ? `${Math.max(0, step.rear - step.front)} queued`
              : `${step.stack.length} ${step.stack.length === 1 ? 'frame' : 'frames'}`}
          </span>
        </div>

        <div className="thin-scroll max-h-44 min-h-[78px] overflow-y-auto rounded-lg border border-slate-800 bg-[#0B1120] p-2.5 font-mono">
          {step.showQ ? (
            <div>
              {step.q.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 tabular-nums">
                  {step.q.map((char, idx) => {
                    const isDequeued = idx < step.front;
                    const isFront = idx === step.front;
                    const isRearTail = idx === step.rear - 1;
                    const ptrLabel =
                      isFront && isRearTail
                        ? 'f,r-1'
                        : isFront
                          ? 'front'
                          : isRearTail
                            ? 'rear-1'
                            : String(idx);

                    return (
                      <div
                        key={`q-${idx}-${char}`}
                        className={`flex min-w-[44px] flex-col items-center rounded-md border px-1.5 py-1.5 ${
                          isDequeued
                            ? 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-45'
                            : isFront
                              ? 'border-amber-400 bg-amber-950/60 text-amber-300'
                              : 'border-sky-500/50 bg-sky-950/40 text-sky-300'
                        }`}
                      >
                        <span className="text-[10px] leading-none opacity-80">{ptrLabel}</span>
                        <span className="mt-1 text-sm font-semibold leading-none">{char}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="font-sans text-xs text-slate-500">Queue is empty.</p>
              )}
              <p className="mt-2 font-sans text-[11px] text-slate-500">
                Dimmed cells are already dequeued. Next enqueue writes to index {step.rear}.
              </p>
            </div>
          ) : stackReversed.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {stackReversed.map((frame, i) => {
                const isTop = i === 0;
                return (
                  <div
                    key={`${frame}-${stackReversed.length - i}`}
                    className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
                      isTop
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                        : 'border-slate-800 bg-[#111827] text-slate-300'
                    }`}
                  >
                    <span className="truncate">{frame}</span>
                    {isTop && (
                      <span className="shrink-0 font-sans text-[10px] font-medium text-amber-400">
                        active
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-2 font-sans text-xs text-slate-500">(stack empty)</p>
          )}
        </div>
      </div>

      {/* stdout */}
      <div className="border-t border-slate-800/80 pt-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="font-mono text-xs font-semibold text-slate-300">stdout</h3>
          <span className="text-[11px] text-slate-500">Current phase print stream</span>
        </div>
        <div className="flex min-h-[42px] items-center rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-base">
          <span className="mr-2 select-none text-slate-500">$</span>
          <span className="tracking-[0.22em] text-emerald-400">
            {step.out || <span className="tracking-normal text-xs text-slate-600">(no output yet)</span>}
          </span>
        </div>
      </div>

      {/* Traversal Sequences */}
      <div className="border-t border-slate-800/80 pt-4">
        <h3 className="mb-2.5 text-xs font-semibold text-slate-300">Traversal Sequences</h3>
        <div className="rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2">
          {[
            { label: 'Inorder (input)', value: [...inorder].join(' '), color: 'text-slate-300' },
            { label: 'Preorder (input)', value: [...preorder].join(' '), color: 'text-sky-400' },
            {
              label: 'Postorder',
              value: step.po ? [...step.po].join(' ') : '—',
              color: step.po ? 'text-emerald-400' : 'text-slate-600',
            },
            {
              label: 'Level order',
              value: step.lo ? [...step.lo].join(' ') : '—',
              color: step.lo ? 'text-emerald-400' : 'text-slate-600',
            },
          ].map((row, idx, arr) => (
            <div
              key={row.label}
              className={`flex items-baseline gap-3 py-2 ${
                idx < arr.length - 1 ? 'border-b border-dashed border-slate-800' : ''
              }`}
            >
              <span className="w-28 shrink-0 text-xs text-slate-400">{row.label}</span>
              <span
                className={`break-all font-mono text-sm font-semibold tracking-[0.16em] ${row.color}`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {isFinalStep && (
          <div
            role="status"
            className="mt-3 rounded-lg border border-emerald-500/50 bg-emerald-950/35 px-3.5 py-3 text-emerald-300"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Simulation Complete — Final Output</span>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
              <div>
                <span className="text-emerald-200/70">Postorder: </span>
                <span className="font-mono font-semibold tracking-[0.18em] text-emerald-300">
                  {step.po}
                </span>
              </div>
              <div>
                <span className="text-emerald-200/70">Level order: </span>
                <span className="font-mono font-semibold tracking-[0.18em] text-emerald-300">
                  {step.lo}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
