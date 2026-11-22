import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Relay3DCanvas: Ambient WebGL 3D particle constellation and wireframe geometry field.
 * Reacts dynamically to scroll position, mouse-wheel velocity, and cursor parallax.
 * Uses Three.js AdditiveBlending and Electric Lime (#CCFF00) theme tokens.
 */
export function Relay3DCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scene, Camera & Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0032);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      1,
      1200
    );
    camera.position.set(0, 0, 80);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 2. 3D Particle Cloud (Lime & Stardust Nodes)
    const particleCount = 1600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);

    const limeColor = new THREE.Color(0xccff00);
    const whiteColor = new THREE.Color(0xffffff);
    const darkNodeColor = new THREE.Color(0x334155);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Spread across 3D space with deep Z cylinder
      const x = (Math.random() - 0.5) * 320;
      const y = (Math.random() - 0.5) * 260;
      const z = (Math.random() - 0.5) * 360;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      originalPositions[i3] = x;
      originalPositions[i3 + 1] = y;
      originalPositions[i3 + 2] = z;

      // Color distribution: ~30% Electric Lime, ~35% Bright Stardust, ~35% Ambient Slate
      const roll = Math.random();
      if (roll < 0.3) {
        colors[i3] = limeColor.r;
        colors[i3 + 1] = limeColor.g;
        colors[i3 + 2] = limeColor.b;
      } else if (roll < 0.65) {
        colors[i3] = whiteColor.r * 0.9;
        colors[i3 + 1] = whiteColor.g * 0.9;
        colors[i3 + 2] = whiteColor.b * 0.9;
      } else {
        colors[i3] = darkNodeColor.r * 0.7;
        colors[i3 + 1] = darkNodeColor.g * 0.7;
        colors[i3 + 2] = darkNodeColor.b * 0.7;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // High quality radial glowing particle texture
    const createParticleTexture = () => {
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 64;
      pCanvas.height = 64;
      const ctx = pCanvas.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.25, 'rgba(204, 255, 0, 0.9)');
      grad.addColorStop(0.65, 'rgba(204, 255, 0, 0.2)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);

      return new THREE.CanvasTexture(pCanvas);
    };

    const particleMaterial = new THREE.PointsMaterial({
      size: 3.6,
      map: createParticleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, particleMaterial);
    scene.add(particles);

    // 3. Ambient 3D Wireframe Plane / Grid
    const gridHelper = new THREE.GridHelper(360, 36, 0xccff00, 0x1f242d);
    gridHelper.position.y = -35;
    gridHelper.position.z = -30;
    gridHelper.rotation.x = 0.08;
    scene.add(gridHelper);

    // 4. Floating 3D Geometric Accents (Relay Nodes)
    const polyGroup = new THREE.Group();

    // Node A: Electric Lime Wireframe Icosahedron
    const icoGeo = new THREE.IcosahedronGeometry(11, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0xccff00,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    icoMesh.position.set(48, 14, -20);
    polyGroup.add(icoMesh);

    // Node B: Torus Orbit Ring Gate
    const torusGeo = new THREE.TorusGeometry(18, 0.45, 12, 48);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0xccff00,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.position.set(-52, -12, -15);
    torusMesh.rotation.x = Math.PI / 3;
    polyGroup.add(torusMesh);

    // Node C: Secondary wireframe octahedron
    const octGeo = new THREE.OctahedronGeometry(8, 0);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const octMesh = new THREE.Mesh(octGeo, octMat);
    octMesh.position.set(30, -28, -10);
    polyGroup.add(octMesh);

    // Node D: Deep Space Torus Gate 2
    const deepTorusGeo = new THREE.TorusGeometry(28, 0.4, 8, 36);
    const deepTorusMat = new THREE.MeshBasicMaterial({
      color: 0xccff00,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const deepTorusMesh = new THREE.Mesh(deepTorusGeo, deepTorusMat);
    deepTorusMesh.position.set(0, -60, -80);
    deepTorusMesh.rotation.x = Math.PI / 2.2;
    polyGroup.add(deepTorusMesh);

    scene.add(polyGroup);

    // 5. Scroll Velocity & Mouse Tracking
    let scrollY = window.scrollY || 0;
    let targetCameraY = 0;
    let targetCameraZ = 80;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY || 0;

    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;

    const onScroll = () => {
      const currentScroll = window.scrollY;
      const delta = currentScroll - lastScrollY;
      lastScrollY = currentScroll;
      scrollY = currentScroll;

      // Scroll moves camera down through the 3D space
      targetCameraY = -scrollY * 0.038;
      targetCameraZ = 80 + (scrollY * 0.022);

      // Track scroll velocity for momentum warp
      scrollVelocity = Math.min(Math.abs(delta) * 0.15, 8.0);
    };

    const onWheel = (e) => {
      // Direct mouse wheel velocity injection for instantaneous feedback
      scrollVelocity = Math.min(scrollVelocity + Math.abs(e.deltaY) * 0.012, 12.0);
    };

    const onMouseMove = (e) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      mouseX = (e.clientX - halfW) / halfW;
      mouseY = (e.clientY - halfH) / halfH;
      targetRotY = mouseX * 0.18;
      targetRotX = -mouseY * 0.14;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Resize handler
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // 6. Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Decay scroll velocity smoothly
      scrollVelocity *= 0.92;

      if (!prefersReducedMotion) {
        // Particle wave undulation + velocity stretch
        const posArray = geometry.attributes.position.array;
        const warpFactor = 1.0 + (scrollVelocity * 0.05);

        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3;
          // Undulate on Y
          posArray[i3 + 1] = originalPositions[i3 + 1] + Math.sin(elapsedTime * 0.7 + posArray[i3] * 0.04) * 3.0;
          // Subtle warp stretch on Z when scrolling fast
          posArray[i3 + 2] = originalPositions[i3 + 2] * warpFactor;
        }
        geometry.attributes.position.needsUpdate = true;

        // Floating poly rotations (speed up slightly with scroll velocity)
        const rotSpeed = 1.0 + scrollVelocity * 0.2;
        icoMesh.rotation.x = elapsedTime * 0.22 * rotSpeed;
        icoMesh.rotation.y = elapsedTime * 0.28 * rotSpeed;

        torusMesh.rotation.x += 0.004 * rotSpeed;
        torusMesh.rotation.y += 0.006 * rotSpeed;

        octMesh.rotation.y = -elapsedTime * 0.35 * rotSpeed;
        octMesh.rotation.z = elapsedTime * 0.18 * rotSpeed;

        deepTorusMesh.rotation.z = elapsedTime * 0.08;

        // Particles slow drift
        particles.rotation.y = elapsedTime * 0.025;

        // Camera smooth interpolation to scroll & mouse
        camera.position.y += (targetCameraY - camera.position.y) * 0.06;
        camera.position.z += (targetCameraZ - camera.position.z) * 0.06;

        camera.rotation.y += (targetRotY - camera.rotation.y) * 0.05;
        camera.rotation.x += (targetRotX - camera.rotation.x) * 0.05;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 7. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);

      geometry.dispose();
      particleMaterial.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      octGeo.dispose();
      octMat.dispose();
      deepTorusGeo.dispose();
      deepTorusMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 opacity-80"
      aria-hidden="true"
    />
  );
}
