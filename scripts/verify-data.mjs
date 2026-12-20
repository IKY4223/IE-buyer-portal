import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const orderPath = path.join(rootDir, 'src', 'data', 'order.json');
const pdfPath = path.join(rootDir, 'public', 'materials', 'invoice-demo.pdf');

function assert(condition, message) {
  if (!condition) {
    console.error(`ERROR: ${message}`);
    process.exit(1);
  }
}

const order = JSON.parse(fs.readFileSync(orderPath, 'utf8'));
assert(Array.isArray(order.items), 'order.items должен быть массивом');
assert(
  order.items.length === order.totalCount,
  `Позиций (${order.items.length}) != totalCount (${order.totalCount})`
);

let matchedCount = 0;
let pendingCount = 0;
let computedTotalKopecks = 0;

for (const item of order.items) {
  assert(
    Number.isInteger(item.quantity) && item.quantity > 0,
    `Некорректное количество в позиции #${item.id}`
  );

  if (item.status === 'matched') {
    matchedCount += 1;
    assert(
      Number.isInteger(item.unitPriceKopecks) && item.unitPriceKopecks > 0,
      `Позиция #${item.id}: некорректная цена`
    );
    assert(
      Number.isInteger(item.lineTotalKopecks) && item.lineTotalKopecks > 0,
      `Позиция #${item.id}: некорректная сумма`
    );
    assert(
      item.quantity * item.unitPriceKopecks === item.lineTotalKopecks,
      `Ошибка суммы в позиции #${item.id}`
    );
    computedTotalKopecks += item.lineTotalKopecks;
  } else if (item.status === 'pending') {
    pendingCount += 1;
    assert(
      item.lineTotalKopecks === null && item.unitPriceKopecks === null,
      `Позиция #${item.id} в статусе pending не должна иметь цену`
    );
  } else {
    assert(false, `Неизвестный статус "${item.status}" у позиции #${item.id}`);
  }
}

assert(matchedCount === order.processedCount, 'Не совпадает processedCount');
assert(computedTotalKopecks === order.totalKopecks, 'Не совпадает totalKopecks');
assert(fs.existsSync(pdfPath), `Не найден PDF: ${pdfPath}`);

const pdfBuffer = fs.readFileSync(pdfPath);
assert(pdfBuffer.length > 0, 'PDF пустой');
assert(
  pdfBuffer.subarray(0, 5).toString('ascii') === '%PDF-',
  'Файл invoice-demo.pdf не является корректным PDF (%PDF-)'
);

console.log(
  `OK: ${order.items.length} поз. (${matchedCount} подобрано, ${pendingCount} в подборе), сумма ${(
    computedTotalKopecks / 100
  ).toLocaleString('ru-RU')} ₽, PDF валиден (${pdfBuffer.length} байт).`
);