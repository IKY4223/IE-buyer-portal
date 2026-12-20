import rawOrder from './order.json';
import type { DemoScenarioId, OrderData, OrderItem, ScenarioState } from '../types/order';

export const baseOrderData: OrderData = rawOrder as OrderData;

const SIMULATED_TENTH_ITEM: Partial<OrderItem> = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010 (демо)',
  unitPriceKopecks: 145000,
  lineTotalKopecks: 580000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
  isSimulatedDemo: true,
};

function buildAllPendingItems(items: readonly OrderItem[]): OrderItem[] {
  return items.map((item) => ({
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }));
}

function buildAllMatchedItems(items: readonly OrderItem[]): OrderItem[] {
  return items.map((item) => {
    if (item.id === 10 && item.status === 'pending') {
      return {
        ...item,
        ...SIMULATED_TENTH_ITEM,
      };
    }
    return item;
  });
}

export const DEMO_SCENARIOS: Record<DemoScenarioId, ScenarioState> = {
  received: {
    id: 'received',
    shortLabel: '1. Принята (0/10)',
    description: 'Заявка поступила в учётную систему, подбор ещё не начат.',
    processingStage: 'received',
    paymentStatus: 'not_invoiced',
    stageTitle: 'Заявка принята в обработку',
    whatHappensNow:
      'Менеджер проверяет список из 10 позиций и передаёт запрос поставщикам для расчёта цен и сроков.',
    whatHappensNext:
      'По мере обработки в таблице появятся подобранные аналоги поставщиков, цены и ориентировочные сроки отгрузки.',
    requiresBuyerAction: false,
    actionRequiredText: 'Действий с вашей стороны пока не требуется.',
    invoiceAvailable: false,
    isPreliminaryInvoice: true,
    items: buildAllPendingItems(baseOrderData.items),
  },
  matching: {
    id: 'matching',
    shortLabel: '2. Подбор (9/10 · исходная)',
    description: 'Состояние из учебных данных: 9 позиций подобраны, 1 в работе.',
    processingStage: 'matching',
    paymentStatus: 'unpaid',
    stageTitle: 'Подбираем товары поставщиков (9 из 10)',
    whatHappensNow:
      'Девять позиций уже оценены и привязаны к товарам поставщика. Позиция №10 («Тройник DN160/110 45°») ещё ожидает подбора.',
    whatHappensNext:
      'Когда менеджер подберёт оставшуюся позицию, сумма заявки обновится и заявка перейдёт на ваше согласование.',
    requiresBuyerAction: false,
    actionRequiredText:
      'Ожидайте завершения подбора. При необходимости можно скачать предварительный счёт по 9 позициям.',
    invoiceAvailable: true,
    isPreliminaryInvoice: true,
    items: baseOrderData.items,
  },
  awaiting_approval: {
    id: 'awaiting_approval',
    shortLabel: '3. Согласование (10/10)',
    description: 'Все 10 позиций подобраны — ждём подтверждения покупателя.',
    processingStage: 'awaiting_approval',
    paymentStatus: 'unpaid',
    stageTitle: 'Предложение готово — требуется согласование',
    whatHappensNow:
      'Подобраны все 10 позиций заявки, включая «Тройник DN160/110 45°» (в демо смоделирована оценка 10-й позиции).',
    whatHappensNext:
      'После вашего подтверждения менеджер зафиксирует условия и подготовит итоговый счёт на оплату.',
    requiresBuyerAction: true,
    actionRequiredText:
      'Проверьте соответствие позиций, цены и сроки отгрузки, затем подтвердите предложение.',
    invoiceAvailable: true,
    isPreliminaryInvoice: true,
    items: buildAllMatchedItems(baseOrderData.items),
  },
  confirmed_unpaid: {
    id: 'confirmed_unpaid',
    shortLabel: '4. Счёт к оплате',
    description: 'Предложение согласовано покупателем, ожидается оплата.',
    processingStage: 'confirmed',
    paymentStatus: 'unpaid',
    stageTitle: 'Заявка согласована, счёт готов к оплате',
    whatHappensNow:
      'Состав заявки и цены зафиксированы. Оформлен счёт №DEMO-853933 (в рамках прототипа привязан учебный PDF).',
    whatHappensNext:
      'Сразу после поступления оплаты заказ перейдёт на склад в комплектацию. Срок отгрузки составляет 2–7 рабочих дней.',
    requiresBuyerAction: true,
    actionRequiredText: 'Скачайте счёт и оплатите заказ по указанным реквизитам.',
    invoiceAvailable: true,
    isPreliminaryInvoice: false,
    items: buildAllMatchedItems(baseOrderData.items),
  },
  in_fulfillment: {
    id: 'in_fulfillment',
    shortLabel: '5. Оплачен и в отгрузке',
    description: 'Оплата получена, товары переданы на комплектацию.',
    processingStage: 'in_fulfillment',
    paymentStatus: 'paid',
    stageTitle: 'Оплата подтверждена, заказ комплектуется',
    whatHappensNow:
      'Позиции 1–7 готовятся к отгрузке в течение 2–3 рабочих дней, позиции 8–10 — в течение 5–7 рабочих дней.',
    whatHappensNext:
      'После передачи товара перевозчику в кабинете появятся номер накладной и закрывающие документы.',
    requiresBuyerAction: false,
    actionRequiredText: 'Действий не требуется — ожидайте уведомления об отгрузке.',
    invoiceAvailable: true,
    isPreliminaryInvoice: false,
    items: buildAllMatchedItems(baseOrderData.items),
  },
};

export const SCENARIO_ORDER: DemoScenarioId[] = [
  'received',
  'matching',
  'awaiting_approval',
  'confirmed_unpaid',
  'in_fulfillment',
];