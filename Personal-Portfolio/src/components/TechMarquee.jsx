import React from 'react';

const MARQUEE_ITEMS = [
  { label: 'React', tag: 'WEB' },
  { label: 'Node.js', tag: 'BACKEND' },
  { label: 'TypeScript', tag: 'CODE' },
  { label: 'Laravel', tag: 'MVC' },
  { label: 'Three.js', tag: '3D WEB' },
  { label: 'Blender 3D', tag: 'MODELING' },
  { label: 'Architectural Viz', tag: 'RENDER' },
  { label: 'Premiere Pro', tag: 'VIDEO' },
  { label: 'DaVinci Resolve', tag: 'COLOR' },
  { label: 'CapCut Pro', tag: 'REELS' },
  { label: 'Adobe Lightroom', tag: 'PHOTO' },
  { label: 'UI / UX Design', tag: 'SYSTEMS' },
];

export default function TechMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="marquee-band" aria-label="Technical stack and creative tools">
      <div className="marquee-track">
        {doubled.map((item, idx) => (
          <div key={`${item.label}-${idx}`} className="marquee-item">
            <span className="marquee-tag">{item.tag}</span>
            <span className="marquee-label">{item.label}</span>
            <span className="marquee-sep" aria-hidden="true">/</span>
          </div>
        ))}
      </div>
    </div>
  );
}
