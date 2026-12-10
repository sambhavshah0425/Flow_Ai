import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Relay3DCanvas: Interactive Three.js 3D Mascot Robot inspired by ChainGPT (CGPT X AWWWRDS).
 * - Matte off-white articulated robot with dark CRT-grid face screen
 * - Animated prismatic rainbow LED visor bezel & 3 chest LEDs
 * - Stands on a dark matte pedestal cube in Hero (INTRO)
 * - Smoothly zooms into upper-body bust framing on scroll to PRODUCT & REVIEWS
 * - Morphs glowing eyes into crisp glowing " " quote marks in REVIEWS
 * - Head and eyes subtly track cursor movement
 */
export function Relay3DCanvas({ embedded = false, headOnly = false, waving = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isEmbedded = embedded || headOnly || waving;
    const getDimensions = () => {
      if (isEmbedded && canvas.parentElement) {
        return {
          width: Math.max(canvas.parentElement.clientWidth, 1),
          height: Math.max(canvas.parentElement.clientHeight, 1)
        };
      }
      return {
        width: window.innerWidth,
        height: window.innerHeight
      };
    };

    const { width: initW, height: initH } = getDimensions();

    const initDesktopRailX = !isEmbedded && window.innerWidth >= 1024 ? 0.24 : 0;
    const initMobileShift = !isEmbedded && window.innerWidth < 768 ? 1.25 : 0;

    // 1. Scene, Camera & Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      headOnly ? 36 : 40,
      initW / initH,
      0.1,
      100
    );
    camera.position.set(
      headOnly ? 0 : waving ? 0.15 : embedded ? 0 : initDesktopRailX,
      headOnly ? 1.38 : waving ? 0.05 : embedded ? -0.18 : -0.78,
      headOnly ? 3.55 : waving ? 8.3 : embedded ? 8.6 : 12.2 + initMobileShift
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    // 2. Studio Lighting (gives matte off-white armor rich sculptural depth)
    const ambient = new THREE.AmbientLight(0xd8dcff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4.5, 6.5, 6.0);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x6366f1, 2.2, 18);
    fillLight.position.set(-5.0, 2.5, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xec4899, 2.0, 16);
    rimLight.position.set(4.8, 1.5, -3.5);
    scene.add(rimLight);

    const cyanRim = new THREE.PointLight(0x38bdf8, 1.4, 14);
    cyanRim.position.set(-3.5, -1.5, -2.5);
    scene.add(cyanRim);

    // 3. Shared Materials
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0xe3e5ec,
      roughness: 0.38,
      metalness: 0.14
    });

    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x1b1c24,
      roughness: 0.55,
      metalness: 0.4
    });

    const darkVisorShellMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c12,
      roughness: 0.3,
      metalness: 0.5
    });

    // Prismatic rainbow LED visor texture
    const rainbowCanvas = document.createElement('canvas');
    rainbowCanvas.width = 512;
    rainbowCanvas.height = 128;
    const rCtx = rainbowCanvas.getContext('2d');
    const grad = rCtx.createLinearGradient(0, 0, 512, 128);
    grad.addColorStop(0.0, '#6366F1');
    grad.addColorStop(0.24, '#38BDF8');
    grad.addColorStop(0.5, '#FACC15');
    grad.addColorStop(0.75, '#F97316');
    grad.addColorStop(1.0, '#EC4899');
    rCtx.fillStyle = grad;
    rCtx.fillRect(0, 0, 512, 128);

    const rainbowTex = new THREE.CanvasTexture(rainbowCanvas);
    rainbowTex.colorSpace = THREE.SRGBColorSpace;
    const rainbowMat = new THREE.MeshStandardMaterial({
      map: rainbowTex,
      emissiveMap: rainbowTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.1
    });

    // Dynamic CRT Face Screen Texture (Eyes <-> Quote Marks " ")
    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 512;
    faceCanvas.height = 352;
    const fCtx = faceCanvas.getContext('2d');
    const faceTex = new THREE.CanvasTexture(faceCanvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;

    function drawFaceScreen(mode, blinkScale, lookX, lookY) {
      const w = faceCanvas.width;
      const h = faceCanvas.height;

      // Deep CRT screen base
      fCtx.fillStyle = '#07080D';
      fCtx.fillRect(0, 0, w, h);

      // Subtle dark CRT micro-grid
      fCtx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      fCtx.lineWidth = 1;
      const step = 22;
      for (let x = 0; x <= w; x += step) {
        fCtx.beginPath();
        fCtx.moveTo(x, 0);
        fCtx.lineTo(x, h);
        fCtx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        fCtx.beginPath();
        fCtx.moveTo(0, y);
        fCtx.lineTo(w, y);
        fCtx.stroke();
      }

      // Soft inner glow border
      const edgeGrad = fCtx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 260);
      edgeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
      edgeGrad.addColorStop(1, 'rgba(99, 102, 241, 0.14)');
      fCtx.fillStyle = edgeGrad;
      fCtx.fillRect(0, 0, w, h);

      fCtx.save();
      fCtx.shadowColor = '#FFFFFF';
      fCtx.shadowBlur = 22;
      fCtx.fillStyle = '#FFFFFF';

      if (mode === 'quotes') {
        // Draw clean glowing quotation marks “ ” in the REVIEWS section
        fCtx.font = '700 185px Georgia, serif';
        fCtx.textAlign = 'center';
        fCtx.textBaseline = 'middle';
        fCtx.fillText('“ ”', w / 2 + lookX * 14, h / 2 + 24 + lookY * 10);
      } else {
        // Draw two expressive glowing pill eyes
        const offsetX = lookX * 22;
        const offsetY = lookY * 14;
        const eyeW = 42;
        const eyeH = Math.max(8, 86 * blinkScale);
        const radius = Math.min(eyeW / 2, eyeH / 2);

        const drawPill = (cx, cy) => {
          const x = cx - eyeW / 2;
          const y = cy - eyeH / 2;
          fCtx.beginPath();
          fCtx.roundRect(x, y, eyeW, eyeH, radius);
          fCtx.fill();
        };

        drawPill(w * 0.35 + offsetX, h * 0.5 + offsetY);
        drawPill(w * 0.65 + offsetX, h * 0.5 + offsetY);
      }
      fCtx.restore();

      faceTex.needsUpdate = true;
    }

    drawFaceScreen('eyes', 1, 0, 0);

    const faceScreenMat = new THREE.MeshBasicMaterial({
      map: faceTex
    });

    // 4. Construct Robot Hierarchy
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const robotGroup = new THREE.Group();
    rootGroup.add(robotGroup);

    // --- Head Group ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.38, 0);
    robotGroup.add(headGroup);

    // Outer white helmet
    const helmetMesh = new THREE.Mesh(
      new RoundedBoxGeometry(2.08, 1.56, 1.72, 5, 0.36),
      armorMat
    );
    headGroup.add(helmetMesh);

    // Prismatic glowing rainbow bezel frame around the face
    const rainbowBezel = new THREE.Mesh(
      new RoundedBoxGeometry(1.74, 1.22, 0.24, 4, 0.22),
      rainbowMat
    );
    rainbowBezel.position.set(0, -0.02, 0.78);
    headGroup.add(rainbowBezel);

    // Dark recessed frame inside rainbow bezel
    const visorInnerFrame = new THREE.Mesh(
      new RoundedBoxGeometry(1.62, 1.1, 0.18, 4, 0.18),
      darkVisorShellMat
    );
    visorInnerFrame.position.set(0, -0.02, 0.83);
    headGroup.add(visorInnerFrame);

    // CRT Face Display
    const faceScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 0.94),
      faceScreenMat
    );
    faceScreen.position.set(0, -0.02, 0.925);
    headGroup.add(faceScreen);

    // Side Ear Pods + Sensor Rings
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.18, 24),
        jointMat
      );
      pod.rotation.z = Math.PI / 2;
      pod.position.set(side * 1.07, 0.02, 0);
      headGroup.add(pod);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24),
        armorMat
      );
      cap.rotation.z = Math.PI / 2;
      cap.position.set(side * 1.15, 0.02, 0);
      headGroup.add(cap);
    });

    // --- Neck ---
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.4, 20),
      jointMat
    );
    neck.position.set(0, 0.56, 0);
    robotGroup.add(neck);

    // --- Torso Group ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.25, 0);
    robotGroup.add(torsoGroup);

    const chestArmor = new THREE.Mesh(
      new RoundedBoxGeometry(1.76, 1.52, 1.18, 5, 0.32),
      armorMat
    );
    chestArmor.position.set(0, 0.05, 0);
    torsoGroup.add(chestArmor);

    // Dark mechanical waist / seam detail
    const waistCore = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 0.52, 0.96, 3, 0.14),
      jointMat
    );
    waistCore.position.set(0, -0.78, 0);
    torsoGroup.add(waistCore);

    // 3 Signature RGB Chest LEDs
    const chestLedColors = [0x38bdf8, 0xfacc15, 0xec4899];
    chestLedColors.forEach((hex, idx) => {
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 16),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      led.position.set((idx - 1) * 0.2, 0.22, 0.59);
      torsoGroup.add(led);
    });

    // Subtle chest plate seam line
    const chestPlate = new THREE.Mesh(
      new RoundedBoxGeometry(1.12, 0.56, 0.12, 3, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xcbd0dc, roughness: 0.45, metalness: 0.2 })
    );
    chestPlate.position.set(0, -0.05, 0.55);
    torsoGroup.add(chestPlate);

    // --- Articulated Arms ---
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-1.12, 0.42, 0);
    torsoGroup.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(1.12, 0.42, 0);
    torsoGroup.add(rightArmGroup);

    const armTargets = [
      { group: leftArmGroup, side: -1 },
      { group: rightArmGroup, side: 1 }
    ];
    let leftElbowGroup = null;
    let rightElbowGroup = null;

    armTargets.forEach(({ group, side }) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), jointMat);
      group.add(shoulder);

      const upperArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.55, 8, 16),
        armorMat
      );
      upperArm.position.set(side * 0.08, -0.45, 0.04);
      upperArm.rotation.z = side * -0.14;
      group.add(upperArm);

      const elbowGroup = new THREE.Group();
      elbowGroup.position.set(side * 0.14, -0.88, 0.08);
      group.add(elbowGroup);

      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), jointMat);
      elbowGroup.add(elbow);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.19, 0.52, 8, 16),
        armorMat
      );
      forearm.position.set(-side * 0.04, -0.4, 0.16);
      forearm.rotation.x = -0.35;
      elbowGroup.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), armorMat);
      hand.position.set(-side * 0.04, -0.76, 0.3);
      elbowGroup.add(hand);

      if (side === -1) leftElbowGroup = elbowGroup;
      if (side === 1) rightElbowGroup = elbowGroup;
    });

    // --- Legs ---
    [-0.44, 0.44].forEach((xOffset) => {
      const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.26, 0.65, 8, 16),
        armorMat
      );
      leg.position.set(xOffset, -1.48, 0);
      torsoGroup.add(leg);

      const boot = new THREE.Mesh(
        new RoundedBoxGeometry(0.54, 0.28, 0.72, 3, 0.1),
        jointMat
      );
      boot.position.set(xOffset, -1.94, 0.08);
      torsoGroup.add(boot);
    });

    // --- Matte Dark Pedestal Cube ---
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -2.8, 0);
    rootGroup.add(pedestalGroup);

    const pedestalCube = new THREE.Mesh(
      new RoundedBoxGeometry(2.65, 1.45, 2.65, 3, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x16161d, roughness: 0.75, metalness: 0.18 })
    );
    pedestalGroup.add(pedestalCube);

    // Subtle hairline top bezel on pedestal
    const pedestalRim = new THREE.Mesh(
      new THREE.BoxGeometry(2.68, 0.03, 2.68),
      new THREE.MeshBasicMaterial({ color: 0x2c2c3a })
    );
    pedestalRim.position.set(0, 0.72, 0);
    pedestalGroup.add(pedestalRim);

    // 5. Scroll Choreography & Section Tracking
    if (headOnly) {
      torsoGroup.visible = false;
      pedestalGroup.visible = false;
    } else if (waving) {
      pedestalGroup.visible = false;
    }

    let targetCamX = waving ? 0.15 : 0;
    let targetCamY = headOnly ? 1.38 : waving ? 0.05 : embedded ? 0.35 : 0.25;
    let targetCamZ = headOnly ? 3.55 : waving ? 8.3 : embedded ? 6.0 : 7.6;
    let targetRotY = headOnly ? 0 : waving ? -0.22 : embedded ? 0.14 : 0;
    let targetScale = 1;
    let currentFaceMode = 'eyes';

    let mouseX = 0;
    let mouseY = 0;

    const updateScrollTarget = () => {
      if (headOnly) {
        targetCamX = 0;
        targetCamY = 1.38;
        targetCamZ = 3.55;
        targetRotY = 0;
        targetScale = 1;
        currentFaceMode = 'eyes';
        return;
      }

      if (waving) {
        targetCamX = 0.15;
        targetCamY = 0.05;
        targetCamZ = 8.3;
        targetRotY = -0.22;
        targetScale = 1;
        currentFaceMode = 'eyes';
        return;
      }

      if (embedded) {
        targetCamX = 0;
        targetCamY = -0.18;
        targetCamZ = 8.6;
        targetRotY = 0.12;
        targetScale = 1;
        currentFaceMode = 'eyes';
        return;
      }

      const scrollY = window.scrollY || 0;
      const vh = window.innerHeight || 900;
      const mobileShift = window.innerWidth < 768 ? 1.25 : 0;
      const desktopRailX = window.innerWidth >= 1024 ? 0.24 : 0;

      const productEl = document.getElementById('product');
      const previewEl = document.getElementById('preview');
      const reviewsEl = document.getElementById('reviews');
      const archEl = document.getElementById('architecture');

      const productTop = productEl ? productEl.offsetTop : vh * 0.95;
      const previewTop = previewEl ? previewEl.offsetTop : vh * 1.95;
      const reviewsTop = reviewsEl ? reviewsEl.offsetTop : vh * 2.95;
      const archTop = archEl ? archEl.offsetTop : vh * 4.0;

      const centerY = scrollY + vh * 0.45;

      if (centerY < productTop) {
        // Section 1: INTRO — full robot on pedestal centered cleanly between navbar and hero footer
        const t = Math.min(1, Math.max(0, scrollY / Math.max(1, productTop - vh * 0.25)));
        targetCamX = desktopRailX;
        targetCamY = THREE.MathUtils.lerp(-0.78, 0.95, t);
        targetCamZ = THREE.MathUtils.lerp(12.2 + mobileShift, 6.8 + mobileShift, t);
        targetRotY = THREE.MathUtils.lerp(0, -0.06, t);
        targetScale = 1;
        currentFaceMode = 'eyes';
      } else if (centerY < previewTop) {
        // Section 2: PRODUCT — zoomed-in upper-body bust cleanly below section tabs
        targetCamX = desktopRailX;
        targetCamY = 0.98;
        targetCamZ = 6.75 + mobileShift;
        targetRotY = 0.06;
        targetScale = 1;
        currentFaceMode = 'eyes';
      } else if (centerY < reviewsTop) {
        // Section 3: PREVIEW (Interactive Studio) — step slightly back & recede cleanly
        targetCamX = desktopRailX;
        targetCamY = 1.25;
        targetCamZ = 8.4 + mobileShift;
        targetRotY = -0.1;
        targetScale = 0.72;
        currentFaceMode = 'eyes';
      } else if (centerY < archTop) {
        // Section 4: REVIEWS — centered bust with " " quote icon cleanly between review header and arrows
        targetCamX = desktopRailX * 0.5;
        targetCamY = 1.05;
        targetCamZ = 6.6 + mobileShift;
        targetRotY = 0.04;
        targetScale = 0.96;
        currentFaceMode = 'quotes';
      } else {
        // Lower sections (Architecture / Pricing / FAQ): gentle atmospheric backdrop bust
        targetCamX = desktopRailX;
        targetCamY = 1.35;
        targetCamZ = 8.6 + mobileShift;
        targetRotY = 0;
        targetScale = 0.68;
        currentFaceMode = 'eyes';
      }
    };

    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onResize = () => {
      const { width, height } = getDimensions();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      updateScrollTarget();
    };

    updateScrollTarget();
    if (!isEmbedded) {
      window.addEventListener('scroll', updateScrollTarget, { passive: true });
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    let resizeObserver = null;
    if (isEmbedded && canvas.parentElement && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(canvas.parentElement);
    }

    drawFaceScreen('eyes', 1, 0, 0);

    // 6. Animation Loop (Blink + Breathing + Smooth Lerp)
    let animationFrameId;
    const clock = new THREE.Clock();
    let lastBlinkCheck = 0;
    let blinkAmount = 1;
    let lastDrawnMode = '';
    let lastLookX = 0;
    let lastLookY = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Natural eye blink every ~3.8 seconds
        const cycle = t % 3.8;
        if (cycle > 3.62) {
          const p = (cycle - 3.62) / 0.18;
          blinkAmount = Math.abs(Math.cos(p * Math.PI));
        } else {
          blinkAmount = 1;
        }

        // Redraw CRT screen on blink, mode switch, or meaningful mouse movement
        const eyeChanged =
          currentFaceMode !== lastDrawnMode ||
          blinkAmount < 0.99 ||
          Math.abs(mouseX - lastLookX) > 0.03 ||
          Math.abs(mouseY - lastLookY) > 0.03 ||
          t - lastBlinkCheck > 0.2;

        if (eyeChanged) {
          drawFaceScreen(currentFaceMode, blinkAmount, mouseX, mouseY);
          lastDrawnMode = currentFaceMode;
          lastLookX = mouseX;
          lastLookY = mouseY;
          lastBlinkCheck = t;
        }

        // Smooth scroll camera interpolation
        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.position.y += (targetCamY - camera.position.y) * 0.06;
        camera.position.z += (targetCamZ - camera.position.z) * 0.06;

        // Subtle robot hover & lively waving / idle arm motion
        robotGroup.position.y = Math.sin(t * (waving ? 2.2 : 1.4)) * (waving ? 0.065 : 0.045);

        if (waving) {
          leftArmGroup.rotation.x = Math.sin(t * 2.0) * 0.08;
          leftArmGroup.rotation.z = -0.06 + Math.sin(t * 1.6) * 0.05;
          if (leftElbowGroup) {
            leftElbowGroup.rotation.z = Math.sin(t * 1.8) * 0.06;
          }

          rightArmGroup.rotation.z = 1.9 + Math.sin(t * 2.6) * 0.08;
          rightArmGroup.rotation.x = -0.4;
          if (rightElbowGroup) {
            rightElbowGroup.rotation.z = Math.sin(t * 6.0) * 0.36;
            rightElbowGroup.rotation.x = 0.25;
          }
          torsoGroup.rotation.z = Math.sin(t * 2.2) * 0.035;
        } else {
          leftArmGroup.rotation.x = Math.sin(t * 1.4) * 0.04;
          rightArmGroup.rotation.x = -Math.sin(t * 1.4) * 0.04;
        }

        // Cursor-reactive head tilt + scroll yaw
        const desiredHeadRotY = mouseX * 0.28 + targetRotY;
        const desiredHeadRotX = -mouseY * 0.16;
        headGroup.rotation.y += (desiredHeadRotY - headGroup.rotation.y) * 0.08;
        headGroup.rotation.x += (desiredHeadRotX - headGroup.rotation.x) * 0.08;
        if (waving) {
          headGroup.rotation.z = Math.sin(t * 2.4) * 0.055;
        }

        // Torso subtle follow
        torsoGroup.rotation.y += (mouseX * 0.1 + targetRotY * 0.6 - torsoGroup.rotation.y) * 0.05;

        // Scale smooth transition for dense studio/lower sections
        const s = rootGroup.scale.x + (targetScale - rootGroup.scale.x) * 0.06;
        rootGroup.scale.setScalar(s);

        // Animate rainbow visor subtle pulse
        rainbowMat.emissiveIntensity = 1.2 + Math.sin(t * 2.2) * 0.18;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (!isEmbedded) {
        window.removeEventListener('scroll', updateScrollTarget);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);

      rainbowTex.dispose();
      faceTex.dispose();
      armorMat.dispose();
      jointMat.dispose();
      darkVisorShellMat.dispose();
      rainbowMat.dispose();
      faceScreenMat.dispose();
      renderer.dispose();
    };
  }, [embedded, headOnly, waving]);

  return (
    <canvas
      ref={canvasRef}
      className={
        embedded || headOnly || waving
          ? 'block w-full h-full pointer-events-none'
          : 'fixed inset-0 w-full h-full pointer-events-none z-10'
      }
      aria-hidden="true"
    />
  );
}
