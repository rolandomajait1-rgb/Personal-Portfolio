import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import rolandoPortrait from '../assets/Imgs/rolando.jpg';

const PORTRAIT_VERT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uDepthStrength;
  uniform vec2 uPointer;
  uniform float uTime;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;

    // Sample portrait for subtle facial-contour depth relief
    vec4 tex = texture2D(uTexture, uv);
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

    // Smooth radial portrait mask centered on face so head/shoulders lift gently in 3D
    vec2 faceCenter = vec2(0.5, 0.54);
    float dist = length((uv - faceCenter) * vec2(1.25, 1.0));
    float subjectMask = smoothstep(0.68, 0.14, dist);

    // Subtle organic breathing micro-motion + luminance contour relief
    float relief = subjectMask * (0.55 + luma * 0.45) * uDepthStrength;
    float edgeTaper = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x)
                    * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);

    vec3 pos = position;
    pos.z += relief * edgeTaper;

    // Approximate perturbed normal from radial relief for realistic studio glass highlight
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
  uniform int uMode; // 0 = Studio Color, 1 = Editorial B&W, 2 = 3D Scan Mesh
  uniform float uTexAspect;
  uniform float uPlaneAspect;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  // Cover-fit UV so portrait never stretches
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
    // Subtle 3D parallax UV shift driven by cursor & depth
    vec2 baseUv = coverUv(vUv, uTexAspect, uPlaneAspect);
    vec2 parallaxOffset = uPointer * vDepth * 0.045;
    vec2 sampleUv = clamp(baseUv - parallaxOffset, 0.002, 0.998);

    vec3 col = texture2D(uTexture, sampleUv).rgb;

    // Gentle editorial contrast curve
    col = pow(col, vec3(1.03));

    if (uMode == 1) {
      // Editorial High-Contrast Monochrome with subtle warm studio shadow
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      gray = smoothstep(0.06, 0.96, gray);
      col = mix(vec3(0.06, 0.055, 0.058), vec3(0.98, 0.96, 0.94), gray);
    } else if (uMode == 2) {
      // 3D Studio Depth-Scan Overlay (Blender-inspired wireframe + topo contour)
      float gray = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 baseMono = mix(vec3(0.05, 0.055, 0.07), vec3(0.75, 0.77, 0.82), gray * 0.85);

      // Clean topographic contour rings along facial 3D relief
      float contour = abs(fract(vDepth * 26.0 - uTime * 0.18) - 0.5);
      float contourLine = 1.0 - smoothstep(0.015, 0.065, contour);

      // Subtle architectural grid lines
      vec2 g = abs(fract(vUv * vec2(18.0, 22.0) - 0.5) - 0.5) / fwidth(vUv * vec2(18.0, 22.0));
      float gridLine = 1.0 - min(min(g.x, g.y), 1.0);

      vec3 vermilion = vec3(1.0, 0.302, 0.11);
      col = baseMono + vermilion * contourLine * 0.42 + vec3(0.35, 0.65, 1.0) * gridLine * 0.12;
    }

    // Subtle soft studio glass specular sweep following cursor
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(uPointer.x * 0.9 + 0.35, uPointer.y * 0.8 + 0.45, 1.2));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0) * 0.22;

    // Gentle editorial vignette around frame edges
    float vig = smoothstep(0.98, 0.35, length((vUv - 0.5) * vec2(1.15, 1.05)));
    col *= (0.78 + 0.22 * vig);
    col += vec3(1.0, 0.97, 0.94) * spec;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MODE_INDEX = {
  studio: 0,
  mono: 1,
  scan: 2,
};

/**
 * Interactive 3D Sculpted Portrait Card (Rolando's real portrait in Three.js).
 * Features real GLSL facial-contour depth relief, mouse-driven 3D parallax & tilt,
 * drag-to-orbit inspection, machined dark metallic 3D bezel, and Studio / B&W / 3D Scan modes.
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

    const w = container.clientWidth || 520;
    const h = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, 0, 5.45);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    // Studio 3-Point Rim Lighting for the 3D Bezel Frame
    scene.add(new THREE.HemisphereLight(0xffffff, 0x18181b, 0.9));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);
    const rimOrange = new THREE.PointLight(0xff4d1c, 16, 12, 1.6);
    rimOrange.position.set(-3.2, -1.8, 2.6);
    scene.add(rimOrange);
    const rimCool = new THREE.PointLight(0x60a5fa, 12, 12, 1.6);
    rimCool.position.set(3.4, 2.4, 2.0);
    scene.add(rimCool);

    // 3D Portrait Assembly Group
    const portraitGroup = new THREE.Group();
    scene.add(portraitGroup);

    const planeW = 2.45;
    const planeH = 2.95;
    const planeAspect = planeW / planeH;

    // Load Rolando's real portrait texture
    const loader = new THREE.TextureLoader();
    const portraitTex = loader.load(rolandoPortrait, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if (tex.image && tex.image.width && tex.image.height) {
        portraitMat.uniforms.uTexAspect.value = tex.image.width / tex.image.height;
      }
    });
    portraitTex.colorSpace = THREE.SRGBColorSpace;

    // High-subdivision front portrait plane for smooth 3D facial depth relief
    const portraitGeo = new THREE.PlaneGeometry(planeW, planeH, 72, 86);
    const portraitMat = new THREE.ShaderMaterial({
      vertexShader: PORTRAIT_VERT,
      fragmentShader: PORTRAIT_FRAG,
      uniforms: {
        uTexture: { value: portraitTex },
        uDepthStrength: { value: 0.24 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uMode: { value: MODE_INDEX[modeRef.current] ?? 0 },
        uTexAspect: { value: 1.0 },
        uPlaneAspect: { value: planeAspect },
      },
    });
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.position.z = 0.085;
    portraitGroup.add(portraitMesh);

    // Machined Anodized 3D Slab Backing (real physical depth when orbited!)
    const slabGeo = new THREE.BoxGeometry(planeW + 0.14, planeH + 0.14, 0.15);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x161820,
      roughness: 0.28,
      metalness: 0.85,
    });
    const slabMesh = new THREE.Mesh(slabGeo, slabMat);
    portraitGroup.add(slabMesh);

    // Crisp Vermilion Precision Outer Trim Wire
    const trimEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(planeW + 0.18, planeH + 0.18, 0.17)),
      new THREE.LineBasicMaterial({ color: 0xff4d1c, transparent: true, opacity: 0.55 })
    );
    portraitGroup.add(trimEdge);

    // Subtle floating architectural back-plate for extra 3D depth separation
    const backPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(planeW + 0.52, planeH + 0.52),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.05,
      })
    );
    backPlate.position.z = -0.34;
    portraitGroup.add(backPlate);

    // Interactive Pointer Tilt + Drag-to-Orbit Physics
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, rotY: -0.1, rotX: 0.04, velY: 0, velX: 0 };
    const dom = renderer.domElement;

    function onPointerDown(e) {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }

    function onPointerMove(e) {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }
      if (drag.active) {
        drag.velY = (e.clientX - drag.lastX) * 0.008;
        drag.velX = (e.clientY - drag.lastY) * 0.006;
        drag.rotY = Math.max(-0.85, Math.min(0.85, drag.rotY + drag.velY));
        drag.rotX = Math.max(-0.5, Math.min(0.5, drag.rotX + drag.velX));
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      }
    }

    function onPointerUp() {
      drag.active = false;
    }

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const nw = container.clientWidth || 520;
      const nh = container.clientHeight || 540;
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
        // Gently spring back toward natural studio facing angle
        drag.rotY += (-0.08 - drag.rotY) * 0.025;
        drag.rotX += (0.03 - drag.rotX) * 0.025;
      }

      const modeInt = MODE_INDEX[modeRef.current] ?? 0;
      portraitMat.uniforms.uTime.value = t;
      portraitMat.uniforms.uPointer.value.set(pointer.x, pointer.y);
      portraitMat.uniforms.uMode.value = modeInt;
      portraitMat.uniforms.uDepthStrength.value = modeInt === 2 ? 0.34 : 0.22;

      portraitGroup.rotation.y = drag.rotY + pointer.x * 0.24 + Math.sin(t * 0.65) * 0.04;
      portraitGroup.rotation.x = drag.rotX - pointer.y * 0.16 + Math.cos(t * 0.55) * 0.025;
      portraitGroup.position.y = Math.sin(t * 0.9) * 0.055;

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      portraitGeo.dispose();
      portraitMat.dispose();
      portraitTex.dispose();
      slabGeo.dispose();
      slabMat.dispose();
      trimEdge.geometry.dispose();
      trimEdge.material.dispose();
      backPlate.geometry.dispose();
      backPlate.material.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="glsl-sculpture-mount"
      aria-label="Interactive 3D Portrait of Rolando M. Majait"
    />
  );
}
