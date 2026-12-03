import React, { useRef } from 'react';

/**
 * Interactive 3D Hologram / Iridescent Lenticular Photo Wrapper.
 * On hover/pointer move:
 *   - Tilts the frame in 3D perspective
 *   - Shifts the image with subtle depth parallax
 *   - Sweeps an iridescent prismatic holographic foil reflection & specular beam across the picture
 */
export default function HoloPhoto({
  src,
  alt,
  className = '',
  imgClassName = '',
  imgStyle = {},
  onClick,
  children,
}) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  const handleMove = (e) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    const rotY = (px - 0.5) * 14;
    const rotX = (0.5 - py) * 14;
    const shiftX = (0.5 - px) * 12;
    const shiftY = (0.5 - py) * 10;

    el.style.setProperty('--hx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--hy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--h-angle', `${(110 + (px - 0.5) * 75).toFixed(1)}deg`);
    el.style.setProperty('--h-pos', `${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%`);
    el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

    if (imgRef.current) {
      imgRef.current.style.transform = `scale(1.09) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`;
    }
  };

  const handleLeave = () => {
    const el = wrapRef.current;
    if (el) {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
    if (imgRef.current) {
      imgRef.current.style.transform = 'scale(1) translate3d(0px, 0px, 0)';
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`holo-photo-wrap ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className={`holo-photo-img ${imgClassName}`}
        style={imgStyle}
      />
      {/* Prismatic Iridescent Hologram Foil Layer */}
      <div className="holo-foil-layer" aria-hidden="true" />
      {/* Subtle Holographic Micro-Scanline Texture */}
      <div className="holo-scanline-layer" aria-hidden="true" />
      {/* Cursor-Tracked Specular Glare Beam */}
      <div className="holo-glare-layer" aria-hidden="true" />
      {children}
    </div>
  );
}
