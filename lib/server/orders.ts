import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { OrderRecord, OrderStatus } from '@/lib/types';
import { insforgeAdmin } from './insforge';

/**
 * Order persistence. Uses the InsForge `orders` table through the service key
 * when configured; otherwise an in-memory store (single Node process) so the
 * checkout flow works locally without a backend.
 *
 * Local-mode order ids are prefixed with `order_local_` — that prefix is how
 * the app tells a developer-mode order from a real Razorpay order.
 */

export const LOCAL_ORDER_PREFIX = 'order_local_';

export function isLocalOrderId(orderId: string): boolean {
  return orderId.startsWith(LOCAL_ORDER_PREFIX);
}

interface OrderRow {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  product_id: string | null;
  product_slug: string | null;
  product_name: string;
  edition_name: string;
  license_label: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  amount_inr: number;
  currency: string;
  status: OrderStatus;
  download_token: string;
  created_at: string;
  paid_at: string | null;
}

const g = globalThis as unknown as { __cinderOrders?: Map<string, OrderRecord> };
function localOrders(): Map<string, OrderRecord> {
  if (!g.__cinderOrders) g.__cinderOrders = new Map();
  return g.__cinderOrders;
}

/**
 * Developer-mode orders are mirrored to `.local-orders.json` in the project
 * root, so they survive a `next start` restart and both ports (3000 / 3001)
 * share the same book. The in-memory map is a cache; the file wins on read.
 */
const LOCAL_STORE_FILE = path.join(process.cwd(), '.local-orders.json');

function readLocalFile(): Record<string, OrderRecord> {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(LOCAL_STORE_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, OrderRecord>;
    }
  } catch {
    // first run or unreadable: start clean
  }
  return {};
}

function writeLocalFile(all: Record<string, OrderRecord>): void {
  try {
    const tmp = `${LOCAL_STORE_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(all), 'utf8');
    fs.renameSync(tmp, LOCAL_STORE_FILE);
  } catch {
    // disk not writable: the in-memory map still answers for this process
  }
}

function localSave(record: OrderRecord): void {
  localOrders().set(record.razorpayOrderId, record);
  const all = readLocalFile();
  all[record.razorpayOrderId] = record;
  writeLocalFile(all);
}

function localGet(orderId: string): OrderRecord | null {
  const fromFile = readLocalFile()[orderId];
  if (fromFile) return fromFile;
  return localOrders().get(orderId) ?? null;
}

function localFindByToken(token: string): OrderRecord | null {
  for (const record of Object.values(readLocalFile())) {
    if (record.downloadToken === token) return record;
  }
  for (const record of localOrders().values()) {
    if (record.downloadToken === token) return record;
  }
  return null;
}

function rowToRecord(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    razorpaySignature: row.razorpay_signature,
    productId: row.product_id ?? '',
    productSlug: row.product_slug ?? '',
    productName: row.product_name,
    editionName: row.edition_name,
    licenseLabel: row.license_label,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    amountPaise: Number(row.amount_inr) || 0,
    currency: row.currency || 'INR',
    status: row.status,
    downloadToken: row.download_token,
    createdAt: row.created_at,
    paidAt: row.paid_at,
  };
}

export interface NewOrderInput {
  razorpayOrderId: string;
  productId: string;
  productSlug: string;
  productName: string;
  editionName: string;
  licenseLabel: string;
  amountPaise: number;
  currency?: string;
}

export async function insertOrder(input: NewOrderInput): Promise<OrderRecord | null> {
  const record: OrderRecord = {
    id: randomUUID(),
    razorpayOrderId: input.razorpayOrderId,
    razorpayPaymentId: null,
    razorpaySignature: null,
    productId: input.productId,
    productSlug: input.productSlug,
    productName: input.productName,
    editionName: input.editionName,
    licenseLabel: input.licenseLabel,
    customerName: null,
    customerEmail: null,
    customerPhone: null,
    amountPaise: input.amountPaise,
    currency: input.currency ?? 'INR',
    status: 'created',
    downloadToken: randomUUID(),
    createdAt: new Date().toISOString(),
    paidAt: null,
  };

  const admin = insforgeAdmin();
  if (admin) {
    try {
      const { data, error } = await admin.database
        .from('orders')
        .insert([
          {
            razorpay_order_id: record.razorpayOrderId,
            product_id: record.productId,
            product_slug: record.productSlug,
            product_name: record.productName,
            edition_name: record.editionName,
            license_label: record.licenseLabel,
            amount_inr: record.amountPaise,
            currency: record.currency,
            status: record.status,
            download_token: record.downloadToken,
          },
        ])
        .select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        return rowToRecord(data[0] as unknown as OrderRow);
      }
      return null;
    } catch {
      return null;
    }
  }

  localSave(record);
  return record;
}

export async function getOrderByRazorpayId(orderId: string): Promise<OrderRecord | null> {
  const admin = insforgeAdmin();
  if (admin) {
    try {
      const { data, error } = await admin.database
        .from('orders')
        .select('*')
        .eq('razorpay_order_id', orderId)
        .limit(1);
      if (error || !Array.isArray(data) || data.length === 0) return null;
      return rowToRecord(data[0] as unknown as OrderRow);
    } catch {
      return null;
    }
  }
  return localGet(orderId);
}

export async function findOrderByDownloadToken(token: string): Promise<OrderRecord | null> {
  if (!token) return null;
  const admin = insforgeAdmin();
  if (admin) {
    try {
      const { data, error } = await admin.database
        .from('orders')
        .select('*')
        .eq('download_token', token)
        .limit(1);
      if (error || !Array.isArray(data) || data.length === 0) return null;
      return rowToRecord(data[0] as unknown as OrderRow);
    } catch {
      return null;
    }
  }
  return localFindByToken(token);
}

export interface PaidPatch {
  paymentId: string;
  signature?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
}

/**
 * Idempotently mark an order paid. If it is already paid the existing record
 * is returned untouched.
 */
export async function markOrderPaid(orderId: string, patch: PaidPatch): Promise<OrderRecord | null> {
  const existing = await getOrderByRazorpayId(orderId);
  if (!existing) return null;
  if (existing.status === 'paid') return existing;

  const paidAt = new Date().toISOString();
  const admin = insforgeAdmin();

  if (admin) {
    try {
      const { data, error } = await admin.database
        .from('orders')
        .update({
          status: 'paid',
          razorpay_payment_id: patch.paymentId,
          razorpay_signature: patch.signature ?? null,
          customer_name: patch.customerName ?? existing.customerName ?? null,
          customer_email: patch.customerEmail ?? existing.customerEmail ?? null,
          customer_phone: patch.customerPhone ?? existing.customerPhone ?? null,
          paid_at: paidAt,
        })
        .eq('razorpay_order_id', orderId)
        .select('*');
      if (error || !Array.isArray(data) || data.length === 0) return null;
      return rowToRecord(data[0] as unknown as OrderRow);
    } catch {
      return null;
    }
  }

  const record = localGet(orderId);
  if (!record) return null;
  const paid: OrderRecord = {
    ...record,
    status: 'paid',
    razorpayPaymentId: patch.paymentId,
    razorpaySignature: patch.signature ?? null,
    customerName: patch.customerName ?? record.customerName ?? null,
    customerEmail: patch.customerEmail ?? record.customerEmail ?? null,
    customerPhone: patch.customerPhone ?? record.customerPhone ?? null,
    paidAt,
  };
  localSave(paid);
  return paid;
}
