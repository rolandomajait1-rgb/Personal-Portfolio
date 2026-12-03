import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftLightTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.18, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(0.48, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.03)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const BOKEH_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    // Smooth organic drifting motion in 3D depth
    pos.y += sin(uTime * 0.35 + aPhase) * 0.65;
    pos.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.45;
    pos.z += sin(uTime * 0.2 + aPhase * 0.8) * 0.5;

    // Gentle parallax pull toward cursor
    pos.x += uMouse.x * (0.4 + aScale * 0.12);
    pos.y += uMouse.y * (0.3 + aScale * 0.1);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float pulse = 0.48 + 0.52 * sin(uTime * 1.15 + aPhase);
    float depthFade = smoothstep(-34.0, -5.0, mvPos.z) * smoothstep(-1.2, -3.5, mvPos.z);

    vAlpha = pulse * depthFade;
    gl_PointSize = aScale * uPixelRatio * (115.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;

    // Dreamy glowing core + soft optical bokeh halo
    float core = pow(1.0 - d * 2.0, 3.2);
    float halo = pow(1.0 - d * 2.0, 1.35) * 0.42;
    float glow = core + halo;

    gl_FragColor = vec4(vColor, glow * vAlpha * 0.85);
  }
`;

/**
 * Full-Page 3D Glowing Studio Lights Background.
 * Combines:
 *   1. Soft volumetric 3D drifting ambient light clouds (blue, indigo, teal, warm silver)
 *   2. Cursor-trailing interactive 3D studio light glow
 *   3. 460 depth-sorted GLSL glowing bokeh light particles with smooth scroll parallax
 */
export default function AmbientDepth3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 80);
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const glowTex = createSoftLightTexture();

    // =========================================================================
    // 1. VOLUMETRIC 3D AMBIENT LIGHT CLOUDS (Drifting along scroll journey)
    // =========================================================================
    const orbConfigs = [
      { pos: [-6.5, 3.2, -7.5], scale: 14, color: 0x3b82f6, opacity: 0.24, speed: 0.35 },
      { pos: [6.8, 1.8, -8.5], scale: 15, color: 0x6366f1, opacity: 0.22, speed: 0.28 },
      { pos: [-5.8, -5.2, -7.0], scale: 13.5, color: 0x14b8a6, opacity: 0.18, speed: 0.32 },
      { pos: [6.2, -8.8, -8.0], scale: 15.5, color: 0x3b82f6, opacity: 0.22, speed: 0.26 },
      { pos: [-6.0, -14.2, -7.8], scale: 14.5, color: 0x818cf8, opacity: 0.2, speed: 0.3 },
      { pos: [5.5, -18.5, -8.2], scale: 15, color: 0x2563eb, opacity: 0.22, speed: 0.34 },
      { pos: [0.0, -23.0, -9.0], scale: 16, color: 0x6366f1, opacity: 0.2, speed: 0.25 },
    ];

    const orbs = orbConfigs.map((cfg, idx) => {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...cfg.pos);
      sprite.scale.set(cfg.scale, cfg.scale, 1);
      scene.add(sprite);
      return { sprite, base: [...cfg.pos], scale: cfg.scale, speed: cfg.speed, phase: idx * 1.4 };
    });

    // =========================================================================
    // 2. INTERACTIVE CURSOR-TRAILING 3D GLOW LIGHT
    // =========================================================================
    const cursorMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cursorLight = new THREE.Sprite(cursorMat);
    cursorLight.scale.set(9.5, 9.5, 1);
    cursorLight.position.set(0, 0, -3.5);
    scene.add(cursorLight);

    // =========================================================================
    // 3. 460 GLSL 3D GLOWING BOKEH LIGHT PARTICLES
    // =========================================================================
    const count = 460;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#93c5fd'), // soft sky blue
      new THREE.Color('#a5b4fc'), // soft indigo
      new THREE.Color('#5eead4'), // soft studio teal
      new THREE.Color('#f8fafc'), // crisp warm white
      new THREE.Color('#60a5fa'), // electric blue
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = 9 - Math.random() * 40;
      positions[i * 3 + 2] = -2.5 - Math.random() * 24;

      // Mix of delicate glints and soft medium bokeh orbs
      scales[i] = Math.random() > 0.85 ? Math.random() * 3.8 + 2.4 : Math.random() * 1.6 + 0.6;
      phases[i] = Math.random() * Math.PI * 2;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bokehGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    bokehGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    bokehGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const bokehMat = new THREE.ShaderMaterial({
      vertexShader: BOKEH_VERT,
      fragmentShader: BOKEH_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    // =========================================================================
    // SCROLL & MOUSE INTERACTION LOOP
    // =========================================================================
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollTarget = 0;
    let scrollSmooth = 0;

    function onScroll() {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxS));
    }
    onScroll();

    function onMove(e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }

    function onResize() {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      bokehMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      scrollSmooth += (scrollTarget - scrollSmooth) * 0.06;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      bokehMat.uniforms.uTime.value = t;
      bokehMat.uniforms.uMouse.value.set(mouse.x, mouse.y);

      const camY = -scrollSmooth * 20.0;
      camera.position.x = mouse.x * 0.85;
      camera.position.y = camY + mouse.y * 0.55;
      camera.lookAt(mouse.x * 0.15, camY, -6);

      // Trail soft 3D glow light behind cursor
      cursorLight.position.x += (mouse.x * 8.0 - cursorLight.position.x) * 0.07;
      cursorLight.position.y += (camY + mouse.y * 5.0 - cursorLight.position.y) * 0.07;

      // Gentle breathing drift on volumetric ambient orbs
      orbs.forEach((o) => {
        o.sprite.position.x = o.base[0] + Math.sin(t * o.speed + o.phase) * 1.4;
        o.sprite.position.y = o.base[1] + Math.cos(t * o.speed * 0.85 + o.phase) * 1.1;
        const breathe = o.scale * (1 + Math.sin(t * 0.5 + o.phase) * 0.08);
        o.sprite.scale.set(breathe, breathe, 1);
      });

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      orbs.forEach((o) => o.sprite.material.dispose());
      cursorMat.dispose();
      bokehGeo.dispose();
      bokehMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="ambient-depth-3d" aria-hidden="true" />;
}
