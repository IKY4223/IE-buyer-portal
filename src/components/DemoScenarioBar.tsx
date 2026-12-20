import { Layers, Moon, RotateCcw, Sun } from 'lucide-react';
import type { DemoScenarioId, ScenarioState } from '../types/order';

interface DemoScenarioBarProps {
  scenarios: Record<DemoScenarioId, ScenarioState>;
  scenarioOrder: readonly DemoScenarioId[];
  activeScenarioId: DemoScenarioId;
  onSelectScenario: (id: DemoScenarioId) => void;
  onReset: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function DemoScenarioBar({
  scenarios,
  scenarioOrder,
  activeScenarioId,
  onSelectScenario,
  onReset,
  theme,
  onToggleTheme,
}: DemoScenarioBarProps) {
  const activeScenario = scenarios[activeScenarioId];

  return (
    <div className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-sm min-w-0">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/80 dark:text-amber-200">
              <Layers className="h-3.5 w-3.5" />
              Демо-режим
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              {activeScenario.description}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Включить светлую тему'
                : 'Включить тёмную тему'
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Светлая тема</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" />
                <span>Тёмная тема</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {scenarioOrder.map((id) => {
            const scenario = scenarios[id];
            const isActive = id === activeScenarioId;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectScenario(id)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950 dark:font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/80'
                }`}
              >
                {scenario.shortLabel}
              </button>
            );
          })}

          {activeScenarioId !== 'matching' && (
            <button
              type="button"
              onClick={onReset}
              title="Вернуться к исходному состоянию (9/10)"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>К исходной (9/10)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}