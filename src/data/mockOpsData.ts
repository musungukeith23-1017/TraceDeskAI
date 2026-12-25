export type TransactionStatus =
  | 'settled'
  | 'pending_auth'
  | 'webhook_timeout'
  | 'partial_refund'
  | 'disputed';

export interface PaymentTransaction {
  id: string;
  merchant: string;
  customerEmail: string;
  amount: number;
  currency: 'USD' | 'KES' | 'EUR';
  channel: 'Card' | 'Bank Transfer' | 'Mobile Money';
  status: TransactionStatus;
  riskScore: number;
  createdAt: string;
  settlementEta: string;
  webhookDelivered: boolean;
  notes: string;
}

export interface PolicyArticle {
  id: string;
  title: string;
  category: 'Settlements' | 'Refunds' | 'Disputes' | 'Webhooks';
  sla: string;
  summary: string;
}

export interface SupportCase {
  id: string;
  txId: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Investigating' | 'Escalated';
  reason: string;
  createdAt: string;
  source: 'Agent' | 'TensorPass AI';
}

export const DEMO_BANNER_LABEL = 'DEMO SANDBOX — FICTIONAL DATA';

export const MOCK_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'TXN-90412',
    merchant: 'Savanna Goods Ltd',
    customerEmail: 'buyer.alpha@example.com',
    amount: 480,
    currency: 'USD',
    channel: 'Card',
    status: 'webhook_timeout',
    riskScore: 22,
    createdAt: '2026-12-24 14:05 UTC',
    settlementEta: '2026-12-26',
    webhookDelivered: false,
    notes: 'Issuer approved charge; merchant callback timed out after 10s.',
  },
  {
    id: 'TXN-90419',
    merchant: 'Rift Logistics',
    customerEmail: 'ops@riftlogistics.example',
    amount: 1250,
    currency: 'USD',
    channel: 'Bank Transfer',
    status: 'disputed',
    riskScore: 74,
    createdAt: '2026-12-23 19:40 UTC',
    settlementEta: 'On Hold',
    webhookDelivered: true,
    notes: 'Cardholder opened retrieval request; evidence bundle due in 48h.',
  },
  {
    id: 'TXN-90425',
    merchant: 'Nairobi Roasters',
    customerEmail: 'hello@nairobirc.example',
    amount: 18500,
    currency: 'KES',
    channel: 'Mobile Money',
    status: 'settled',
    riskScore: 9,
    createdAt: '2026-12-24 09:12 UTC',
    settlementEta: 'Settled',
    webhookDelivered: true,
    notes: 'Completed cleanly with instant confirmation receipt.',
  },
  {
    id: 'TXN-90431',
    merchant: 'Atelier Nord',
    customerEmail: 'care@ateliernord.example',
    amount: 310,
    currency: 'EUR',
    channel: 'Card',
    status: 'partial_refund',
    riskScore: 18,
    createdAt: '2026-12-22 16:28 UTC',
    settlementEta: '2026-12-25',
    webhookDelivered: true,
    notes: 'EUR 90 returned for damaged item; remaining balance reconciled.',
  },
  {
    id: 'TXN-90438',
    merchant: 'Harbor Cloud',
    customerEmail: 'billing@harborcloud.example',
    amount: 920,
    currency: 'USD',
    channel: 'Card',
    status: 'pending_auth',
    riskScore: 58,
    createdAt: '2026-12-24 14:33 UTC',
    settlementEta: 'Pending 3DS',
    webhookDelivered: false,
    notes: 'Awaiting step-up verification before capture window expires.',
  },
];

export const MOCK_POLICIES: PolicyArticle[] = [
  {
    id: 'POL-01',
    title: 'Webhook Timeout Replay & Reconciliation',
    category: 'Webhooks',
    sla: '15 min replay window',
    summary:
      'If gateway capture succeeds but webhookDelivered is false, verify ledger state before issuing a retry or manual refund.',
  },
  {
    id: 'POL-02',
    title: 'Chargeback Evidence & Hold Protocol',
    category: 'Disputes',
    sla: 'Escalate within 4 hours',
    summary:
      'Freeze payout holds on disputed transactions with riskScore >= 70 and attach fulfillment proof before network cutoff.',
  },
  {
    id: 'POL-03',
    title: 'Standard Settlement Windows',
    category: 'Settlements',
    sla: 'T+1 to T+2 business days',
    summary:
      'Card and mobile money batches settle on T+1 when verified; cross-border bank transfers may take up to T+2.',
  },
  {
    id: 'POL-04',
    title: 'Partial Refund Accounting',
    category: 'Refunds',
    sla: '5–10 business days',
    summary:
      'Partial refunds deduct from the original authorization without canceling unsettled merchant payouts unless flagged.',
  },
];

export const INITIAL_CASES: SupportCase[] = [
  {
    id: 'CASE-301',
    txId: 'TXN-90419',
    priority: 'High',
    status: 'Escalated',
    reason: 'Chargeback dispute requires merchant invoice & delivery log.',
    createdAt: '2026-12-24 10:15 UTC',
    source: 'Agent',
  },
];
