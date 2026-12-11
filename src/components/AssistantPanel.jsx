import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  ChevronRight,
  ExternalLink,
  History,
  MoreHorizontal,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchItems, fetchTotalItemCount } from '../api/items';
import { fetchLowStockItems } from '../api/stock';
import { listDocs } from '../api/doctype';

const PROVIDERS = [
  { id: 'claude', name: 'Claude', by: 'by Anthropic', mark: 'A\\' },
  { id: 'chatgpt', name: 'ChatGPT', by: 'by OpenAI', mark: '◎' },
  { id: 'gemini', name: 'Gemini', by: 'by Google', mark: '✦' },
  { id: 'more', name: 'More providers', by: 'Custom OpenAI-compatible', mark: '•••' },
];

const AI_CONFIG_KEY = 'akuren_erp_ai_provider_v1';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function AssistantPanel({ isOpen, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [selectedProvider, setSelectedProvider] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AI_CONFIG_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [configuring, setConfiguring] = useState(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [running, setRunning] = useState(false);

  if (!isOpen) return null;

  const displayName = user?.full_name || user?.name || 'Administrator';

  const handleSaveProvider = (e) => {
    e.preventDefault();
    const cfg = {
      id: configuring.id,
      name: configuring.name,
      connectedAt: new Date().toISOString(),
      hasKey: Boolean(apiKeyInput.trim()),
    };
    if (apiKeyInput.trim()) {
      localStorage.setItem(`${AI_CONFIG_KEY}_key_${configuring.id}`, apiKeyInput.trim());
    }
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg));
    setSelectedProvider(cfg);
    setConfiguring(null);
    setApiKeyInput('');
  };

  const runBuiltInErpAssistant = async (text) => {
    const q = text.trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setPrompt('');
    setRunning(true);

    try {
      const lower = q.toLowerCase();
      if (lower.includes('low stock') || lower.includes('stock')) {
        const bins = await fetchLowStockItems(8);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              bins.length === 0
                ? 'All items currently have stock above 5.'
                : `Found ${bins.length} low-stock bin(s): ${bins
                    .map((b) => `${b.item_code} (${b.actual_qty} @ ${b.warehouse})`)
                    .join(', ')}`,
            action: { label: 'Open Low Stock Report', route: '/reports?tab=low' },
          },
        ]);
      } else if (lower.includes('sales')) {
        const orders = await listDocs('Sales Order', { fields: ['name', 'customer', 'status'], limit: 5 });
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              orders.length === 0
                ? 'No Sales Orders found yet.'
                : `Latest Sales Orders: ${orders.map((o) => `${o.name} (${o.customer})`).join(', ')}`,
            action: { label: 'Open Sales Orders', route: '/doctype/Sales%20Order' },
          },
        ]);
      } else if (lower.includes('work') || lower.includes('mfg') || lower.includes('bom')) {
        const wos = await listDocs('Work Order', { fields: ['name', 'production_item', 'status'], limit: 5 });
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              wos.length === 0
                ? 'No Work Orders found yet.'
                : `Work Orders: ${wos.map((w) => `${w.name} (${w.production_item})`).join(', ')}`,
            action: { label: 'Open Work Orders', route: '/doctype/Work%20Order' },
          },
        ]);
      } else {
        const [count, items] = await Promise.all([
          fetchTotalItemCount(),
          fetchItems({ search: q, limit: 5 }),
        ]);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              items.length > 0
                ? `Matching parts for "${q}": ${items.map((i) => `${i.item_name} (${i.item_code})`).join(', ')}`
                : `Active items in ERPNext: ${count ?? '—'}. Try asking "low stock", "sales orders", "work orders", or a part code.`,
            action:
              items[0]
                ? { label: `Open ${items[0].item_code}`, route: `/parts/${encodeURIComponent(items[0].item_code)}` }
                : { label: 'Browse Parts', route: '/parts' },
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: err?.message || 'Unable to query ERPNext right now.' },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <aside
      className={`assistant-panel ${expanded ? 'expanded' : ''}`}
      aria-label="ERPNext AI Assistant"
    >
      <div className="assistant-header">
        <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
          {selectedProvider ? `Assistant · ${selectedProvider.name}` : ''}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 30, height: 30, border: 'none', background: 'transparent' }}
            onClick={() => setHistoryOpen((v) => !v)}
            title="History"
          >
            <History size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 30, height: 30, border: 'none', background: 'transparent' }}
            onClick={() => setExpanded((v) => !v)}
            title="Expand"
          >
            <ExternalLink size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 30, height: 30, border: 'none', background: 'transparent' }}
            onClick={onClose}
            title="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="assistant-body">
        {configuring ? (
          <form onSubmit={handleSaveProvider} className="stack-sm">
            <strong style={{ fontSize: 15 }}>Connect {configuring.name}</strong>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Key is stored only in this browser. Leave blank to use built-in ERPNext quick queries.
            </div>
            <input
              type="password"
              className="form-input"
              placeholder={`Enter ${configuring.name} API Key (optional)`}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
            />
            <div className="grid-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfiguring(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Connect
              </button>
            </div>
          </form>
        ) : messages.length === 0 ? (
          <div style={{ paddingTop: 28 }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ display: 'inline-flex', color: 'var(--text-primary)', marginBottom: 10 }}>
                <Bot size={26} />
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 700 }}>
                {getGreeting()}, {displayName}
              </h2>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {selectedProvider
                  ? `Connected to ${selectedProvider.name}. Ask about parts, stock, or orders.`
                  : t('desk.connectProvider')}
              </div>
            </div>

            {!selectedProvider && (
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  {t('desk.chooseProvider')}
                </div>
                <div className="stack-sm">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="provider-row"
                      onClick={() => setConfiguring(p)}
                    >
                      <span className="provider-mark">
                        {p.id === 'more' ? <MoreHorizontal size={15} /> : p.mark}
                      </span>
                      <span style={{ flex: 1, textAlign: 'left', fontSize: 13.5 }}>
                        <strong>{p.name}</strong>{' '}
                        {p.id !== 'more' && (
                          <span style={{ color: 'var(--text-muted)' }}>{p.by}</span>
                        )}
                      </span>
                      {p.id !== 'more' && <ChevronRight size={15} color="var(--text-muted)" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: 22 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                {t('desk.quickErpQueries')}
              </div>
              <div className="stack-sm">
                {['Show low stock items', 'Latest sales orders', 'Active work orders'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="sidebar-link"
                    style={{ border: '1px solid var(--border-color)', fontSize: 12.5 }}
                    onClick={() => runBuiltInErpAssistant(q)}
                  >
                    <Sparkles size={14} />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="stack-sm">
            {historyOpen && (
              <div className="row-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {messages.length} messages
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setMessages([]);
                    setHistoryOpen(false);
                  }}
                >
                  Clear Chat
                </button>
              </div>
            )}
            {messages.map((m, idx) => (
              <div
                key={idx}
                className="erp-card"
                style={{
                  background: m.role === 'user' ? 'var(--akuren-maroon-tint)' : 'var(--bg-subtle)',
                  padding: '10px 12px',
                  fontSize: 13,
                }}
              >
                <div>{m.text}</div>
                {m.action && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 8, minHeight: 30 }}
                    onClick={() => navigate(m.action.route)}
                  >
                    {m.action.label}
                  </button>
                )}
              </div>
            ))}
            {running && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Checking ERPNext...</div>}
          </div>
        )}
      </div>

      <form
        className="assistant-footer"
        onSubmit={(e) => {
          e.preventDefault();
          runBuiltInErpAssistant(prompt);
        }}
      >
        <input
          type="text"
          className="form-input"
          style={{ minHeight: 38, fontSize: 13 }}
          placeholder={t('desk.assistantPrompt')}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={running}>
          <Send size={14} />
        </button>
      </form>
    </aside>
  );
}
