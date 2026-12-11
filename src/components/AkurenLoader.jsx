import React from 'react';

const LOGO_SRC = '/icons/akuren-logo.png';
const FALLBACK_SRC = '/icons/akuren-icon.svg';

/**
 * Crisp Akuren crest with optional live orbital loader ring wrapped around the logo.
 * Used in header, left dock rail, login crest, and loader center.
 */
export function AkurenLogoMark({
  size = 40,
  active = false,
  className = '',
  alt = 'Akuren ERP',
}) {
  const pad = Math.max(3, Math.round(size * 0.08));
  return (
    <span
      className={`akuren-mark ${active ? 'is-active' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <span className="akuren-mark-orbit" aria-hidden="true" />
      <span className="akuren-mark-inner" style={{ padding: pad }}>
        <img
          src={LOGO_SRC}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SRC;
          }}
          alt={alt}
          className="akuren-crisp-img"
        />
      </span>
    </span>
  );
}

const SIZE_MAP = {
  sm: 44,
  md: 68,
  lg: 92,
};

/**
 * Branded Akuren animated loader pairing the sharp Akuren emblem with
 * dual orbital maroon/amber rings, subtle pulse halo, and progress shimmer.
 */
export default function AkurenLoader({
  size = 'md',
  label = '',
  fullScreen = false,
  inline = false,
}) {
  const px = SIZE_MAP[size] || SIZE_MAP.md;

  const loaderNode = (
    <div
      className={`akuren-loader akuren-loader--${size} ${inline ? 'akuren-loader--inline' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading'}
    >
      <div className="akuren-loader-stage" style={{ width: px, height: px }}>
        <span className="akuren-loader-halo" aria-hidden="true" />
        <span className="akuren-loader-ring" aria-hidden="true" />
        <span className="akuren-loader-ring-inner" aria-hidden="true" />
        <span className="akuren-loader-crest">
          <img
            src={LOGO_SRC}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_SRC;
            }}
            alt="Akuren ERP"
            className="akuren-crisp-img"
          />
        </span>
      </div>

      {size !== 'sm' && !inline && (
        <div className="akuren-loader-meta">
          {label && <div className="akuren-loader-label">{label}</div>}
          <div className="akuren-loader-bar" aria-hidden="true">
            <span className="akuren-loader-bar-fill" />
          </div>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return <div className="akuren-splash-screen">{loaderNode}</div>;
  }

  if (inline) {
    return loaderNode;
  }

  return <div className="center-state">{loaderNode}</div>;
}
