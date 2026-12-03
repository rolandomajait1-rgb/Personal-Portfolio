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
  uniform float uTime;
  uniform int uMode;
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

  void main() {
    vec2 baseUv = coverUv(vUv, uTexAspect, uPlaneAspect);
    vec2 sampleUv = clamp(baseUv - uPointer * vDepth * 0.042, 0.002, 0.998);
    vec3 col = texture2D(uTexture, sampleUv).rgb;
    col = pow(col, vec3(1.02));

    if (uMode == 1) {
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      gray = smoothstep(0.05, 0.96, gray);
      col = mix(vec3(0.05, 0.055, 0.07), vec3(0.96, 0.97, 1.0), gray);
    } else if (uMode == 2) {
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 baseMono = mix(vec3(0.04, 0.05, 0.08), vec3(0.74, 0.78, 0.86), gray * 0.85);
      float contour = abs(fract(vDepth * 26.0 - uTime * 0.16) - 0.5);
      float contourLine = 1.0 - smoothstep(0.015, 0.065, contour);
      col = baseMono + vec3(0.35, 0.62, 1.0) * contourLine * 0.45;
    }

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(uPointer.x * 0.85 + 0.3, uPointer.y * 0.75 + 0.45, 1.25));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.2;

    float vig = smoothstep(1.02, 0.34, length((vUv - 0.5) * vec2(1.12, 1.04)));
    col *= (0.82 + 0.18 * vig);
    col += vec3(0.95, 0.97, 1.0) * spec;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MODE_INDEX = { studio: 0, mono: 1, scan: 2 };

/**
 * Sleek Apple Pro / Linear Dark Studio 3D Portrait Slab of Rolando.
 * Brushed dark titanium 3D bevel, cool silver rim highlight, facial depth relief, drag-to-orbit.
 */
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
    const silverRim = new THREE.PointLight(0x94a3b8, 12, 12, 1.6);
    silverRim.position.set(3.4, 2.4, 2.2);
    scene.add(silverRim);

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
        uDepthStrength: { value: 0.22 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uMode: { value: MODE_INDEX[modeRef.current] ?? 0 },
        uTexAspect: { value: 1.0 },
        uPlaneAspect: { value: planeW / planeH },
      },
    });
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.position.z = 0.082;
    portraitGroup.add(portraitMesh);

    // Sleek Dark Titanium 3D Bevel Frame
    const slabGeo = new THREE.BoxGeometry(planeW + 0.14, planeH + 0.14, 0.145);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x161923,
      roughness: 0.25,
      metalness: 0.88,
    });
    portraitGroup.add(new THREE.Mesh(slabGeo, slabMat));

    // Refined Hairline Silver-Blue Metallic Rim Edge
    const trimEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(planeW + 0.155, planeH + 0.155, 0.155)),
      new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.42 })
    );
    portraitGroup.add(trimEdge);

    // Subtle floating frosted backdrop layer behind the portrait for true 3D depth
    const backHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(planeW + 0.42, planeH + 0.42),
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.06,
      })
    );
    backHalo.position.z = -0.28;
    portraitGroup.add(backHalo);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotY: -0.08, rotX: 0.03, velY: 0, velX: 0 };
    const dom = renderer.domElement;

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

      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;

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
      portraitMat.uniforms.uMode.value = modeInt;
      portraitMat.uniforms.uDepthStrength.value = modeInt === 2 ? 0.34 : 0.22;

      portraitGroup.rotation.y = drag.rotY + pointer.x * 0.22 + Math.sin(t * 0.65) * 0.035;
      portraitGroup.rotation.x = drag.rotX - pointer.y * 0.14 + Math.cos(t * 0.55) * 0.02;
      portraitGroup.position.y = Math.sin(t * 0.9) * 0.05;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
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

  return <div ref={containerRef} className="hero-portrait-3d-mount" aria-label="Interactive 3D Portrait of Rolando M. Majait" />;
}
