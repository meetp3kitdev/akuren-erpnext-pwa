import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Search, Shield } from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import LinkPickerModal from '../components/LinkPickerModal';
import { getAllSystemRoles, getRolePermInfo } from '../api/users';

export default function PermissionManagerPage() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedDoctype, setSelectedDoctype] = useState('');
  const [perms, setPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dtPickerOpen, setDtPickerOpen] = useState(false);

  useEffect(() => {
    getAllSystemRoles()
      .then((list) => {
        setRoles(list);
        if (list.includes('Stock User')) setSelectedRole('Stock User');
        else if (list.length > 0) setSelectedRole(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedRole) return;
    setLoading(true);
    getRolePermInfo(selectedRole)
      .then(setPerms)
      .catch(() => setPerms([]))
      .finally(() => setLoading(false));
  }, [selectedRole]);

  const filteredPerms = selectedDoctype
    ? perms.filter((p) => String(p.parent || '').toLowerCase().includes(selectedDoctype.toLowerCase()))
    : perms;

  return (
    <AppShell title="Role Permissions Manager" subtitle="Setup > Access" showBack activeModule="setup">
      <div className="stack-md">
        <div className="erp-card erp-card-amber stack-sm">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={18} color="var(--akuren-maroon)" />
              <strong style={{ fontSize: 16 }}>Role Permissions Manager</strong>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/doctype/Custom%20DocPerm')}
              >
                <ExternalLink size={14} /> Custom DocPerm
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/doctype/User%20Permission')}
              >
                User Permissions
              </button>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="form-label">Select Role</label>
              <select
                className="form-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Filter Document Type</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="form-input"
                  value={selectedDoctype}
                  onChange={(e) => setSelectedDoctype(e.target.value)}
                  placeholder="All DocTypes..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setDtPickerOpen(true)}
                >
                  <Search size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <AkurenLoader size="md" label="Loading Role permissions..." />
        ) : filteredPerms.length === 0 ? (
          <div className="erp-card center-state">No permissions found.</div>
        ) : (
          <div className="erp-card" style={{ overflowX: 'auto', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ textAlign: 'left', padding: '10px 12px' }}>DocType</th>
                  <th style={{ padding: '10px 8px' }}>Level</th>
                  <th style={{ padding: '10px 8px' }}>Read</th>
                  <th style={{ padding: '10px 8px' }}>Write</th>
                  <th style={{ padding: '10px 8px' }}>Create</th>
                  <th style={{ padding: '10px 8px' }}>Delete</th>
                  <th style={{ padding: '10px 8px' }}>Submit</th>
                  <th style={{ padding: '10px 8px' }}>Cancel</th>
                  <th style={{ padding: '10px 8px' }}>Report</th>
                </tr>
              </thead>
              <tbody>
                {filteredPerms.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 600 }}>
                      <button
                        type="button"
                        onClick={() => navigate(`/doctype/${encodeURIComponent(p.parent)}`)}
                        style={{ background: 'none', border: 'none', color: 'var(--akuren-maroon)', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                      >
                        {p.parent}
                      </button>
                    </td>
                    <td style={{ textAlign: 'center' }}>{p.permlevel ?? 0}</td>
                    <td style={{ textAlign: 'center' }}>{p.read ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.write ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.create ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.delete ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.submit ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.cancel ? '✓' : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{p.report ? '✓' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <LinkPickerModal
        isOpen={dtPickerOpen}
        targetDoctype="DocType"
        label="Select Document Type"
        onClose={() => setDtPickerOpen(false)}
        onSelect={(val) => {
          setSelectedDoctype(val || '');
          setDtPickerOpen(false);
        }}
      />
    </AppShell>
  );
}
