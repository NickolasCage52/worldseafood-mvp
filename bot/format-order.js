function formatManagerOrderMessage(order, options) {
  const lines = [
    `📋 Заявка ${order.orderNumber}`,
    `🕐 ${order.createdAt.toLocaleString ? order.createdAt.toLocaleString('ru-RU') : order.createdAt}`,
    '',
    `Тип: ${order.customerType === 'retail' ? 'Розница' : 'Опт'}`,
    `Клиент: ${order.name || '—'}${order.company ? ` (${order.company})` : ''}`,
    `Телефон: ${order.phone || '—'}`,
    `Адрес: ${order.address || '—'}`,
    `Время доставки: ${order.deliveryTime || '—'}`,
    `Комментарий для курьера: ${order.commentCourier || '—'}`,
    `Оплата: ${order.paymentMethod || '—'}`,
    '',
    'Позиции:',
  ];
  const items = Array.isArray(order.items) ? order.items : [];
  for (const it of items) {
    const qtyUnit = `${it.quantity} ${it.unit === 'kg' ? 'кг' : 'шт'}`;
    if (options.wholesaleNoPrices) {
      lines.push(`• ${it.name} — ${qtyUnit}`);
    } else if (it.retailPriceRub != null) {
      const sum = it.quantity * it.retailPriceRub;
      lines.push(`• ${it.name} — ${qtyUnit} × ${it.retailPriceRub} ₽ = ${sum.toFixed(0)} ₽`);
    } else {
      lines.push(`• ${it.name} — ${qtyUnit} (цена по запросу)`);
    }
  }
  if (!options.wholesaleNoPrices && order.totalRub != null) {
    lines.push('', `Итого: ${Number(order.totalRub).toFixed(0)} ₽`);
  } else if (order.customerType === 'wholesale') {
    lines.push('', 'Итого: цены по запросу');
  }
  return lines.join('\n');
}

module.exports = { formatManagerOrderMessage };
