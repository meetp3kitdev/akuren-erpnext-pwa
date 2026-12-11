import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';
import { fetchItems } from '../api/items';
import AkurenLoader from './AkurenLoader';

export default function ItemPickerModal({ isOpen, onClose, onSelect }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const list = await fetchItems({ search, limit: 25 });
        if (active) setItems(list);
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, search]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-sheet">
        <div className="section-header">
          <strong style={{ fontSize: 16 }}>{t('parts.selectItem')}</strong>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: 36, padding: 0 }}
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="input-with-icon" style={{ marginBottom: 12 }}>
          <input
            type="text"
            className="form-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('parts.searchPlaceholder')}
            autoFocus
          />
          <span className="input-icon-btn">
            <Search size={18} />
          </span>
        </div>

        {loading ? (
          <AkurenLoader size="sm" />
        ) : items.length === 0 ? (
          <div className="center-state">{t('common.noRecords')}</div>
        ) : (
          <div className="stack-sm">
            {items.map((item) => (
              <button
                key={item.item_code}
                type="button"
                className="erp-card"
                style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
                onClick={() => onSelect(item)}
              >
                <div className="row-between">
                  <strong style={{ fontSize: 14 }}>{item.item_name}</strong>
                  <span className="badge badge-neutral">{item.stock_uom}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {item.item_code} · {item.item_group}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
