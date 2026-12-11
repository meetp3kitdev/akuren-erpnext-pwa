import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { deleteDoc, getDocTypeMeta, listDocs, pickListFields } from '../api/doctype';
import { docStatusBadge } from '../utils/formatters';
import { useTranslation } from 'react-i18next';
import { useUserPreferences } from '../hooks/useUserPreferences';

const PAGE_SIZES = [20, 100, 500, 2500];

export default function DocListPage() {
  const { doctype: rawDoctype } = useParams();
  const doctype = decodeURIComponent(rawDoctype || '');
  const { t } = useTranslation();
  const { prefs, updateSection } = useUserPreferences();
  const navigate = useNavigate();

  const [meta, setMeta] = useState(null);
  const [fields, setFields] = useState(['name', 'modified']);
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [docstatusFilter, setDocstatusFilter] = useState('ALL');
  const [selectedNames, setSelectedNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pageSize = prefs.lists.pageSize || 20;

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { meta: dtMeta } = await getDocTypeMeta(doctype);
      setMeta(dtMeta);

      if (dtMeta?.issingle) {
        navigate(`/settings/${encodeURIComponent(doctype)}`, { replace: true });
        return;
      }

      const listFields = pickListFields(dtMeta);
      setFields(listFields);

      const filters = [];
      if (dtMeta?.is_submittable && docstatusFilter !== 'ALL') {
        filters.push(['docstatus', '=', Number(docstatusFilter)]);
      }

      const rows = await listDocs(doctype, {
        fields: listFields,
        search,
        filters,
        limit: pageSize,
      });
      setDocs(rows);
      setSelectedNames([]);
    } catch (err) {
      setError(err?.message || `Unable to load ${doctype}`);
    } finally {
      setLoading(false);
    }
  }, [doctype, search, docstatusFilter, pageSize, navigate]);

  useEffect(() => {
    const timer = setTimeout(loadList, 180);
    return () => clearTimeout(timer);
  }, [loadList]);

  const titleField = meta?.title_field;

  const toggleSelect = (name) => {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleBulkDelete = async () => {
    if (!selectedNames.length) return;
    if (!window.confirm(`Delete ${selectedNames.length} selected ${doctype} record(s)?`)) return;
    setError('');
    try {
      for (const nm of selectedNames) {
        await deleteDoc(doctype, nm);
      }
      await loadList();
    } catch (err) {
      setError(err?.message || 'Bulk delete failed');
    }
  };

  const extraColumns = fields.filter(
    (f) => !['name', 'modified', 'docstatus', 'status', titleField].includes(f)
  );

  return (
    <AppShell title={doctype} subtitle={meta?.module || 'ERPNext List View'}>
      <div className="stack-md">
        {/* Frappe v16 List Toolbar */}
        <div className="erp-card erp-card-amber">
          <div className="row-between" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 16 }}>{doctype}</strong>
              {prefs.lists.showViewSwitcher && (
                <span className="badge badge-neutral">List View</span>
              )}
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {docs.length} of {docs.length}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {selectedNames.length > 0 && (
                <button type="button" className="btn btn-danger btn-sm" onClick={handleBulkDelete}>
                  <Trash2 size={14} /> Delete ({selectedNames.length})
                </button>
              )}
              <button
                type="button"
                className="icon-btn"
                onClick={loadList}
                title="Refresh"
              >
                <RefreshCw size={16} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/doctype/${encodeURIComponent(doctype)}/new`)}
              >
                <Plus size={16} />
                <span>Add {doctype}</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: meta?.is_submittable ? 10 : 0 }}>
            <div className="input-with-icon" style={{ flex: 1 }}>
              <input
                type="text"
                className="form-input"
                placeholder={`Filter ${doctype} by ID or text...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingRight: 38, minHeight: 38 }}
              />
              <span className="input-icon-btn">
                <Search size={16} />
              </span>
            </div>
          </div>

          {meta?.is_submittable ? (
            <div className="chip-row">
              {[
                { val: 'ALL', label: 'All' },
                { val: '0', label: 'Draft' },
                { val: '1', label: 'Submitted' },
                { val: '2', label: 'Cancelled' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={`chip ${docstatusFilter === opt.val ? 'active' : ''}`}
                  onClick={() => setDocstatusFilter(opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {error && <div className="banner banner-danger">{error}</div>}

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
            <span>Loading {doctype}...</span>
          </div>
        ) : docs.length === 0 ? (
          <div className="erp-card center-state">
            <span>No {doctype} records found.</span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate(`/doctype/${encodeURIComponent(doctype)}/new`)}
            >
              <Plus size={15} /> Add {doctype}
            </button>
          </div>
        ) : (
          <div className="erp-card" style={{ padding: 0, overflowX: 'auto' }}>
            <table className="frappe-list-table">
              <thead>
                <tr>
                  {prefs.lists.allowBulkActions && (
                    <th style={{ width: 38 }}>
                      <input
                        type="checkbox"
                        checked={docs.length > 0 && selectedNames.length === docs.length}
                        onChange={(e) =>
                          setSelectedNames(e.target.checked ? docs.map((d) => d.name) : [])
                        }
                      />
                    </th>
                  )}
                  <th>ID</th>
                  {extraColumns.map((col) => (
                    <th key={col}>{col.replace(/_/g, ' ')}</th>
                  ))}
                  {(meta?.is_submittable || fields.includes('status')) && <th>Status</th>}
                  <th>Modified</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((row) => {
                  const displayTitle = (titleField && row[titleField]) || row.name;
                  const badge = meta?.is_submittable
                    ? docStatusBadge(row.docstatus)
                    : row.status
                    ? { labelText: row.status, className: 'badge-info' }
                    : null;

                  return (
                    <tr
                      key={row.name}
                      onClick={() =>
                        navigate(
                          `/doctype/${encodeURIComponent(doctype)}/${encodeURIComponent(row.name)}`
                        )
                      }
                      style={{ cursor: 'pointer' }}
                    >
                      {prefs.lists.allowBulkActions && (
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedNames.includes(row.name)}
                            onChange={() => toggleSelect(row.name)}
                          />
                        </td>
                      )}
                      <td>
                        <strong>{displayTitle}</strong>
                        {titleField && row[titleField] && row[titleField] !== row.name && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {row.name}
                          </div>
                        )}
                      </td>
                      {extraColumns.map((k) => (
                        <td key={k}>
                          {row[k] !== undefined && row[k] !== null && row[k] !== ''
                            ? String(row[k])
                            : '—'}
                        </td>
                      ))}
                      {(meta?.is_submittable || fields.includes('status')) && (
                        <td>
                          {badge ? (
                            <span className={`badge ${badge.className}`}>
                              {badge.labelKey ? t(badge.labelKey) : badge.labelText}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      )}
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        {String(row.modified || '').slice(0, 16)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Frappe Page-Size Selector (20 | 100 | 500 | 2500) */}
        <div className="erp-card" style={{ padding: '8px 12px' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            {PAGE_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`chip ${pageSize === sz ? 'active' : ''}`}
                style={{ minHeight: 28, fontSize: 12 }}
                onClick={() => updateSection('lists', { pageSize: sz })}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
