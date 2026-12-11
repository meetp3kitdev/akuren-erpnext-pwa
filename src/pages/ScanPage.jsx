import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ExternalLink,
  Package,
  QrCode,
  Search,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import { fetchItemBins, lookupItemByBarcode } from '../api/items';
import { resolveFileUrl } from '../api/client';
import { formatQty } from '../utils/formatters';

export default function ScanPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [matchedItem, setMatchedItem] = useState(null);
  const [bins, setBins] = useState([]);
  const [error, setError] = useState('');

  const handleLookup = async (code) => {
    const cleaned = String(code || '').trim();
    if (!cleaned) return;
    setScannerOpen(false);
    setManualCode(cleaned);
    setSearching(true);
    setError('');
    setMatchedItem(null);
    setBins([]);
    try {
      const item = await lookupItemByBarcode(cleaned);
      if (!item) {
        setError(`${t('scan.notFound')}: ${cleaned}`);
        return;
      }
      setMatchedItem(item);
      const binList = await fetchItemBins(item.item_code).catch(() => []);
      setBins(binList);
    } catch (err) {
      setError(err?.message || t('common.loadError'));
    } finally {
      setSearching(false);
    }
  };

  const totalQty = bins.reduce((sum, b) => sum + Number(b.actual_qty || 0), 0);

  return (
    <AppShell title={t('scan.title')}>
      <div className="stack-md">
        <div className="erp-card erp-card-amber stack-md">
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'var(--akuren-maroon-soft)',
                color: 'var(--akuren-maroon)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              <QrCode size={32} />
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>{t('scan.heading')}</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              {t('scan.subtitle')}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => setScannerOpen(true)}
          >
            <QrCode size={18} />
            <span>{t('scan.openCamera')}</span>
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(manualCode);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              type="text"
              className="form-input"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder={t('scan.manualPlaceholder')}
            />
            <button type="submit" className="btn btn-secondary" disabled={searching}>
              <Search size={18} />
            </button>
          </form>
        </div>

        {searching && <AkurenLoader size="md" label={t('common.loading')} />}

        {error && <div className="banner banner-danger">{error}</div>}

        {matchedItem && (
          <div className="erp-card stack-md">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {matchedItem.image ? (
                <img
                  src={resolveFileUrl(matchedItem.image)}
                  alt={matchedItem.item_name}
                  style={{ width: 60, height: 60, borderRadius: 8, objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Package size={24} />
                </div>
              )}

              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 16 }}>{matchedItem.item_name}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {matchedItem.item_code} · {matchedItem.item_group}
                </div>
                <div style={{ marginTop: 6 }}>
                  <span className={`badge ${totalQty > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {t('parts.totalStock')}: {formatQty(totalQty)} {matchedItem.stock_uom}
                  </span>
                </div>
              </div>
            </div>

            {bins.length > 0 && (
              <div className="stack-sm">
                {bins.map((b) => (
                  <div
                    key={b.name}
                    className="row-between"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 6,
                      background: 'var(--bg-subtle)',
                      fontSize: 13,
                    }}
                  >
                    <span>{b.warehouse}</span>
                    <strong>
                      {formatQty(b.actual_qty)} {matchedItem.stock_uom}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div className="grid-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  navigate(`/parts/${encodeURIComponent(matchedItem.item_code)}`)
                }
              >
                <ExternalLink size={15} />
                {t('scan.viewPart')}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  navigate(
                    `/stock/entry?type=Material%20Receipt&item=${encodeURIComponent(
                      matchedItem.item_code
                    )}`
                  )
                }
              >
                <ArrowDownToLine size={15} />
                {t('stock.receiptShort')}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  navigate(
                    `/stock/entry?type=Material%20Issue&item=${encodeURIComponent(
                      matchedItem.item_code
                    )}`
                  )
                }
              >
                <ArrowUpFromLine size={15} />
                {t('stock.issueShort')}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  navigate(
                    `/stock/entry?type=Material%20Transfer&item=${encodeURIComponent(
                      matchedItem.item_code
                    )}`
                  )
                }
              >
                <ArrowLeftRight size={15} />
                {t('stock.transferShort')}
              </button>
            </div>
          </div>
        )}
      </div>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleLookup}
      />
    </AppShell>
  );
}
