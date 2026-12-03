import React from 'react';

/**
 * Bespoke Swiss Architectural & Studio visual preview headers for Project Cards.
 * If a project later specifies `project.image`, renders that image seamlessly;
 * otherwise renders a crisp, theme-aware editorial artwork tailored to the project.
 */
export default function ProjectArtwork({ project }) {
  if (project.image) {
    return (
      <div className="project-visual-frame">
        <img src={project.image} alt={project.title} loading="lazy" />
      </div>
    );
  }

  const renderGraphic = () => {
    switch (project.id) {
      case 'lazappe':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            <rect x="24" y="18" width="312" height="134" rx="4" stroke="currentColor" strokeOpacity="0.35" />
            <line x1="24" y1="38" x2="336" y2="38" stroke="currentColor" strokeOpacity="0.22" />
            <circle cx="38" cy="28" r="2.5" fill="var(--swiss-orange)" />
            <circle cx="48" cy="28" r="2.5" fill="currentColor" fillOpacity="0.3" />
            <circle cx="58" cy="28" r="2.5" fill="currentColor" fillOpacity="0.3" />
            <rect x="258" y="24" width="64" height="8" rx="2" fill="var(--blueprint-blue)" fillOpacity="0.22" />
            {/* Product Grid */}
            <rect x="38" y="50" width="84" height="58" rx="3" fill="var(--blueprint-blue)" fillOpacity="0.12" stroke="var(--blueprint-blue)" strokeOpacity="0.55" />
            <rect x="134" y="50" width="84" height="58" rx="3" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.22" />
            <rect x="230" y="50" width="92" height="88" rx="3" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.25" />
            <rect x="38" y="116" width="52" height="6" rx="1.5" fill="currentColor" fillOpacity="0.45" />
            <rect x="38" y="128" width="34" height="5" rx="1.5" fill="var(--swiss-orange)" />
            <rect x="134" y="116" width="58" height="6" rx="1.5" fill="currentColor" fillOpacity="0.3" />
            <rect x="134" y="128" width="38" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
            {/* Cart panel */}
            <rect x="242" y="64" width="68" height="6" rx="1.5" fill="currentColor" fillOpacity="0.4" />
            <rect x="242" y="78" width="52" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
            <rect x="242" y="90" width="60" height="5" rx="1.5" fill="currentColor" fillOpacity="0.2" />
            <rect x="242" y="114" width="68" height="14" rx="2" fill="var(--blueprint-blue)" />
          </svg>
        );

      case 'laverdad-herald':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            <rect x="28" y="16" width="304" height="138" rx="3" stroke="currentColor" strokeOpacity="0.35" />
            <line x1="42" y1="42" x2="318" y2="42" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
            <line x1="42" y1="46" x2="318" y2="46" stroke="currentColor" strokeOpacity="0.18" />
            <rect x="115" y="25" width="130" height="10" rx="1.5" fill="currentColor" fillOpacity="0.72" />
            {/* Editorial Columns */}
            <rect x="42" y="56" width="142" height="54" rx="2" fill="var(--blueprint-blue)" fillOpacity="0.14" stroke="var(--blueprint-blue)" strokeOpacity="0.5" />
            <rect x="42" y="118" width="134" height="6" rx="1" fill="currentColor" fillOpacity="0.5" />
            <rect x="42" y="130" width="110" height="5" rx="1" fill="currentColor" fillOpacity="0.25" />
            <line x1="198" y1="56" x2="198" y2="142" stroke="currentColor" strokeOpacity="0.2" />
            <rect x="210" y="56" width="106" height="7" rx="1" fill="var(--swiss-orange)" />
            <rect x="210" y="70" width="100" height="5" rx="1" fill="currentColor" fillOpacity="0.32" />
            <rect x="210" y="81" width="90" height="5" rx="1" fill="currentColor" fillOpacity="0.24" />
            <rect x="210" y="92" width="104" height="5" rx="1" fill="currentColor" fillOpacity="0.24" />
            <rect x="210" y="109" width="106" height="31" rx="2" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.2" />
          </svg>
        );

      case 'personal-portfolio':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Bento wireframe + isometric 3D cube */}
            <rect x="24" y="18" width="132" height="90" rx="3" stroke="currentColor" strokeOpacity="0.3" fill="currentColor" fillOpacity="0.03" />
            <rect x="164" y="18" width="172" height="90" rx="3" stroke="var(--swiss-orange)" strokeOpacity="0.6" fill="var(--swiss-orange)" fillOpacity="0.06" />
            <rect x="24" y="116" width="96" height="36" rx="3" stroke="currentColor" strokeOpacity="0.25" />
            <rect x="128" y="116" width="116" height="36" rx="3" stroke="currentColor" strokeOpacity="0.25" />
            <rect x="252" y="116" width="84" height="36" rx="3" stroke="var(--blueprint-blue)" strokeOpacity="0.5" />
            <rect x="38" y="34" width="66" height="9" rx="1.5" fill="currentColor" fillOpacity="0.7" />
            <rect x="38" y="50" width="96" height="5" rx="1" fill="currentColor" fillOpacity="0.25" />
            <rect x="38" y="61" width="80" height="5" rx="1" fill="currentColor" fillOpacity="0.25" />
            <rect x="38" y="82" width="54" height="14" rx="2" fill="currentColor" fillOpacity="0.8" />
            {/* Isometric wireframe cube */}
            <polygon points="250,34 282,50 282,84 250,100 218,84 218,50" stroke="var(--swiss-orange)" strokeWidth="1.4" fill="var(--swiss-orange)" fillOpacity="0.1" />
            <polyline points="218,50 250,66 282,50" stroke="var(--swiss-orange)" strokeWidth="1.2" />
            <line x1="250" y1="66" x2="250" y2="100" stroke="var(--swiss-orange)" strokeWidth="1.2" />
          </svg>
        );

      case 'arch-design':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Architectural Isometric Pavilion Elevation */}
            <line x1="30" y1="138" x2="330" y2="138" stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 4" />
            <polygon points="88,128 184,148 286,118 190,98" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.35" />
            {/* Lower Core */}
            <polygon points="104,122 174,136 174,88 104,74" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.55" />
            <polygon points="174,136 226,120 226,72 174,88" fill="var(--blueprint-blue)" fillOpacity="0.16" stroke="var(--blueprint-blue)" strokeOpacity="0.65" />
            {/* Cantilevered Slab */}
            <polygon points="86,74 198,96 276,72 164,50" fill="var(--swiss-orange)" fillOpacity="0.18" stroke="var(--swiss-orange)" strokeWidth="1.5" />
            {/* Upper Studio Volume */}
            <polygon points="146,56 232,74 232,36 146,18" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.6" />
            <polygon points="232,74 268,62 268,24 232,36" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.6" />
            {/* Dimension Callouts */}
            <line x1="60" y1="36" x2="60" y2="128" stroke="var(--swiss-orange)" strokeOpacity="0.7" />
            <line x1="55" y1="36" x2="65" y2="36" stroke="var(--swiss-orange)" />
            <line x1="55" y1="128" x2="65" y2="128" stroke="var(--swiss-orange)" />
            <text x="34" y="86" fill="var(--swiss-orange)" fontSize="9" fontFamily="JetBrains Mono, monospace">6.4m</text>
          </svg>
        );

      case '3d-car':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Hard-surface Automotive Wireframe Profile */}
            <line x1="28" y1="126" x2="332" y2="126" stroke="currentColor" strokeOpacity="0.3" />
            <path
              d="M58 112 L74 88 L128 80 L172 52 L242 52 L286 78 L308 88 L308 112 Z"
              fill="var(--swiss-orange)"
              fillOpacity="0.1"
              stroke="var(--swiss-orange)"
              strokeWidth="1.5"
            />
            <path d="M138 78 L175 58 L236 58 L266 78 Z" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.45" />
            <line x1="196" y1="58" x2="192" y2="78" stroke="currentColor" strokeOpacity="0.45" />
            <line x1="74" y1="88" x2="306" y2="88" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 3" />
            {/* Wheels */}
            <circle cx="114" cy="112" r="18" fill="var(--bg-card)" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="114" cy="112" r="9" stroke="var(--swiss-orange)" strokeWidth="1.2" />
            <circle cx="256" cy="112" r="18" fill="var(--bg-card)" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="256" cy="112" r="9" stroke="var(--swiss-orange)" strokeWidth="1.2" />
            <text x="36" y="34" fill="currentColor" fillOpacity="0.5" fontSize="9" fontFamily="JetBrains Mono, monospace">SUB-D // QUAD MESH</text>
          </svg>
        );

      case 'product-3d':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Studio Product Pedestal + Lighting Arcs */}
            <ellipse cx="180" cy="132" rx="88" ry="18" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.3" />
            <path d="M110 132 C110 56, 250 56, 250 132" stroke="var(--swiss-orange)" strokeOpacity="0.4" strokeDasharray="4 4" />
            <rect x="150" y="48" width="60" height="78" rx="10" fill="var(--swiss-orange)" fillOpacity="0.14" stroke="var(--swiss-orange)" strokeWidth="1.5" />
            <rect x="164" y="34" width="32" height="14" rx="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.5" />
            <line x1="150" y1="86" x2="210" y2="86" stroke="currentColor" strokeOpacity="0.3" />
            <circle cx="88" cy="48" r="6" stroke="var(--swiss-orange)" />
            <line x1="94" y1="53" x2="140" y2="76" stroke="var(--swiss-orange)" strokeOpacity="0.45" strokeDasharray="2 3" />
            <circle cx="272" cy="48" r="6" stroke="var(--blueprint-blue)" />
            <line x1="266" y1="53" x2="220" y2="76" stroke="var(--blueprint-blue)" strokeOpacity="0.45" strokeDasharray="2 3" />
          </svg>
        );

      case 'birthday-event':
      case 'portrait-shoots':
      case 'rtr-event': {
        const metaText =
          project.id === 'portrait-shoots'
            ? '85MM · f/1.8 · 1/400s'
            : project.id === 'rtr-event'
            ? '35MM · f/2.8 · LIVE REC'
            : '50MM · f/2.0 · 24FPS';
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Camera Viewfinder + Rule of Thirds + Optical Aperture */}
            <path d="M36 42 V24 H54 M324 42 V24 H306 M36 128 V146 H54 M324 128 V146 H306" stroke="var(--optical-teal)" strokeWidth="1.6" />
            <line x1="132" y1="24" x2="132" y2="146" stroke="currentColor" strokeOpacity="0.14" />
            <line x1="228" y1="24" x2="228" y2="146" stroke="currentColor" strokeOpacity="0.14" />
            <line x1="36" y1="65" x2="324" y2="65" stroke="currentColor" strokeOpacity="0.14" />
            <line x1="36" y1="105" x2="324" y2="105" stroke="currentColor" strokeOpacity="0.14" />
            <circle cx="180" cy="85" r="30" stroke="var(--optical-teal)" strokeWidth="1.5" fill="var(--optical-teal)" fillOpacity="0.08" />
            <circle cx="180" cy="85" r="15" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3 3" />
            <line x1="173" y1="85" x2="187" y2="85" stroke="var(--swiss-orange)" strokeWidth="1.4" />
            <line x1="180" y1="78" x2="180" y2="92" stroke="var(--swiss-orange)" strokeWidth="1.4" />
            <circle cx="54" cy="36" r="3.5" fill="var(--swiss-orange)" />
            <text x="64" y="39" fill="currentColor" fillOpacity="0.6" fontSize="9" fontFamily="JetBrains Mono, monospace">RAW // {metaText}</text>
            {/* Color Grading Timeline Bars */}
            <rect x="52" y="132" width="44" height="5" rx="1" fill="var(--optical-teal)" fillOpacity="0.65" />
            <rect x="102" y="132" width="76" height="5" rx="1" fill="var(--blueprint-blue)" fillOpacity="0.5" />
            <rect x="184" y="132" width="52" height="5" rx="1" fill="var(--swiss-orange)" fillOpacity="0.6" />
          </svg>
        );
      }

      case 'mobile-app':
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            <rect x="142" y="14" width="76" height="142" rx="12" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
            <rect x="168" y="22" width="24" height="4" rx="2" fill="currentColor" fillOpacity="0.35" />
            <rect x="152" y="36" width="56" height="36" rx="4" fill="var(--indigo)" fillOpacity="0.18" stroke="var(--indigo)" strokeOpacity="0.6" />
            <rect x="152" y="80" width="25" height="28" rx="3" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.25" />
            <rect x="183" y="80" width="25" height="28" rx="3" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.25" />
            <rect x="152" y="116" width="56" height="14" rx="3" fill="var(--indigo)" />
            {/* Flow lines */}
            <line x1="72" y1="54" x2="136" y2="54" stroke="var(--indigo)" strokeOpacity="0.45" strokeDasharray="3 3" />
            <line x1="224" y1="94" x2="288" y2="94" stroke="var(--indigo)" strokeOpacity="0.45" strokeDasharray="3 3" />
            <circle cx="68" cy="54" r="4" fill="var(--indigo)" />
            <circle cx="292" cy="94" r="4" fill="var(--swiss-orange)" />
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 360 170" fill="none" className="artwork-svg" aria-hidden="true">
            {/* Motion & VFX Bezier Spline Graph */}
            <path d="M36 124 C96 124, 118 36, 180 76 C236 112, 266 42, 324 42" stroke="var(--swiss-orange)" strokeWidth="1.8" />
            <path d="M36 134 C104 90, 148 134, 212 88 C264 52, 290 96, 324 72" stroke="var(--indigo)" strokeWidth="1.4" strokeDasharray="4 4" />
            <circle cx="180" cy="76" r="5" fill="var(--swiss-orange)" />
            <circle cx="212" cy="88" r="4.5" fill="var(--indigo)" />
            <line x1="180" y1="24" x2="180" y2="146" stroke="currentColor" strokeOpacity="0.25" />
            <text x="188" y="36" fill="currentColor" fillOpacity="0.55" fontSize="9" fontFamily="JetBrains Mono, monospace">KEYFRAME // 60FPS</text>
          </svg>
        );
    }
  };

  return (
    <div className="project-visual-frame">
      <div className="project-visual-grid-bg" aria-hidden="true" />
      {renderGraphic()}
    </div>
  );
}
