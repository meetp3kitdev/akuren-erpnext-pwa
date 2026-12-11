import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Box, Search } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import GlobalSearchModal from '../components/GlobalSearchModal';
import MySettingsModal from '../components/MySettingsModal';

export default function AllAppsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const initialChar = (user?.full_name || user?.name || 'A')[0].toUpperCase();

  return (
    <div className="app-shell" style={{ minHeight: '100dvh', background: 'var(--bg-card)' }}>
      <header className="top-header" style={{ borderTop: '3px solid var(--akuren-amber)' }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <img src="/icons/akuren-icon.png" alt="Akuren" style={{ width: 28, height: 28, borderRadius: 6 }} />
        </button>

        <button
          type="button"
          className="awesomebar-trigger"
          style={{ minWidth: 240 }}
          onClick={() => setSearchOpen(true)}
        >
          <Search size={15} />
          <span style={{ flex: 1, textAlign: 'left' }}>Search</span>
          <span style={{ fontSize: 11, opacity: 0.7 }}>Ctrl+K</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="icon-btn" onClick={() => navigate('/')} title="Home">
            <Bell size={16} />
          </button>
          <button
            type="button"
            className="avatar-circle"
            onClick={() => setSettingsOpen(true)}
            title="My Settings"
          >
            {initialChar}
          </button>
        </div>
      </header>

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
          padding: 32,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/desk/setup/home')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              border: '1px solid var(--border-color)',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <img src="/icons/akuren-logo.png" alt="Akuren ERP" style={{ width: 52, height: 52, objectFit: 'contain' }} />
          </div>
          <strong style={{ fontSize: 14 }}>Akuren ERP</strong>
        </button>

        <button
          type="button"
          onClick={() => navigate('/desk/build')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: '#6B7280',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <Box size={34} />
          </div>
          <strong style={{ fontSize: 14 }}>Framework</strong>
        </button>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <MySettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
