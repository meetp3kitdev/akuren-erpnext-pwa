import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ClipboardCheck,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import { fetchRecentStockEntries } from '../api/stock';
import { docStatusBadge, formatCurrency } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';

export default function StockHubPage() {
  const { t } = useTranslation();
  const { company } = useAuth();
  const navigate = useNavigate();

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchRecentStockEntries(25)
      .then((list) => setEntries(list))
      .catch((err) => setError(err?.message || t('common.loadError')))
      .finally(() => setLoading(false));
  }, [t]);

  const actions = [
    {
      title: t('stock.receipt'),
      desc: 'Material Receipt',
      icon: ArrowDownToLine,
      color: '#137333',
      bg: '#E6F4EA',
      to: '/stock/entry?type=Material%20Receipt',
    },
    {
      title: t('stock.issue'),
      desc: 'Material Issue',
      icon: ArrowUpFromLine,
      color: '#C5221F',
      bg: '#FCE8E6',
      to: '/stock/entry?type=Material%20Issue',
    },
    {
      title: t('stock.transfer'),
      desc: 'Material Transfer',
      icon: ArrowLeftRight,
      color: '#1967D2',
      bg: '#E8F0FE',
      to: '/stock/entry?type=Material%20Transfer',
    },
    {
      title: t('stock.count'),
      desc: 'Stock Reconciliation',
      icon: ClipboardCheck,
      color: '#6B21A8',
      bg: '#F3E8FF',
      to: '/stock/count',
    },
  ];

  return (
    <AppShell title={t('stock.hubTitle')}>
      <div className="stack-md">
        <div className="grid-2">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.desc}
                type="button"
                className="erp-card"
                onClick={() => navigate(act.to)}
                style={{ textAlign: 'left', cursor: 'pointer' }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 9,
                    background: act.bg,
                    color: act.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} />
                </span>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 10 }}>{act.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{act.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.recentStockEntries')}</h2>
          </div>

          {error && <div className="banner banner-danger">{error}</div>}

          {loading ? (
            <AkurenLoader size="md" label={t('common.loading')} />
          ) : entries.length === 0 ? (
            <div className="center-state">{t('common.noRecords')}</div>
          ) : (
            <div className="stack-sm">
              {entries.map((entry) => {
                const badge = docStatusBadge(entry.docstatus);
                return (
                  <div
                    key={entry.name}
                    style={{
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div className="row-between">
                      <strong>{entry.name}</strong>
                      <span className={`badge ${badge.className}`}>{t(badge.labelKey)}</span>
                    </div>
                    <div
                      className="row-between"
                      style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}
                    >
                      <span>{entry.stock_entry_type}</span>
                      <span>{entry.posting_date}</span>
                    </div>
                    <div
                      className="row-between"
                      style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}
                    >
                      <span>
                        {entry.from_warehouse ? `${entry.from_warehouse} → ` : ''}
                        {entry.to_warehouse || ''}
                      </span>
                      {entry.total_amount ? (
                        <strong>
                          {formatCurrency(
                            entry.total_amount,
                            company?.default_currency || 'INR'
                          )}
                        </strong>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
