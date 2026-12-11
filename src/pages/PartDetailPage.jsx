import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Package,
  QrCode,
  Trash2,
  X,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import AkurenLoader from '../components/AkurenLoader';
import {
  deleteItemPhoto,
  fetchItemAttachments,
  fetchItemBins,
  fetchItemDetail,
  updateItem,
  uploadItemPhoto,
} from '../api/items';
import { resolveFileUrl } from '../api/client';
import { compressImageFile, isImageUrl } from '../utils/image';
import { formatCurrency, formatQty } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useLiveSync } from '../hooks/useLiveSync';

export default function PartDetailPage() {
  const { itemCode } = useParams();
  const decodedCode = decodeURIComponent(itemCode || '');
  const { t } = useTranslation();
  const { company } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [bins, setBins] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [removingKey, setRemovingKey] = useState('');
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const detail = await fetchItemDetail(decodedCode);
      const targetDocName = detail?.name || decodedCode;
      const [binList, files] = await Promise.all([
        fetchItemBins(decodedCode).catch(() => []),
        fetchItemAttachments(targetDocName).catch(() => []),
      ]);
      setItem(detail);
      setBins(binList);

      const imageFiles = files.filter(
        (f) => isImageUrl(f.file_url || f.file_name) || f.file_url === detail?.image
      );
      if (detail?.image && !imageFiles.some((f) => f.file_url === detail.image)) {
        imageFiles.unshift({
          name: `primary-${targetDocName}`,
          file_name: detail.item_name || targetDocName,
          file_url: detail.image,
        });
      }
      setAttachments(imageFiles);
    } catch (err) {
      setError(err?.message || t('common.loadError'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [decodedCode, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useLiveSync(() => loadData({ silent: true }));

  const handleUploadPhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError('');
    setStatusMsg('');
    const targetDocName = item?.name || decodedCode;
    try {
      const newlyUploaded = [];
      for (const f of files) {
        const compressed = await compressImageFile(f);
        const uploaded = await uploadItemPhoto(targetDocName, compressed, false);
        if (uploaded?.file_url) {
          newlyUploaded.push(uploaded);
        }
      }

      if (newlyUploaded.length === 0) {
        throw new Error(t('common.saveError'));
      }

      if (!item?.image && newlyUploaded[0]?.file_url) {
        await updateItem(targetDocName, { image: newlyUploaded[0].file_url }).catch(() => {});
      }

      setAttachments((prev) => {
        const seen = new Set(prev.map((x) => x.file_url));
        return [...newlyUploaded.filter((x) => !seen.has(x.file_url)), ...prev];
      });
      setStatusMsg(t('parts.uploadSuccess'));
      await loadData({ silent: true });
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSetPrimary = async (fileUrl) => {
    setError('');
    setStatusMsg('');
    try {
      const updated = await updateItem(decodedCode, { image: fileUrl });
      setItem(updated);
      setStatusMsg(t('parts.primaryUpdated'));
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    }
  };

  const handleRemovePhoto = async (file) => {
    const targetDocName = item?.name || decodedCode;
    const key = file.name || file.file_url;
    setRemovingKey(key);
    setError('');
    setStatusMsg('');
    try {
      const remaining = attachments.filter(
        (f) => !(f.name === file.name && f.file_url === file.file_url)
      );
      const isPrimary = Boolean(item?.image && item.image === file.file_url);
      const nextPrimaryUrl = isPrimary ? remaining[0]?.file_url || '' : '';

      const updatedItem = await deleteItemPhoto(targetDocName, file, isPrimary, nextPrimaryUrl);
      setAttachments(remaining);
      if (isPrimary) {
        setItem((prev) =>
          updatedItem || (prev ? { ...prev, image: nextPrimaryUrl || null } : prev)
        );
      }
      setStatusMsg(t('parts.photoRemoved'));
      await loadData({ silent: true });
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    } finally {
      setRemovingKey('');
    }
  };

  const totalQty = bins.reduce((sum, b) => sum + Number(b.actual_qty || 0), 0);

  return (
    <AppShell title={item?.item_name || decodedCode} subtitle={decodedCode} showBack>
      {loading ? (
        <AkurenLoader size="md" label={decodedCode} />
      ) : error && !item ? (
        <div className="banner banner-danger">{error}</div>
      ) : item ? (
        <div className="stack-md">
          {error && <div className="banner banner-danger">{error}</div>}
          {statusMsg && <div className="banner banner-success">{statusMsg}</div>}

          {/* Header Summary Card */}
          <div className="erp-card erp-card-amber">
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              {item.image ? (
                <img
                  src={resolveFileUrl(item.image)}
                  alt={item.item_name}
                  onClick={() => setPreviewUrl(resolveFileUrl(item.image))}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 10,
                    objectFit: 'cover',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)',
                    flexShrink: 0,
                  }}
                >
                  <Package size={28} />
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{item.item_name}</h2>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {item.item_code} · {item.item_group}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <span className={`badge ${totalQty > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {t('parts.totalStock')}: {formatQty(totalQty)} {item.stock_uom}
                  </span>
                  {item.standard_rate > 0 && (
                    <span className="badge badge-neutral">
                      {formatCurrency(item.standard_rate, company?.default_currency || 'INR')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Stock Actions */}
            <div className="grid-3" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  navigate(
                    `/stock/entry?type=Material%20Receipt&item=${encodeURIComponent(item.item_code)}`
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
                    `/stock/entry?type=Material%20Issue&item=${encodeURIComponent(item.item_code)}`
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
                    `/stock/entry?type=Material%20Transfer&item=${encodeURIComponent(item.item_code)}`
                  )
                }
              >
                <ArrowLeftRight size={15} />
                {t('stock.transferShort')}
              </button>
            </div>
          </div>

          {/* Sub Tabs */}
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
              onClick={() => setTab('overview')}
            >
              {t('parts.tabDetails')}
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'stock' ? 'active' : ''}`}
              onClick={() => setTab('stock')}
            >
              {t('parts.tabStock')} ({bins.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'photos' ? 'active' : ''}`}
              onClick={() => setTab('photos')}
            >
              {t('parts.tabPhotos')} ({attachments.length})
            </button>
          </div>

          {tab === 'overview' && (
            <div className="erp-card stack-sm">
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('parts.itemCode')}</span>
                <strong>{item.item_code}</strong>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('parts.itemGroup')}</span>
                <strong>{item.item_group}</strong>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('parts.uom')}</span>
                <strong>{item.stock_uom}</strong>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('parts.maintainStock')}</span>
                <strong>{item.is_stock_item ? t('common.yes') : t('common.no')}</strong>
              </div>

              {item.barcodes && item.barcodes.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 10 }}>
                  <div className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <QrCode size={15} />
                    {t('parts.barcodes')}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {item.barcodes.map((b, i) => (
                      <span key={`${b.barcode}-${i}`} className="badge badge-info">
                        {b.barcode}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {item.description && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 10 }}>
                  <div className="form-label">{t('parts.description')}</div>
                  <div
                    style={{ fontSize: 13, color: 'var(--text-secondary)' }}
                    dangerouslySetInnerHTML={{ __html: item.description }}
                  />
                </div>
              )}
            </div>
          )}

          {tab === 'stock' && (
            <div className="stack-sm">
              {bins.length === 0 ? (
                <div className="erp-card center-state">{t('parts.noWarehouseStock')}</div>
              ) : (
                bins.map((b) => (
                  <div key={b.name} className="erp-card">
                    <div className="row-between">
                      <strong style={{ fontSize: 14 }}>{b.warehouse}</strong>
                      <span
                        className={`badge ${
                          Number(b.actual_qty) > 0 ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {formatQty(b.actual_qty)} {b.stock_uom || item.stock_uom}
                      </span>
                    </div>
                    <div
                      className="row-between"
                      style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}
                    >
                      <span>Reserved: {formatQty(b.reserved_qty)}</span>
                      <span>Projected: {formatQty(b.projected_qty)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'photos' && (
            <div className="erp-card stack-md">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={uploading}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera size={18} />
                  <span>{uploading ? t('common.saving') : t('parts.capturePhoto')}</span>
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  disabled={uploading}
                  style={{ position: 'fixed', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                  onChange={handleUploadPhotos}
                />

                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={uploading}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  <ImageIcon size={18} />
                  <span>{uploading ? t('common.saving') : t('parts.galleryPhoto')}</span>
                </button>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  style={{ position: 'fixed', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                  onChange={handleUploadPhotos}
                />
              </div>

              {attachments.length === 0 ? (
                <div className="center-state">{t('parts.noPhotos')}</div>
              ) : (
                <div className="photo-grid">
                  {attachments.map((file) => {
                    const full = resolveFileUrl(file.file_url);
                    const isPrimary = item.image === file.file_url;
                    const fileKey = file.name || file.file_url;
                    const isRemoving = removingKey === fileKey;
                    return (
                      <div key={fileKey} className="photo-tile">
                        <img
                          src={full}
                          alt={file.file_name}
                          onClick={() => setPreviewUrl(full)}
                          style={{ cursor: 'pointer', opacity: isRemoving ? 0.45 : 1 }}
                        />
                        <button
                          type="button"
                          disabled={isRemoving || uploading}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePhoto(file);
                          }}
                          title={t('parts.removePhoto')}
                          aria-label={t('parts.removePhoto')}
                          style={{
                            position: 'absolute',
                            top: 6,
                            right: 6,
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            border: 'none',
                            background: 'rgba(17, 24, 39, 0.78)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(file.file_url)}
                          title={t('parts.setPrimary')}
                          style={{
                            position: 'absolute',
                            bottom: 4,
                            left: 4,
                            right: 4,
                            padding: '3px 6px',
                            borderRadius: 5,
                            border: 'none',
                            fontSize: 11,
                            fontWeight: 600,
                            background: isPrimary ? '#137333' : 'rgba(17,24,39,0.75)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                            cursor: 'pointer',
                          }}
                        >
                          <CheckCircle2 size={12} />
                          {isPrimary ? t('parts.primary') : t('parts.setPrimary')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {previewUrl && (
        <div
          className="modal-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setPreviewUrl('')}
        >
          <div style={{ position: 'relative', maxWidth: '100%', maxHeight: '90dvh' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ position: 'absolute', top: 8, right: 8, width: 36, padding: 0 }}
              onClick={() => setPreviewUrl('')}
            >
              <X size={18} />
            </button>
            <img
              src={previewUrl}
              alt="Preview"
              style={{ maxWidth: '100%', maxHeight: '85dvh', borderRadius: 10 }}
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
