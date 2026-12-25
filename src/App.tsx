import { useMemo, useRef, useState } from 'react';
import {
  AiChatInline,
  AiConnectProvider,
  ConnectButton,
  type AiModuleHandle,
} from '@tensorpass/aiconnect-react';
import {
  aiConnectClient,
  createTraceDeskToolSource,
  hasSiteKey,
} from './ai/tensorpassClient';
import {
  DEMO_BANNER_LABEL,
  INITIAL_CASES,
  MOCK_POLICIES,
  MOCK_TRANSACTIONS,
  type PaymentTransaction,
  type SupportCase,
} from './data/mockOpsData';
import './App.css';

type ActiveTab = 'transactions' | 'policies' | 'cases';

const SYSTEM_PROMPT = `You are TraceDeskAI, a senior payment operations and transaction investigation copilot running on fictional sandbox data.
Always inspect the relevant transaction with lookup_transaction and check SLA rules with search_payment_policies before recommending actions.
When an issue requires human intervention (such as webhook_timeout, disputed high-risk payments, or stalled 3DS auth), offer or call create_support_case with a clear summary.
Keep answers structured, concise, and actionable for a support specialist.`;

function TraceDeskWorkbench() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('transactions');
  const [txSearch, setTxSearch] = useState('');
  const [policySearch, setPolicySearch] = useState('');
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction>(
    MOCK_TRANSACTIONS[0],
  );
  const [cases, setCases] = useState<SupportCase[]>(INITIAL_CASES);
  const chatRef = useRef<AiModuleHandle>(null);

  const toolSource = useMemo(
    () =>
      createTraceDeskToolSource((newCase) => {
        setCases((prev) => [newCase, ...prev]);
      }),
    [],
  );

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    if (!q) return MOCK_TRANSACTIONS;
    return MOCK_TRANSACTIONS.filter(
      (tx) =>
        tx.id.toLowerCase().includes(q) ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.status.toLowerCase().includes(q) ||
        tx.channel.toLowerCase().includes(q),
    );
  }, [txSearch]);

  const filteredPolicies = useMemo(() => {
    const q = policySearch.trim().toLowerCase();
    if (!q) return MOCK_POLICIES;
    return MOCK_POLICIES.filter(
      (pol) =>
        pol.title.toLowerCase().includes(q) ||
        pol.category.toLowerCase().includes(q) ||
        pol.summary.toLowerCase().includes(q),
    );
  }, [policySearch]);

  const triggerInvestigation = (tx: PaymentTransaction) => {
    setSelectedTx(tx);
    chatRef.current?.ask(
      `Investigate ${tx.id} (${tx.merchant}, ${tx.amount} ${tx.currency}, status: ${tx.status}). Check applicable policies and tell me whether to escalate.`,
    );
  };

  const openCount = cases.length;
  const attentionTxCount = MOCK_TRANSACTIONS.filter(
    (t) => t.status !== 'settled',
  ).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark">TD</div>
          <div>
            <div className="brand-title-row">
              <h1>TraceDeskAI</h1>
              <span className="sandbox-pill">{DEMO_BANNER_LABEL}</span>
            </div>
            <p className="brand-subtitle">
              Payment Support, Transaction Tracing &amp; Escalation Desk powered by TensorPass AI Connect
            </p>
          </div>
        </div>

        <div className="topbar-actions">
          <span className={`key-badge ${hasSiteKey ? 'ok' : 'warn'}`}>
            {hasSiteKey ? 'Site Key Active' : 'Missing VITE_TENSORPASS_SITE_KEY'}
          </span>
          <ConnectButton />
        </div>
      </header>

      <section className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-label">Monitored Transactions</span>
          <strong className="kpi-value">{MOCK_TRANSACTIONS.length}</strong>
          <span className="kpi-foot">{attentionTxCount} requiring review</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Active Escalations</span>
          <strong className="kpi-value">{openCount}</strong>
          <span className="kpi-foot">Live queue synced with AI tools</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Policy Playbooks</span>
          <strong className="kpi-value">{MOCK_POLICIES.length}</strong>
          <span className="kpi-foot">Webhooks, Disputes, Refunds, SLAs</span>
        </div>
      </section>

      <main className="workspace-grid">
        <section className="ops-panel">
          <div className="tab-bar">
            <button
              type="button"
              className={activeTab === 'transactions' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('transactions')}
            >
              Transaction Inspector ({MOCK_TRANSACTIONS.length})
            </button>
            <button
              type="button"
              className={activeTab === 'policies' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('policies')}
            >
              Policy Playbooks ({MOCK_POLICIES.length})
            </button>
            <button
              type="button"
              className={activeTab === 'cases' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('cases')}
            >
              Escalation Queue ({cases.length})
            </button>
          </div>

          {activeTab === 'transactions' && (
            <div className="tab-content">
              <div className="toolbar">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Filter by TXN ID, merchant, status, or channel..."
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                />
              </div>

              <div className="table-wrap">
                <table className="ops-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Merchant</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Risk</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className={selectedTx.id === tx.id ? 'selected-row' : ''}
                        onClick={() => setSelectedTx(tx)}
                      >
                        <td className="mono">{tx.id}</td>
                        <td>{tx.merchant}</td>
                        <td className="mono">
                          {tx.amount.toLocaleString()} {tx.currency}
                        </td>
                        <td>
                          <span className={`status-pill status-${tx.status}`}>
                            {tx.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="mono">{tx.riskScore}/100</td>
                        <td>
                          <button
                            type="button"
                            className="mini-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerInvestigation(tx);
                            }}
                          >
                            Trace with AI
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="inspector-card">
                <div className="inspector-head">
                  <div>
                    <span className="eyebrow">Selected Ledger Record</span>
                    <h3>
                      {selectedTx.id} — {selectedTx.merchant}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => triggerInvestigation(selectedTx)}
                  >
                    Investigate in Copilot
                  </button>
                </div>
                <div className="inspector-grid">
                  <div>
                    <span className="meta-label">Customer</span>
                    <p>{selectedTx.customerEmail}</p>
                  </div>
                  <div>
                    <span className="meta-label">Channel &amp; Created</span>
                    <p>
                      {selectedTx.channel} · {selectedTx.createdAt}
                    </p>
                  </div>
                  <div>
                    <span className="meta-label">Webhook Delivered</span>
                    <p>{selectedTx.webhookDelivered ? 'Yes (200 OK)' : 'No (Timed Out)'}</p>
                  </div>
                  <div>
                    <span className="meta-label">Settlement ETA</span>
                    <p>{selectedTx.settlementEta}</p>
                  </div>
                </div>
                <p className="inspector-note">{selectedTx.notes}</p>
              </div>
            </div>
          )}

          {activeTab === 'policies' && (
            <div className="tab-content">
              <div className="toolbar">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search settlement, webhook, refund, or dispute playbooks..."
                  value={policySearch}
                  onChange={(e) => setPolicySearch(e.target.value)}
                />
              </div>
              <div className="card-list">
                {filteredPolicies.map((pol) => (
                  <article key={pol.id} className="policy-card">
                    <div className="policy-head">
                      <span className="cat-tag">{pol.category}</span>
                      <span className="sla-tag">SLA: {pol.sla}</span>
                    </div>
                    <h4>
                      {pol.id}: {pol.title}
                    </h4>
                    <p>{pol.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'cases' && (
            <div className="tab-content">
              <div className="card-list">
                {cases.map((item) => (
                  <article key={item.id} className="case-card">
                    <div className="policy-head">
                      <span className="mono">
                        {item.id} · {item.txId}
                      </span>
                      <span className={`prio-pill prio-${item.priority.toLowerCase()}`}>
                        {item.priority} Priority · {item.source}
                      </span>
                    </div>
                    <p className="case-reason">{item.reason}</p>
                    <span className="case-time">
                      Status: {item.status} · Created {item.createdAt}
                    </span>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        <aside className="ai-panel">
          <AiChatInline
            ref={chatRef}
            title="TraceDeskAI Investigation Copilot"
            intro="Ask me to trace any transaction ID (e.g. TXN-90412), verify SLA policies, or open an escalation case."
            placeholder="e.g. Trace TXN-90412 and check webhook replay policy..."
            system={SYSTEM_PROMPT}
            tools={toolSource}
            toolLabels={{
              search_payment_policies: 'Searching payment policy playbooks',
              lookup_transaction: 'Inspecting transaction ledger record',
              create_support_case: 'Logging escalation ticket in queue',
            }}
            suggestions={[
              'Investigate TXN-90412 and check if we should replay the webhook or escalate.',
              'Review disputed payment TXN-90419 against our chargeback hold protocol.',
              'Summarize all unsettled transactions and open a High priority ticket for the riskiest one.',
            ]}
          />
        </aside>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AiConnectProvider client={aiConnectClient}>
      <TraceDeskWorkbench />
    </AiConnectProvider>
  );
}
