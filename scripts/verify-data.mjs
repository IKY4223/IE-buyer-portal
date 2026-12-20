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
let computedTotalKopecks = 0;

for (const item of order.items) {
  if (item.status === 'matched') {
    matchedCount += 1;
    assert(
      item.quantity * item.unitPriceKopecks === item.lineTotalKopecks,
      `Ошибка суммы в позиции #${item.id}`
    );
    computedTotalKopecks += item.lineTotalKopecks;
  } else if (item.status === 'pending') {
    assert(
      item.lineTotalKopecks === null && item.unitPriceKopecks === null,
      `Позиция #${item.id} в статусе pending не должна иметь цену`
    );
  }
}

assert(matchedCount === order.processedCount, 'Не совпадает processedCount');
assert(computedTotalKopecks === order.totalKopecks, 'Не совпадает totalKopecks');
assert(fs.existsSync(pdfPath), `Не найден PDF: ${pdfPath}`);
assert(fs.statSync(pdfPath).size > 0, 'PDF пустой');

console.log(
  `OK: ${order.items.length} поз., сумма ${(computedTotalKopecks / 100).toLocaleString('ru-RU')} ₽, PDF на месте.`
);