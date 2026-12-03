import React, { useRef } from 'react';

/**
 * Apple Pro / Linear 3D Perspective Glass Card.
 * Tracks pointer for smooth 3D tilt + subtle silver-white radial spotlight sheen.
 */
export default function Card3D({
  children,
  className = '',
  maxTilt = 6,
  onClick,
  style = {},
}) {
  const cardRef = useRef(null);
  const sheenRef = useRef(null);

  const onMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * (maxTilt * 2);
    const rotX = (0.5 - py) * (maxTilt * 2);

    el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(420px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 255, 255, 0.11), transparent 60%)`;
    }
  };

  const onLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      className={`card-3d-studio ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onClick}
      style={style}
    >
      <div ref={sheenRef} className="card-3d-sheen" aria-hidden="true" />
      <div className="card-3d-content">{children}</div>
    </div>
  );
}
