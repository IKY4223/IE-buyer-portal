import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Truck,
  X,
} from 'lucide-react';
import type { InvoiceInfo, ScenarioState } from '../types/order';
import {
  formatRublesFromKopecks,
  type OrderSummary,
} from '../utils/format';

interface OrderSummaryAndInvoiceProps {
  invoice: InvoiceInfo;
  scenario: ScenarioState;
  summary: OrderSummary;
}

export function OrderSummaryAndInvoice({
  invoice,
  scenario,
  summary,
}: OrderSummaryAndInvoiceProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewOpen]);

  const hasMatchedItems = summary.matchedCount > 0;
  const hasPendingItems = summary.pendingCount > 0;

  return (
    <>
      <aside className="space-y-5 lg:sticky lg:top-6">
        {/* Итог по заявке */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Итог по заявке
          </h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt>Всего позиций в заявке</dt>
              <dd className="font-semibold text-slate-900 tabular-nums dark:text-white">
                {summary.totalCount}
              </dd>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <dt>Подобрано и оценено</dt>
              <dd className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                {summary.matchedCount}
              </dd>
            </div>
            {hasPendingItems && (
              <div className="flex items-center justify-between text-amber-800 dark:text-amber-300">
                <dt>Ожидают подбора</dt>
                <dd className="font-semibold tabular-nums">
                  {summary.pendingCount}
                </dd>
              </div>
            )}

            <div className="border-t border-slate-100 pt-3.5 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-[15px] font-semibold text-slate-900 dark:text-white">
                  {hasPendingItems ? 'Предварительный итог' : 'Итоговая сумма'}
                </dt>
                <dd className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {hasMatchedItems
                    ? formatRublesFromKopecks(summary.totalKopecks)
                    : '—'}
                </dd>
              </div>
              {!hasMatchedItems && (
                <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400">
                  Сумма станет известна после оценки позиций менеджером.
                </p>
              )}
            </div>
          </dl>

          {hasMatchedItems && hasPendingItems && (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-[13px] text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="leading-relaxed">
                Итог{' '}
                <span className="font-semibold tabular-nums">
                  {formatRublesFromKopecks(summary.totalKopecks)}
                </span>{' '}
                рассчитан по {summary.matchedCount} оценённым позициям. Сумма
                увеличится после подбора оставшейся позиции.
              </p>
            </div>
          )}

          {summary.shippingWindows.length > 0 && (
            <div className="mt-4 rounded-2xl bg-slate-50/90 p-3.5 text-[13px] dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <Truck className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                <span>Сроки отгрузки по позициям</span>
              </div>
              <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
                {summary.shippingWindows.map((eta) => (
                  <li key={eta}>• {eta}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Счёт PDF */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Счёт № {invoice.number}
                </h2>
                {scenario.invoiceAvailable && scenario.isPreliminaryInvoice && (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/80 dark:text-amber-200">
                    Предварительный
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                {invoice.isTraining
                  ? invoice.note
                  : 'Документ для оплаты по безналичному расчёту'}
              </p>
            </div>
          </div>

          {scenario.invoiceAvailable ? (
            <div className="mt-5 space-y-2.5">
              <a
                href={invoice.url}
                download={invoice.filename}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  {scenario.isPreliminaryInvoice
                    ? 'Скачать предварительный счёт (PDF)'
                    : 'Скачать счёт (PDF)'}
                </span>
              </a>

              <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Eye className="h-4 w-4 shrink-0" />
                  <span>Предпросмотр</span>
                </button>
                <a
                  href={invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>Открыть PDF</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-3.5 text-[13px] text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
              Счёт станет доступен после того, как менеджер подберёт и оценит
              позиции заявки.
            </div>
          )}
        </section>
      </aside>

      {/* Модалка предпросмотра PDF */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 sm:p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-preview-title"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-800">
              <div className="min-w-0 flex-1">
                <h3
                  id="invoice-preview-title"
                  className="truncate text-sm sm:text-base font-bold text-slate-900 dark:text-white"
                >
                  Счёт № {invoice.number}
                </h3>
                <p className="truncate text-xs sm:text-[13px] text-slate-500 dark:text-slate-400">
                  {invoice.note}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Открыть в новой вкладке"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Вкладка</span>
                </a>
                <a
                  href={invoice.url}
                  download={invoice.filename}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 sm:px-3.5 text-xs sm:text-[13px] font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>Скачать</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Закрыть предпросмотр"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              <iframe
                src={invoice.url}
                title={`Предпросмотр счёта ${invoice.number}`}
                className="h-full w-full border-0"
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 sm:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <span>Если PDF не отобразился:</span>
              <a
                href={invoice.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-900 underline dark:text-sky-400"
              >
                Открыть в новой вкладке
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}