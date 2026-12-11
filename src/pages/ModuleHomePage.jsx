import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, FileText, Lock, Settings } from 'lucide-react';
import AppShell from '../components/AppShell';
import { ERP_MODULES } from '../config/erpModules';
import { useAuth } from '../hooks/useAuth';
import {
  getPermittedModules,
  isModulePermitted,
  resolveModuleWithPermissions,
} from '../api/permissions';

export default function ModuleHomePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { permissions } = useAuth();

  const permittedList = getPermittedModules(ERP_MODULES, permissions);
  const rawMod = ERP_MODULES.find((m) => m.id === moduleId) || permittedList[0] || ERP_MODULES[0];
  const allowed = rawMod ? isModulePermitted(rawMod.id, permissions) : false;
  const mod = rawMod ? resolveModuleWithPermissions(rawMod, permissions) : null;

  if (!allowed || !mod) {
    return (
      <AppShell title="Permission Denied" subtitle={moduleId}>
        <div className="erp-card stack-sm" style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--akuren-maroon)' }}>
            <Lock size={34} />
          </div>
          <strong style={{ fontSize: 16 }}>Not Permitted</strong>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            You do not have permission to access module <strong>{moduleId}</strong>.
          </div>
          <div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/')}>
              Go to Home
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={mod.label} subtitle={mod.description} activeModule={mod.id}>
      <div className="stack-md">
        <div className="erp-card erp-card-amber">
          <div className="row-between">
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>{mod.label}</h2>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>
                {mod.description}
              </div>
            </div>
          </div>
        </div>

        {(mod.groups || []).map((grp) => (
          <div key={grp.title} className="erp-card">
            <div className="section-header">
              <h3 className="section-title">{grp.title}</h3>
            </div>
            <div className="grid-auto">
              {grp.items.map((item) => (
                <button
                  key={item.route + item.label}
                  type="button"
                  onClick={() => navigate(item.route)}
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
                    minHeight: 48,
                  }}
                >
                  {item.isSingle ? (
                    <Settings size={17} color="var(--akuren-maroon)" />
                  ) : (
                    <FileText size={17} color="var(--akuren-maroon)" />
                  )}
                  <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{item.label}</span>
                  <ArrowRight size={14} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
