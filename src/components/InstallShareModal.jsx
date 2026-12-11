import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';

export default function InstallShareModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const {
    appUrl,
    isIos,
    isStandalone,
    isInAppBrowser,
    canNativeInstall,
    triggerNativeInstall,
    shareApp,
    copyAppLink,
  } = usePwaInstall();

  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const ok = await copyAppLink();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappText = encodeURIComponent(
    `${t('pwa.whatsappShareIntro')} ${appUrl}`
  );

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/icons/apple-touch-icon.png"
              onError={(e) => {
                e.currentTarget.src = '/icons/akuren-icon.png';
              }}
              alt="Akuren ERP"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                border: '1px solid var(--border-color)',
              }}
            />
            <div>
              <strong style={{ fontSize: 15 }}>{t('pwa.modalTitle')}</strong>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                iPhone (iOS) & Android
              </div>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('common.close')}>
            <X size={16} />
          </button>
        </div>

        <div className="stack-md">
          {/* Share App With iPhone / Android Users */}
          <div className="erp-card erp-card-amber stack-sm">
            <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Share2 size={16} color="var(--akuren-maroon)" />
              <span>{t('pwa.shareTitle')}</span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {t('pwa.shareDesc')}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                fontSize: 12.5,
              }}
            >
              <span style={{ flex: 1, wordBreak: 'break-all', fontWeight: 600 }}>{appUrl}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
                {copied ? <Check size={14} color="#137333" /> : <Copy size={14} />}
                <span>{copied ? t('pwa.copied') : t('pwa.copyLink')}</span>
              </button>
            </div>

            <div className="grid-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => shareApp()}
              >
                <Share2 size={15} />
                <span>{t('pwa.shareButton')}</span>
              </button>
              <a
                href={`https://wa.me/?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-amber btn-sm"
              >
                <ExternalLink size={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Direct Install Status */}
          {isStandalone ? (
            <div className="banner banner-success">
              <Check size={16} />
              <span>{t('pwa.alreadyInstalled')}</span>
            </div>
          ) : (
            <>
              {/* Android One-Tap Install when available */}
              {canNativeInstall && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={triggerNativeInstall}
                >
                  <Download size={17} />
                  <span>{t('settings.installPwa')}</span>
                </button>
              )}

              {/* In-app browser warning on iPhone (WhatsApp / Instagram / etc.) */}
              {isIos && isInAppBrowser && (
                <div className="banner banner-warning">
                  <AlertTriangle size={17} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 12.5 }}>{t('pwa.openInSafariHint')}</span>
                </div>
              )}

              {/* iPhone (iOS Safari) Step-by-Step Guide */}
              <div className="erp-card stack-sm" style={{ background: 'var(--bg-subtle)' }}>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'var(--akuren-maroon)',
                  }}
                >
                  <Smartphone size={16} />
                  <span>{t('pwa.iosTitle')}</span>
                </div>

                <div className="stack-sm" style={{ fontSize: 13 }}>
                  <div className="child-row-card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="badge badge-info">1</span>
                    <span style={{ flex: 1 }}>{t('pwa.iosStep1')}</span>
                  </div>
                  <div className="child-row-card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="badge badge-info">2</span>
                    <Share size={16} color="var(--akuren-maroon)" style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>{t('pwa.iosStep2')}</span>
                  </div>
                  <div className="child-row-card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="badge badge-info">3</span>
                    <PlusSquare size={16} color="var(--akuren-maroon)" style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>{t('pwa.iosStep3')}</span>
                  </div>
                </div>
              </div>

              {/* Android Manual Guide */}
              <div className="erp-card stack-sm" style={{ background: 'var(--bg-subtle)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MoreVertical size={15} color="var(--text-secondary)" />
                  <span>{t('pwa.androidTitle')}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {t('pwa.androidSteps')}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
