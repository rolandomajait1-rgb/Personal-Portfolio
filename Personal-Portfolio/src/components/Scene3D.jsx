import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import rolandoPortrait from '../assets/Imgs/rolando.jpg';

const PORTRAIT_VERT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uDepthStrength;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 tex = texture2D(uTexture, uv);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

    vec2 faceCenter = vec2(0.5, 0.54);
    float dist = length((uv - faceCenter) * vec2(1.22, 1.0));
    float subjectMask = smoothstep(0.68, 0.14, dist);

    float relief = subjectMask * (0.55 + luma * 0.45) * uDepthStrength;
    float edgeTaper = smoothstep(0.0, 0.07, uv.x) * smoothstep(1.0, 0.93, uv.x)
                    * smoothstep(0.0, 0.07, uv.y) * smoothstep(1.0, 0.93, uv.y);

    vec3 pos = position;
    pos.z += relief * edgeTaper;

    vec2 radialGrad = (uv - faceCenter) * subjectMask * uDepthStrength * 1.4;
    vec3 nrm = normalize(vec3(-radialGrad.x, -radialGrad.y, 1.0));

    vDepth = relief;
    vNormal = normalize(normalMatrix * nrm);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PORTRAIT_FRAG = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uTime;
  uniform int uMode; // 0 = Studio + Subtle Holo on Hover, 1 = Editorial Mono, 2 = Full Hologram Foil
  uniform float uTexAspect;
  uniform float uPlaneAspect;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec2 coverUv(vec2 uv, float texAspect, float planeAspect) {
    vec2 scale = vec2(1.0);
    if (planeAspect > texAspect) {
      scale.y = texAspect / planeAspect;
    } else {
      scale.x = planeAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  // Smooth cosine rainbow palette for realistic holographic foil refraction
  vec3 holoSpectrum(float t) {
    return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uTexAspect, uPlaneAspect);
    // Pronounced holographic depth parallax shift on pointer motion
    vec2 sampleUv = clamp(baseUv - uPointer * vDepth * 0.068, 0.002, 0.998);
    vec3 col = texture2D(uTexture, sampleUv).rgb;
    col = pow(col, vec3(1.02));

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    // Prismatic angle shift driven by cursor + UV diagonal
    float diag = vUv.x * 0.85 + vUv.y * 0.55 + uPointer.x * 0.65 - uPointer.y * 0.45;
    vec3 rainbow = holoSpectrum(diag * 1.15 + uTime * 0.06);

    // Specular foil band sweeping across the portrait
    float band = exp(-pow((vUv.x * 0.9 - vUv.y * 0.45) - (uPointer.x * 0.55 + 0.2), 2.0) * 14.0);
    float scanlines = 0.5 + 0.5 * sin(vUv.y * 260.0 + uTime * 2.5);

    if (uMode == 1) {
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      gray = smoothstep(0.05, 0.96, gray);
      col = mix(vec3(0.05, 0.055, 0.07), vec3(0.96, 0.97, 1.0), gray);
      col += rainbow * band * uHover * 0.14;
    } else if (uMode == 2) {
      // Full Interactive Hologram Projection Mode
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 holoBase = mix(col * 0.82, vec3(gray) * vec3(0.75, 0.9, 1.0), 0.42);
      float scanSweep = exp(-pow(fract(vUv.y - uTime * 0.22) - 0.5, 2.0) * 90.0);
      col = holoBase;
      col += rainbow * (band * 0.36 + fresnel * 0.55 + 0.09);
      col += vec3(0.35, 0.82, 1.0) * scanSweep * 0.25;
      col *= (0.9 + 0.1 * scanlines);
    } else {
      // Studio Mode: Crisp natural portrait + smooth interactive holographic prism sheen on hover
      col += rainbow * (band * 0.22 + fresnel * 0.28) * (0.28 + 0.72 * uHover);
      col *= (1.0 - 0.04 * uHover * (1.0 - scanlines));
    }

    vec3 L = normalize(vec3(uPointer.x * 0.9 + 0.3, uPointer.y * 0.8 + 0.45, 1.25));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0) * (0.18 + 0.18 * uHover);

    float vig = smoothstep(1.04, 0.34, length((vUv - 0.5) * vec2(1.12, 1.04)));
    col *= (0.82 + 0.18 * vig);
    col += vec3(0.96, 0.98, 1.0) * spec;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MODE_INDEX = { studio: 0, mono: 1, scan: 2 };

export default function Scene3D({ mode = 'studio' }) {
  const containerRef = useRef(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth || 480;
    const h = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);
    const blueRim = new THREE.PointLight(0x3b82f6, 16, 12, 1.6);
    blueRim.position.set(-3.4, -1.6, 2.5);
    scene.add(blueRim);
    const cyanRim = new THREE.PointLight(0x22d3ee, 14, 12, 1.6);
    cyanRim.position.set(3.4, 2.4, 2.2);
    scene.add(cyanRim);

    const portraitGroup = new THREE.Group();
    scene.add(portraitGroup);

    const planeW = 2.48;
    const planeH = 2.98;

    const loader = new THREE.TextureLoader();
    const portraitTex = loader.load(rolandoPortrait, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if (tex.image?.width && tex.image?.height) {
        portraitMat.uniforms.uTexAspect.value = tex.image.width / tex.image.height;
      }
    });
    portraitTex.colorSpace = THREE.SRGBColorSpace;

    const portraitGeo = new THREE.PlaneGeometry(planeW, planeH, 72, 86);
    const portraitMat = new THREE.ShaderMaterial({
      vertexShader: PORTRAIT_VERT,
      fragmentShader: PORTRAIT_FRAG,
      uniforms: {
        uTexture: { value: portraitTex },
        uDepthStrength: { value: 0.24 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uMode: { value: MODE_INDEX[modeRef.current] ?? 0 },
        uTexAspect: { value: 1.0 },
        uPlaneAspect: { value: planeW / planeH },
      },
    });
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.position.z = 0.082;
    portraitGroup.add(portraitMesh);

    const slabGeo = new THREE.BoxGeometry(planeW + 0.14, planeH + 0.14, 0.145);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x161923,
      roughness: 0.24,
      metalness: 0.88,
    });
    portraitGroup.add(new THREE.Mesh(slabGeo, slabMat));

    const trimEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(planeW + 0.155, planeH + 0.155, 0.155)),
      new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.48 })
    );
    portraitGroup.add(trimEdge);

    const backHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(planeW + 0.42, planeH + 0.42),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.07 })
    );
    backHalo.position.z = -0.28;
    portraitGroup.add(backHalo);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hovering: false, hoverSmooth: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotY: -0.08, rotX: 0.03, velY: 0, velX: 0 };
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
        drag.velX = (e.clientY - drag.lastY) * 0.006;
        drag.rotY = Math.max(-0.8, Math.min(0.8, drag.rotY + drag.velY));
        drag.rotX = Math.max(-0.45, Math.min(0.45, drag.rotX + drag.velX));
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
      const nw = container.clientWidth || 480;
      const nh = container.clientHeight || 520;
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

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      pointer.hoverSmooth += ((pointer.hovering ? 1 : 0) - pointer.hoverSmooth) * 0.08;

      if (!drag.active) {
        drag.rotY += drag.velY;
        drag.rotX += drag.velX;
        drag.velY *= 0.9;
        drag.velX *= 0.9;
        drag.rotY += (-0.08 - drag.rotY) * 0.025;
        drag.rotX += (0.03 - drag.rotX) * 0.025;
      }

      const modeInt = MODE_INDEX[modeRef.current] ?? 0;
      portraitMat.uniforms.uTime.value = t;
      portraitMat.uniforms.uPointer.value.set(pointer.x, pointer.y);
      portraitMat.uniforms.uHover.value = pointer.hoverSmooth;
      portraitMat.uniforms.uMode.value = modeInt;
      portraitMat.uniforms.uDepthStrength.value = modeInt === 2 ? 0.34 : 0.24;

      portraitGroup.rotation.y = drag.rotY + pointer.x * 0.24 + Math.sin(t * 0.65) * 0.035;
      portraitGroup.rotation.x = drag.rotX - pointer.y * 0.16 + Math.cos(t * 0.55) * 0.02;
      portraitGroup.position.y = Math.sin(t * 0.9) * 0.05;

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
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      portraitTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return <div ref={containerRef} className="hero-portrait-3d-mount" aria-label="Interactive 3D Hologram Portrait of Rolando M. Majait" />;
}
