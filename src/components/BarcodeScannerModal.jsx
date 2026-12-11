import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useTranslation } from 'react-i18next';
import { Camera, ImagePlus, Keyboard, RefreshCw, ShieldAlert, X } from 'lucide-react';
import AkurenLoader from './AkurenLoader';

export default function BarcodeScannerModal({ isOpen, onClose, onDetected, title }) {
  const { t } = useTranslation();
  const scannerId = useId().replace(/:/g, '_');
  const instanceRef = useRef(null);
  const startingRef = useRef(false);
  const onDetectedRef = useRef(onDetected);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [permState, setPermState] = useState('prompt'); // 'granted' | 'denied' | 'prompt'
  const [scanning, setScanning] = useState(false);
  const [decodingFile, setDecodingFile] = useState(false);

  const stopInstance = useCallback(async () => {
    const inst = instanceRef.current;
    instanceRef.current = null;
    if (!inst) return;
    try {
      if (inst.isScanning) {
        await inst.stop();
      }
      inst.clear();
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  const checkPermissionState = useCallback(async () => {
    try {
      if (navigator.permissions?.query) {
        const res = await navigator.permissions.query({ name: 'camera' });
        setPermState(res.state);
        return res.state;
      }
    } catch {
      // Safari / some WebViews don't support camera permissions.query
    }
    return 'prompt';
  }, []);

  const launchCamera = useCallback(async () => {
    if (startingRef.current) return;
    startingRef.current = true;

    try {
      await stopInstance();
      setCameraError('');
      setScanning(false);

      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera requires HTTPS or localhost. If opened inside WhatsApp/in-app browser, tap ⋮ -> Open in Chrome, or use "Scan Using Camera Photo" below.'
        );
        return;
      }

      const currentPerm = await checkPermissionState();
      if (currentPerm === 'denied') {
        setCameraError(
          'Camera is blocked in Chrome/Site Settings for this app. Tap the lock/settings icon (or Chrome ⋮ -> Site settings -> Camera -> Allow), or use "Scan Using Camera Photo" below.'
        );
        return;
      }

      const scanConfig = {
        fps: 10,
        qrbox: (viewW, viewH) => {
          const w = Math.max(180, Math.min(270, Math.floor(viewW * 0.78)));
          const h = Math.max(120, Math.min(180, Math.floor(viewH * 0.55)));
          return { width: w, height: h };
        },
      };

      const instance = new Html5Qrcode(scannerId);
      instanceRef.current = instance;

      const onSuccess = async (decodedText) => {
        await stopInstance();
        onDetectedRef.current?.(decodedText);
      };

      // Single clean camera start without pre-probing getUserMedia twice
      try {
        await instance.start({ facingMode: 'environment' }, scanConfig, onSuccess, () => {});
        setPermState('granted');
        setScanning(true);
      } catch (err1) {
        try {
          const cameras = await Html5Qrcode.getCameras().catch(() => []);
          const backCam =
            cameras.find((c) => /back|rear|environment/i.test(c.label || '')) ||
            cameras[cameras.length - 1];
          if (backCam?.id) {
            await instance.start(backCam.id, scanConfig, onSuccess, () => {});
            setPermState('granted');
            setScanning(true);
            return;
          }
          await instance.start({ facingMode: 'user' }, scanConfig, onSuccess, () => {});
          setPermState('granted');
          setScanning(true);
        } catch (err2) {
          setScanning(false);
          const raw = err2 || err1;
          const msg = typeof raw === 'string' ? raw : `${raw?.name || ''} ${raw?.message || ''}`.trim();
          await checkPermissionState();
          if (/NotAllowedError|Permission/i.test(msg)) {
            setPermState('denied');
            setCameraError(
              'Camera permission is currently blocked for this site/PWA. Enable Camera in Chrome Site Settings (Lock/Tune icon -> Permissions -> Camera -> Allow) or Android App Info -> Permissions -> Camera, then tap Retry Camera — OR use "Scan Using Camera Photo" below.'
            );
          } else {
            setCameraError(
              `${msg || t('scan.cameraUnavailable')}. You can still scan anytime with "Scan Using Camera Photo" below.`
            );
          }
        }
      }
    } finally {
      startingRef.current = false;
    }
  }, [checkPermissionState, scannerId, stopInstance, t]);

  useEffect(() => {
    if (!isOpen) {
      stopInstance();
      return;
    }
    const timer = setTimeout(() => {
      launchCamera();
    }, 80);

    return () => {
      clearTimeout(timer);
      stopInstance();
    };
  }, [isOpen, launchCamera, stopInstance]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const cleaned = manualCode.trim();
    if (!cleaned) return;
    setManualCode('');
    onDetected(cleaned);
  };

  const handlePhotoScan = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDecodingFile(true);
    setCameraError('');
    try {
      await stopInstance();
      const fileScanner = new Html5Qrcode(scannerId);
      const decoded = await fileScanner.scanFile(file, false);
      fileScanner.clear();
      onDetected(decoded);
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.message || 'No barcode or QR code detected in photo. Hold steady and try closer.';
      setCameraError(msg);
    } finally {
      setDecodingFile(false);
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-sheet">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Camera size={18} color="var(--akuren-maroon)" />
            <strong style={{ fontSize: 16 }}>{title || t('scan.title')}</strong>
          </div>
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

        <div
          style={{
            borderRadius: 10,
            overflow: 'hidden',
            background: '#111827',
            minHeight: 220,
            marginBottom: 12,
            position: 'relative',
          }}
        >
          <div id={scannerId} style={{ width: '100%' }} />
          {!scanning && !cameraError && (
            <div className="center-state" style={{ color: '#D1D5DB', minHeight: 220 }}>
              <AkurenLoader size="sm" inline />
              <span>{t('scan.startingCamera')}</span>
            </div>
          )}
          {cameraError && (
            <div className="center-state" style={{ color: '#FCA5A5', minHeight: 190, padding: 14 }}>
              {permState === 'denied' ? <ShieldAlert size={28} /> : <Camera size={28} />}
              <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>{cameraError}</div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={launchCamera}
              >
                <RefreshCw size={14} /> Retry Camera
              </button>
            </div>
          )}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="btn btn-amber btn-block" style={{ cursor: 'pointer' }}>
            <ImagePlus size={17} />
            <span>{decodingFile ? 'Reading barcode from photo...' : 'Scan Using Camera Photo'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={decodingFile}
              style={{ display: 'none' }}
              onChange={handlePhotoScan}
            />
          </label>
        </div>

        <form onSubmit={handleManualSubmit} className="stack-sm">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Keyboard size={15} />
            {t('scan.manualLabel')}
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="form-input"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder={t('scan.manualPlaceholder')}
            />
            <button type="submit" className="btn btn-primary">
              {t('common.go')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
