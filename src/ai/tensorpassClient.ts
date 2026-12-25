import { AiConnect, type ToolDefinition, type ToolSource } from '@tensorpass/aiconnect';
import {
  MOCK_POLICIES,
  MOCK_TRANSACTIONS,
  type SupportCase,
} from '../data/mockOpsData';

const siteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY as string | undefined;

export const hasSiteKey = Boolean(siteKey && siteKey.trim().length > 0);

export const aiConnectClient = new AiConnect({
  siteKey: siteKey ?? '',
});

export function searchPaymentPolicies(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return MOCK_POLICIES;

  const matches = MOCK_POLICIES.filter(
    (policy) =>
      policy.title.toLowerCase().includes(normalized) ||
      policy.summary.toLowerCase().includes(normalized) ||
      policy.category.toLowerCase().includes(normalized),
  );

  return matches.length > 0 ? matches : MOCK_POLICIES;
}

export function lookupTransaction(txId: string) {
  const normalized = txId.trim().toUpperCase();
  const tx = MOCK_TRANSACTIONS.find((item) => item.id.toUpperCase() === normalized);
  return tx ?? { error: `No demo transaction found for ${txId}` };
}

export function buildEscalationCase(
  txId: string,
  reason: string,
  priority: SupportCase['priority'] = 'Medium',
  onCreateCase: (newCase: SupportCase) => void,
): SupportCase {
  const created: SupportCase = {
    id: `CASE-${Math.floor(400 + Math.random() * 599)}`,
    txId: txId.trim().toUpperCase() || 'GENERAL',
    priority,
    status: 'Open',
    reason: reason.trim() || 'Escalated from TraceDeskAI assistant.',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    source: 'TensorPass AI',
  };
  onCreateCase(created);
  return created;
}

const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: 'search_payment_policies',
    title: 'Search Payment Policies',
    description:
      'Search TraceDeskAI internal payment operations policies, settlement SLAs, webhook replay rules, and dispute guidelines.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Keywords such as webhook, dispute, refund, or settlement',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'lookup_transaction',
    title: 'Lookup Transaction',
    description:
      'Inspect a demo payment transaction by ID (e.g. TXN-90412) to view status, risk score, webhook delivery, and settlement ETA.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        txId: {
          type: 'string',
          description: 'Transaction identifier like TXN-90412',
        },
      },
      required: ['txId'],
    },
  },
  {
    name: 'create_support_case',
    title: 'Create Escalation Case',
    description:
      'Create a new payment operations escalation ticket in the live TraceDeskAI queue.',
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        txId: {
          type: 'string',
          description: 'Related transaction ID (e.g. TXN-90412)',
        },
        reason: {
          type: 'string',
          description: 'Concise investigation findings and recommended action',
        },
        priority: {
          type: 'string',
          enum: ['Low', 'Medium', 'High'],
          description: 'Ticket urgency based on risk score and SLA',
        },
      },
      required: ['txId', 'reason'],
    },
  },
];

export function createTraceDeskToolSource(
  onCreateCase: (newCase: SupportCase) => void,
): ToolSource {
  return {
    async listTools() {
      return TOOL_DEFINITIONS;
    },
    async callTool(name, args) {
      if (name === 'search_payment_policies') {
        const query = typeof args.query === 'string' ? args.query : '';
        return JSON.stringify(searchPaymentPolicies(query), null, 2);
      }
      if (name === 'lookup_transaction') {
        const txId = typeof args.txId === 'string' ? args.txId : '';
        return JSON.stringify(lookupTransaction(txId), null, 2);
      }
      if (name === 'create_support_case') {
        const txId = typeof args.txId === 'string' ? args.txId : 'GENERAL';
        const reason =
          typeof args.reason === 'string'
            ? args.reason
            : 'Escalated during AI trace.';
        const rawPriority = args.priority;
        const priority: SupportCase['priority'] =
          rawPriority === 'Low' || rawPriority === 'High' || rawPriority === 'Medium'
            ? rawPriority
            : 'Medium';
        const ticket = buildEscalationCase(txId, reason, priority, onCreateCase);
        return JSON.stringify(
          { status: 'created', ticket },
          null,
          2,
        );
      }
      return JSON.stringify({ error: `Unknown tool: ${name}` });
    },
  };
}
