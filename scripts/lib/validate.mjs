// Cross-file integrity checks. Returns an array of error strings (empty = OK).
export const validate = ({ products, categories, customers, orders, shipments, payments, faqs, policies }) => {
  const errors = [];
  const err = (m) => errors.push(m);
  const byId = (arr) => new Map(arr.map((x) => [x.id, x]));
  const dupes = (arr, key, label) => {
    const seen = new Set();
    for (const x of arr) (seen.has(x[key]) ? err(`Duplicate ${label} ${x[key]}`) : seen.add(x[key]));
  };

  dupes(products, 'id', 'product id');
  dupes(products, 'slug', 'product slug');
  dupes(customers, 'id', 'customer id');
  dupes(orders, 'id', 'order id');
  dupes(shipments, 'id', 'shipment id');
  dupes(payments, 'id', 'payment id');
  dupes(faqs, 'id', 'faq id');
  dupes(policies, 'id', 'policy id');

  const P = byId(products), C = byId(customers), O = byId(orders), S = byId(shipments), PAY = byId(payments);
  const cats = new Set(categories.map((c) => c.slug));

  for (const p of products) {
    if (!cats.has(p.category)) err(`${p.id}: unknown category ${p.category}`);
    if (!p.images || p.images.length < 2 || p.images.length > 3) err(`${p.id}: needs 2-3 images, has ${p.images?.length ?? 0}`);
    if (!Number.isInteger(p.price_bdt) || p.price_bdt <= 0) err(`${p.id}: bad price`);
    if (!Number.isInteger(p.stock_quantity) || p.stock_quantity < 0) err(`${p.id}: bad stock`);
    if (p.compare_at_price_bdt && p.compare_at_price_bdt <= p.price_bdt) err(`${p.id}: compare_at must exceed price`);
  }

  for (const c of customers) {
    for (const cat of c.favorite_categories) if (!cats.has(cat)) err(`${c.id}: unknown favourite category ${cat}`);
    for (const oid of c.order_ids ?? []) if (O.get(oid)?.customer_id !== c.id) err(`${c.id}: order_ids lists ${oid} which belongs elsewhere`);
  }

  for (const o of orders) {
    if (!C.has(o.customer_id)) err(`${o.id}: unknown customer ${o.customer_id}`);
    let sub = 0;
    for (const i of o.items) {
      const p = P.get(i.product_id);
      if (!p) { err(`${o.id}: unknown product ${i.product_id}`); continue; }
      if (i.unit_price_bdt !== p.price_bdt) err(`${o.id}: ${i.product_id} unit price differs from catalogue`);
      if (i.line_total_bdt !== i.unit_price_bdt * i.quantity) err(`${o.id}: ${i.product_id} line total wrong`);
      sub += i.line_total_bdt;
    }
    if (sub !== o.subtotal_bdt) err(`${o.id}: subtotal ${o.subtotal_bdt} != items ${sub}`);
    if (o.subtotal_bdt - o.discount_bdt + o.shipping_fee_bdt !== o.total_bdt) err(`${o.id}: total does not add up`);
    const pay = PAY.get(o.payment_id);
    if (!pay) err(`${o.id}: missing payment ${o.payment_id}`);
    else {
      if (pay.order_id !== o.id) err(`${o.id}: payment ${pay.id} points at ${pay.order_id}`);
      if (pay.amount_bdt !== o.total_bdt) err(`${o.id}: payment amount != total`);
      if (pay.method !== o.payment_method) err(`${o.id}: payment method mismatch`);
      const okStatus = {
        delivered: ['paid'], returned: ['refunded'], cancelled: ['refunded', 'cancelled'], awaiting_payment: ['failed'],
        shipped: ['paid', 'pending'], processing: ['paid', 'pending'],
      }[o.status];
      if (!okStatus?.includes(pay.status)) err(`${o.id}: order is ${o.status} but payment is ${pay.status}`);
      if (pay.method === 'COD' && o.status === 'delivered' && pay.status !== 'paid') err(`${o.id}: delivered COD order must be paid`);
    }
    const needsShipment = !['cancelled', 'awaiting_payment'].includes(o.status);
    if (needsShipment !== Boolean(o.shipment_id)) err(`${o.id}: shipment presence wrong for status ${o.status}`);
    if (o.shipment_id) {
      const s = S.get(o.shipment_id);
      if (!s) err(`${o.id}: missing shipment ${o.shipment_id}`);
      else {
        if (s.order_id !== o.id) err(`${o.id}: shipment ${s.id} points at ${s.order_id}`);
        if (o.status === 'delivered' && s.status !== 'delivered') err(`${o.id}: delivered order has shipment ${s.status}`);
        if (o.status === 'returned' && s.status !== 'returned') err(`${o.id}: returned order has shipment ${s.status}`);
        if (o.status === 'shipped' && s.status !== 'in_transit') err(`${o.id}: shipped order has shipment ${s.status}`);
        if (o.status === 'processing' && s.status !== 'label_created') err(`${o.id}: processing order has shipment ${s.status}`);
        if (s.shipping_fee_bdt !== o.shipping_fee_bdt) err(`${o.id}: shipping fee mismatch with shipment`);
      }
    }
    if (o.status === 'cancelled' && o.shipment_id) err(`${o.id}: cancelled order must not have a shipment`);
  }
  for (const s of shipments) if (!O.has(s.order_id)) err(`${s.id}: unknown order ${s.order_id}`);
  for (const p of payments) if (!O.has(p.order_id)) err(`${p.id}: unknown order ${p.order_id}`);

  return errors;
};
