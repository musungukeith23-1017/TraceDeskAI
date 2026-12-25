# TraceDeskAI

AI-powered payment support, transaction investigation, and escalation operations desk built with **TensorPass AI Connect** (`@tensorpass/aiconnect` and `@tensorpass/aiconnect-react`).

> **Sandbox Notice:** All transactions, customer identifiers, and escalation tickets in this demo use fictional sandbox data.

## Key Features
- **Transaction Inspector:** Filter and inspect monitored payment records, risk scores, webhook delivery status, and settlement ETAs.
- **One-Click AI Tracing:** Launch contextual investigations directly from any transaction row into the embedded `AiChatInline` copilot.
- **Custom TensorPass Tooling (`ToolSource`):**
  - `lookup_transaction` — inspects ledger details and failure states for a given transaction ID.
  - `search_payment_policies` — queries internal SLA, webhook replay, refund, and dispute playbooks.
  - `create_support_case` — logs prioritized escalation tickets directly into the live support queue.
- **Zero-Backend Architecture:** Uses TensorPass `AiConnectProvider` and `ConnectButton` so operators connect their own AI provider session with no server-side API keys.

## Local Setup
1. Install dependencies: `npm install`
2. Create `.env.local` in the project root with `VITE_TENSORPASS_SITE_KEY=your_site_key_here`
3. Start the local dev server: `npm run dev`
