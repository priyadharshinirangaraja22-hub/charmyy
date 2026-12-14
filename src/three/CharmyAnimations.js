import * as THREE from 'three';

export class CharmyAnimations {
  constructor(charmyModel) {
    this.model = charmyModel;
    this.parts = charmyModel.parts;

    // Animation clocks and timers
    this.time = 0;
    this.jumpTimer = 0;
    this.blinkTimer = 0;
    this.nextBlinkTime = 2.5 + Math.random() * 2.0;
    this.isBlinking = false;
    this.blinkProgress = 0;

    // Head and eye look-at targets (smooth dampening)
    this.targetLook = new THREE.Vector2(0, 0);
    this.currentLook = new THREE.Vector2(0, 0);

    // Dynamic state
    this.action = 'idle';
    this.emotion = 'happy';
    this.speed = 1.0;
    this.isSitting = false;
    this.isSleeping = false;
    this.isHanging = false;

    // Wave / celebration timers
    this.actionTimer = 0;
  }

  setCursorTarget(normalizedX, normalizedY) {
    // normalizedX: -1 to 1, normalizedY: -1 to 1
    this.targetLook.set(
      THREE.MathUtils.clamp(normalizedX, -1.0, 1.0),
      THREE.MathUtils.clamp(normalizedY, -1.0, 1.0)
    );
  }

  update(delta) {
    const dt = Math.min(delta, 0.1) * this.speed;
    this.time += dt;
    this.actionTimer += dt;

    // Smooth dampening for look-at cursor
    this.currentLook.x += (this.targetLook.x - this.currentLook.x) * 0.1;
    this.currentLook.y += (this.targetLook.y - this.currentLook.y) * 0.1;

    // Update blink cycle
    this.updateBlink(dt);

    // Apply specific motion based on state
    if (this.isSleeping || this.action === 'sleep') {
      this.animateSleeping(dt);
    } else if (this.action === 'jump') {
      this.animateJumping(dt);
    } else if (this.action === 'dance') {
      this.animateDancing(dt);
    } else if (this.action === 'wave') {
      this.animateWaving(dt);
    } else if (this.action === 'pet') {
      this.animatePetting(dt);
    } else if (this.action === 'eat') {
      this.animateEating(dt);
    } else {
      this.animateIdle(dt);
    }

    // Sitting, standing, or dangling posture adjustments
    if (this.isHanging) {
      this.applyHangingDangle(dt);
    } else {
      if (this.isSitting || this.action === 'sit') {
        this.applySittingPose();
      } else {
        this.applyStandingPose();
      }
    }
  }

  updateBlink(dt) {
    if (this.isSleeping || this.action === 'sleep') {
      // Keep eyelids closed while sleeping
      if (this.parts.eyelidLeft) this.parts.eyelidLeft.rotation.x = 0;
      if (this.parts.eyelidRight) this.parts.eyelidRight.rotation.x = 0;
      return;
    }

    const mood = this.emotion || 'calm';

    // Mood-specific blink frequency and lid motion speed
    let blinkInterval = 3.2;
    let blinkSpeed = 12;

    if (mood === 'sleepy') {
      blinkInterval = 1.8; // Frequent heavy drowsy blinks
      blinkSpeed = 5;      // Gentle, slow, heavy lid closure
    } else if (mood === 'excited') {
      blinkInterval = 2.2;
      blinkSpeed = 16;     // Quick flutter
    } else if (mood === 'happy') {
      blinkInterval = 2.6;
      blinkSpeed = 12;
    } else {
      // calm
      blinkInterval = 3.5;
      blinkSpeed = 10;
    }

    this.blinkTimer += dt;
    if (this.blinkTimer >= this.nextBlinkTime) {
      this.isBlinking = true;
      this.blinkProgress += dt * blinkSpeed;
      if (this.blinkProgress >= Math.PI) {
        this.isBlinking = false;
        this.blinkProgress = 0;
        this.blinkTimer = 0;
        this.nextBlinkTime = blinkInterval + Math.random() * 2.0;
      }
    }

    // Resting eyelid angle based on mood
    // Wide open: -PI * 0.5 (~ -1.57 rad)
    // Smiling crescent: -PI * 0.15 (~ -0.47 rad)
    // Heavy droop: -PI * 0.20 (~ -0.63 rad)
    let baseLidAngle = -Math.PI * 0.5; // calm / excited default
    if (mood === 'happy' || this.action === 'pet') {
      baseLidAngle = -Math.PI * 0.15; // Cute smiling crescent eyes
    } else if (mood === 'sleepy') {
      baseLidAngle = -Math.PI * 0.20; // Heavy half-closed sleepy eyes
    }

    let targetLidAngle = baseLidAngle;
    if (this.isBlinking) {
      const closeAmount = Math.sin(this.blinkProgress);
      targetLidAngle = baseLidAngle * (1 - closeAmount);
    }

    if (this.parts.eyelidLeft) {
      this.parts.eyelidLeft.rotation.x = THREE.MathUtils.lerp(this.parts.eyelidLeft.rotation.x, targetLidAngle, 0.25);
    }
    if (this.parts.eyelidRight) {
      this.parts.eyelidRight.rotation.x = THREE.MathUtils.lerp(this.parts.eyelidRight.rotation.x, targetLidAngle, 0.25);
    }

    // Cheek blush warmth for happy / excited moods
    if (this.model?.materials?.blush) {
      const targetBlush = (mood === 'happy' || mood === 'excited') ? 0.85 : 0.55;
      this.model.materials.blush.opacity = THREE.MathUtils.lerp(this.model.materials.blush.opacity, targetBlush, 0.1);
    }
  }

  animateIdle(dt) {
    const t = this.time;
    const mood = this.emotion || 'calm';

    // 1. Mood-adjusted breathing rhythm
    let breathFreq = 2.0;
    let breathAmp = 0.035;

    if (mood === 'sleepy') {
      breathFreq = 1.3;  // Slow, deep resting breathing
      breathAmp = 0.045;
    } else if (mood === 'excited') {
      breathFreq = 4.0;  // Rapid energetic breathing
      breathAmp = 0.04;
    } else if (mood === 'happy') {
      breathFreq = 2.8;  // Cheerful lively breathing
      breathAmp = 0.04;
    } else {
      // calm
      breathFreq = 2.0;  // Original peaceful idle breathing
      breathAmp = 0.035;
    }

    const breath = Math.sin(t * breathFreq) * breathAmp;

    // 2. Body squish and Cheerful / Energetic Bouncing
    let targetScaleX = 1.0 + breath * 0.5;
    let targetScaleY = 1.0 + breath;
    let moodBounceY = 0;

    if (mood === 'happy') {
      // Cute cheerful bouncy step
      const hop = Math.abs(Math.sin(t * 3.2)) * 0.05;
      moodBounceY = hop;
      targetScaleY += hop * 0.4;
      targetScaleX -= hop * 0.2;
    } else if (mood === 'excited') {
      // Small energetic vibration / hops
      const eagerHop = Math.abs(Math.sin(t * 5.5)) * 0.04;
      moodBounceY = eagerHop;
      targetScaleY += eagerHop * 0.3;
    } else if (mood === 'sleepy') {
      // Soft resting droop
      moodBounceY = -0.02 + breath * 0.2;
    }

    if (this.parts.body && this.action !== 'jump') {
      this.parts.body.scale.x = THREE.MathUtils.lerp(this.parts.body.scale.x, targetScaleX, 0.15);
      this.parts.body.scale.y = THREE.MathUtils.lerp(this.parts.body.scale.y, targetScaleY, 0.15);
      this.parts.body.scale.z = THREE.MathUtils.lerp(this.parts.body.scale.z, targetScaleX, 0.15);
    }

    // 3. Head tracking, soft bobbing, and Mood-specific Posture
    if (this.parts.head) {
      let targetPosY = 0.85 + Math.sin(t * breathFreq + 0.5) * 0.02 + moodBounceY * 0.5;
      let targetRotX = -this.currentLook.y * 0.35;
      let targetRotY = this.currentLook.x * 0.45;
      let targetRotZ = 0;

      if (mood === 'happy') {
        // Cheerful head tilt
        targetRotZ = Math.sin(t * 1.6) * 0.14;
        targetRotX -= 0.05; // Slightly tilted up happily
      } else if (mood === 'sleepy') {
        // Slow resting head droop forward
        targetPosY -= 0.04;
        targetRotX += 0.18 + Math.sin(t * 0.8) * 0.03; // Resting head
        targetRotZ = 0.08; // Cozy tilt to side
        targetRotY *= 0.3; // Slower cursor tracking when drowsy
      } else if (mood === 'excited') {
        // Energetic nodding / inquisitive tilts
        targetRotX += Math.sin(t * 5.0) * 0.06;
        targetRotZ = Math.sin(t * 2.5) * 0.10;
      } else {
        // calm: subtle natural idle sway
        targetRotZ = Math.sin(t * 1.1) * 0.03;
      }

      this.parts.head.position.y = THREE.MathUtils.lerp(this.parts.head.position.y, targetPosY, 0.15);
      this.parts.head.rotation.x = THREE.MathUtils.lerp(this.parts.head.rotation.x, targetRotX, 0.12);
      this.parts.head.rotation.y = THREE.MathUtils.lerp(this.parts.head.rotation.y, targetRotY, 0.12);
      this.parts.head.rotation.z = THREE.MathUtils.lerp(this.parts.head.rotation.z, targetRotZ, 0.10);
    }

    // 4. Eye pupil tracking
    const pupilX = this.currentLook.x * (mood === 'sleepy' ? 0.02 : 0.04);
    const pupilY = this.currentLook.y * (mood === 'sleepy' ? 0.015 : 0.03);
    if (this.parts.eyeLeft) {
      this.parts.eyeLeft.position.x = -0.34 + pupilX;
      this.parts.eyeLeft.position.y = 0.08 + pupilY;
    }
    if (this.parts.eyeRight) {
      this.parts.eyeRight.position.x = 0.34 + pupilX;
      this.parts.eyeRight.position.y = 0.08 + pupilY;
    }

    // 5. Subtle arm sway with mood expression
    if (this.parts.armLeft) {
      let targetY = 0.25;
      let targetZ = 0.35 + Math.sin(t * breathFreq) * 0.04;
      let targetX = Math.cos(t * 1.5) * 0.05;

      if (mood === 'happy') {
        targetZ = 0.45 + Math.sin(t * 3.2) * 0.08;
      } else if (mood === 'excited') {
        targetZ = 0.55 + Math.sin(t * 6.0) * 0.12;
        targetX = Math.cos(t * 4.0) * 0.08;
      } else if (mood === 'sleepy') {
        targetZ = 0.22;
        targetY = 0.22;
      }

      this.parts.armLeft.position.y = THREE.MathUtils.lerp(this.parts.armLeft.position.y, targetY, 0.12);
      this.parts.armLeft.rotation.z = THREE.MathUtils.lerp(this.parts.armLeft.rotation.z, targetZ, 0.12);
      this.parts.armLeft.rotation.x = THREE.MathUtils.lerp(this.parts.armLeft.rotation.x, targetX, 0.12);
    }

    if (this.parts.armRight && this.action !== 'wave') {
      let targetY = 0.25;
      let targetZ = -0.35 - Math.sin(t * breathFreq) * 0.04;
      let targetX = Math.cos(t * 1.5) * 0.05;

      if (mood === 'happy') {
        targetZ = -0.45 - Math.sin(t * 3.2) * 0.08;
      } else if (mood === 'excited') {
        targetZ = -0.55 - Math.sin(t * 6.0) * 0.12;
        targetX = Math.cos(t * 4.0) * 0.08;
      } else if (mood === 'sleepy') {
        targetZ = -0.22;
        targetY = 0.22;
      }

      this.parts.armRight.position.y = THREE.MathUtils.lerp(this.parts.armRight.position.y, targetY, 0.12);
      this.parts.armRight.rotation.z = THREE.MathUtils.lerp(this.parts.armRight.rotation.z, targetZ, 0.12);
      this.parts.armRight.rotation.x = THREE.MathUtils.lerp(this.parts.armRight.rotation.x, targetX, 0.12);
    }

    // 6. Ear wiggles based on Mood
    let earSpeed = 4.4;
    let earAmp = 0.02;
    let earBase = 0.25;

    if (mood === 'excited') {
      earSpeed = 9.0;
      earAmp = 0.08; // Cute rapid enthusiastic ear twitches
    } else if (mood === 'happy') {
      earSpeed = 5.5;
      earAmp = 0.04;
    } else if (mood === 'sleepy') {
      earSpeed = 1.5;
      earAmp = 0.01;
      earBase = 0.18; // Droopy sleepy ears
    }

    if (this.parts.earLeft) {
      const targetEarZ = earBase + Math.sin(t * earSpeed) * earAmp;
      this.parts.earLeft.rotation.z = THREE.MathUtils.lerp(this.parts.earLeft.rotation.z, targetEarZ, 0.15);
    }
    if (this.parts.earRight) {
      const targetEarZ = -earBase - Math.sin(t * earSpeed) * earAmp;
      this.parts.earRight.rotation.z = THREE.MathUtils.lerp(this.parts.earRight.rotation.z, targetEarZ, 0.15);
    }
  }

  animateWaving(dt) {
    const t = this.time;
    // Base idle breathing and posture
    this.animateIdle(dt);

    // Right arm raised up and waving warmly
    if (this.parts.armRight) {
      this.parts.armRight.position.y = THREE.MathUtils.lerp(this.parts.armRight.position.y, 0.45, 0.2);
      this.parts.armRight.rotation.z = -2.2 + Math.sin(t * 8.0) * 0.4;
      this.parts.armRight.rotation.x = 0.2 + Math.cos(t * 8.0) * 0.2;
    }

    // Joyful head tilt
    if (this.parts.head) {
      this.parts.head.rotation.z = THREE.MathUtils.lerp(this.parts.head.rotation.z, -0.15, 0.15);
    }
  }

  animateJumping(dt) {
    const duration = 1.2;
    this.jumpTimer = (this.jumpTimer || 0) + dt;
    const progress = Math.min(1.0, this.jumpTimer / duration);

    // Jump dynamics:
    // 0.0 - 0.2: Crouch anticipation
    // 0.2 - 0.7: Airborne hop parabolic arc
    // 0.7 - 0.9: Touchdown landing cushion
    // 0.9 - 1.0: Settle smoothly back
    let jumpY = 0;
    let squashX = 1.0;
    let squashY = 1.0;
    let legTuck = 0;

    if (progress < 0.2) {
      const p = progress / 0.2;
      const crouch = Math.sin(p * Math.PI * 0.5);
      jumpY = -crouch * 0.05;
      squashY = 1.0 - crouch * 0.08;
      squashX = 1.0 + crouch * 0.05;
    } else if (progress < 0.7) {
      const p = (progress - 0.2) / 0.5;
      const arc = Math.sin(p * Math.PI); // Smooth 0 -> 1 -> 0
      jumpY = arc * 0.24;
      squashY = 1.0 + arc * 0.08;
      squashX = 1.0 - arc * 0.04;
      legTuck = arc * 0.45;
    } else if (progress < 0.9) {
      const p = (progress - 0.7) / 0.2;
      const bounce = Math.sin(p * Math.PI);
      jumpY = -bounce * 0.035;
      squashY = 1.0 - bounce * 0.06;
      squashX = 1.0 + bounce * 0.04;
    }

    // Body squash/stretch
    if (this.parts.body) {
      this.parts.body.scale.set(squashX, squashY, squashX);
    }

    // Model root positioning during jump
    if (this.model.root) {
      if (this.isHanging) {
        // In hanging mode, bounce vertically along the string while maintaining gentle swing
        const t = this.time;
        const swing = Math.sin(t * 1.6) * 0.055;
        this.model.root.rotation.z = swing;
        this.model.root.position.x = Math.sin(t * 1.6) * 0.04;
        this.model.root.position.y = -0.18 + jumpY * 0.55;
      } else {
        // In standing desktop mode
        this.model.root.position.y = Math.max(-0.06, jumpY);
        this.model.root.rotation.z = 0;
      }
    }

    // Arms raise up in celebration during hop
    if (this.parts.armLeft) {
      const armTarget = progress < 0.7 ? 1.4 : 0.35;
      this.parts.armLeft.rotation.z = THREE.MathUtils.lerp(this.parts.armLeft.rotation.z, armTarget, 0.2);
    }
    if (this.parts.armRight) {
      const armTarget = progress < 0.7 ? -1.4 : -0.35;
      this.parts.armRight.rotation.z = THREE.MathUtils.lerp(this.parts.armRight.rotation.z, armTarget, 0.2);
    }

    // Legs tuck up in midair
    if (this.parts.legLeft) {
      this.parts.legLeft.rotation.x = -legTuck;
    }
    if (this.parts.legRight) {
      this.parts.legRight.rotation.x = -legTuck;
    }

    // Head tilts back slightly with excitement
    if (this.parts.head) {
      this.parts.head.position.y = 0.85;
      this.parts.head.rotation.x = -0.15;
    }

    if (progress >= 1.0) {
      this.jumpTimer = 0;
      this.action = 'idle';
    }
  }

  animateDancing(dt) {
    const t = this.time * 6.5; // Fast energetic tempo

    // Bouncing side to side
    const sway = Math.sin(t) * 0.25;
    const bounce = Math.abs(Math.sin(t * 2)) * 0.12;

    if (this.model.root) {
      if (this.isHanging) {
        // While hanging, dance sways in sync with the cord
        this.model.root.position.x = sway * 0.2;
        this.model.root.position.y = -0.18 + bounce * 0.5;
        this.model.root.rotation.z = -sway * 0.18;
      } else {
        // In compact mode
        this.model.root.position.x = sway * 0.3;
        this.model.root.position.y = bounce;
        this.model.root.rotation.z = -sway * 0.2;
      }
    }

    // Arms grooving up and down
    if (this.parts.armLeft) {
      this.parts.armLeft.position.y = 0.25;
      this.parts.armLeft.rotation.z = 1.2 + Math.sin(t) * 0.6;
      this.parts.armLeft.rotation.x = Math.cos(t) * 0.4;
    }
    if (this.parts.armRight) {
      this.parts.armRight.position.y = 0.25;
      this.parts.armRight.rotation.z = -1.2 - Math.sin(t + Math.PI) * 0.6;
      this.parts.armRight.rotation.x = Math.cos(t + Math.PI) * 0.4;
    }

    // Head bobbing with beat
    if (this.parts.head) {
      this.parts.head.position.y = 0.85 + Math.sin(t * 2) * 0.03;
      this.parts.head.rotation.x = Math.sin(t * 2) * 0.15;
      this.parts.head.rotation.z = sway * 0.3;
      this.parts.head.rotation.y = 0;
    }

    // Ears bouncing
    if (this.parts.earLeft) this.parts.earLeft.rotation.z = 0.35 + Math.sin(t * 2) * 0.15;
    if (this.parts.earRight) this.parts.earRight.rotation.z = -0.35 - Math.sin(t * 2) * 0.15;
  }

  animateSleeping(dt) {
    const t = this.time * 1.2; // Slow peaceful rhythm

    // Deep slow breathing
    const breath = Math.sin(t) * 0.05;
    if (this.parts.body) {
      this.parts.body.scale.set(1.0 + breath, 1.0 + breath * 0.6, 1.0 + breath);
    }

    // Head resting peacefully forward and tilted
    if (this.parts.head) {
      this.parts.head.position.y = 0.78 + breath * 0.5;
      this.parts.head.rotation.x = 0.28;
      this.parts.head.rotation.z = 0.12 + Math.sin(t * 0.5) * 0.03;
      this.parts.head.rotation.y = 0;
    }

    // Arms relaxed at sides
    if (this.parts.armLeft) {
      this.parts.armLeft.position.y = 0.22;
      this.parts.armLeft.rotation.z = 0.25;
      this.parts.armLeft.rotation.x = 0.1;
    }
    if (this.parts.armRight) {
      this.parts.armRight.position.y = 0.22;
      this.parts.armRight.rotation.z = -0.25;
      this.parts.armRight.rotation.x = 0.1;
    }
  }

  animatePetting(dt) {
    const t = this.time;

    // Body squishes gently and springs back happily
    const squish = Math.sin(t * 6) * 0.04;
    if (this.parts.body) {
      this.parts.body.scale.set(1.04 + squish, 0.94 - squish, 1.04 + squish);
    }

    // Head leans up into the hand
    if (this.parts.head) {
      this.parts.head.position.y = 0.88;
      this.parts.head.rotation.x = -0.25;
      this.parts.head.rotation.z = Math.sin(t * 3.5) * 0.08;
    }

    // Cute ear twitches
    if (this.parts.earLeft) this.parts.earLeft.rotation.z = 0.4 + Math.sin(t * 10) * 0.08;
    if (this.parts.earRight) this.parts.earRight.rotation.z = -0.4 - Math.sin(t * 10) * 0.08;
  }

  animateEating(dt) {
    const t = this.time * 8.0;

    // Fast nibbling snout motion
    if (this.parts.snout) {
      this.parts.snout.position.y = -0.15 + Math.sin(t) * 0.03;
      this.parts.snout.scale.set(1.0 + Math.cos(t) * 0.05, 1.0 - Math.cos(t) * 0.05, 1.0);
    }

    // Arms holding snack to mouth
    if (this.parts.armLeft) {
      this.parts.armLeft.rotation.z = 1.0;
      this.parts.armLeft.rotation.x = 0.8;
    }
    if (this.parts.armRight) {
      this.parts.armRight.rotation.z = -1.0;
      this.parts.armRight.rotation.x = 0.8;
    }

    // Happy little hops
    if (this.model.root) {
      this.model.root.position.y = Math.abs(Math.sin(t * 0.5)) * 0.08;
    }
  }

  applySittingPose() {
    if (this.parts.legLeft) {
      this.parts.legLeft.rotation.x = -Math.PI * 0.45;
      this.parts.legLeft.rotation.z = 0.3;
      this.parts.legLeft.position.set(-0.45, -0.65, 0.35);
    }
    if (this.parts.legRight) {
      this.parts.legRight.rotation.x = -Math.PI * 0.45;
      this.parts.legRight.rotation.z = -0.3;
      this.parts.legRight.position.set(0.45, -0.65, 0.35);
    }
  }

  applyHangingDangle(dt) {
    const t = this.time;
    const mood = this.emotion || 'calm';

    // Base swinging frequency & amplitude adjusted by mood
    let swingFreq = 1.6;
    let swingAmp = 0.055;
    let lateralAmp = 0.04;

    if (mood === 'sleepy') {
      // Slower, gentle soothing rocking like a hammock cradle
      swingFreq = 1.1;
      swingAmp = 0.038;
      lateralAmp = 0.025;
    } else if (mood === 'excited') {
      // Energetic springy swing
      swingFreq = 2.0;
      swingAmp = 0.065;
      lateralAmp = 0.05;
    } else if (mood === 'happy') {
      // Cheerful buoyant swing
      swingFreq = 1.8;
      swingAmp = 0.06;
      lateralAmp = 0.045;
    }

    const swing = Math.sin(t * swingFreq) * swingAmp;
    if (this.model.root) {
      if (this.action !== 'dance' && this.action !== 'jump') {
        const targetRotZ = swing;
        const targetPosX = Math.sin(t * swingFreq) * lateralAmp;
        const targetPosY = -0.18 + Math.cos(t * swingFreq * 2) * 0.01;
        this.model.root.rotation.z = THREE.MathUtils.lerp(this.model.root.rotation.z, targetRotZ, 0.15);
        this.model.root.position.x = THREE.MathUtils.lerp(this.model.root.position.x, targetPosX, 0.15);
        this.model.root.position.y = THREE.MathUtils.lerp(this.model.root.position.y, targetPosY, 0.15);
      }
    }

    // Cute dangling legs with natural physics inertia
    if (this.parts.legLeft && this.action !== 'jump') {
      const targetRotX = 0.18 + Math.sin(t * swingFreq - 0.4) * (swingAmp * 2.5);
      this.parts.legLeft.rotation.x = THREE.MathUtils.lerp(this.parts.legLeft.rotation.x, targetRotX, 0.15);
      this.parts.legLeft.rotation.z = 0.12;
      this.parts.legLeft.position.set(-0.42, -0.75, 0.05);
    }
    if (this.parts.legRight && this.action !== 'jump') {
      const targetRotX = 0.18 + Math.sin(t * swingFreq - 0.8) * (swingAmp * 2.5);
      this.parts.legRight.rotation.x = THREE.MathUtils.lerp(this.parts.legRight.rotation.x, targetRotX, 0.15);
      this.parts.legRight.rotation.z = -0.12;
      this.parts.legRight.position.set(0.42, -0.75, 0.05);
    }
  }

  applyStandingPose() {
    const t = this.time;
    const mood = this.emotion || 'calm';

    let moodBounceY = 0;
    if (mood === 'happy') {
      moodBounceY = Math.abs(Math.sin(t * 3.2)) * 0.04;
    } else if (mood === 'excited') {
      moodBounceY = Math.abs(Math.sin(t * 5.5)) * 0.035;
    }

    if (this.model.root && this.action !== 'dance' && this.action !== 'jump') {
      this.model.root.rotation.z = THREE.MathUtils.lerp(this.model.root.rotation.z, 0, 0.15);
      this.model.root.position.x = THREE.MathUtils.lerp(this.model.root.position.x, 0, 0.15);
      this.model.root.position.y = THREE.MathUtils.lerp(this.model.root.position.y, moodBounceY, 0.15);
    }
    if (this.parts.legLeft && this.action !== 'jump') {
      this.parts.legLeft.rotation.x = THREE.MathUtils.lerp(this.parts.legLeft.rotation.x, 0, 0.15);
      this.parts.legLeft.rotation.z = THREE.MathUtils.lerp(this.parts.legLeft.rotation.z, 0, 0.15);
      this.parts.legLeft.position.set(-0.42, -0.75, 0.05);
    }
    if (this.parts.legRight && this.action !== 'jump') {
      this.parts.legRight.rotation.x = THREE.MathUtils.lerp(this.parts.legRight.rotation.x, 0, 0.15);
      this.parts.legRight.rotation.z = THREE.MathUtils.lerp(this.parts.legRight.rotation.z, 0, 0.15);
      this.parts.legRight.position.set(0.42, -0.75, 0.05);
    }
  }
}
