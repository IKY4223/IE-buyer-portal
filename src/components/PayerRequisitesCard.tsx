import { useEffect, useRef, useState } from 'react';
import { Building2, Check, Copy, Mail, MapPin } from 'lucide-react';
import type { PayerInfo } from '../types/order';

interface PayerRequisitesCardProps {
  payer: PayerInfo;
}

export function PayerRequisitesCard({ payer }: PayerRequisitesCardProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyAll = async () => {
    const text = [
      payer.name,
      `ИНН: ${payer.inn}`,
      `КПП: ${payer.kpp}`,
      `Адрес: ${payer.address}`,
      `Email: ${payer.email}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Покупатель и плательщик
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {payer.name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
        >
          {copied ? (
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

      <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50/90 px-4 py-3 dark:bg-slate-800/60">
          <dt className="text-xs text-slate-400 dark:text-slate-400">
            ИНН / КПП
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">
            {payer.inn} / {payer.kpp}
          </dd>
        </div>

        <div className="rounded-2xl bg-slate-50/90 px-4 py-3 dark:bg-slate-800/60">
          <dt className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-400">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span>Email для документов</span>
          </dt>
          <dd className="mt-1 font-medium text-slate-800 break-all dark:text-slate-100">
            {payer.email}
          </dd>
        </div>

        <div className="rounded-2xl bg-slate-50/90 px-4 py-3 sm:col-span-2 dark:bg-slate-800/60">
          <dt className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>Юридический адрес</span>
          </dt>
          <dd className="mt-1 font-medium text-slate-800 dark:text-slate-100">
            {payer.address}
          </dd>
        </div>
      </dl>

      {payer.isFictional && (
        <p className="mt-3.5 text-xs text-slate-400 dark:text-slate-500">
          {payer.note}
        </p>
      )}
    </section>
  );
}