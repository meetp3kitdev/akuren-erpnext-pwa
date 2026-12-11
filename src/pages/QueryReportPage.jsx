import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Download, Play } from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import { getReportMeta, runQueryReport } from '../api/reports';
import { useAuth } from '../hooks/useAuth';
import { getTodayIso } from '../utils/formatters';

function getDefaultMonthStart() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export default function QueryReportPage() {
  const { reportName: rawName } = useParams();
  const reportName = decodeURIComponent(rawName || '');
  const { company } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialUser = searchParams.get('user') || '';
  const initialDoctype = searchParams.get('doctype') || '';
  const isUserReport =
    Boolean(initialUser) ||
    reportName === 'Permitted Documents For User' ||
    reportName === 'User Doctype Permissions';

  const [meta, setMeta] = useState(null);
  const [fromDate, setFromDate] = useState(getDefaultMonthStart());
  const [toDate, setToDate] = useState(getTodayIso());
  const [companyFilter, setCompanyFilter] = useState(company?.name || '');
  const [userFilter, setUserFilter] = useState(initialUser);
  const [doctypeFilter, setDoctypeFilter] = useState(
    initialDoctype || (reportName === 'Permitted Documents For User' ? 'Item' : '')
  );
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setUserFilter(searchParams.get('user') || '');
    setDoctypeFilter(
      searchParams.get('doctype') || (reportName === 'Permitted Documents For User' ? 'Item' : '')
    );
  }, [reportName, searchParams]);

  useEffect(() => {
    if (company?.name && !companyFilter) setCompanyFilter(company.name);
  }, [company, companyFilter]);

  const execute = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rMeta = await getReportMeta(reportName);
      setMeta(rMeta);
      const filters = {};
      if (isUserReport) {
        if (userFilter) filters.user = userFilter;
        if (doctypeFilter) filters.doctype = doctypeFilter;
      } else {
        if (companyFilter || company?.name) filters.company = companyFilter || company?.name;
        if (fromDate) filters.from_date = fromDate;
        if (toDate) filters.to_date = toDate;
      }

      const data = await runQueryReport(reportName, filters);
      setColumns(data.columns || []);
      setRows(Array.isArray(data.result) ? data.result : []);
      setSummary(Array.isArray(data.report_summary) ? data.report_summary : []);
    } catch (err) {
      setError(err?.message || `Failed to run report: ${reportName}`);
    } finally {
      setLoading(false);
    }
  }, [reportName, isUserReport, userFilter, doctypeFilter, companyFilter, company, fromDate, toDate]);

  useEffect(() => {
    execute();
  }, [execute]);

  const getColKey = (col, idx) => {
    if (typeof col === 'string') return col.split(':')[0];
    return col.fieldname || col.id || col.label || String(idx);
  };

  const getColLabel = (col) => {
    if (typeof col === 'string') return col.split(':')[0];
    return col.label || col.fieldname || '';
  };

  const exportCsv = () => {
    const header = columns.map((c) => `"${String(getColLabel(c)).replace(/"/g, '""')}"`).join(',');
    const body = rows
      .filter((r) => r && typeof r === 'object')
      .map((r) =>
        columns
          .map((c, idx) => {
            const val = Array.isArray(r) ? r[idx] : r[getColKey(c, idx)];
            return `"${String(val ?? '').replace(/"/g, '""')}"`;
          })
          .join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title={reportName} subtitle={meta?.ref_doctype || 'ERPNext Query Report'} showBack>
      <div className="stack-md">
        {/* Filters */}
        <div className="erp-card erp-card-amber">
          {isUserReport ? (
            <div className="grid-2">
              <div>
                <label className="form-label">User</label>
                <input
                  type="text"
                  className="form-input"
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  placeholder="User email or Administrator"
                />
              </div>
              {reportName === 'Permitted Documents For User' && (
                <div>
                  <label className="form-label">DocType</label>
                  <input
                    type="text"
                    className="form-input"
                    value={doctypeFilter}
                    onChange={(e) => setDoctypeFilter(e.target.value)}
                    placeholder="Item, Warehouse, Company..."
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="grid-3">
              <div>
                <label className="form-label">Company</label>
                <input
                  type="text"
                  className="form-input"
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  placeholder="Company"
                />
              </div>
              <div>
                <label className="form-label">From Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">To Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={execute} disabled={loading}>
              <Play size={15} />
              <span>Run Report</span>
            </button>
            {rows.length > 0 && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={exportCsv}>
                <Download size={15} />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        {summary.length > 0 && (
          <div className="grid-auto">
            {summary.map((s, i) => (
              <div key={i} className="erp-card">
                <div className="kpi-value" style={{ fontSize: 18 }}>
                  {String(s.value ?? '—')}
                </div>
                <div className="kpi-label">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {error && <div className="banner banner-danger">{error}</div>}

        {loading ? (
          <AkurenLoader size="md" label={`Running ${reportName}...`} />
        ) : rows.length === 0 ? (
          <div className="erp-card center-state">No data returned for selected filters.</div>
        ) : (
          <div className="erp-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  {columns.map((c, idx) => (
                    <th
                      key={idx}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        whiteSpace: 'nowrap',
                        fontWeight: 700,
                      }}
                    >
                      {getColLabel(c)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 200).map((r, rIdx) => {
                  if (!r) return null;
                  return (
                    <tr key={rIdx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      {columns.map((c, cIdx) => {
                        const key = getColKey(c, cIdx);
                        const val = Array.isArray(r) ? r[cIdx] : r[key];
                        const linkType = typeof c === 'object' ? c.options : null;
                        const isLink = typeof c === 'object' && c.fieldtype === 'Link' && linkType && val;
                        return (
                          <td
                            key={cIdx}
                            style={{ padding: '9px 12px', whiteSpace: 'nowrap' }}
                          >
                            {isLink ? (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/doctype/${encodeURIComponent(linkType)}/${encodeURIComponent(val)}`
                                  )
                                }
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  color: 'var(--akuren-maroon)',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                {String(val)}
                              </button>
                            ) : (
                              String(val ?? '')
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
