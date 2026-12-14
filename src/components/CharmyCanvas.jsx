import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useCharmyStore } from '../store/useCharmyStore';
import { CharmyModel } from '../three/CharmyModel';
import { CharmyAnimations } from '../three/CharmyAnimations';
import { sounds } from '../utils/soundEffects';

export function CharmyCanvas({ onOpenMenu }) {
  const containerRef = useRef(null);
  const store = useCharmyStore();

  const modelRef = useRef(null);
  const animRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);

  // Drag tracking state
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);
  const clickTimeoutRef = useRef(null);

  // Sync props to model & animation instances
  useEffect(() => {
    if (modelRef.current) {
      modelRef.current.updatePalette(store.paletteKey);
      modelRef.current.setAccessory(store.accessory);
      modelRef.current.setHanging(store.displayMode === 'hanging');
      modelRef.current.root.scale.setScalar(store.characterScale);
    }
    if (animRef.current) {
      animRef.current.isHanging = (store.displayMode === 'hanging');
    }
    if (cameraRef.current) {
      if (store.displayMode === 'hanging') {
        cameraRef.current.position.set(0, 0.45, 4.5);
      } else {
        cameraRef.current.position.set(0, 0.18, 4.3);
      }
    }
  }, [store.paletteKey, store.accessory, store.characterScale, store.displayMode]);

  // Handle action animations and sound effects
  useEffect(() => {
    if (animRef.current) {
      if (store.action === 'jump') {
        animRef.current.jumpTimer = 0;
      }
      animRef.current.action = store.action;
      animRef.current.emotion = store.emotion;
      animRef.current.speed = store.animationSpeed;
      animRef.current.isSitting = store.isSitting;
      animRef.current.isSleeping = store.isSleeping;

      // Spawn particles and sounds on special actions
      if (store.action === 'pet') {
        spawnFloatingEmoji('💖');
        sounds.playPurr();
      } else if (store.action === 'eat') {
        spawnFloatingEmoji('✨');
        sounds.playMunch();
      } else if (store.action === 'dance') {
        spawnFloatingEmoji('🎵');
        sounds.playChime();
      } else if (store.action === 'jump') {
        spawnFloatingEmoji('⭐');
        sounds.playJump();
      } else if (store.action === 'wave') {
        spawnFloatingEmoji('👋');
        sounds.playSqueak();
      }
    }
  }, [store.action, store.emotion, store.animationSpeed, store.isSitting, store.isSleeping]);

  useEffect(() => {
    sounds.enabled = store.soundEnabled;
  }, [store.soundEnabled]);

  const spawnFloatingEmoji = (emoji) => {
    const el = document.createElement('div');
    el.innerText = emoji;
    el.className = 'floating-particle';
    const container = containerRef.current;
    const w = container?.clientWidth || 175;
    const h = container?.clientHeight || 210;
    el.style.left = `${w / 2 + (Math.random() - 0.5) * 30}px`;
    el.style.top = `${h / 2 + (Math.random() - 0.5) * 30}px`;
    container?.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 1500);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 175;
    const height = container.clientHeight || 210;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    if (store.displayMode === 'hanging') {
      camera.position.set(0, 0.42, 4.4);
    } else {
      camera.position.set(0, 0.16, 4.3);
    }
    cameraRef.current = camera;

    // 3. Renderer with full transparent background
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); // 100% Transparent
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // 4. Lighting setup (Soft, flattering pastel illumination)
    const ambientLight = new THREE.AmbientLight(0xfff7f2, 1.45);
    scene.add(ambientLight);

    // Key Light
    const keyLight = new THREE.DirectionalLight(0xfffaed, 1.25);
    keyLight.position.set(2.5, 3.5, 3.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    // Soft Rim Light (enhances 3D hood, hair and shoulder silhouettes)
    const rimLight = new THREE.DirectionalLight(0xffe4f0, 0.95);
    rimLight.position.set(-2.0, 2.2, -2.5);
    scene.add(rimLight);

    // Fill Light
    const fillLight = new THREE.DirectionalLight(0xe8f4ff, 0.65);
    fillLight.position.set(-2.0, -1.0, 2.0);
    scene.add(fillLight);

    // 5. Build Teddy Bear Character Model
    const charmyModel = new CharmyModel(scene);
    modelRef.current = charmyModel;

    const charmyAnim = new CharmyAnimations(charmyModel);
    animRef.current = charmyAnim;

    // Sync initial configuration
    charmyModel.updatePalette(store.paletteKey);
    charmyModel.setAccessory(store.accessory);
    charmyModel.setHanging(store.displayMode === 'hanging');
    charmyAnim.isHanging = (store.displayMode === 'hanging');
    charmyModel.root.scale.setScalar(store.characterScale);

    // 6. Animation render loop
    let clock = new THREE.Clock();
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      charmyAnim.update(delta);
      renderer.render(scene, camera);
    };
    animate();

    // 7. Resize handling
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      charmyModel.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Mouse move: head & eye cursor tracking
  const handleMouseMove = (e) => {
    if (!containerRef.current || !animRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    animRef.current.setCursorTarget(x, y);

    // If mouse is being dragged
    if (isDraggingRef.current) {
      hasMovedRef.current = true;
      const deltaX = e.screenX - dragStartRef.current.x;
      const deltaY = e.screenY - dragStartRef.current.y;
      dragStartRef.current = { x: e.screenX, y: e.screenY };

      if (window.charmyDesktop?.moveWindow) {
        window.charmyDesktop.moveWindow(deltaX, deltaY);
      }
    }
  };

  const handleMouseDown = (e) => {
    if (e.button === 0) {
      // Left click begins drag
      isDraggingRef.current = true;
      hasMovedRef.current = false;
      dragStartRef.current = { x: e.screenX, y: e.screenY };
    }
  };

  const handleMouseUp = (e) => {
    if (isDraggingRef.current && !hasMovedRef.current) {
      // It was a click, not a drag!
      handleClick(e);
    }
    isDraggingRef.current = false;
  };

  const handleClick = (e) => {
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = setTimeout(() => {
      // Single Click: Teddy waves its paw and shares a friendly cute message
      sounds.playSqueak();
      spawnFloatingEmoji('👋');
      store.wave(false);
      store.triggerFriendlyMessage();
      clickTimeoutRef.current = null;
    }, 220);
  };

  const handleDoubleClick = () => {
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
    }
    // Double Click: Teddy performs a cute little jump
    sounds.playJump();
    spawnFloatingEmoji('⭐');
    store.jump();
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    if (onOpenMenu) {
      onOpenMenu({ x: e.clientX, y: e.clientY });
    }
  };

  return (
    <div
      ref={containerRef}
      className="charmy-canvas-container"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
    />
  );
}
