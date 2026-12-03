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
  grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.5)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const WAVE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;

  varying float vElev;
  varying float vDist;

  void main() {
    vec3 pos = position;

    float w1 = sin(pos.x * 0.28 + uTime * 0.52) * cos(pos.y * 0.24 + uTime * 0.38) * 1.15;
    float w2 = sin((pos.x * 0.52 - pos.y * 0.4) + uTime * 0.34) * 0.42;
    float w3 = cos(pos.y * 0.16 - uScroll * 5.0) * 0.55;

    vec2 mouseWorld = uMouse * vec2(12.0, 8.0);
    float mDist = length(pos.xy - mouseWorld);
    float ripple = exp(-mDist * 0.22) * 1.25;

    float elev = w1 + w2 + w3 + ripple;
    pos.z += elev;

    vElev = elev;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mvPos.z;

    gl_Position = projectionMatrix * mvPos;
  }
`;

const WAVE_FRAG = /* glsl */ `
  varying float vElev;
  varying float vDist;

  void main() {
    float h = clamp((vElev + 1.8) / 3.8, 0.0, 1.0);
    vec3 lowCol = vec3(0.11, 0.16, 0.34);
    vec3 midCol = vec3(0.24, 0.51, 0.96);
    vec3 highCol = vec3(0.84, 0.90, 1.0);

    vec3 col = mix(lowCol, midCol, smoothstep(0.0, 0.65, h));
    col = mix(col, highCol, smoothstep(0.62, 1.0, h));

    float fade = smoothstep(42.0, 8.0, vDist) * smoothstep(2.0, 7.0, vDist);
    float alpha = (0.16 + h * 0.32) * fade;

    gl_FragColor = vec4(col, alpha);
  }
`;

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

    pos.y += sin(uTime * 0.35 + aPhase) * 0.6;
    pos.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.4;
    pos.x += uMouse.x * (0.35 + aScale * 0.1);
    pos.y += uMouse.y * (0.25 + aScale * 0.08);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float pulse = 0.45 + 0.55 * sin(uTime * 1.2 + aPhase);
    float depthFade = smoothstep(-34.0, -5.0, mvPos.z) * smoothstep(-1.2, -3.5, mvPos.z);

    vAlpha = pulse * depthFade;
    gl_PointSize = aScale * uPixelRatio * (105.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float core = pow(1.0 - d * 2.0, 3.2);
    float halo = pow(1.0 - d * 2.0, 1.35) * 0.4;
    gl_FragColor = vec4(vColor, (core + halo) * vAlpha * 0.85);
  }
`;

/**
 * Full-Page 3D Dark Studio Background:
 *   1. Interactive GLSL 3D Undulating Wireframe Wave Terrain (mouse & scroll reactive)
 *   2. Soft Volumetric 3D Glowing Ambient Lights + Cursor Spotlight Glow
 *   3. Depth-Sorted 3D Glowing Bokeh Light Particles (zero rings/knots/balloons)
 */
export default function AmbientDepth3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080d, 0.025);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 90);
    camera.position.set(0, 1.6, 12.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // =========================================================================
    // 1. 3D INTERACTIVE WIREFRAME WAVE TERRAIN
    // =========================================================================
    const waveGeo = new THREE.PlaneGeometry(48, 40, 70, 58);
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERT,
      fragmentShader: WAVE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
      },
      wireframe: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const waveTop = new THREE.Mesh(waveGeo, waveMat);
    waveTop.rotation.x = -Math.PI * 0.36;
    waveTop.position.set(0, -3.2, -7.5);
    scene.add(waveTop);

    const waveMid = new THREE.Mesh(waveGeo, waveMat);
    waveMid.rotation.x = -Math.PI * 0.28;
    waveMid.position.set(0, -13.0, -10.5);
    scene.add(waveMid);

    const waveBottom = new THREE.Mesh(waveGeo, waveMat);
    waveBottom.rotation.x = -Math.PI * 0.32;
    waveBottom.position.set(0, -23.0, -9.5);
    scene.add(waveBottom);

    // =========================================================================
    // 2. VOLUMETRIC 3D GLOWING LIGHTS + CURSOR GLOW
    // =========================================================================
    const glowTex = createSoftLightTexture();

    const orbConfigs = [
      { pos: [-6.5, 3.0, -7.5], scale: 13, color: 0x3b82f6, opacity: 0.22, speed: 0.34 },
      { pos: [6.8, 1.4, -8.5], scale: 14, color: 0x6366f1, opacity: 0.2, speed: 0.28 },
      { pos: [-5.8, -5.5, -7.2], scale: 12.5, color: 0x14b8a6, opacity: 0.16, speed: 0.32 },
      { pos: [6.2, -9.5, -8.0], scale: 14.5, color: 0x3b82f6, opacity: 0.2, speed: 0.26 },
      { pos: [-6.0, -15.0, -7.8], scale: 13.5, color: 0x818cf8, opacity: 0.18, speed: 0.3 },
      { pos: [5.5, -19.5, -8.2], scale: 14, color: 0x2563eb, opacity: 0.2, speed: 0.34 },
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

    const cursorMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cursorLight = new THREE.Sprite(cursorMat);
    cursorLight.scale.set(9.0, 9.0, 1);
    cursorLight.position.set(0, 0, -3.5);
    scene.add(cursorLight);

    // =========================================================================
    // 3. 420 GLOWING 3D BOKEH LIGHT PARTICLES
    // =========================================================================
    const count = 420;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#93c5fd'),
      new THREE.Color('#a5b4fc'),
      new THREE.Color('#5eead4'),
      new THREE.Color('#f8fafc'),
      new THREE.Color('#60a5fa'),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = 9 - Math.random() * 40;
      positions[i * 3 + 2] = -2.5 - Math.random() * 24;
      scales[i] = Math.random() > 0.86 ? Math.random() * 3.4 + 2.2 : Math.random() * 1.5 + 0.6;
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
    scene.add(new THREE.Points(bokehGeo, bokehMat));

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

      waveMat.uniforms.uTime.value = t;
      waveMat.uniforms.uMouse.value.set(mouse.x, mouse.y);
      waveMat.uniforms.uScroll.value = scrollSmooth;
      bokehMat.uniforms.uTime.value = t;
      bokehMat.uniforms.uMouse.value.set(mouse.x, mouse.y);

      const camY = 1.6 - scrollSmooth * 19.0;
      camera.position.x = mouse.x * 1.1;
      camera.position.y = camY + mouse.y * 0.65;
      camera.lookAt(mouse.x * 0.25, camY - 1.2, -6);

      cursorLight.position.x += (mouse.x * 8.0 - cursorLight.position.x) * 0.07;
      cursorLight.position.y += (camY + mouse.y * 5.0 - cursorLight.position.y) * 0.07;

      orbs.forEach((o) => {
        o.sprite.position.x = o.base[0] + Math.sin(t * o.speed + o.phase) * 1.3;
        o.sprite.position.y = o.base[1] + Math.cos(t * o.speed * 0.85 + o.phase) * 1.0;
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
      waveGeo.dispose();
      waveMat.dispose();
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
