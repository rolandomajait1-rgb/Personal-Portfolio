import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const WAVE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;

  varying float vElev;
  varying float vDist;

  void main() {
    vec3 pos = position;

    // Smooth layered 3D architectural wave displacement
    float w1 = sin(pos.x * 0.28 + uTime * 0.55) * cos(pos.y * 0.24 + uTime * 0.4) * 1.15;
    float w2 = sin((pos.x * 0.55 - pos.y * 0.42) + uTime * 0.35) * 0.45;
    float w3 = cos(pos.y * 0.16 - uScroll * 5.0) * 0.6;

    // Gentle cursor proximity wave lift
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
    // Crisp studio indigo -> electric blue -> silver crest gradient
    float h = clamp((vElev + 1.8) / 3.8, 0.0, 1.0);
    vec3 lowCol = vec3(0.11, 0.16, 0.34);
    vec3 midCol = vec3(0.24, 0.51, 0.96);
    vec3 highCol = vec3(0.84, 0.90, 1.0);

    vec3 col = mix(lowCol, midCol, smoothstep(0.0, 0.65, h));
    col = mix(col, highCol, smoothstep(0.62, 1.0, h));

    // Smooth atmospheric depth fade so edges melt seamlessly into obsidian
    float fade = smoothstep(42.0, 8.0, vDist) * smoothstep(2.0, 7.0, vDist);
    float alpha = (0.14 + h * 0.32) * fade;

    gl_FragColor = vec4(col, alpha);
  }
`;

const DOTS_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.4 + aPhase) * 0.4;
    pos.x += cos(uTime * 0.3 + aPhase) * 0.25;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vAlpha = (0.35 + 0.45 * sin(uTime * 1.4 + aPhase)) * smoothstep(-38.0, -4.0, mvPos.z);
    gl_PointSize = aScale * uPixelRatio * (56.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DOTS_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float s = pow(1.0 - d * 2.0, 2.0);
    gl_FragColor = vec4(0.68, 0.82, 1.0, s * vAlpha);
  }
`;

/**
 * Rich, Clearly Visible Full-Page 3D Dark Studio Background:
 *   1. Sweeping Custom GLSL 3D Undulating Architectural Wave Mesh (mouse & scroll reactive)
 *   2. Floating Precision 3D Glass Torus Rings & Faceted Crystal Prisms in multi-layer depth
 *   3. Subtle Luminous Studio Dust Particles with smooth scroll camera flight
 */
export default function AmbientDepth3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080d, 0.026);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 90);
    camera.position.set(0, 1.8, 12.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio Lighting for Floating 3D Geometric Objects
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const blueLight = new THREE.PointLight(0x3b82f6, 36, 36, 1.4);
    blueLight.position.set(-8, 5, 5);
    scene.add(blueLight);

    const indigoLight = new THREE.PointLight(0x818cf8, 30, 36, 1.4);
    indigoLight.position.set(9, -4, 4);
    scene.add(indigoLight);

    // =========================================================================
    // 1. CUSTOM GLSL 3D ARCHITECTURAL WAVE SURFACE (Lower & Upper Perspective)
    // =========================================================================
    const waveGeo = new THREE.PlaneGeometry(46, 38, 68, 56);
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

    const waveFloor = new THREE.Mesh(waveGeo, waveMat);
    waveFloor.rotation.x = -Math.PI * 0.36;
    waveFloor.position.set(0, -3.4, -7.5);
    scene.add(waveFloor);

    // Second subtle canopy wave for vertical continuity while scrolling down
    const waveBack = new THREE.Mesh(waveGeo, waveMat);
    waveBack.rotation.x = -Math.PI * 0.24;
    waveBack.position.set(0, -14.5, -11.5);
    scene.add(waveBack);

    // =========================================================================
    // 2. FLOATING 3D GLASS RINGS & FACETED PRISMS (Clearly Visible Depth)
    // =========================================================================
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.28,
      metalness: 0.88,
      roughness: 0.16,
    });

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.45,
      metalness: 0.25,
      roughness: 0.08,
      transparent: true,
      opacity: 0.55,
      flatShading: true,
    });

    const wireAccentMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });

    const floaters = [];

    const addFloater = (mesh, pos, rotSpeed) => {
      mesh.position.set(...pos);
      scene.add(mesh);
      floaters.push({ mesh, baseY: pos[1], rotSpeed, phase: floaters.length * 1.3 });
    };

    // Sculpted 3D Rings & Polyhedra distributed along the scroll journey
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.055, 20, 80), metalMat);
    ring1.rotation.set(0.7, 0.5, 0);
    addFloater(ring1, [-7.2, 2.4, -4.5], [0.002, 0.004, 0.001]);

    const gem1 = new THREE.Group();
    gem1.add(
      new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 0), crystalMat),
      new THREE.Mesh(new THREE.IcosahedronGeometry(1.52, 0), wireAccentMat)
    );
    addFloater(gem1, [7.8, -1.2, -5.0], [0.003, 0.005, 0.002]);

    const knot1 = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, 0.24, 96, 18), metalMat);
    addFloater(knot1, [-7.8, -6.2, -5.8], [0.0025, 0.0045, 0.0015]);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.045, 18, 90), metalMat);
    ring2.rotation.set(1.1, -0.4, 0.2);
    addFloater(ring2, [7.5, -10.5, -5.2], [-0.002, 0.0035, 0.002]);

    const gem2 = new THREE.Group();
    gem2.add(
      new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), crystalMat),
      new THREE.Mesh(new THREE.OctahedronGeometry(1.7, 0), wireAccentMat)
    );
    addFloater(gem2, [-6.8, -14.8, -4.8], [0.003, -0.004, 0.002]);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.05, 18, 80), metalMat);
    addFloater(ring3, [6.4, -18.5, -5.5], [0.002, 0.003, -0.002]);

    // =========================================================================
    // 3. LUMINOUS 3D STUDIO DEPTH PARTICLES
    // =========================================================================
    const count = 420;
    const pPos = new Float32Array(count * 3);
    const pScale = new Float32Array(count);
    const pPhase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 34;
      pPos[i * 3 + 1] = 8 - Math.random() * 34;
      pPos[i * 3 + 2] = -2 - Math.random() * 24;
      pScale[i] = Math.random() * 2.2 + 0.9;
      pPhase[i] = Math.random() * Math.PI * 2;
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    dotGeo.setAttribute('aScale', new THREE.BufferAttribute(pScale, 1));
    dotGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));

    const dotMat = new THREE.ShaderMaterial({
      vertexShader: DOTS_VERT,
      fragmentShader: DOTS_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(dotGeo, dotMat));

    // =========================================================================
    // SCROLL & MOUSE PARALLAX LOOP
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
      dotMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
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
      dotMat.uniforms.uTime.value = t;

      // Smooth 3D camera descent synced to page scroll + pointer parallax
      const camY = 1.6 - scrollSmooth * 18.0;
      camera.position.x = mouse.x * 1.15;
      camera.position.y = camY + mouse.y * 0.7;
      camera.lookAt(mouse.x * 0.25, camY - 1.2, -6);

      floaters.forEach((f) => {
        f.mesh.rotation.x += f.rotSpeed[0];
        f.mesh.rotation.y += f.rotSpeed[1];
        f.mesh.rotation.z += f.rotSpeed[2];
        f.mesh.position.y = f.baseY + Math.sin(t * 0.7 + f.phase) * 0.35;
      });

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="ambient-depth-3d" aria-hidden="true" />;
}
