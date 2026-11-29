// Markdown renderers for the RAG knowledge base. Every record is its own "##" section and is
// written so it makes sense on its own: IDs always appear next to human-readable names.
import { taka } from './util.mjs';

const d = (s) => (s ? s.slice(0, 10) : 'n/a');
const list = (items) => items.map((i) => `- ${i}`).join('\n');
const kv = (obj) => Object.entries(obj).map(([k, v]) => `- **${k}:** ${v}`).join('\n');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const header = (title, intro) => `# ${title}\n\n${intro}\n\n> All data in this file is fictional mock data for the PetZone demo store (currency: BDT, Bangladeshi Taka).\n`;

export const productsMd = ({ products, categories }) => {
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const out = [header('PetZone Product Catalogue', `PetZone sells cat food, beds, collars, litter boxes, medicines and toys. This catalogue lists ${products.length} products in ${categories.length} categories: ${categories.map((c) => c.name).join(', ')}.`)];
  for (const p of products) {
    const stock = p.stock_quantity === 0 ? 'currently out of stock (sold out)' : p.stock_quantity <= 10 ? `low on stock, only ${p.stock_quantity} units left` : `in stock, ${p.stock_quantity} units available`;
    const sale = p.compare_at_price_bdt ? ` It is on sale, reduced from ${taka(p.compare_at_price_bdt)}.` : '';
    out.push(`## ${p.name} (${p.id})

${p.name} (product ID ${p.id}, SKU ${p.sku}) is a ${cat[p.category].name} product by ${p.brand}. It costs ${taka(p.price_bdt)}.${sale} It is ${stock}. Customers rate it ${p.rating} out of 5 from ${p.review_count} reviews.

${p.description}

${kv({
      'Product ID': p.id,
      Category: `${cat[p.category].name} (${p.category})`,
      Brand: p.brand,
      'Price (BDT)': p.price_bdt,
      ...(p.compare_at_price_bdt ? { 'Compare-at price (BDT)': p.compare_at_price_bdt } : {}),
      'Stock quantity': p.stock_quantity,
      Tags: p.tags.join(', '),
      'Product page': `/products/${p.slug}/`,
      Images: plural(p.images.length, 'photo'),
    })}

**Specifications**

${kv(p.specs)}
`);
  }
  return out.join('\n');
};

export const customersMd = ({ customers, categories, orders }) => {
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const out = [header('PetZone Customers and Pets', `Recurring buyers of PetZone, the pets they own and the product categories they like to buy. ${customers.length} customers.`)];
  for (const c of customers) {
    const mine = orders.filter((o) => o.customer_id === c.id);
    out.push(`## ${c.name} (${c.id})

${c.name} (customer ID ${c.id}) lives in ${c.area}, ${c.city} and joined PetZone on ${c.joined_at}. They are a ${c.loyalty_tier} tier customer who usually pays with ${c.preferred_payment}. They like to buy ${c.favorite_categories.map((s) => cat[s]).join(', ')}. They have placed ${plural(c.order_count, 'order')} worth ${taka(c.lifetime_spend_bdt)} in total (excluding cancelled, returned and unpaid orders).

${kv({ 'Customer ID': c.id, Email: c.email, Phone: c.phone, 'Delivery address': c.address, 'Loyalty tier': c.loyalty_tier, 'Preferred payment': c.preferred_payment, 'Favourite categories': c.favorite_categories.map((s) => cat[s]).join(', ') })}

**Pets owned by ${c.name} (${c.id})**

${list(c.pets.map((p) => `${p.name}, a ${p.age_years === 0 ? 'kitten under 1 year old' : plural(p.age_years, 'year') + ' old'} ${p.breed} ${p.species}. ${p.notes}`))}

**Orders by ${c.name} (${c.id})**

${list(mine.map((o) => `${o.id} on ${d(o.placed_at)}: ${taka(o.total_bdt)}, status ${o.status}`))}
`);
  }
  return out.join('\n');
};

export const ordersMd = ({ orders, payments, shipments }) => {
  const out = [header('PetZone Orders', `Sample customer orders. ${orders.length} orders. Statuses: processing, shipped, delivered, returned, cancelled, awaiting_payment. Shipping fee rules: BDT 70 inside Dhaka city, BDT 130 elsewhere, free when the subtotal is BDT 3,000 or more.`)];
  for (const o of orders) {
    const pay = payments.find((p) => p.id === o.payment_id);
    const ship = shipments.find((s) => s.id === o.shipment_id);
    out.push(`## Order ${o.id} by ${o.customer_name} (${o.customer_id})

Order ${o.id} was placed by ${o.customer_name} (${o.customer_id}) on ${d(o.placed_at)} and its status is **${o.status}**. The total is ${taka(o.total_bdt)}, paid by ${o.payment_method}. Payment ${pay.id} is ${pay.status}.${ship ? ` Shipment ${ship.id} is carried by ${ship.courier} with status ${ship.status}.` : ' It has no shipment.'}${o.note ? ` Note: ${o.note}` : ''}

**Items**

${list(o.items.map((i) => `${i.quantity} x ${i.name} (${i.product_id}) at ${taka(i.unit_price_bdt)} each = ${taka(i.line_total_bdt)}`))}

${kv({
      'Order ID': o.id,
      'Customer': `${o.customer_name} (${o.customer_id})`,
      'Placed at': o.placed_at,
      Status: o.status,
      'Subtotal (BDT)': o.subtotal_bdt,
      'Coupon': o.coupon_code ? `${o.coupon_code} (-${taka(o.discount_bdt)})` : 'none',
      'Shipping fee (BDT)': o.shipping_fee_bdt,
      'Total (BDT)': o.total_bdt,
      'Payment method': o.payment_method,
      'Payment ID': o.payment_id,
      'Shipment ID': o.shipment_id ?? 'none',
      'Delivery address': o.delivery_address,
    })}
`);
  }
  return out.join('\n');
};

export const shipmentsMd = ({ shipments }) => {
  const out = [header('PetZone Shipments', `Sample shipment records, one per dispatched or ready-to-ship order. ${shipments.length} shipments. Couriers: Pathao and RedX inside Dhaka city; Steadfast and Sundarban Courier elsewhere.`)];
  for (const s of shipments) {
    out.push(`## Shipment ${s.id} for order ${s.order_id}

Shipment ${s.id} carries order ${s.order_id} for ${s.customer_name} (${s.customer_id}) via ${s.courier}, tracking number ${s.tracking_number}. Its current status is **${s.status}**. ${s.delivered_at ? `It was delivered on ${d(s.delivered_at)}.` : s.dispatched_at ? `It was picked up on ${d(s.dispatched_at)} and is expected on ${s.estimated_delivery}.` : `It has not been picked up yet; the courier label has been created and delivery is expected around ${s.estimated_delivery}.`}

${kv({ 'Shipment ID': s.id, 'Order ID': s.order_id, Courier: s.courier, 'Tracking number': s.tracking_number, Zone: s.zone === 'inside_dhaka' ? 'Inside Dhaka (BDT 70)' : 'Outside Dhaka (BDT 130)', 'Shipping fee charged (BDT)': s.shipping_fee_bdt, 'Delivery address': s.delivery_address, Status: s.status, 'Dispatched at': s.dispatched_at ?? 'not yet', 'Estimated delivery': s.estimated_delivery, 'Delivered at': s.delivered_at ?? 'not yet' })}

**Tracking history**

${list(s.events.map((e) => `${e.at}: ${e.status} (${e.location})`))}
`);
  }
  return out.join('\n');
};

export const paymentsMd = ({ payments }) => {
  const out = [header('PetZone Payments', `Sample payment records, one per order. ${payments.length} payments. Methods: bKash, Nagad, Card (via SSLCommerz) and Cash on Delivery (COD). Statuses: paid, pending, failed, refunded, cancelled.`)];
  for (const p of payments) {
    out.push(`## Payment ${p.id} for order ${p.order_id}

Payment ${p.id} is a ${taka(p.amount_bdt)} ${p.method} payment by ${p.customer_name} (${p.customer_id}) for order ${p.order_id}. Its status is **${p.status}**.${p.paid_at ? ` It was paid on ${d(p.paid_at)}.` : ''}${p.failure_reason ? ` Failure reason: ${p.failure_reason}` : ''}${p.refund ? ` ${taka(p.refund.amount_bdt)} was refunded on ${d(p.refund.refunded_at)} (${p.refund.method}). Reason: ${p.refund.reason}` : ''}

${kv({ 'Payment ID': p.id, 'Order ID': p.order_id, Customer: `${p.customer_name} (${p.customer_id})`, Method: p.method, Gateway: p.gateway, 'Amount (BDT)': p.amount_bdt, 'Transaction ID': p.transaction_id ?? 'none', Status: p.status, 'Created at': p.created_at, 'Paid at': p.paid_at ?? 'not paid' })}
`);
  }
  return out.join('\n');
};

export const faqMd = ({ faqs }) => {
  const groups = [...new Set(faqs.map((f) => f.category))];
  const out = [header('PetZone Frequently Asked Questions', `Answers about ordering, shipping, payments, returns and cat products. ${faqs.length} questions.`)];
  for (const g of groups) {
    out.push(`## ${g}\n`);
    for (const f of faqs.filter((x) => x.category === g)) out.push(`### ${f.question} (${f.id})\n\n**Category:** ${g}\n\n${f.answer}\n`);
  }
  return out.join('\n');
};

export const policiesMd = ({ policies, company }) => {
  const out = [header('PetZone Terms and Policies', `Terms of service and ecommerce policies of ${company.name}. Contact: ${company.email}, ${company.phone}, ${company.hours}.`)];
  for (const p of policies) {
    out.push(`## ${p.title}

**Policy ID:** ${p.id} · **Last updated:** ${p.last_updated}

${p.summary}

${p.clauses.map((c, i) => `${i + 1}. ${c.text}`).join('\n')}
`);
  }
  return out.join('\n');
};
