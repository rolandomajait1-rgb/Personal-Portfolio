import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uDistort;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  // Ashima 3D Simplex Noise
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float getElevation(vec3 p) {
    float t = uTime * 0.28;
    float n1 = snoise(p * 1.18 + vec3(t, t * 0.6, -t * 0.5));
    float n2 = snoise(p * 2.35 - vec3(t * 0.7, -t * 0.8, t * 0.4)) * 0.35;
    float pointerPull = dot(normalize(p), normalize(vec3(uPointer.x, uPointer.y, 0.85)));
    float magnetic = smoothstep(0.35, 1.0, pointerPull) * 0.14 * uHover;
    return (n1 + n2) * uDistort + magnetic;
  }

  void main() {
    vec3 pos = position;
    vec3 nrm = normalize(normal);

    float elev = getElevation(pos);
    vec3 displaced = pos + nrm * elev;

    // Finite-difference tangent perturbation for silky studio-accurate normals
    float eps = 0.015;
    vec3 up = abs(nrm.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, nrm));
    vec3 bitangent = normalize(cross(nrm, tangent));

    vec3 pT = pos + tangent * eps;
    vec3 pB = pos + bitangent * eps;
    vec3 dT = (pT + normalize(pT) * getElevation(pT)) - displaced;
    vec3 dB = (pB + normalize(pB) * getElevation(pB)) - displaced;
    vec3 computedNormal = normalize(cross(dT, dB));

    vDisplacement = elev;
    vNormal = normalize(normalMatrix * computedNormal);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPosition = -mvPos.xyz;

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccentA;
  uniform vec3 uAccentB;
  uniform float uWireGlow;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisplacement;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);
    vec3 R = reflect(-V, N);

    // Studio Softbox Environment Lighting (Cycles / Octane look)
    vec3 keyDir = normalize(vec3(0.65, 0.85, 0.6));
    vec3 fillDir = normalize(vec3(-0.8, 0.25, 0.5));
    vec3 rimDir = normalize(vec3(-0.35, -0.55, -0.75));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float fillDiff = max(dot(N, fillDir), 0.0);

    // Sharp metallic studio softbox specular bands
    vec3 H1 = normalize(keyDir + V);
    vec3 H2 = normalize(fillDir + V);
    float specKey = pow(max(dot(N, H1), 0.0), 42.0);
    float specSoft = pow(max(dot(N, H1), 0.0), 9.0);
    float specFill = pow(max(dot(N, H2), 0.0), 20.0);

    // Studio strip reflection across liquid-metal curves
    float strip = smoothstep(0.32, 0.72, sin(R.y * 5.2 + R.x * 2.4 + uTime * 0.25));
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);

    // Deep obsidian ceramic/chrome base
    vec3 baseColor = vec3(0.055, 0.06, 0.078);
    vec3 chromeTint = mix(vec3(0.16, 0.17, 0.22), vec3(0.95, 0.94, 0.92), strip * 0.42);

    vec3 col = baseColor;
    col += chromeTint * keyDiff * 0.55;
    col += uAccentB * fillDiff * 0.24;
    col += vec3(1.0, 0.98, 0.95) * (specKey * 1.15 + specSoft * 0.22);
    col += uAccentA * (specFill * 0.55 + fresnel * 1.25);
    col += uAccentB * pow(1.0 - max(dot(N, V), 0.0), 5.0) * 0.55;

    // Subtle elevation warmth along sculpted ridges
    float ridge = smoothstep(0.08, 0.34, vDisplacement);
    col += uAccentA * ridge * 0.22;

    // Clean rim separation against dark studio
    float rimBack = pow(max(dot(N, rimDir), 0.0), 2.5) * fresnel;
    col += vec3(1.0, 0.92, 0.85) * rimBack * 0.45;

    // Subtle filmic tone curve
    col = col / (col + vec3(0.85));
    col = pow(col, vec3(0.92));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const ACCENT_THEMES = {
  all: { a: new THREE.Color('#ff4d1c'), b: new THREE.Color('#3b82f6') },
  web: { a: new THREE.Color('#3b82f6'), b: new THREE.Color('#38bdf8') },
  animation: { a: new THREE.Color('#ff4d1c'), b: new THREE.Color('#f59e0b') },
  photography: { a: new THREE.Color('#14b8a6'), b: new THREE.Color('#f59e0b') },
};

/**
 * Custom GLSL Liquid-Obsidian & Chrome Studio Sculpture.
 * Replaces blocky box-primitives with an organic, Octane/Cycles-inspired
 * real-time shader sculpture that responds fluidly to cursor movement and drag.
 */
export default function Scene3D({ activeFocus = 'all', wireframe = false }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ activeFocus, wireframe });

  useEffect(() => {
    stateRef.current.activeFocus = activeFocus;
  }, [activeFocus]);

  useEffect(() => {
    stateRef.current.wireframe = wireframe;
  }, [wireframe]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
    camera.position.set(0, 0, 5.9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // High-subdivision smooth sculptural sphere (zero jagged facets!)
    const geo = new THREE.IcosahedronGeometry(1.62, 64);
    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uHover: { value: 0 },
        uDistort: { value: 0.28 },
        uAccentA: { value: ACCENT_THEMES.all.a.clone() },
        uAccentB: { value: ACCENT_THEMES.all.b.clone() },
        uWireGlow: { value: 0 },
      },
      wireframe: false,
    });

    const sculpture = new THREE.Mesh(geo, shaderMat);
    scene.add(sculpture);

    // Ultra-fine subtle architectural orbital measurement ring (minimal luxury detail)
    const ringGeo = new THREE.TorusGeometry(2.22, 0.0055, 12, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(1.18, 0.35, 0);
    scene.add(ring);

    // Pointer & Drag Physics
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hovering: false, hoverSmooth: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0, velY: 0, velX: 0 };
    const dom = renderer.domElement;

    function onEnter() {
      pointer.hovering = true;
    }
    function onLeave() {
      pointer.hovering = false;
    }
    function onDown(e) {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }
    function onMove(e) {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }
      if (drag.active) {
        drag.velY = (e.clientX - drag.lastX) * 0.008;
        drag.velX = (e.clientY - drag.lastY) * 0.008;
        drag.rotY += drag.velY;
        drag.rotX += drag.velX;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      }
    }
    function onUp() {
      drag.active = false;
    }

    dom.addEventListener('pointerenter', onEnter);
    dom.addEventListener('pointerleave', onLeave);
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 560;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      pointer.hoverSmooth += ((pointer.hovering ? 1 : 0) - pointer.hoverSmooth) * 0.06;

      if (!drag.active) {
        drag.rotY += drag.velY + 0.0022;
        drag.rotX += drag.velX;
        drag.velY *= 0.93;
        drag.velX *= 0.93;
      }

      const themeColors = ACCENT_THEMES[stateRef.current.activeFocus] || ACCENT_THEMES.all;
      shaderMat.uniforms.uTime.value = t;
      shaderMat.uniforms.uPointer.value.set(pointer.x, pointer.y);
      shaderMat.uniforms.uHover.value = pointer.hoverSmooth;
      shaderMat.uniforms.uAccentA.value.lerp(themeColors.a, 0.06);
      shaderMat.uniforms.uAccentB.value.lerp(themeColors.b, 0.06);
      shaderMat.wireframe = stateRef.current.wireframe;

      sculpture.rotation.y = drag.rotY + pointer.x * 0.25;
      sculpture.rotation.x = drag.rotX - pointer.y * 0.18;

      ring.rotation.z = t * 0.12;
      ring.rotation.y = 0.35 + pointer.x * 0.18;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerenter', onEnter);
      dom.removeEventListener('pointerleave', onLeave);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      geo.dispose();
      shaderMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return <div ref={containerRef} className="glsl-sculpture-mount" aria-label="Interactive 3D Liquid Studio Sculpture" />;
}
