import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Full-page subtle Linear / Apple Pro 3D Architectural Glass Depth Field.
 * Provides cohesive 3D parallax & spatial lighting across the entire dark studio page
 * without distracting from text or project imagery.
 */
export default function AmbientDepth3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080d, 0.045);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 80);
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    container.appendChild(renderer.domElement);

    // Subtle Studio Rim Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.35));
    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.25);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);

    const coolLight = new THREE.PointLight(0x3b82f6, 22, 32, 1.5);
    coolLight.position.set(-7, 4, 4);
    scene.add(coolLight);

    const indigoLight = new THREE.PointLight(0x6366f1, 18, 32, 1.5);
    indigoLight.position.set(7, -5, 3);
    scene.add(indigoLight);

    // Floating Translucent Architectural Glass Planes (arranged in depth layers)
    const slabs = [];
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x161b2e,
      roughness: 0.18,
      metalness: 0.35,
      transparent: true,
      opacity: 0.22,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.14,
    });

    const configs = [
      { pos: [-7.5, 3.2, -5.5], size: [3.4, 2.2, 0.06], rot: [0.22, 0.38, -0.08] },
      { pos: [8.0, 2.6, -7.2], size: [4.2, 2.6, 0.06], rot: [-0.15, -0.42, 0.06] },
      { pos: [-6.8, -4.4, -8.5], size: [4.6, 2.8, 0.06], rot: [0.18, 0.32, 0.05] },
      { pos: [6.9, -4.8, -6.4], size: [3.6, 2.3, 0.06], rot: [-0.2, -0.35, -0.05] },
      { pos: [0.4, -9.2, -9.8], size: [5.4, 2.8, 0.06], rot: [0.25, 0.12, 0.02] },
      { pos: [-5.4, -12.6, -7.0], size: [3.5, 2.2, 0.06], rot: [0.16, 0.38, -0.04] },
      { pos: [6.2, -14.2, -8.0], size: [4.0, 2.4, 0.06], rot: [-0.16, -0.32, 0.04] },
    ];

    configs.forEach((cfg, i) => {
      const geo = new THREE.BoxGeometry(...cfg.size);
      const mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set(...cfg.pos);
      mesh.rotation.set(...cfg.rot);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      mesh.add(edges);
      scene.add(mesh);
      slabs.push({ mesh, basePos: [...cfg.pos], baseRot: [...cfg.rot], phase: i * 1.15 });
    });

    // Subtle Architectural Depth Grid Far Below
    const floorGrid = new THREE.GridHelper(54, 44, 0x1e293b, 0x0f172a);
    floorGrid.position.set(0, -18, -12);
    floorGrid.material.transparent = true;
    floorGrid.material.opacity = 0.25;
    scene.add(floorGrid);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProgress = 0;
    let smoothScroll = 0;

    function onScroll() {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxS));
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
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      smoothScroll += (scrollProgress - smoothScroll) * 0.06;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      camera.position.x = mouse.x * 0.65;
      camera.position.y = -smoothScroll * 13.5 + mouse.y * 0.45;
      camera.lookAt(0, -smoothScroll * 13.5, -6);

      slabs.forEach((item) => {
        item.mesh.position.y = item.basePos[1] + Math.sin(t * 0.45 + item.phase) * 0.25;
        item.mesh.rotation.y = item.baseRot[1] + Math.sin(t * 0.3 + item.phase) * 0.06 + mouse.x * 0.08;
        item.mesh.rotation.x = item.baseRot[0] + mouse.y * 0.05;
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
