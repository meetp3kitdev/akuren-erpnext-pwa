import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Factory,
  Landmark,
  Package,
  PlusCircle,
  QrCode,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import { fetchTotalItemCount } from '../api/items';
import { fetchLowStockItems, fetchRecentStockEntries } from '../api/stock';
import { listDocs } from '../api/doctype';
import { docStatusBadge, formatCurrency } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useLiveSync } from '../hooks/useLiveSync';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { company } = useAuth();
  const navigate = useNavigate();

  const [itemCount, setItemCount] = useState(null);
  const [lowStockCount, setLowStockCount] = useState(null);
  const [soCount, setSoCount] = useState(null);
  const [woCount, setWoCount] = useState(null);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [syncTick, setSyncTick] = useState(0);

  useLiveSync(() => setSyncTick((n) => n + 1));

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [total, lowStock, entries, salesOrders, workOrders] = await Promise.all([
          fetchTotalItemCount(),
          fetchLowStockItems(20).catch(() => []),
          fetchRecentStockEntries(6).catch(() => []),
          listDocs('Sales Order', { fields: ['name'], limit: 100 }).catch(() => []),
          listDocs('Work Order', { fields: ['name'], limit: 100 }).catch(() => []),
        ]);
        if (!active) return;
        setItemCount(total);
        setLowStockCount(lowStock.length);
        setSoCount(salesOrders.length);
        setWoCount(workOrders.length);
        setRecentEntries(entries);
      } catch (err) {
        if (active) setError(err?.message || t('common.loadError'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [syncTick, t]);

  const shortcuts = [
    { label: t('dashboard.scanPart'), icon: QrCode, color: '#9c2f2a', bg: '#f8eae9', to: '/scan' },
    { label: t('dashboard.newPart'), icon: PlusCircle, color: '#b06000', bg: '#fff8e6', to: '/parts/new' },
    { label: t('stock.receipt'), icon: ArrowDownToLine, color: '#137333', bg: '#e6f4ea', to: '/stock/entry?type=Material%20Receipt' },
    { label: t('stock.issue'), icon: ArrowUpFromLine, color: '#c5221f', bg: '#fce8e6', to: '/stock/entry?type=Material%20Issue' },
    { label: t('stock.transfer'), icon: ArrowLeftRight, color: '#1967d2', bg: '#e8f0fe', to: '/stock/entry?type=Material%20Transfer' },
    { label: t('stock.count'), icon: ClipboardCheck, color: '#6b21a8', bg: '#f3e8ff', to: '/stock/count' },
    { label: 'Sales Order', icon: TrendingUp, color: '#9c2f2a', bg: '#f8eae9', to: '/doctype/Sales%20Order' },
    { label: 'Purchase Order', icon: ShoppingBag, color: '#0f766e', bg: '#ccfbf1', to: '/doctype/Purchase%20Order' },
    { label: 'Work Order', icon: Factory, color: '#84100a', bg: '#f8eae9', to: '/doctype/Work%20Order' },
    { label: t('nav.warehouses'), icon: Boxes, color: '#0f766e', bg: '#ccfbf1', to: '/warehouses' },
  ];

  const moduleCards = [
    { id: 'stock', label: 'Stock & Inventory', sub: 'Items, Warehouses, Stock Entry', icon: Package, to: '/module/stock' },
    { id: 'buying', label: 'Buying', sub: 'Suppliers, PO, Purchase Receipt', icon: ShoppingBag, to: '/module/buying' },
    { id: 'selling', label: 'Selling & CRM', sub: 'Customers, Leads, Quotations, SO', icon: TrendingUp, to: '/module/selling' },
    { id: 'manufacturing', label: 'Manufacturing', sub: 'BOM, Work Order, Job Card', icon: Factory, to: '/module/manufacturing' },
    { id: 'accounting', label: 'Accounting', sub: 'Invoices, Payments, GL, Accounts', icon: Landmark, to: '/module/accounting' },
    { id: 'hr_projects', label: 'HR, Projects & Assets', sub: 'Employees, Tasks, Assets, Users', icon: Users, to: '/module/hr_projects' },
    { id: 'reports', label: 'Reports', sub: 'Stock Balance, Ledger, GL', icon: BarChart3, to: '/reports' },
    { id: 'settings', label: 'Settings', sub: 'Stock, System, Buying, Selling', icon: Settings, to: '/module/settings' },
  ];

  return (
    <AppShell title={t('dashboard.title')} activeModule="home">
      <div className="stack-md">
        {error && <div className="banner banner-danger">{error}</div>}

        {/* KPI Row */}
        <div className="grid-2">
          <button
            type="button"
            className="erp-card erp-card-amber"
            style={{ textAlign: 'left', cursor: 'pointer' }}
            onClick={() => navigate('/parts')}
          >
            <div className="row-between">
              <Package size={18} color="var(--akuren-maroon)" />
              <span className="badge badge-neutral">Item</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {itemCount === null ? '—' : itemCount}
            </div>
            <div className="kpi-label">{t('dashboard.totalParts')}</div>
          </button>

          <button
            type="button"
            className="erp-card"
            style={{ textAlign: 'left', cursor: 'pointer', borderTop: '4px solid #c5221f' }}
            onClick={() => navigate('/reports?tab=low')}
          >
            <div className="row-between">
              <AlertTriangle size={18} color="#c5221f" />
              <span className="badge badge-danger">Bin</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {lowStockCount === null ? '—' : lowStockCount}
            </div>
            <div className="kpi-label">{t('dashboard.lowStockBins')}</div>
          </button>

          <button
            type="button"
            className="erp-card"
            style={{ textAlign: 'left', cursor: 'pointer' }}
            onClick={() => navigate('/doctype/Sales%20Order')}
          >
            <div className="row-between">
              <TrendingUp size={18} color="var(--akuren-maroon)" />
              <span className="badge badge-info">Selling</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {soCount === null ? '—' : soCount}
            </div>
            <div className="kpi-label">Sales Orders</div>
          </button>

          <button
            type="button"
            className="erp-card"
            style={{ textAlign: 'left', cursor: 'pointer' }}
            onClick={() => navigate('/doctype/Work%20Order')}
          >
            <div className="row-between">
              <Factory size={18} color="var(--akuren-maroon)" />
              <span className="badge badge-warning">Mfg</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {woCount === null ? '—' : woCount}
            </div>
            <div className="kpi-label">Work Orders</div>
          </button>
        </div>

        {/* All ERPNext Workspaces / Modules */}
        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">ERPNext Modules</h2>
          </div>
          <div className="grid-auto">
            {moduleCards.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => navigate(mod.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: 'var(--akuren-maroon-tint)',
                      color: 'var(--akuren-maroon)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={18} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{mod.label}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{mod.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Your Shortcuts */}
        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.shortcuts')}</h2>
          </div>
          <div className="grid-auto">
            {shortcuts.map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => navigate(sc.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-card)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    minHeight: 48,
                  }}
                >
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: sc.bg,
                      color: sc.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} />
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{sc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Stock Entries */}
        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.recentStockEntries')}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/stock')}
            >
              {t('common.viewAll')}
            </button>
          </div>

          {loading ? (
            <AkurenLoader size="md" label={t('common.loading')} />
          ) : recentEntries.length === 0 ? (
            <div className="center-state" style={{ padding: 20 }}>
              {t('common.noRecords')}
            </div>
          ) : (
            <div className="stack-sm">
              {recentEntries.map((entry) => {
                const badge = docStatusBadge(entry.docstatus);
                return (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() =>
                      navigate(`/doctype/Stock%20Entry/${encodeURIComponent(entry.name)}`)
                    }
                    style={{
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div className="row-between">
                      <strong style={{ fontSize: 14 }}>{entry.name}</strong>
                      <span className={`badge ${badge.className}`}>{t(badge.labelKey)}</span>
                    </div>
                    <div
                      className="row-between"
                      style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}
                    >
                      <span>{entry.stock_entry_type}</span>
                      <span>{entry.posting_date}</span>
                    </div>
                    {(entry.from_warehouse || entry.to_warehouse || entry.total_amount > 0) && (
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
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
