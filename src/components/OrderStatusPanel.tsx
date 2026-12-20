import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Info,
  PackageCheck,
} from 'lucide-react';
import type {
  DemoScenarioId,
  PaymentStatus,
  ProcessingStage,
  ScenarioState,
} from '../types/order';

interface OrderStatusPanelProps {
  orderNumber: string;
  scenario: ScenarioState;
  matchedCount: number;
  totalCount: number;
  onTransitionScenario: (nextId: DemoScenarioId) => void;
}

const PROCESSING_STEPS: ReadonlyArray<{
  stage: ProcessingStage;
  label: string;
}> = [
  { stage: 'received', label: 'Принята' },
  { stage: 'matching', label: 'Подбор товаров' },
  { stage: 'awaiting_approval', label: 'Согласование' },
  { stage: 'confirmed', label: 'Счёт выставлен' },
  { stage: 'in_fulfillment', label: 'Комплектация' },
];

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; hint: string; badgeClass: string }
> = {
  not_invoiced: {
    label: 'Счёт не выставлен',
    hint: 'Появится после оценки позиций',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  unpaid: {
    label: 'Ожидает оплаты',
    hint: 'Оплата не поступила',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200',
  },
  paid: {
    label: 'Оплачен',
    hint: 'Оплата подтверждена',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200',
  },
};

export function OrderStatusPanel({
  orderNumber,
  scenario,
  matchedCount,
  totalCount,
  onTransitionScenario,
}: OrderStatusPanelProps) {
  const [copiedNumber, setCopiedNumber] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentStepIndex = PROCESSING_STEPS.findIndex(
    (s) => s.stage === scenario.processingStage
  );
  const paymentMeta = PAYMENT_STATUS_META[scenario.paymentStatus];

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopiedNumber(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedNumber(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedNumber(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      {/* Шапка заявки и разделение 2 контуров статусов */}
      <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 lg:flex-row lg:items-start lg:justify-between dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
            <span className="font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Кабинет покупателя
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="font-medium text-slate-500 dark:text-slate-400">
              Позиций оценено: {matchedCount} из {totalCount}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[32px] sm:leading-tight dark:text-white">
              Заявка № {orderNumber}
            </h1>
            <button
              type="button"
              onClick={handleCopyNumber}
              title="Скопировать номер заявки"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              {copiedNumber ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Скопировано
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-2.5 text-lg font-semibold text-slate-800 dark:text-slate-100">
            {scenario.stageTitle}
          </p>
        </div>

        {/* Независимые бейджи двух процессов: Обработка и Оплата */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:flex-col lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Обработка:
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-[13px] font-semibold text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/60 dark:text-sky-200">
              <PackageCheck className="h-4 w-4 shrink-0" />
              <span>{PROCESSING_STEPS[currentStepIndex]?.label ?? 'В работе'}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Оплата:
            </span>
            <span
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${paymentMeta.badgeClass}`}
              title={paymentMeta.hint}
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>{paymentMeta.label}</span>
              {scenario.invoiceAvailable &&
                scenario.isPreliminaryInvoice &&
                scenario.paymentStatus === 'unpaid' && (
                  <span className="text-xs font-normal opacity-80">
                    (предварит.)
                  </span>
                )}
            </span>
          </div>
        </div>
      </div>

      {/* Пошаговая шкала обработки заявки */}
      <div className="py-6">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {PROCESSING_STEPS.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isLast = index === PROCESSING_STEPS.length - 1;

            return (
              <div
                key={step.stage}
                className={`relative rounded-2xl border px-3.5 py-3 transition-colors ${
                  isLast ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isCurrent
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm dark:border-sky-500/70 dark:bg-sky-500/15 dark:text-sky-100'
                    : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-slate-200/80 bg-slate-50/70 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Шаг {index + 1}</span>
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : isCurrent ? (
                    <Clock className="h-4 w-4 shrink-0 text-amber-300 dark:text-sky-300" />
                  ) : null}
                </div>
                <div className="mt-1.5 text-sm font-semibold leading-snug">
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Пояснения: что происходит сейчас, что дальше и нужно ли действие */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            <Info className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <span>Что происходит сейчас</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {scenario.whatHappensNow}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <span>Что будет дальше</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {scenario.whatHappensNext}
          </p>
        </div>

        <div
          className={`flex flex-col justify-between rounded-2xl border p-4 ${
            scenario.requiresBuyerAction
              ? 'border-amber-200 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/40'
              : 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/35'
          }`}
        >
          <div>
            <div
              className={`text-[13px] font-bold ${
                scenario.requiresBuyerAction
                  ? 'text-amber-900 dark:text-amber-200'
                  : 'text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {scenario.requiresBuyerAction
                ? 'Требуется ваше действие'
                : 'Ожидание действий не требуется'}
            </div>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                scenario.requiresBuyerAction
                  ? 'text-amber-800 dark:text-amber-100/90'
                  : 'text-emerald-800 dark:text-emerald-100/90'
              }`}
            >
              {scenario.actionRequiredText}
            </p>
          </div>

          {scenario.processingStage === 'awaiting_approval' && (
            <button
              type="button"
              onClick={() => onTransitionScenario('confirmed_unpaid')}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Согласовать предложение
            </button>
          )}

          {scenario.processingStage === 'confirmed' &&
            scenario.paymentStatus === 'unpaid' && (
              <button
                type="button"
                onClick={() => onTransitionScenario('in_fulfillment')}
                className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100/70 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-100 dark:hover:bg-amber-900 cursor-pointer"
              >
                <CreditCard className="h-4 w-4 shrink-0" />
                Отметить как оплаченный (демо)
              </button>
            )}
        </div>
      </div>
    </section>
  );
}