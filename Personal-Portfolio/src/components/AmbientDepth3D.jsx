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

    float w1 = sin(pos.x * 0.28 + uTime * 0.5) * cos(pos.y * 0.24 + uTime * 0.36) * 1.15;
    float w2 = sin((pos.x * 0.52 - pos.y * 0.4) + uTime * 0.32) * 0.42;
    float w3 = cos(pos.y * 0.16 - uScroll * 5.0) * 0.55;

    vec2 mouseWorld = uMouse * vec2(12.0, 8.0);
    float mDist = length(pos.xy - mouseWorld);
    float ripple = exp(-mDist * 0.22) * 1.2;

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
    float alpha = (0.15 + h * 0.32) * fade;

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
    pos.y += sin(uTime * 0.35 + aPhase) * 0.35;
    pos.x += cos(uTime * 0.25 + aPhase) * 0.2;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vAlpha = (0.3 + 0.4 * sin(uTime * 1.3 + aPhase)) * smoothstep(-36.0, -4.0, mvPos.z);
    gl_PointSize = aScale * uPixelRatio * (48.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DOTS_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float s = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(0.68, 0.82, 1.0, s * vAlpha);
  }
`;

/**
 * Clean Full-Page 3D Dark Studio Background:
 *   - Interactive Custom GLSL 3D Undulating Architectural Wave Mesh (mouse & scroll reactive)
 *   - Fine Luminous 3D Studio Depth Particles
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
    container.appendChild(renderer.domElement);

    // 1. Interactive 3D Architectural Wave Mesh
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

    // 2. Fine Luminous Depth Particles
    const count = 360;
    const pPos = new Float32Array(count * 3);
    const pScale = new Float32Array(count);
    const pPhase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 34;
      pPos[i * 3 + 1] = 8 - Math.random() * 38;
      pPos[i * 3 + 2] = -2 - Math.random() * 24;
      pScale[i] = Math.random() * 1.9 + 0.8;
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

      const camY = 1.6 - scrollSmooth * 19.0;
      camera.position.x = mouse.x * 1.1;
      camera.position.y = camY + mouse.y * 0.65;
      camera.lookAt(mouse.x * 0.25, camY - 1.2, -6);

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
      dotGeo.dispose();
      dotMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="ambient-depth-3d" aria-hidden="true" />;
}
