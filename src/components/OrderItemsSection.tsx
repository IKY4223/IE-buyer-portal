import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Search,
  Truck,
} from 'lucide-react';
import type { OrderItem } from '../types/order';
import { formatRublesFromKopecks } from '../utils/format';

type FilterMode = 'all' | 'matched' | 'pending';

interface OrderItemsSectionProps {
  items: readonly OrderItem[];
}

export function OrderItemsSection({ items }: OrderItemsSectionProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const matched = items.filter((i) => i.status === 'matched').length;
    return {
      all: items.length,
      matched,
      pending: items.length - matched,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter((item) => {
      if (filter === 'matched' && item.status !== 'matched') return false;
      if (filter === 'pending' && item.status !== 'pending') return false;

      if (!q) return true;

      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, filter, query]);

  const handleResetFilters = () => {
    setFilter('all');
    setQuery('');
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Заголовок и фильтры */}
      <div className="border-b border-slate-200/80 p-5 sm:p-6 dark:border-slate-800">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Товарные позиции заявки
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Для каждой строки показана ваша исходная позиция и подобранный товар
              поставщика.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по товару или артикулу..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500 dark:focus:bg-slate-800"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `Все (${counts.all})` },
              { id: 'matched', label: `Подобраны (${counts.matched})` },
              { id: 'pending', label: `Ожидают подбора (${counts.pending})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Пустой результат поиска / фильтра */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <Package className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-base font-semibold text-slate-700 dark:text-slate-200">
            В выбранном фильтре позиций нет
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Попробуйте сбросить фильтр или изменить поисковый запрос.
          </p>
          {(filter !== 'all' || query.trim() !== '') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Таблица для десктопа */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-3 w-12">№</th>
                  <th className="px-3 py-3.5">Запрос клиента → Товар поставщика</th>
                  <th className="px-3 py-3.5">Статус и срок</th>
                  <th className="px-3 py-3.5 text-right whitespace-nowrap">Кол-во</th>
                  <th className="px-3 py-3.5 text-right whitespace-nowrap">Цена</th>
                  <th className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredItems.map((item) => {
                  const isMatched = item.status === 'matched';

                  return (
                    <tr
                      key={item.id}
                      className={
                        isMatched
                          ? 'transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                          : 'bg-amber-50/50 dark:bg-amber-950/20'
                      }
                    >
                      <td className="py-4 pl-6 pr-3 align-top text-sm font-semibold text-slate-400 tabular-nums dark:text-slate-500">
                        {item.id}
                      </td>

                      <td className="px-3 py-4 align-top">
                        {/* Исходная позиция заявки покупателя */}
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          <span className="mr-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            Ваш запрос
                          </span>
                          <span className="text-slate-700 dark:text-slate-200">
                            {item.clientName}
                          </span>
                        </div>

                        {/* Подобранный товар поставщика или статус ожидания */}
                        <div className="mt-2.5 flex items-start gap-2">
                          <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                          {isMatched && item.supplierName ? (
                            <div>
                              <div className="font-semibold text-slate-900 leading-snug dark:text-white">
                                {item.supplierName}
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                {item.supplierSku && (
                                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                                    Арт: {item.supplierSku}
                                  </span>
                                )}
                                {item.isSimulatedDemo && (
                                  <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                                    демо-подбор
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm font-medium text-amber-800 dark:text-amber-200">
                              Менеджер подбирает подходящий товар поставщика — цена и
                              срок появятся после оценки
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-4 align-top">
                        {isMatched ? (
                          <div className="space-y-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              Подобрано
                            </span>
                            {item.shippingEta && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <Truck className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                                <span>{item.shippingEta}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200">
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                              Подбирается
                            </span>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Срок уточняется
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-4 align-top text-right text-sm font-semibold text-slate-700 whitespace-nowrap tabular-nums dark:text-slate-200">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="px-3 py-4 align-top text-right text-sm text-slate-600 whitespace-nowrap tabular-nums dark:text-slate-300">
                        {isMatched && item.unitPriceKopecks !== null ? (
                          formatRublesFromKopecks(item.unitPriceKopecks)
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>

                      <td className="py-4 pl-3 pr-6 align-top text-right text-[15px] font-bold text-slate-900 whitespace-nowrap tabular-nums dark:text-white">
                        {isMatched && item.lineTotalKopecks !== null ? (
                          formatRublesFromKopecks(item.lineTotalKopecks)
                        ) : (
                          <span
                            className="font-medium text-amber-700 dark:text-amber-300"
                            title="Оценка ещё не завершена"
                          >
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Карточки для мобильных */}
          <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
            {filteredItems.map((item) => {
              const isMatched = item.status === 'matched';

              return (
                <div
                  key={item.id}
                  className={`p-5 ${
                    !isMatched ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-slate-400 dark:text-slate-500">
                      Позиция #{item.id}
                    </span>
                    {isMatched ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Подобрано
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        Подбирается
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Ваш запрос:{' '}
                    </span>
                    {item.clientName}
                  </div>

                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                    {isMatched && item.supplierName ? (
                      <>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Товар поставщика
                        </div>
                        <div className="mt-1 text-[15px] font-semibold text-slate-900 dark:text-white">
                          {item.supplierName}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          {item.supplierSku && (
                            <span className="font-mono">
                              Арт: {item.supplierSku}
                            </span>
                          )}
                          {item.isSimulatedDemo && (
                            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                              демо-подбор
                            </span>
                          )}
                          {item.shippingEta && (
                            <span className="inline-flex items-center gap-1">
                              <Truck className="h-3.5 w-3.5 shrink-0" />
                              {item.shippingEta}
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="text-sm font-medium text-amber-800 dark:text-amber-200">
                        Подбор товара поставщика и расчёт стоимости ещё в работе
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between text-sm">
                    <span className="text-slate-600 tabular-nums dark:text-slate-300">
                      {item.quantity} {item.unit} ×{' '}
                      {isMatched && item.unitPriceKopecks !== null
                        ? formatRublesFromKopecks(item.unitPriceKopecks)
                        : '—'}
                    </span>
                    <span className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                      {isMatched && item.lineTotalKopecks !== null
                        ? formatRublesFromKopecks(item.lineTotalKopecks)
                        : 'Ожидает оценки'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {counts.pending > 0 && (
        <div className="border-t border-slate-200/80 bg-slate-50/90 px-6 py-3.5 text-[13px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
          {counts.matched === 0
            ? 'Позиции переданы на подбор поставщикам. Цены и сроки отгрузки появятся по мере оценки.'
            : `Подобрано ${counts.matched} из ${counts.all} позиций. Ожидает подбора: ${counts.pending} поз. — после её оценки итоговая сумма обновится.`}
        </div>
      )}
    </section>
  );
}