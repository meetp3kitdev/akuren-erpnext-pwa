import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, Image as ImageIcon, QrCode, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import { createItem, fetchItemGroups, fetchUoms, updateItem, uploadItemPhoto } from '../api/items';
import { compressImageFile } from '../utils/image';

export default function NewPartPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [itemCode, setItemCode] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemGroup, setItemGroup] = useState('');
  const [stockUom, setStockUom] = useState('Nos');
  const [standardRate, setStandardRate] = useState('');
  const [barcode, setBarcode] = useState('');
  const [description, setDescription] = useState('');
  const [isStockItem, setIsStockItem] = useState(true);
  const [photos, setPhotos] = useState([]);

  const [groups, setGroups] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    fetchItemGroups()
      .then((list) => {
        setGroups(list);
        const firstLeaf = list.find((g) => !g.is_group) || list[0];
        if (firstLeaf) setItemGroup(firstLeaf.name);
      })
      .catch(() => {});
    fetchUoms()
      .then((list) => setUoms(list))
      .catch(() => {});
  }, []);

  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const processed = await Promise.all(
      files.map(async (f) => {
        const compressed = await compressImageFile(f);
        return {
          file: compressed,
          preview: URL.createObjectURL(compressed),
        };
      })
    );
    setPhotos((prev) => [...prev, ...processed]);
    e.target.value = '';
  };

  const removePhoto = (index) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!itemCode.trim() || !itemName.trim() || !itemGroup || !stockUom) {
      setError(t('parts.requiredFieldsError'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        doctype: 'Item',
        item_code: itemCode.trim(),
        item_name: itemName.trim(),
        item_group: itemGroup,
        stock_uom: stockUom,
        is_stock_item: isStockItem ? 1 : 0,
        description: description.trim() || undefined,
        standard_rate: standardRate !== '' ? Number(standardRate) : undefined,
        barcodes: barcode.trim() ? [{ barcode: barcode.trim() }] : undefined,
      };

      const created = await createItem(payload);
      const code = created?.item_code || itemCode.trim();

      if (photos.length > 0) {
        let primaryUrl = null;
        for (const p of photos) {
          const uploaded = await uploadItemPhoto(code, p.file, false);
          if (!primaryUrl && uploaded?.file_url) {
            primaryUrl = uploaded.file_url;
          }
        }
        if (primaryUrl) {
          await updateItem(code, { image: primaryUrl }).catch(() => {});
        }
      }

      navigate(`/parts/${encodeURIComponent(code)}`, { replace: true });
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title={t('parts.createTitle')} showBack>
      <form onSubmit={handleSubmit} className="stack-md">
        {error && <div className="banner banner-danger">{error}</div>}

        <div className="erp-card erp-card-amber">
          <div className="form-group">
            <label className="form-label">{t('parts.itemCode')} *</label>
            <input
              type="text"
              className="form-input"
              value={itemCode}
              onChange={(e) => setItemCode(e.target.value)}
              placeholder="e.g. CRN-BRG-001"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t('parts.itemName')} *</label>
            <input
              type="text"
              className="form-input"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Heavy Duty Thrust Bearing"
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">{t('parts.itemGroup')} *</label>
              <select
                className="form-select"
                value={itemGroup}
                onChange={(e) => setItemGroup(e.target.value)}
                required
              >
                <option value="">{t('common.select')}</option>
                {groups.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('parts.uom')} *</label>
              <select
                className="form-select"
                value={stockUom}
                onChange={(e) => setStockUom(e.target.value)}
                required
              >
                {uoms.length === 0 ? (
                  <option value="Nos">Nos</option>
                ) : (
                  uoms.map((u) => (
                    <option key={u.name} value={u.name}>
                      {u.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">{t('parts.standardRate')}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                value={standardRate}
                onChange={(e) => setStandardRate(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('parts.barcode')}</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="form-input"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Scan or type"
                />
                <button
                  type="button"
                  className="btn btn-amber"
                  style={{ width: 44, padding: 0, flexShrink: 0 }}
                  onClick={() => setScannerOpen(true)}
                  aria-label={t('nav.scan')}
                >
                  <QrCode size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('parts.description')}</label>
            <textarea
              rows={2}
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isStockItem}
              onChange={(e) => setIsStockItem(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            <span style={{ fontSize: 14, fontWeight: 500 }}>{t('parts.maintainStock')}</span>
          </label>
        </div>

        {/* Multi-photo Mobile Camera Capture */}
        <div className="erp-card">
          <div className="section-header" style={{ flexWrap: 'wrap', gap: 8 }}>
            <h2 className="section-title">{t('parts.photos')}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-amber btn-sm"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera size={16} />
                <span>{t('parts.capturePhoto')}</span>
              </button>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ position: 'fixed', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                onChange={handlePhotoSelect}
              />

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImageIcon size={16} />
                <span>{t('parts.galleryPhoto')}</span>
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ position: 'fixed', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                onChange={handlePhotoSelect}
              />
            </div>
          </div>

          {photos.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {t('parts.photoHint')}
            </div>
          ) : (
            <div className="photo-grid">
              {photos.map((p, idx) => (
                <div key={p.preview} className="photo-tile">
                  <img src={p.preview} alt={`Part ${idx + 1}`} />
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'rgba(0,0,0,0.65)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                    aria-label="Remove photo"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? t('common.saving') : t('parts.savePart')}
        </button>
      </form>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(code) => {
          setBarcode(code);
          setScannerOpen(false);
        }}
      />
    </AppShell>
  );
}
