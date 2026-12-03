import React, { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

/**
 * In-page architectural slide-over Resume PDF Viewer drawer.
 */
export default function ResumeDrawer({ open, onClose, resumeHref }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Resume PDF Preview"
    >
      <aside className="resume-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <FileText size={18} color="#ea580c" />
            <div>
              <span className="drawer-eyebrow">CURRICULUM VITAE // PDF PREVIEW</span>
              <h3>{PROFILE.name}</h3>
            </div>
          </div>

          <div className="drawer-actions">
            <a href={resumeHref} download={PROFILE.resumeFile} className="btn-swiss-solid">
              <Download size={14} />
              <span>Download</span>
            </a>
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-square-btn"
              title="Open in new tab"
              aria-label="Open PDF in new tab"
            >
              <ExternalLink size={15} />
            </a>
            <button
              type="button"
              className="icon-square-btn"
              onClick={onClose}
              aria-label="Close resume drawer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-pdf-body">
          <iframe
            src={`${resumeHref}#toolbar=0&navpanes=0`}
            title={`${PROFILE.name} Resume PDF`}
            className="drawer-pdf-iframe"
          />
        </div>
      </aside>
    </div>
  );
}
