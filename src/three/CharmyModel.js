import * as THREE from 'three';
import { createFurTexture } from './FurTexture';
import { FUR_PALETTES } from '../store/useCharmyStore';

export class CharmyModel {
  constructor(scene) {
    this.scene = scene;
    this.furTexture = createFurTexture();
    
    // Main containers
    this.root = new THREE.Group();
    this.root.name = 'charmy_root';
    this.scene.add(this.root);

    // References to articulated parts for animation
    this.parts = {};
    this.materials = {};

    this.buildMaterials('classic-brown');
    this.buildModel();
  }

  buildMaterials(paletteKey) {
    const palette = FUR_PALETTES[paletteKey] || FUR_PALETTES['classic-brown'];

    // Main fur material
    this.materials.fur = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.fur),
      roughness: 0.82,
      metalness: 0.05,
      bumpMap: this.furTexture,
      bumpScale: 0.025,
    });

    // Belly / inner fur material
    this.materials.belly = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.belly),
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: this.furTexture,
      bumpScale: 0.015,
    });

    // Snout material
    this.materials.snout = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.snout),
      roughness: 0.85,
      metalness: 0.02,
      bumpMap: this.furTexture,
      bumpScale: 0.015,
    });

    // Inner ear material
    this.materials.innerEar = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.innerEar),
      roughness: 0.9,
      metalness: 0.02,
    });

    // Nose & embroidery stitches
    this.materials.nose = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#382319'),
      roughness: 0.5,
      metalness: 0.1,
    });

    // Glossy eyes
    this.materials.eye = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1a1515'),
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    // Eye highlight
    this.materials.highlight = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
    });

    // Eyelid (matches fur color)
    this.materials.eyelid = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.fur),
      roughness: 0.85,
    });

    // Cute blush
    this.materials.blush = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff8fa3'),
      transparent: true,
      opacity: 0.55,
    });

    // Paw pads
    this.materials.pawPad = new THREE.MeshStandardMaterial({
      color: new THREE.Color(palette.innerEar),
      roughness: 0.9,
    });
  }

  updatePalette(paletteKey) {
    const palette = FUR_PALETTES[paletteKey] || FUR_PALETTES['classic-brown'];
    if (this.materials.fur) this.materials.fur.color.set(palette.fur);
    if (this.materials.belly) this.materials.belly.color.set(palette.belly);
    if (this.materials.snout) this.materials.snout.color.set(palette.snout);
    if (this.materials.innerEar) this.materials.innerEar.color.set(palette.innerEar);
    if (this.materials.pawPad) this.materials.pawPad.color.set(palette.innerEar);
    if (this.materials.eyelid) this.materials.eyelid.color.set(palette.fur);
  }

  buildModel() {
    // 1. Torso / Body Group
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, -0.2, 0);
    this.root.add(bodyGroup);
    this.parts.body = bodyGroup;

    // Plump soft body mesh
    const bodyGeo = new THREE.SphereGeometry(0.75, 32, 28);
    bodyGeo.scale(1.0, 1.15, 0.92);
    const bodyMesh = new THREE.Mesh(bodyGeo, this.materials.fur);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyGroup.add(bodyMesh);

    // Cream belly patch
    const bellyGeo = new THREE.SphereGeometry(0.52, 24, 20);
    bellyGeo.scale(0.85, 1.0, 0.4);
    const bellyMesh = new THREE.Mesh(bellyGeo, this.materials.belly);
    bellyMesh.position.set(0, -0.05, 0.65);
    bodyGroup.add(bellyMesh);

    // Fluffy tail
    const tailGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const tailMesh = new THREE.Mesh(tailGeo, this.materials.fur);
    tailMesh.position.set(0, -0.4, -0.7);
    bodyGroup.add(tailMesh);

    // 2. Head Group (Pivoted at base of neck)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 0.05);
    this.root.add(headGroup);
    this.parts.head = headGroup;

    // Rounded adorable bear head
    const headGeo = new THREE.SphereGeometry(0.82, 32, 28);
    headGeo.scale(1.08, 0.96, 0.95);
    const headMesh = new THREE.Mesh(headGeo, this.materials.fur);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Snout / Muzzle
    const snoutGroup = new THREE.Group();
    snoutGroup.position.set(0, -0.15, 0.65);
    headGroup.add(snoutGroup);
    this.parts.snout = snoutGroup;

    const snoutGeo = new THREE.SphereGeometry(0.38, 24, 20);
    snoutGeo.scale(1.1, 0.8, 0.7);
    const snoutMesh = new THREE.Mesh(snoutGeo, this.materials.snout);
    snoutGroup.add(snoutMesh);

    // Stitched bear nose
    const noseGeo = new THREE.SphereGeometry(0.12, 16, 14);
    noseGeo.scale(1.3, 0.9, 0.8);
    const noseMesh = new THREE.Mesh(noseGeo, this.materials.nose);
    noseMesh.position.set(0, 0.08, 0.28);
    snoutGroup.add(noseMesh);

    // Cute curved smile
    const mouthCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.12, -0.08, 0.25),
      new THREE.Vector3(0, -0.16, 0.27),
      new THREE.Vector3(0.12, -0.08, 0.25)
    );
    const mouthGeo = new THREE.TubeGeometry(mouthCurve, 16, 0.018, 8, false);
    const mouthMesh = new THREE.Mesh(mouthGeo, this.materials.nose);
    snoutGroup.add(mouthMesh);

    // Vertical snout stitch
    const stitchCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0.02, 0.28),
      new THREE.Vector3(0, -0.1, 0.27)
    );
    const stitchGeo = new THREE.TubeGeometry(stitchCurve, 8, 0.014, 6, false);
    const stitchMesh = new THREE.Mesh(stitchGeo, this.materials.nose);
    snoutGroup.add(stitchMesh);

    // 3. Eyes (Left and Right)
    this.parts.eyes = { left: null, right: null, eyelids: [] };
    [-0.34, 0.34].forEach((xPos, idx) => {
      const isLeft = idx === 0;
      const eyePivot = new THREE.Group();
      eyePivot.position.set(xPos, 0.08, 0.68);
      headGroup.add(eyePivot);

      // Glossy eye sphere
      const eyeGeo = new THREE.SphereGeometry(0.13, 20, 18);
      eyeGeo.scale(1.0, 1.0, 0.5);
      const eyeMesh = new THREE.Mesh(eyeGeo, this.materials.eye);
      eyePivot.add(eyeMesh);

      // Big kawaii sparkle highlight
      const sparkleGeo = new THREE.SphereGeometry(0.045, 12, 12);
      const sparkleMesh = new THREE.Mesh(sparkleGeo, this.materials.highlight);
      sparkleMesh.position.set(0.035, 0.035, 0.06);
      eyePivot.add(sparkleMesh);

      // Small secondary reflection
      const sparkle2Geo = new THREE.SphereGeometry(0.022, 10, 10);
      const sparkle2Mesh = new THREE.Mesh(sparkle2Geo, this.materials.highlight);
      sparkle2Mesh.position.set(-0.03, -0.03, 0.06);
      eyePivot.add(sparkle2Mesh);

      // Eyelid for blinking and expressions
      const lidGeo = new THREE.SphereGeometry(0.142, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const eyelidMesh = new THREE.Mesh(lidGeo, this.materials.eyelid);
      eyelidMesh.rotation.x = -Math.PI * 0.5; // Start open
      eyelidMesh.position.set(0, 0, 0.01);
      eyePivot.add(eyelidMesh);

      if (isLeft) {
        this.parts.eyeLeft = eyePivot;
        this.parts.eyelidLeft = eyelidMesh;
      } else {
        this.parts.eyeRight = eyePivot;
        this.parts.eyelidRight = eyelidMesh;
      }
    });

    // 4. Rosy Blush Cheeks
    [-0.52, 0.52].forEach((xPos) => {
      const blushGeo = new THREE.SphereGeometry(0.16, 16, 12);
      blushGeo.scale(1.2, 0.7, 0.2);
      const blushMesh = new THREE.Mesh(blushGeo, this.materials.blush);
      blushMesh.position.set(xPos, -0.14, 0.58);
      headGroup.add(blushMesh);
    });

    // 5. Ears (Left and Right)
    this.parts.ears = {};
    [-0.72, 0.72].forEach((xPos, idx) => {
      const isLeft = idx === 0;
      const earGroup = new THREE.Group();
      earGroup.position.set(xPos, 0.65, -0.05);
      headGroup.add(earGroup);

      // Outer ear
      const earGeo = new THREE.SphereGeometry(0.32, 20, 18);
      earGeo.scale(1.0, 1.0, 0.45);
      const earMesh = new THREE.Mesh(earGeo, this.materials.fur);
      earGroup.add(earMesh);

      // Inner ear cushion
      const innerEarGeo = new THREE.SphereGeometry(0.2, 16, 14);
      innerEarGeo.scale(1.0, 1.0, 0.25);
      const innerEarMesh = new THREE.Mesh(innerEarGeo, this.materials.innerEar);
      innerEarMesh.position.set(0, -0.02, 0.1);
      earGroup.add(innerEarMesh);

      if (isLeft) {
        earGroup.rotation.z = 0.25;
        this.parts.earLeft = earGroup;
      } else {
        earGroup.rotation.z = -0.25;
        this.parts.earRight = earGroup;
      }
    });

    // 6. Arms (Left and Right)
    this.parts.arms = {};
    [-0.75, 0.75].forEach((xPos, idx) => {
      const isLeft = idx === 0;
      const armGroup = new THREE.Group();
      armGroup.position.set(xPos, 0.25, 0.05);
      this.root.add(armGroup);

      // Upper & forearm combined smooth limb
      const armGeo = new THREE.SphereGeometry(0.26, 20, 18);
      armGeo.scale(0.85, 1.6, 0.9);
      const armMesh = new THREE.Mesh(armGeo, this.materials.fur);
      armMesh.position.set(0, -0.28, 0);
      armMesh.castShadow = true;
      armGroup.add(armMesh);

      // Cute paw pad
      const pawPadGeo = new THREE.SphereGeometry(0.12, 14, 12);
      pawPadGeo.scale(1.0, 0.9, 0.25);
      const pawPadMesh = new THREE.Mesh(pawPadGeo, this.materials.pawPad);
      pawPadMesh.position.set(isLeft ? 0.08 : -0.08, -0.55, 0.14);
      pawPadMesh.rotation.y = isLeft ? 0.4 : -0.4;
      armGroup.add(pawPadMesh);

      if (isLeft) {
        armGroup.rotation.z = 0.35;
        this.parts.armLeft = armGroup;
      } else {
        armGroup.rotation.z = -0.35;
        this.parts.armRight = armGroup;
      }
    });

    // 7. Legs (Left and Right)
    this.parts.legs = {};
    [-0.42, 0.42].forEach((xPos, idx) => {
      const isLeft = idx === 0;
      const legGroup = new THREE.Group();
      legGroup.position.set(xPos, -0.75, 0.05);
      this.root.add(legGroup);

      // Leg cylinder/sphere
      const legGeo = new THREE.SphereGeometry(0.3, 20, 18);
      legGeo.scale(0.95, 1.3, 1.1);
      const legMesh = new THREE.Mesh(legGeo, this.materials.fur);
      legMesh.position.set(0, -0.22, 0);
      legMesh.castShadow = true;
      legGroup.add(legMesh);

      // Foot bottom paw pad
      const footPadGeo = new THREE.SphereGeometry(0.15, 16, 12);
      footPadGeo.scale(1.1, 0.3, 1.4);
      const footPadMesh = new THREE.Mesh(footPadGeo, this.materials.pawPad);
      footPadMesh.position.set(0, -0.48, 0.08);
      legGroup.add(footPadMesh);

      if (isLeft) {
        this.parts.legLeft = legGroup;
      } else {
        this.parts.legRight = legGroup;
      }
    });

    // 8. Accessories Mount
    this.accessoryGroup = new THREE.Group();
    headGroup.add(this.accessoryGroup);
    this.parts.accessoryMount = this.accessoryGroup;

    this.buildAccessories();
    this.buildHangingAttachment();
  }

  buildHangingAttachment() {
    this.hangingGroup = new THREE.Group();
    this.hangingGroup.name = 'hanging_attachment';
    this.root.add(this.hangingGroup);

    // 1. Soft pastel braided ribbon cord (drops from top of window to head)
    const cordCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 1.6, 0.05),
      new THREE.Vector3(0, 2.5, 0.05)
    );
    const cordGeo = new THREE.TubeGeometry(cordCurve, 12, 0.022, 8, false);
    const cordMat = new THREE.MeshStandardMaterial({
      color: '#ff9ebb',
      roughness: 0.5,
      metalness: 0.1,
    });
    const cordMesh = new THREE.Mesh(cordGeo, cordMat);
    this.hangingGroup.add(cordMesh);

    // 2. Cute Gold Clasp ring connected behind head
    const ringGeo = new THREE.TorusGeometry(0.09, 0.02, 10, 24);
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#ffd700',
      metalness: 0.85,
      roughness: 0.25,
    });
    const ringMesh = new THREE.Mesh(ringGeo, goldMat);
    ringMesh.position.set(0, 1.62, 0.05);
    ringMesh.rotation.y = Math.PI * 0.5;
    this.hangingGroup.add(ringMesh);

    // 3. Mini golden star / bell bead
    const bellGeo = new THREE.SphereGeometry(0.07, 14, 14);
    const bellMesh = new THREE.Mesh(bellGeo, goldMat);
    bellMesh.position.set(0.1, 1.72, 0.08);
    this.hangingGroup.add(bellMesh);

    // 4. Top screen anchor bead at window ceiling
    const topAnchorGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 18);
    const topAnchorMesh = new THREE.Mesh(topAnchorGeo, goldMat);
    topAnchorMesh.position.set(0, 2.48, 0.05);
    this.hangingGroup.add(topAnchorMesh);

    // Default hidden
    this.hangingGroup.visible = false;
  }

  setHanging(isHanging) {
    if (this.hangingGroup) {
      this.hangingGroup.visible = !!isHanging;
    }
  }

  buildAccessories() {
    this.accessories = {};

    // 1. Silk Bowtie
    const bowtieGroup = new THREE.Group();
    bowtieGroup.position.set(0, -0.85, 0.72);
    const bowMat = new THREE.MeshStandardMaterial({ color: '#ff6b8b', roughness: 0.35 });
    
    const bowWingGeo = new THREE.ConeGeometry(0.18, 0.32, 16);
    const bowLeftMesh = new THREE.Mesh(bowWingGeo, bowMat);
    bowLeftMesh.rotation.z = Math.PI * 0.5;
    bowLeftMesh.position.set(-0.16, 0, 0);

    const bowRightMesh = new THREE.Mesh(bowWingGeo, bowMat);
    bowRightMesh.rotation.z = -Math.PI * 0.5;
    bowRightMesh.position.set(0.16, 0, 0);
    
    // Center knot
    const knotGeo = new THREE.SphereGeometry(0.08, 14, 14);
    const knotMesh = new THREE.Mesh(knotGeo, bowMat);
    
    bowtieGroup.add(bowLeftMesh);
    bowtieGroup.add(bowRightMesh);
    bowtieGroup.add(knotMesh);
    this.accessoryGroup.add(bowtieGroup);
    this.accessories.bowtie = bowtieGroup;

    // 2. Little Golden Crown
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.85, 0);
    const crownMat = new THREE.MeshStandardMaterial({
      color: '#ffd700',
      metalness: 0.85,
      roughness: 0.25,
    });
    const crownBase = new THREE.CylinderGeometry(0.25, 0.22, 0.16, 18);
    crownGroup.add(new THREE.Mesh(crownBase, crownMat));
    // Crown tips
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const tipGeo = new THREE.ConeGeometry(0.06, 0.14, 8);
      const tipMesh = new THREE.Mesh(tipGeo, crownMat);
      tipMesh.position.set(Math.cos(angle) * 0.22, 0.13, Math.sin(angle) * 0.22);
      crownGroup.add(tipMesh);
    }
    this.accessoryGroup.add(crownGroup);
    this.accessories.crown = crownGroup;

    // 3. Flower Clip
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0.55, 0.65, 0.45);
    flowerGroup.rotation.z = -0.4;
    const petalMat = new THREE.MeshStandardMaterial({ color: '#ff9ebb', roughness: 0.5 });
    const centerMat = new THREE.MeshStandardMaterial({ color: '#ffea79', roughness: 0.4 });
    const flowerCenter = new THREE.SphereGeometry(0.08, 12, 12);
    flowerGroup.add(new THREE.Mesh(flowerCenter, centerMat));
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const petalGeo = new THREE.SphereGeometry(0.07, 10, 10);
      petalGeo.scale(1.2, 0.7, 0.4);
      const petalMesh = new THREE.Mesh(petalGeo, petalMat);
      petalMesh.position.set(Math.cos(angle) * 0.12, Math.sin(angle) * 0.12, 0);
      flowerGroup.add(petalMesh);
    }
    this.accessoryGroup.add(flowerGroup);
    this.accessories.flower = flowerGroup;

    // 4. Round Glasses
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.08, 0.73);
    const glassFrameMat = new THREE.MeshStandardMaterial({ color: '#4a4a4a', metalness: 0.7, roughness: 0.3 });
    const lensMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.85, opacity: 0.6, transparent: true });
    
    [-0.34, 0.34].forEach(x => {
      const rimGeo = new THREE.TorusGeometry(0.15, 0.02, 10, 24);
      const rimMesh = new THREE.Mesh(rimGeo, glassFrameMat);
      rimMesh.position.set(x, 0, 0);

      const lensGeo = new THREE.CircleGeometry(0.14, 20);
      const lensMesh = new THREE.Mesh(lensGeo, lensMat);
      lensMesh.position.set(x, 0, 0);

      glassesGroup.add(rimMesh);
      glassesGroup.add(lensMesh);
    });
    // Bridge
    const bridgeCurve = new THREE.LineCurve3(new THREE.Vector3(-0.19, 0, 0), new THREE.Vector3(0.19, 0, 0));
    const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 6, 0.016, 6, false);
    glassesGroup.add(new THREE.Mesh(bridgeGeo, glassFrameMat));
    this.accessoryGroup.add(glassesGroup);
    this.accessories.glasses = glassesGroup;

    // 5. Party Hat
    const partyGroup = new THREE.Group();
    partyGroup.position.set(0, 0.95, 0);
    const partyMat = new THREE.MeshStandardMaterial({ color: '#a29bfe', roughness: 0.4 });
    const cone = new THREE.ConeGeometry(0.28, 0.55, 20);
    const pompomGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const pompomMesh = new THREE.Mesh(pompomGeo, new THREE.MeshStandardMaterial({ color: '#ffeaa7' }));
    pompomMesh.position.set(0, 0.3, 0);
    partyGroup.add(new THREE.Mesh(cone, partyMat));
    partyGroup.add(pompomMesh);
    this.accessoryGroup.add(partyGroup);
    this.accessories.partyHat = partyGroup;

    // Set initial visible accessory
    this.setAccessory('bowtie');
  }

  setAccessory(accessoryId) {
    Object.keys(this.accessories).forEach(key => {
      if (this.accessories[key]) {
        this.accessories[key].visible = false;
      }
    });

    if (accessoryId === 'bowtie' && this.accessories.bowtie) this.accessories.bowtie.visible = true;
    if (accessoryId === 'crown' && this.accessories.crown) this.accessories.crown.visible = true;
    if (accessoryId === 'flower' && this.accessories.flower) this.accessories.flower.visible = true;
    if (accessoryId === 'glasses' && this.accessories.glasses) this.accessories.glasses.visible = true;
    if (accessoryId === 'party-hat' && this.accessories.partyHat) this.accessories.partyHat.visible = true;
  }

  dispose() {
    if (this.root && this.scene) {
      this.scene.remove(this.root);
    }
  }
}
