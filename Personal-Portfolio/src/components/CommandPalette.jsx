import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Copy,
  Download,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/portfolioData';

export default function CommandPalette({
  open,
  onClose,
  onOpenResume,
  onCopyEmail,
  onCyclePortraitMode,
  resumeHref,
}) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);

  const actions = useMemo(() => {
    const navActions = NAV_ITEMS.map((item, i) => ({
      id: `nav-${item.id}`,
      group: 'Navigate',
      label: `0${i + 1} · ${item.label}`,
      keywords: item.label.toLowerCase(),
      icon: 'arrow',
      run: () => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' }),
    }));

    return [
      {
        id: 'preview-resume',
        group: 'Resume',
        label: 'Preview Resume PDF',
        keywords: 'resume cv pdf preview',
        icon: 'file',
        run: () => onOpenResume(),
      },
      {
        id: 'download-resume',
        group: 'Resume',
        label: 'Download Resume PDF',
        keywords: 'download resume cv pdf',
        icon: 'download',
        run: () => {
          const a = document.createElement('a');
          a.href = resumeHref;
          a.download = PROFILE.resumeFile;
          a.click();
        },
      },
      {
        id: 'copy-email',
        group: 'Contact',
        label: `Copy Email (${PROFILE.email})`,
        keywords: 'email copy contact',
        icon: 'copy',
        run: () => onCopyEmail(),
      },
      {
        id: 'cycle-portrait',
        group: '3D Portrait',
        label: 'Switch 3D Portrait Style (Studio / B&W / 3D Scan)',
        keywords: '3d portrait photo scan mono studio',
        icon: '3d',
        run: () => {
          onCyclePortraitMode();
          document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      ...navActions,
      {
        id: 'github',
        group: 'Links',
        label: 'Open GitHub',
        keywords: 'github code',
        icon: 'arrow',
        run: () => window.open(PROFILE.socials.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        group: 'Links',
        label: 'Open LinkedIn',
        keywords: 'linkedin profile',
        icon: 'arrow',
        run: () => window.open(PROFILE.socials.linkedin, '_blank', 'noopener,noreferrer'),
      },
    ];
  }, [onOpenResume, onCopyEmail, onCyclePortraitMode, resumeHref]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.keywords.includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        filtered[selectedIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selectedIdx, onClose]);

  if (!open) return null;

  const renderIcon = (type) => {
    if (type === 'file') return <FileText size={15} />;
    if (type === 'download') return <Download size={15} />;
    if (type === 'copy') return <Copy size={15} />;
    if (type === '3d') return <Box size={15} />;
    return <ArrowUpRight size={15} />;
  };

  return (
    <div className="cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-search-bar">
          <Search size={16} className="cmd-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            placeholder="Jump to section or action..."
          />
          <button type="button" className="cmd-esc-btn" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>

        <div className="cmd-results">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No results.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cmd-item ${idx === selectedIdx ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
              >
                <span className="cmd-item-left">
                  <span className="cmd-item-icon">{renderIcon(item.icon)}</span>
                  <span>{item.label}</span>
                </span>
                <span className="cmd-item-group">{item.group}</span>
              </button>
            ))
          )}
        </div>

        <div className="cmd-footer">
          <span>↑↓ Move</span>
          <span>↵ Select</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
