import { useEffect, useMemo, useState } from 'react';
import {
  baseOrderData,
  DEMO_SCENARIOS,
  SCENARIO_ORDER,
} from './data/scenarios';
import type { DemoScenarioId } from './types/order';
import { calculateOrderSummary } from './utils/format';
import { DemoScenarioBar } from './components/DemoScenarioBar';
import { OrderStatusPanel } from './components/OrderStatusPanel';
import { PayerRequisitesCard } from './components/PayerRequisitesCard';
import { OrderItemsSection } from './components/OrderItemsSection';
import { OrderSummaryAndInvoice } from './components/OrderSummaryAndInvoice';

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('buyer-portal-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors in restricted environments
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const [activeScenarioId, setActiveScenarioId] =
    useState<DemoScenarioId>('matching');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('buyer-portal-theme', theme);
    } catch {
      // ignore storage errors in restricted environments
    }
  }, [theme]);

  const activeScenario = DEMO_SCENARIOS[activeScenarioId];

  const summary = useMemo(
    () => calculateOrderSummary(activeScenario.items),
    [activeScenario.items]
  );

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <DemoScenarioBar
        scenarios={DEMO_SCENARIOS}
        scenarioOrder={SCENARIO_ORDER}
        activeScenarioId={activeScenarioId}
        onSelectScenario={setActiveScenarioId}
        onReset={() => setActiveScenarioId('matching')}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <OrderStatusPanel
            orderNumber={baseOrderData.number}
            scenario={activeScenario}
            matchedCount={summary.matchedCount}
            totalCount={summary.totalCount}
            onTransitionScenario={setActiveScenarioId}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <OrderItemsSection items={activeScenario.items} />
              <PayerRequisitesCard payer={baseOrderData.payer} />
            </div>

            <div className="lg:col-span-4">
              <OrderSummaryAndInvoice
                invoice={baseOrderData.invoice}
                scenario={activeScenario}
                summary={summary}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;