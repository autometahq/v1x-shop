// Generates data/orders.json, data/shipments.json and data/payments.json from a compact
// list of order skeletons, and writes order_ids / order_count / lifetime_spend_bdt back into
// data/customers.json. Deterministic: re-running produces identical output.
//
//   node scripts/seed-transactions.mjs
//
// Business rules baked in here are the same ones stated in data/faq.json and data/policies.json:
//   - Shipping: BDT 70 inside Dhaka city, BDT 130 everywhere else, free on subtotals of BDT 3,000+
//   - Coupons: MEOW10 = 10% off, max BDT 300, subtotal >= 1,500. PURR100 = BDT 100 off, subtotal >= 1,000
//   - Couriers: Pathao / RedX inside Dhaka; Steadfast / Sundarban outside Dhaka
//   - Payments: bKash, Nagad, Card (SSLCommerz) are charged at checkout; COD is collected on delivery

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
const write = (f, v) => writeFileSync(join(root, 'data', f), JSON.stringify(v, null, 2) + '\n');

export const RULES = {
  shippingInsideDhaka: 70,
  shippingOutsideDhaka: 130,
  freeShippingThreshold: 3000,
  coupons: {
    MEOW10: { type: 'percent', value: 10, max: 300, minSubtotal: 1500 },
    PURR100: { type: 'flat', value: 100, minSubtotal: 1000 },
  },
};

// "Now" for the mock dataset (Dhaka time).
const NOW = Date.UTC(2026, 10, 29, 12, 0);

const { products } = read('products.json');
const { customers } = read('customers.json');
const productById = Object.fromEntries(products.map((p) => [p.id, p]));
const customerById = Object.fromEntries(customers.map((c) => [c.id, c]));

// [orderNo, customer, 'YYYY-MM-DD', [[productId, qty], ...], status, paymentMethod, coupon, reason]
const skeletons = [
  [1001, 'C001', '2026-05-04', [['P001', 1], ['P004', 6]], 'delivered', 'bKash'],
  [1002, 'C002', '2026-05-09', [['P009', 1], ['P010', 2]], 'delivered', 'Card', 'MEOW10'],
  [1003, 'C003', '2026-05-17', [['P016', 1], ['P007', 1], ['P015', 1]], 'delivered', 'Nagad', 'PURR100'],
  [1004, 'C004', '2026-05-26', [['P011', 2], ['P012', 1], ['P003', 2]], 'delivered', 'COD'],
  [1005, 'C005', '2026-06-03', [['P014', 1], ['P005', 1], ['P016', 2]], 'delivered', 'bKash'],
  [1006, 'C006', '2026-06-12', [['P003', 2], ['P010', 1]], 'delivered', 'Card'],
  [1007, 'C007', '2026-06-20', [['P004', 12], ['P011', 1]], 'delivered', 'bKash'],
  [1008, 'C008', '2026-07-02', [['P008', 1], ['P007', 1]], 'delivered', 'COD', 'PURR100'],
  [1009, 'C009', '2026-07-08', [['P001', 2], ['P010', 2], ['P013', 1]], 'delivered', 'Nagad', 'MEOW10'],
  [1010, 'C010', '2026-07-19', [['P002', 3]], 'delivered', 'bKash'],
  [1011, 'C011', '2026-07-27', [['P014', 1], ['P008', 1], ['P016', 1]], 'delivered', 'Card'],
  [1012, 'C012', '2026-08-05', [['P011', 1], ['P002', 1]], 'delivered', 'COD', 'PURR100'],
  [1013, 'C001', '2026-08-14', [['P004', 6], ['P013', 1]], 'delivered', 'bKash'],
  [1014, 'C002', '2026-08-23', [['P005', 1], ['P006', 1]], 'delivered', 'Card', 'PURR100'],
  [1015, 'C005', '2026-09-02', [['P006', 1], ['P016', 1]], 'delivered', 'bKash'],
  [1016, 'C009', '2026-09-10', [['P004', 12], ['P012', 2], ['P011', 3]], 'delivered', 'Nagad'],
  [1017, 'C006', '2026-09-21', [['P001', 1], ['P010', 1]], 'returned', 'Card', null, 'Kibble bag arrived torn in transit.'],
  [1018, 'C003', '2026-10-01', [['P015', 2]], 'cancelled', 'Nagad', null, 'Customer changed their mind before dispatch.'],
  [1019, 'C008', '2026-10-12', [['P007', 2], ['P016', 1]], 'cancelled', 'COD', null, 'Customer could not be reached to confirm the order.'],
  [1020, 'C011', '2026-10-20', [['P009', 1], ['P010', 1]], 'delivered', 'Card'],
  [1021, 'C004', '2026-11-02', [['P004', 6], ['P011', 1]], 'delivered', 'COD'],
  [1022, 'C007', '2026-11-27', [['P001', 1], ['P011', 1]], 'shipped', 'bKash'],
  [1023, 'C010', '2026-11-27', [['P003', 1], ['P007', 1]], 'shipped', 'bKash'],
  [1024, 'C009', '2026-11-28', [['P005', 1], ['P009', 1], ['P004', 6]], 'processing', 'Nagad', 'MEOW10'],
  [1025, 'C012', '2026-11-29', [['P012', 1], ['P011', 1]], 'processing', 'COD'],
  [1026, 'C002', '2026-11-29', [['P014', 1]], 'awaiting_payment', 'Card'],
];

// Small deterministic PRNG so IDs look random but never change between runs.
let seed = 20261129;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const alnum = (n, chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789') => Array.from({ length: n }, () => pick([...chars])).join('');
const digits = (n) => alnum(n, '0123456789');

const DAY = 86400000;
const ts = (dateStr, hour, minute = 0) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d, hour, minute);
};
const iso = (ms) => new Date(ms).toISOString().slice(0, 19) + '+06:00';

const courierPrefix = { Pathao: 'PTH', RedX: 'RDX', Steadfast: 'STF', Sundarban: 'SBN' };

const orders = [];
const shipments = [];
const payments = [];

for (const [no, customerId, date, lines, status, method, coupon = null, reason = null] of skeletons) {
  const customer = customerById[customerId];
  const insideDhaka = customer.city === 'Dhaka';
  const placedMs = ts(date, 9 + Math.floor(rnd() * 11), Math.floor(rnd() * 60));

  const items = lines.map(([pid, qty]) => {
    const p = productById[pid];
    return { product_id: pid, name: p.name, quantity: qty, unit_price_bdt: p.price_bdt, line_total_bdt: p.price_bdt * qty };
  });
  const subtotal = items.reduce((s, i) => s + i.line_total_bdt, 0);

  let discount = 0;
  if (coupon) {
    const c = RULES.coupons[coupon];
    if (subtotal < c.minSubtotal) throw new Error(`Order ${no}: coupon ${coupon} needs subtotal >= ${c.minSubtotal}`);
    discount = c.type === 'percent' ? Math.min(Math.round((subtotal * c.value) / 100), c.max) : c.value;
  }
  const shippingFee = subtotal >= RULES.freeShippingThreshold ? 0 : insideDhaka ? RULES.shippingInsideDhaka : RULES.shippingOutsideDhaka;
  const total = subtotal - discount + shippingFee;

  const orderId = `ORD-${no}`;
  const payId = `PAY-${no + 4000}`;
  const hasShipment = !['cancelled', 'awaiting_payment'].includes(status);
  const shipId = hasShipment ? `SHP-${no + 7000}` : null;

  // ---- Shipment ---------------------------------------------------------------------------
  let delivered_at = null;
  let shipmentStatus = null;
  if (hasShipment) {
    const courier = insideDhaka ? pick(['Pathao', 'RedX']) : pick(['Steadfast', 'Sundarban']);
    const tracking = `${courierPrefix[courier]}-${digits(10)}`;
    const dispatchMs = ts(date, 14, 0) + DAY; // dispatched the next day at 2pm
    const createdMs = placedMs + 3 * 3600000;
    const transitDays = insideDhaka ? 1 : 3;
    const hub = insideDhaka ? 'Dhaka Central Hub' : `${customer.city} Hub`;
    const outMs = dispatchMs + (transitDays - 1) * DAY + (insideDhaka ? 20 * 3600000 - 14 * 3600000 : 18 * 3600000);
    const deliveredMs = dispatchMs + transitDays * DAY + 2 * 3600000;
    const allEvents = [
      { at: createdMs, status: 'Shipment created', location: 'PetZone warehouse, Dhaka' },
      { at: dispatchMs, status: 'Picked up by courier', location: 'PetZone warehouse, Dhaka' },
      { at: dispatchMs + 5 * 3600000, status: `Arrived at ${hub}`, location: hub },
      { at: outMs, status: 'Out for delivery', location: customer.area + ', ' + customer.city },
      { at: deliveredMs, status: 'Delivered', location: customer.area + ', ' + customer.city },
    ];
    let events = allEvents.filter((e) => e.at <= NOW);
    if (status === 'returned') {
      events.push(
        { at: deliveredMs + 2 * DAY, status: 'Return requested by customer (damaged item)', location: customer.city },
        { at: deliveredMs + 4 * DAY, status: 'Return picked up from customer', location: customer.city },
        { at: deliveredMs + 6 * DAY, status: 'Return received at PetZone warehouse', location: 'PetZone warehouse, Dhaka' },
      );
    }
    const wasDelivered = events.some((e) => e.status === 'Delivered');
    const wasPickedUp = events.some((e) => e.status === 'Picked up by courier');
    if (wasDelivered) delivered_at = iso(deliveredMs);
    shipmentStatus = status === 'returned' ? 'returned' : wasDelivered ? 'delivered' : wasPickedUp ? 'in_transit' : 'label_created';

    shipments.push({
      id: shipId,
      order_id: orderId,
      customer_id: customerId,
      customer_name: customer.name,
      courier,
      tracking_number: tracking,
      zone: insideDhaka ? 'inside_dhaka' : 'outside_dhaka',
      shipping_fee_bdt: shippingFee,
      delivery_address: customer.address,
      status: shipmentStatus,
      dispatched_at: wasPickedUp ? iso(dispatchMs) : null,
      estimated_delivery: iso(deliveredMs).slice(0, 10),
      delivered_at,
      events: events.map((e) => ({ at: iso(e.at), status: e.status, location: e.location })),
    });
  }

  // ---- Payment ----------------------------------------------------------------------------
  const prepaid = method !== 'COD';
  const txn = method === 'bKash' ? `BK${alnum(8)}` : method === 'Nagad' ? `NG${digits(10)}` : method === 'Card' ? `SSL-${date.replace(/-/g, '')}-${digits(5)}` : null;
  const payment = {
    id: payId,
    order_id: orderId,
    customer_id: customerId,
    customer_name: customer.name,
    method,
    gateway: method === 'Card' ? 'SSLCommerz' : method === 'COD' ? 'Cash collected by courier' : method,
    amount_bdt: total,
    currency: 'BDT',
    transaction_id: null,
    status: null,
    created_at: iso(placedMs),
    paid_at: null,
    failure_reason: null,
    refund: null,
  };
  if (status === 'awaiting_payment') {
    payment.status = 'failed';
    payment.failure_reason = 'Card declined by issuing bank. Customer can retry from the order page.';
  } else if (status === 'cancelled') {
    if (prepaid) {
      payment.transaction_id = txn;
      payment.paid_at = iso(placedMs + 120000);
      payment.status = 'refunded';
      payment.refund = { amount_bdt: total, reason: reason, refunded_at: iso(placedMs + DAY), method: `Back to ${method}${method === 'Card' ? ' (SSLCommerz)' : ''}` };
    } else {
      payment.status = 'cancelled';
    }
  } else if (status === 'returned') {
    payment.transaction_id = txn;
    payment.paid_at = iso(placedMs + 120000);
    payment.status = 'refunded';
    payment.refund = { amount_bdt: total, reason, refunded_at: iso(ts(date, 12) + 12 * DAY), method: `Back to ${method}${method === 'Card' ? ' (SSLCommerz)' : ''}` };
  } else if (prepaid) {
    payment.transaction_id = txn;
    payment.paid_at = iso(placedMs + 120000);
    payment.status = 'paid';
  } else if (delivered_at) {
    // COD collected at the door
    const sh = shipments.at(-1);
    payment.transaction_id = `COD-${sh.tracking_number}`;
    payment.paid_at = delivered_at;
    payment.status = 'paid';
  } else {
    payment.status = 'pending';
  }
  payments.push(payment);

  // ---- Order ------------------------------------------------------------------------------
  const order = {
    id: orderId,
    customer_id: customerId,
    customer_name: customer.name,
    placed_at: iso(placedMs),
    status,
    items,
    subtotal_bdt: subtotal,
    coupon_code: coupon,
    discount_bdt: discount,
    shipping_fee_bdt: shippingFee,
    total_bdt: total,
    currency: 'BDT',
    payment_method: method,
    payment_id: payId,
    shipment_id: shipId,
    delivery_address: customer.address,
    note: reason,
  };
  orders.push(order);
}

// Back-fill customers.
const customersOut = customers.map((c) => {
  const mine = orders.filter((o) => o.customer_id === c.id);
  const spend = mine.filter((o) => ['delivered', 'shipped', 'processing'].includes(o.status)).reduce((s, o) => s + o.total_bdt, 0);
  return { ...c, order_ids: mine.map((o) => o.id), order_count: mine.length, lifetime_spend_bdt: spend };
});
const original = read('customers.json');

write('orders.json', { currency: 'BDT', orders });
write('shipments.json', { shipments });
write('payments.json', { payments });
write('customers.json', { note: original.note, customers: customersOut });

console.log(`Wrote ${orders.length} orders, ${shipments.length} shipments, ${payments.length} payments.`);
