/**
 * Nasav Global — Interactive 3D Isometric Malaysian City Neighborhood Diorama
 * Emons-inspired full-canvas scroll-glide experience:
 *   - True Orthographic Isometric Camera glides across a miniature Malaysian neighborhood
 *   - Paved city avenue, crosswalks, tropical trees, pocket park & cruising Nasav sedan car
 *   - 5 distinct cutaway miniature homes, each with animated chibi maids inside:
 *       01. Kitchen Villa       (3 maids cooking, chopping & washing in a realistic kitchen)
 *       02. Terrace Residence   (2 maids sweeping & tidying a cozy living room)
 *       03. Laundry Courtyard   (maid folding & washing beside spinning washer & drying rack)
 *       04. Family Nursery Home (infant maid rocking sleeping baby in cradle + nanny & toddler)
 *       05. Garden Bungalow     (caregiver serving warm tea & medicine to elderly grandparent)
 *
 * Automatically upgrades to `assets/models/nasav-home.glb` when exported from Blender.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const BLENDER_MODEL_URL = 'assets/models/nasav-home.glb';

// True classic orthographic isometric angle (45° azimuth, ~35.26° elevation)
const ISO_OFFSET = new THREE.Vector3(34, 30.5, 34);

const ZONES = {
  overview: {
    id: 'overview',
    label: 'City View',
    tag: 'JTK & Immigration Licensed Agency',
    title: 'Nasav Global — trusted helpers across Malaysian homes',
    desc: 'Scroll to glide across our miniature neighborhood and look inside each home — vetted Indonesian & Filipino helpers for cooking, cleaning, laundry, childcare & elderly care.',
    badges: ['✓ JTKSM Licensed', '✓ Nasav Uniformed Team', '✓ Full Permit & FOMEMA'],
    secondaryLabel: 'Services overview',
    ctaLabel: 'Hire a maid now',
    whatsappText: 'Hello Nasav Global, I am interested in hiring a domestic helper for my home.',
    serviceHref: 'services.html',
    scrollStop: 0.0,
    zoom: 1.0,
    target: new THREE.Vector3(-2.6, 0.2, 0.8)
  },
  kitchen: {
    id: 'kitchen',
    icon: '🍳',
    label: 'Kitchen & Cooking',
    tag: '01 • Culinary Villa',
    title: 'Kitchen & Home Cooking',
    desc: 'Inside this home, 3 trained helpers manage daily Malaysian home cooking, fresh ingredient prep, baby & senior nutrition, dishwashing, and spotless kitchen hygiene.',
    badges: ['Malaysian Home Cooking', 'Fresh Meal Prep', 'Spotless Kitchen'],
    secondaryLabel: 'Kitchen details',
    ctaLabel: 'Hire a Kitchen Helper',
    color: '#F97316',
    whatsappText: 'Hello Nasav Global, I am interested in hiring a domestic helper skilled in cooking and kitchen management.',
    serviceHref: 'services.html#housekeeping',
    pinPos: new THREE.Vector3(0.0, 4.35, -6.4),
    ringPos: new THREE.Vector3(0.0, 0.14, -6.2),
    scrollStop: 0.20,
    zoom: 2.38,
    target: new THREE.Vector3(-1.2, 0.9, -6.0)
  },
  cleaning: {
    id: 'cleaning',
    icon: '🧹',
    label: 'House Cleaning',
    tag: '02 • Terrace Residence',
    title: 'General Housekeeping & Deep Cleaning',
    desc: 'Daily sweeping, mopping, dusting, cushion tidying, and surface sanitization to keep every living space in your Malaysian home fresh and welcoming.',
    badges: ['Floor & Surface Care', 'Daily Tidying', 'Sanitization'],
    secondaryLabel: 'Housekeeping details',
    ctaLabel: 'Hire a Cleaning Maid',
    color: '#3B82F6',
    whatsappText: 'Hello Nasav Global, I am interested in hiring a domestic helper for house cleaning and housekeeping.',
    serviceHref: 'services.html#housekeeping',
    pinPos: new THREE.Vector3(-8.8, 4.1, 6.4),
    ringPos: new THREE.Vector3(-8.8, 0.14, 6.5),
    scrollStop: 0.40,
    zoom: 2.35,
    target: new THREE.Vector3(-9.9, 0.85, 6.7)
  },
  laundry: {
    id: 'laundry',
    icon: '🧺',
    label: 'Laundry & Ironing',
    tag: '03 • Courtyard Laundry Home',
    title: 'Laundry, Folding & Wardrobe Upkeep',
    desc: 'Careful sorting, washing, sun-drying, crisp ironing, and neat wardrobe organization handled consistently for busy Malaysian households.',
    badges: ['Wash & Dry', 'Crisp Ironing', 'Neat Folding'],
    secondaryLabel: 'Laundry details',
    ctaLabel: 'Hire a Laundry Helper',
    color: '#14B8A6',
    whatsappText: 'Hello Nasav Global, I am looking for a helper experienced in laundry, ironing, and housekeeping.',
    serviceHref: 'services.html#housekeeping',
    pinPos: new THREE.Vector3(-11.4, 4.1, -6.3),
    ringPos: new THREE.Vector3(-11.4, 0.14, -6.2),
    scrollStop: 0.60,
    zoom: 2.42,
    target: new THREE.Vector3(-12.5, 0.85, -6.0)
  },
  childcare: {
    id: 'childcare',
    icon: '🧸',
    label: 'Childcare',
    tag: '04 • Family Nursery Home',
    title: 'Patient Nannies & Childcare Helpers',
    desc: 'Warm, attentive helpers trained in newborn cradle rocking, infant feeding routines, diaper care, safe educational play, and bedtime supervision.',
    badges: ['Newborn Cradle Care', 'Guided Play', 'Safety Trained'],
    secondaryLabel: 'Childcare details',
    ctaLabel: 'Hire a Childcare Nanny',
    color: '#F59E0B',
    whatsappText: 'Hello Nasav Global, I would like to inquire about a helper trained in infant and childcare.',
    serviceHref: 'services.html#childcare',
    pinPos: new THREE.Vector3(11.4, 4.1, -6.3),
    ringPos: new THREE.Vector3(11.4, 0.14, -6.2),
    scrollStop: 0.78,
    zoom: 2.35,
    target: new THREE.Vector3(10.2, 0.85, -6.0)
  },
  elderly: {
    id: 'elderly',
    icon: '💛',
    label: 'Elderly Care',
    tag: '05 • Heritage Garden Bungalow',
    title: 'Compassionate Elderly & Senior Care',
    desc: 'Gentle mobility assistance, timely medication reminders, nutritious warm meals, and patient daily companionship for your senior loved ones.',
    badges: ['Mobility Support', 'Medication Reminders', 'Companionship'],
    secondaryLabel: 'Elderly care details',
    ctaLabel: 'Hire an Elderly Caregiver',
    color: '#EC4899',
    whatsappText: 'Hello Nasav Global, I am interested in hiring a compassionate caregiver for elderly care.',
    serviceHref: 'services.html#elderly',
    pinPos: new THREE.Vector3(8.8, 4.1, 6.4),
    ringPos: new THREE.Vector3(8.8, 0.14, 6.5),
    scrollStop: 0.96,
    zoom: 2.35,
    target: new THREE.Vector3(7.6, 0.85, 6.7)
  }
};

const GLIDE_SEQUENCE = ['overview', 'kitchen', 'cleaning', 'laundry', 'childcare', 'elderly'];

function clayMat(color, roughness = 0.82, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

// Procedural tile texture for home interiors
function createHomeTileTexture(baseA = '#FAF6F0', baseB = '#EFE6DA', checker = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseA;
  ctx.fillRect(0, 0, 256, 256);

  const step = 32;
  for (let x = 0; x < 256; x += step) {
    for (let y = 0; y < 256; y += step) {
      if (checker && ((x / step + y / step) % 2 === 1)) {
        ctx.fillStyle = baseB;
        ctx.fillRect(x, y, step, step);
      }
      ctx.strokeStyle = 'rgba(120, 110, 96, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, step, step);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Subway tile backsplash texture for Kitchen Villa
function createSubwayTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FAFAF9';
  ctx.fillRect(0, 0, 512, 256);
  const tileW = 64;
  const tileH = 32;
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 256 / tileH; row++) {
    const y = row * tileH;
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let x = -tileW; x < 512 + tileW; x += tileW) {
      ctx.fillStyle = (row + Math.floor(x / tileW)) % 3 === 0 ? '#FFFFFF' : '#F5F5F4';
      ctx.fillRect(x + offset + 1, y + 1, tileW - 2, tileH - 2);
      ctx.strokeRect(x + offset, y, tileW, tileH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Painted chibi face texture (supports glasses + peaceful sleeping eyes for baby!)
function createFaceTexture({ skin = '#F2C5A2', glasses = false, smile = true, blush = true, sleeping = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  if (blush) {
    ctx.fillStyle = 'rgba(244, 114, 134, 0.36)';
    ctx.beginPath();
    ctx.ellipse(86, 144, 19, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(170, 144, 19, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (sleeping) {
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(98, 122, 13, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(158, 122, 13, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1E1B2E';
    ctx.beginPath();
    ctx.arc(98, 122, 10, 0, Math.PI * 2);
    ctx.arc(158, 122, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(95, 118, 3.3, 0, Math.PI * 2);
    ctx.arc(155, 118, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (glasses) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(98, 122, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(158, 122, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(118, 122);
    ctx.lineTo(138, 122);
    ctx.stroke();
  }

  if (smile) {
    ctx.strokeStyle = '#7C3A33';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 142, sleeping ? 10 : 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BRAND_BLUE = '#1D4ED8';
let brandShirtTexture = null;

// Royal blue Nasav Global branded T-shirt texture (logo printed on the chest)
function getBrandShirtTexture() {
  if (brandShirtTexture) return brandShirtTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BRAND_BLUE;
  ctx.fillRect(0, 0, 512, 256);

  // White collar trim
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 12);

  // Chest logo drawn at u = 0.5, then the torso is rotated so it faces forward
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(256, 78, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BRAND_BLUE;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 256, 80);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('NASAV', 256, 145);
  ctx.fillStyle = '#BFDBFE';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('GLOBAL', 256, 186);

  brandShirtTexture = new THREE.CanvasTexture(canvas);
  brandShirtTexture.colorSpace = THREE.SRGBColorSpace;
  return brandShirtTexture;
}

function createChibiCharacter({
  skin = '#F0C09B',
  hairColor = '#261C18',
  hairStyle = 'bun',
  headscarfColor = '#FFFBEB',
  shirtColor = '#3B82F6',
  pantsColor = '#1E293B',
  apronColor = '#FFFFFF',
  hasApron = true,
  glasses = false,
  scale = 1,
  seated = false,
  branded = false
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const finalShirt = branded ? BRAND_BLUE : shirtColor;
  const showApron = hasApron && !branded;

  const skinMat = clayMat(skin, 0.78);
  const hairMat = clayMat(hairColor, 0.85);
  const shirtMat = clayMat(finalShirt, 0.82);
  const pantsMat = clayMat(branded ? '#1E293B' : pantsColor, 0.86);
  const shoeMat = clayMat('#334155', 0.85);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = seated ? 0.34 : 0.48;
  root.add(bodyPivot);

  const torsoMat = branded
    ? new THREE.MeshStandardMaterial({ map: getBrandShirtTexture(), roughness: 0.82, metalness: 0.02 })
    : shirtMat;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.56, 16), torsoMat);
  torso.position.y = 0.28;
  if (branded) torso.rotation.y = Math.PI;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  if (showApron) {
    const apronMat = clayMat(apronColor, 0.85);
    const apronFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.252, 0.322, 0.44, 14, 1, false, -0.75, 1.5),
      apronMat
    );
    apronFront.position.y = 0.22;
    apronFront.castShadow = true;
    bodyPivot.add(apronFront);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.03, 8, 18), apronMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.31;
    bodyPivot.add(belt);
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.84;
  bodyPivot.add(headGroup);

  const faceTex = createFaceTexture({ skin, glasses });
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 20, 16),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.75, metalness: 0.02 })
  );
  head.rotation.y = -Math.PI / 2;
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  if (hairStyle === 'bun' || hairStyle === 'ponytail') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.375, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    cap.rotation.x = -0.22;
    cap.castShadow = true;
    headGroup.add(cap);

    const bangL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hairMat);
    bangL.position.set(-0.24, 0.16, 0.24);
    headGroup.add(bangL);

    const bangR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hairMat);
    bangR.position.set(0.24, 0.16, 0.24);
    headGroup.add(bangR);

    if (hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), hairMat);
      bun.position.set(0, 0.24, -0.32);
      bun.castShadow = true;
      headGroup.add(bun);

      const scrunchie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 14), clayMat('#F59E0B', 0.7));
      scrunchie.position.set(0, 0.22, -0.26);
      scrunchie.rotation.x = 0.7;
      headGroup.add(scrunchie);
    } else {
      const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 6, 10), hairMat);
      pony.position.set(0, 0.08, -0.37);
      pony.rotation.x = 0.5;
      pony.castShadow = true;
      headGroup.add(pony);
    }
  } else if (hairStyle === 'headscarf') {
    const scarfMat = clayMat(headscarfColor, 0.85);
    const wrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.382, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
      scarfMat
    );
    wrap.rotation.x = -0.28;
    wrap.castShadow = true;
    headGroup.add(wrap);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), scarfMat);
    knot.position.set(0, 0.14, -0.36);
    headGroup.add(knot);
  } else if (hairStyle === 'toddler') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.372, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      hairMat
    );
    cap.rotation.x = -0.15;
    headGroup.add(cap);

    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 10), hairMat);
    tuft.position.set(0, 0.41, 0.05);
    tuft.rotation.z = -0.25;
    headGroup.add(tuft);
  } else if (hairStyle === 'elderly') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.372, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    cap.rotation.x = -0.26;
    headGroup.add(cap);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), hairMat);
    bun.position.set(0, 0.16, -0.33);
    headGroup.add(bun);
  }

  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.31, 0.48, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 6, 10), shirtMat);
    sleeve.position.y = -0.1;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
    hand.position.y = -0.24;
    hand.castShadow = true;
    pivot.add(hand);

    bodyPivot.add(pivot);
    return pivot;
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, seated ? 0.12 : 0.02, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 6, 10), pantsMat);
    leg.position.y = -0.18;
    leg.castShadow = true;
    pivot.add(leg);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), shoeMat);
    shoe.scale.set(1, 0.65, 1.3);
    shoe.position.set(0, -0.34, 0.04);
    shoe.castShadow = true;
    pivot.add(shoe);

    if (seated) pivot.rotation.x = -Math.PI * 0.46;
    bodyPivot.add(pivot);
    return pivot;
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return { root, bodyPivot, headGroup, leftArm, rightArm, leftLeg, rightLeg };
}

/**
 * Helper: Builds a cute Malaysian tropical street tree
 */
function createTree(x, z, scale = 1.0, foliageColor = '#22C55E') {
  const tree = new THREE.Group();
  tree.position.set(x, 0.05, z);
  tree.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 8), clayMat('#8C5A3C', 0.9));
  trunk.position.y = 0.68;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(0.82, 12, 10), clayMat(foliageColor, 0.85));
  canopy1.position.set(0, 1.65, 0);
  canopy1.scale.set(1.1, 0.9, 1.1);
  canopy1.castShadow = true;
  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), clayMat('#16A34A', 0.86));
  canopy2.position.set(0.42, 1.45, 0.22);
  canopy2.castShadow = true;
  const canopy3 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), clayMat('#4ADE80', 0.86));
  canopy3.position.set(-0.36, 1.88, -0.18);
  canopy3.castShadow = true;
  tree.add(canopy1, canopy2, canopy3);
  return tree;
}

/**
 * Helper: Builds a miniature city streetlamp (glows warmly in Evening Mode!)
 */
function createStreetLamp(x, z, streetLightMaterials) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0.05, z);
  const poleMat = clayMat('#475569', 0.45, 0.4);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.75, 8), poleMat);
  pole.position.y = 1.38;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), poleMat);
  arm.position.set(0.24, 2.7, 0);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#FEF9C3',
    emissive: '#FBBF24',
    emissiveIntensity: 0.25,
    roughness: 0.3
  });
  streetLightMaterials.push(bulbMat);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bulbMat);
  bulb.position.set(0.46, 2.6, 0);
  lamp.add(pole, arm, bulb);
  return lamp;
}

/**
 * Helper: Builds a distinct standalone Malaysian cutaway home plot
 * (grass yard, stone stepping walkway, low hedge, cutaway walls + partial tiled roof overhang)
 */
function createCutawayHouseShell({
  x,
  z,
  w,
  d,
  wallHeight = 3.15,
  wallColor = '#FFF8EE',
  roofColor = '#C2410C',
  floorTex,
  doorSide = 'front' // 'front' | 'back'
}) {
  const house = new THREE.Group();
  house.position.set(x, 0.05, z);

  // Green residential lawn plot slightly larger than the house footprint
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.5, 0.14, d + 1.5),
    clayMat('#A7D79B', 0.92)
  );
  lawn.position.y = 0.04;
  lawn.receiveShadow = true;
  house.add(lawn);

  // Subtle concrete foundation plinth
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.24, 0.22, d + 0.24),
    clayMat('#CBD5E1', 0.82)
  );
  foundation.position.y = 0.14;
  foundation.receiveShadow = true;
  foundation.castShadow = true;
  house.add(foundation);

  // Interior tiled floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.08, d),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.03 })
  );
  floor.position.y = 0.26;
  floor.receiveShadow = true;
  house.add(floor);

  // Two Cutaway Back Walls (Back -Z and Left -X) so interior maids are 100% visible!
  const wallMat = clayMat(wallColor, 0.86);
  const trimMat = clayMat('#B9845B', 0.8);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, wallHeight, 0.24), wallMat);
  backWall.position.set(0, 0.26 + wallHeight / 2, -d / 2 - 0.06);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  house.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallHeight, d + 0.24), wallMat);
  leftWall.position.set(-w / 2 - 0.06, 0.26 + wallHeight / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  house.add(leftWall);

  // Low front architectural border lip (helps each house read crisply as a miniature home)
  const frontCurb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.18, 0.14), wallMat);
  frontCurb.position.set(0, 0.34, d / 2 + 0.02);
  frontCurb.receiveShadow = true;
  house.add(frontCurb);

  // Signature Cutaway Sloped Malaysian Tiled Roof Overhang along the 2 back walls!
  // Makes every building immediately recognizable as a house from City View without blocking interiors!
  const roofMat = clayMat(roofColor, 0.74);
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.22, 1.35), roofMat);
  roofBack.position.set(0.08, 0.26 + wallHeight + 0.14, -d / 2 - 0.18);
  roofBack.rotation.x = -0.22;
  roofBack.castShadow = true;
  house.add(roofBack);

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, d + 0.85), roofMat);
  roofLeft.position.set(-w / 2 - 0.18, 0.26 + wallHeight + 0.14, 0.08);
  roofLeft.rotation.z = 0.22;
  roofLeft.castShadow = true;
  house.add(roofLeft);

  // Warm wooden skirting baseboards inside
  const skB = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.06), trimMat);
  skB.position.set(0, 0.36, -d / 2 + 0.06);
  const skL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, d), trimMat);
  skL.position.set(-w / 2 + 0.06, 0.36, 0);
  house.add(skB, skL);

  // Front garden stepping stones leading out toward the city sidewalk
  const stepDir = doorSide === 'front' ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.42), clayMat('#E2E8F0', 0.88));
    stone.position.set(0, 0.12, stepDir * (d / 2 + 0.42 + i * 0.52));
    stone.receiveShadow = true;
    house.add(stone);
  }

  // Cute garden hedge bushes with colorful Malaysian hibiscus flowers + residential mailbox
  [-w / 2 - 0.2, w / 2 + 0.2].forEach((bx, bIdx) => {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), clayMat('#16A34A', 0.88));
    bush.scale.set(1.2, 0.78, 1.1);
    bush.position.set(bx, 0.28, stepDir * (d / 2 + 0.48));
    bush.castShadow = true;
    house.add(bush);

    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 6),
      clayMat(bIdx === 0 ? '#FB7185' : '#FBBF24', 0.75)
    );
    bloom.position.set(bx + (bIdx === 0 ? 0.14 : -0.14), 0.46, stepDir * (d / 2 + 0.56));
    house.add(bloom);
  });

  // Cute neighborhood postbox beside each home's front path
  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 6), clayMat('#475569'));
  mbPost.position.set(0.85, 0.36, stepDir * (d / 2 + 0.52));
  const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.18), clayMat(roofColor, 0.6));
  mbBox.position.set(0.85, 0.72, stepDir * (d / 2 + 0.52));
  mbBox.castShadow = true;
  house.add(mbPost, mbBox);

  // Interior content container sitting cleanly on floor surface (y = 0.3)
  const interior = new THREE.Group();
  interior.position.y = 0.3;
  house.add(interior);

  return { house, interior };
}

/**
 * Builds the Full Isometric Malaysian City Neighborhood with 5 Cutaway Homes
 */
function buildMalaysianCityNeighborhood(scene, clickableZones) {
  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  const animatedItems = [];
  const streetLightMaterials = [];
  const indoorLights = [];

  // ---------------------------------------------------------------------------
  // 1. City Neighborhood Plinth, Studio Shadow Plane, Roads & Sidewalks
  // ---------------------------------------------------------------------------
  const cityBase = new THREE.Mesh(
    new THREE.BoxGeometry(33.6, 0.8, 22.8),
    clayMat('#D8DCE3', 0.88)
  );
  cityBase.position.y = -0.4;
  cityBase.receiveShadow = true;
  cityBase.castShadow = true;
  cityGroup.add(cityBase);

  // Soft architectural studio shadow-catcher beneath entire city block
  const studioShadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.ShadowMaterial({ opacity: 0.13 })
  );
  studioShadowPlane.rotation.x = -Math.PI / 2;
  studioShadowPlane.position.y = -0.82;
  studioShadowPlane.receiveShadow = true;
  cityGroup.add(studioShadowPlane);

  // Neighborhood grass ground layer
  const grassBed = new THREE.Mesh(
    new THREE.BoxGeometry(32.8, 0.1, 22.0),
    clayMat('#CBE7BC', 0.94)
  );
  grassBed.position.y = 0.02;
  grassBed.receiveShadow = true;
  cityGroup.add(grassBed);

  // Main City Avenue (horizontal along X at z = +0.55)
  const roadMat = clayMat('#475569', 0.86);
  const sidewalkMat = clayMat('#E2E8F0', 0.85);
  const stripeMat = clayMat('#F8FAFC', 0.7);

  const mainSidewalk = new THREE.Mesh(new THREE.BoxGeometry(32.8, 0.12, 4.35), sidewalkMat);
  mainSidewalk.position.set(0, 0.05, 0.55);
  mainSidewalk.receiveShadow = true;
  cityGroup.add(mainSidewalk);

  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(32.8, 0.14, 3.15), roadMat);
  mainRoad.position.set(0, 0.055, 0.55);
  mainRoad.receiveShadow = true;
  cityGroup.add(mainRoad);

  // Dashed lane markings along Main Avenue
  for (let rx = -15.0; rx <= 15.0; rx += 2.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.12), stripeMat);
    dash.position.set(rx, 0.13, 0.55);
    cityGroup.add(dash);
  }

  // Two North Side Streets separating Laundry | Kitchen | Childcare (x = -6.0 and x = +6.0)
  [-6.0, 6.0].forEach((sx) => {
    const sideWalk = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 10.6), sidewalkMat);
    sideWalk.position.set(sx, 0.05, -5.6);
    sideWalk.receiveShadow = true;
    const sideRoad = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 10.6), roadMat);
    sideRoad.position.set(sx, 0.055, -5.6);
    sideRoad.receiveShadow = true;
    cityGroup.add(sideWalk, sideRoad);

    // Zebra Crosswalk across side street intersection
    for (let cx = -0.68; cx <= 0.68; cx += 0.34) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.85), stripeMat);
      cw.position.set(sx + cx, 0.132, -1.42);
      cityGroup.add(cw);
    }
  });

  // Central Malaysian Neighborhood Pocket Park (x: 0, z: +6.4) between Cleaning & Elderly Homes
  const parkGroup = new THREE.Group();
  parkGroup.position.set(0, 0.08, 6.4);
  const parkPlaza = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.85, 0.09, 28), clayMat('#F1F5F9', 0.86));
  parkPlaza.receiveShadow = true;
  const parkLawn = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.12, 24), clayMat('#86EFAC', 0.92));
  parkLawn.receiveShadow = true;
  parkGroup.add(parkPlaza, parkLawn);

  // Cute wooden park bench
  const bench = new THREE.Group();
  bench.position.set(-0.9, 0.06, 1.35);
  bench.rotation.y = 0.25;
  const bSeat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.42), clayMat('#B9845B'));
  bSeat.position.y = 0.36;
  bSeat.castShadow = true;
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 0.08), clayMat('#B9845B'));
  bBack.position.set(0, 0.58, -0.18);
  bBack.castShadow = true;
  bench.add(bSeat, bBack);
  parkGroup.add(bench);

  // Iconic Nasav Global Blue Neighborhood Signpost in the Central Park!
  const signPost = new THREE.Group();
  signPost.position.set(0, 0.08, -0.15);
  const sPillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.65, 8), clayMat('#334155'));
  sPillarL.position.set(-0.85, 0.82, 0);
  const sPillarR = sPillarL.clone();
  sPillarR.position.x = 0.85;
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 192;
  const sCtx = signCanvas.getContext('2d');
  sCtx.fillStyle = '#1E3A8A';
  sCtx.fillRect(0, 0, 512, 192);
  sCtx.strokeStyle = '#60A5FA';
  sCtx.lineWidth = 10;
  sCtx.strokeRect(10, 10, 492, 172);
  sCtx.fillStyle = '#FFFFFF';
  sCtx.font = 'bold 54px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('NASAV GLOBAL', 256, 92);
  sCtx.fillStyle = '#93C5FD';
  sCtx.font = '600 28px sans-serif';
  sCtx.fillText('TRUSTED HOME HELPERS', 256, 144);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.82, 0.14),
    [
      clayMat('#1E3A8A'),
      clayMat('#1E3A8A'),
      clayMat('#1E3A8A'),
      clayMat('#1E3A8A'),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
      clayMat('#1E3A8A')
    ]
  );
  signBoard.position.y = 1.48;
  signBoard.castShadow = true;
  signPost.add(sPillarL, sPillarR, signBoard);
  parkGroup.add(signPost);
  cityGroup.add(parkGroup);

  // Tropical trees & streetlamps lining the Malaysian residential avenue
  [
    [-15.2, -1.6, 1.05, '#22C55E'],
    [-7.3, -1.5, 0.92, '#16A34A'],
    [4.6, -1.5, 0.95, '#22C55E'],
    [15.2, -1.6, 1.08, '#16A34A'],
    [-14.8, 3.1, 1.0, '#22C55E'],
    [-2.7, 4.5, 0.96, '#15803D'],
    [2.7, 4.5, 0.92, '#22C55E'],
    [14.8, 3.1, 1.04, '#16A34A'],
    [-2.4, 8.6, 0.88, '#22C55E'],
    [2.4, 8.6, 0.9, '#16A34A']
  ].forEach(([tx, tz, sc, col]) => cityGroup.add(createTree(tx, tz, sc, col)));

  [
    [-12.5, -1.4],
    [-4.3, -1.4],
    [4.3, -1.4],
    [12.5, -1.4],
    [-4.2, 2.55],
    [4.2, 2.55]
  ].forEach(([lx, lz]) => cityGroup.add(createStreetLamp(lx, lz, streetLightMaterials)));

  // Sleek Animated Nasav Global Blue Sedan Car cruising along Main Avenue!
  const car = new THREE.Group();
  car.position.set(-12, 0.14, 1.15);

  const carPaintMat = clayMat('#2563EB', 0.32, 0.14);
  const carTrimMat = clayMat('#1E293B', 0.72, 0.08);
  const carGlassMat = clayMat('#93C5FD', 0.16, 0.22);
  const carAlloyMat = clayMat('#E2E8F0', 0.35, 0.45);

  // Sculpted 3-box sedan profile (sloped hood, angled windshields, curved roof & rear trunk)
  const carProfile = new THREE.Shape();
  carProfile.moveTo(-0.96, 0.20);
  carProfile.lineTo(0.96, 0.20);
  carProfile.quadraticCurveTo(1.04, 0.21, 1.04, 0.30);
  carProfile.lineTo(1.03, 0.43);
  carProfile.quadraticCurveTo(1.01, 0.49, 0.93, 0.51);
  carProfile.lineTo(0.42, 0.56); // sloped front hood
  carProfile.lineTo(0.13, 0.84); // angled front A-pillar / windshield
  carProfile.quadraticCurveTo(-0.12, 0.87, -0.37, 0.84); // sleek curved sedan roof
  carProfile.lineTo(-0.68, 0.57); // angled rear C-pillar / back glass
  carProfile.lineTo(-0.96, 0.54); // rear trunk deck
  carProfile.quadraticCurveTo(-1.03, 0.52, -1.03, 0.44);
  carProfile.lineTo(-1.03, 0.28);
  carProfile.quadraticCurveTo(-1.03, 0.20, -0.96, 0.20);

  const carBodyGeo = new THREE.ExtrudeGeometry(carProfile, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 12
  });
  carBodyGeo.translate(0, 0, -0.42);
  const carBody = new THREE.Mesh(carBodyGeo, carPaintMat);
  carBody.castShadow = true;
  carBody.receiveShadow = true;
  car.add(carBody);

  // Side cabin windows (flush along left & right doors outside ±0.48 body walls) + B-pillar divider
  const sideWinShape = new THREE.Shape();
  sideWinShape.moveTo(0.35, 0.58);
  sideWinShape.lineTo(0.11, 0.80);
  sideWinShape.quadraticCurveTo(-0.12, 0.825, -0.35, 0.80);
  sideWinShape.lineTo(-0.59, 0.59);
  sideWinShape.closePath();

  const sideWinGeo = new THREE.ExtrudeGeometry(sideWinShape, {
    depth: 0.972,
    bevelEnabled: false,
    curveSegments: 8
  });
  sideWinGeo.translate(0, 0, -0.486);
  const sideWindows = new THREE.Mesh(sideWinGeo, carGlassMat);
  car.add(sideWindows);

  const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.225, 0.98), carTrimMat);
  bPillar.position.set(-0.12, 0.695, 0);
  car.add(bPillar);

  // Sloped front windshield & sloped rear window (offset past 0.04 body bevel)
  const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.74), carGlassMat);
  frontWindshield.position.set(0.308, 0.734, 0);
  frontWindshield.rotation.z = Math.atan2(-0.28, 0.29);

  const rearWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.72), carGlassMat);
  rearWindshield.position.set(-0.556, 0.74, 0);
  rearWindshield.rotation.z = Math.atan2(0.27, 0.31);
  car.add(frontWindshield, rearWindshield);

  // Lower bumpers, front grille & license plates (offset past ±1.07 beveled ends)
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.88), carTrimMat);
  frontBumper.position.set(1.055, 0.25, 0);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.88), carTrimMat);
  rearBumper.position.set(-1.05, 0.25, 0);
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 0.44), carTrimMat);
  frontGrille.position.set(1.065, 0.35, 0);
  const plateMat = clayMat('#F8FAFC', 0.5);
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.065, 0.22), plateMat);
  frontPlate.position.set(1.078, 0.255, 0);
  car.add(frontBumper, rearBumper, frontGrille, frontPlate);

  // Side mirrors & door handles
  [-1, 1].forEach((side) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.10), carPaintMat);
    mirror.position.set(0.30, 0.59, side * 0.52);
    car.add(mirror);

    [0.05, -0.28].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.025), carAlloyMat);
      handle.position.set(hx, 0.47, side * 0.492);
      car.add(handle);
    });
  });

  // Glowing headlights & red taillights
  const headLightMat = new THREE.MeshStandardMaterial({ color: '#FEF08A', emissive: '#FACC15', emissiveIntensity: 0.95 });
  const tailLightMat = new THREE.MeshStandardMaterial({ color: '#FCA5A5', emissive: '#EF4444', emissiveIntensity: 0.85 });
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.095, 0.19), headLightMat);
  hlL.position.set(1.06, 0.425, -0.31);
  const hlR = hlL.clone();
  hlR.position.z = 0.31;
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.20), tailLightMat);
  tlL.position.set(-1.055, 0.445, -0.31);
  const tlR = tlL.clone();
  tlR.position.z = 0.31;
  car.add(hlL, hlR, tlL, tlR);

  // 4 Sedan wheels with dark tires + alloy rims
  const carWheels = [];
  [[-0.60, -0.46], [0.60, -0.46], [-0.60, 0.46], [0.60, 0.46]].forEach(([wx, wz]) => {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, 0.21, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 18), carTrimMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.17, 12), carAlloyMat);
    rim.rotation.x = Math.PI / 2;

    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.175), carTrimMat);
    wheelPivot.add(tire, rim, hub);
    car.add(wheelPivot);
    carWheels.push(wheelPivot);
  });
  cityGroup.add(car);

  // Cute Walking Helper strolling along the Main Avenue sidewalk toward a home!
  const streetMaid = createChibiCharacter({
    skin: '#F0C09B',
    hairColor: '#231712',
    hairStyle: 'bun',
    branded: true,
    pantsColor: '#1E293B',
    apronColor: '#FFFFFF',
    scale: 0.92
  });
  streetMaid.root.position.set(-2.5, 0.12, 2.48);
  streetMaid.root.rotation.y = Math.PI / 2;
  cityGroup.add(streetMaid.root);
  // Little welcome tote bag in her hand
  const tote = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.16), clayMat('#F59E0B', 0.8));
  tote.position.set(0.36, 0.45, 0.08);
  streetMaid.root.add(tote);

  animatedItems.push((t) => {
    // Nasav Car cruises smoothly along the city avenue & loops back cleanly
    const vCycle = ((t * 1.9 + 14) % 34) - 17;
    car.position.x = vCycle;
    car.position.y = 0.14 + Math.abs(Math.sin(t * 14)) * 0.008;
    const wheelAngle = -vCycle / 0.21;
    for (let wi = 0; wi < carWheels.length; wi++) {
      carWheels[wi].rotation.z = wheelAngle;
    }

    // Street maid walks happily along the sidewalk!
    const walkX = Math.sin(t * 0.45) * 3.8;
    const walkingRight = Math.cos(t * 0.45) >= 0;
    streetMaid.root.position.x = walkX;
    streetMaid.root.rotation.y = walkingRight ? Math.PI / 2 : -Math.PI / 2;
    streetMaid.leftLeg.rotation.x = Math.sin(t * 6.5) * 0.45;
    streetMaid.rightLeg.rotation.x = -Math.sin(t * 6.5) * 0.45;
    streetMaid.leftArm.rotation.x = -Math.sin(t * 6.5) * 0.35;
    streetMaid.rightArm.rotation.x = Math.sin(t * 6.5) * 0.35;
    streetMaid.bodyPivot.position.y = 0.48 + Math.abs(Math.sin(t * 6.5)) * 0.04;
  });

  // ---------------------------------------------------------------------------
  // Nasav-Branded Street Helpers: walking along the sidewalks & sweeping the neighborhood
  // ---------------------------------------------------------------------------
  function makeBroom() {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.35, 8), clayMat('#D99B58', 0.75));
    stick.position.y = 0.32;
    stick.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.12), clayMat('#F59E0B', 0.9));
    head.position.y = -0.34;
    head.castShadow = true;
    g.add(stick, head);
    g.position.set(0.18, 0.56, 0.42);
    g.rotation.x = 0.25;
    return g;
  }

  function animateWalkCycle(ch, t, speed = 6.5) {
    const s = Math.sin(t * speed);
    ch.leftLeg.rotation.x = s * 0.45;
    ch.rightLeg.rotation.x = -s * 0.45;
    ch.leftArm.rotation.x = -s * 0.35;
    ch.rightArm.rotation.x = s * 0.35;
    ch.bodyPivot.position.y = 0.48 + Math.abs(s) * 0.04;
  }

  const streetWalkers = [];
  function addStreetWalker({ axis, fixed, from, to, y = 0.12, speed, phase = 0, opts = {}, prop = null, armsForward = false }) {
    const ch = createChibiCharacter({ branded: true, scale: 0.92, ...opts });
    if (prop) ch.root.add(prop);
    cityGroup.add(ch.root);
    streetWalkers.push({ ch, axis, fixed, from, to, y, speed, phase, armsForward });
    return ch;
  }

  // Grocery bag prop
  const groceryBag = new THREE.Group();
  const gbBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.18), clayMat('#FDE68A', 0.85));
  const gbVeg = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), clayMat('#22C55E', 0.8));
  gbVeg.position.y = 0.18;
  groceryBag.add(gbBody, gbVeg);
  groceryBag.position.set(0.38, 0.42, 0.06);

  // Shopping tote prop
  const shopTote = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.16), clayMat('#F472B6', 0.85));
  shopTote.position.set(-0.38, 0.42, 0.06);

  // Baby stroller prop (pushed by a nanny)
  const stroller = new THREE.Group();
  const sBasket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.6), clayMat('#FBCFE8', 0.85));
  sBasket.position.y = 0.5;
  sBasket.castShadow = true;
  const sCanopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    clayMat('#EC4899', 0.8)
  );
  sCanopy.position.set(0, 0.62, 0.15);
  sCanopy.rotation.x = -0.5;
  const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), clayMat('#334155'));
  sHandle.rotation.z = Math.PI / 2;
  sHandle.position.set(0, 0.82, -0.38);
  stroller.add(sBasket, sCanopy, sHandle);
  [[-0.2, -0.22], [0.2, -0.22], [-0.2, 0.22], [0.2, 0.22]].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), clayMat('#1E293B'));
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, 0.1, wz);
    stroller.add(wh);
  });
  stroller.position.set(0, 0, 0.72);

  // Walker 1: north sidewalk, carrying groceries home
  addStreetWalker({ axis: 'x', fixed: -1.08, from: -6.4, to: 3.6, speed: 0.16, phase: 0.5, opts: { hairStyle: 'ponytail', skin: '#E8B894' }, prop: groceryBag });
  // Walker 2: south sidewalk east, carrying a shopping tote
  addStreetWalker({ axis: 'x', fixed: 2.42, from: 5.2, to: 13.5, speed: 0.18, phase: 2.2, opts: { hairStyle: 'headscarf', headscarfColor: '#DBEAFE', skin: '#F2C5A2' }, prop: shopTote });
  // Walker 3: west side street, heading to the Kitchen Villa & Laundry Home
  addStreetWalker({ axis: 'z', fixed: -4.84, from: -9.8, to: -2.2, speed: 0.22, phase: 1.1, opts: { hairStyle: 'bun', skin: '#ECC09B' } });
  // Walker 4: east side street, nanny pushing a baby stroller
  addStreetWalker({
    axis: 'z',
    fixed: 7.16,
    from: -9.8,
    to: -2.6,
    speed: 0.17,
    phase: 1.6,
    opts: { branded: false, shirtColor: '#EC4899', hairStyle: 'headscarf', headscarfColor: '#FCE7F3', skin: '#F0C09B' },
    prop: stroller,
    armsForward: true
  });

  // Street sweepers in royal blue Nasav uniforms
  const streetSweepers = [];
  const dustMat = new THREE.MeshStandardMaterial({ color: '#E7E5E4', transparent: true, opacity: 0.55, roughness: 1 });
  function addStreetSweeper(x, y, z, baseRot, phase, opts = {}, withLeaves = false) {
    const ch = createChibiCharacter({ branded: true, scale: 0.92, ...opts });
    ch.root.position.set(x, y, z);
    ch.root.rotation.y = baseRot;
    const broom = makeBroom();
    ch.root.add(broom);
    cityGroup.add(ch.root);

    const dust = [];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), dustMat);
      cityGroup.add(p);
      dust.push({ mesh: p, offset: i * 0.35 });
    }

    if (withLeaves) {
      ['#F59E0B', '#EA580C', '#84CC16', '#CA8A04', '#65A30D'].forEach((c, i) => {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), clayMat(c, 0.85));
        leaf.scale.set(1.3, 0.35, 1);
        leaf.position.set(x + Math.sin(baseRot) * 0.85 + (i - 2) * 0.09, y + 0.04, z + Math.cos(baseRot) * 0.85 + (i % 2) * 0.08);
        cityGroup.add(leaf);
      });
    }

    streetSweepers.push({ ch, broom, x, y, z, baseRot, phase, dust });
  }

  addStreetSweeper(-10.5, 0.12, 2.42, Math.PI / 2, 0, { hairStyle: 'bun', skin: '#ECC09B' });
  addStreetSweeper(10.2, 0.12, -1.32, -Math.PI / 2, 1.3, { hairStyle: 'ponytail', skin: '#E8B894' });
  addStreetSweeper(1.2, 0.17, 4.35, 0.6, 2.1, { hairStyle: 'headscarf', headscarfColor: '#DBEAFE', skin: '#F2C5A2' }, true);

  animatedItems.push((t) => {
    streetWalkers.forEach((w, i) => {
      const center = (w.from + w.to) / 2;
      const amp = (w.to - w.from) / 2;
      const a = t * w.speed + w.phase;
      const pos = center + Math.sin(a) * amp;
      const forward = Math.cos(a) >= 0;
      if (w.axis === 'x') {
        w.ch.root.position.set(pos, w.y, w.fixed);
        w.ch.root.rotation.y = forward ? Math.PI / 2 : -Math.PI / 2;
      } else {
        w.ch.root.position.set(w.fixed, w.y, pos);
        w.ch.root.rotation.y = forward ? 0 : Math.PI;
      }
      animateWalkCycle(w.ch, t + i * 0.7);
      if (w.armsForward) {
        w.ch.leftArm.rotation.x = -1.05;
        w.ch.rightArm.rotation.x = -1.05;
      }
    });

    streetSweepers.forEach((s) => {
      const sw = Math.sin(t * 3.4 + s.phase);
      s.ch.root.rotation.y = s.baseRot + sw * 0.3;
      s.ch.root.position.x = s.x + Math.sin(t * 0.6 + s.phase) * 0.3;
      s.ch.bodyPivot.position.y = 0.48 + Math.abs(sw) * 0.05;
      s.ch.rightArm.rotation.x = -0.85 + sw * 0.25;
      s.ch.leftArm.rotation.x = -0.75 - sw * 0.22;
      s.broom.rotation.z = sw * 0.35;
      const r = s.ch.root.rotation.y;
      s.dust.forEach((d) => {
        const c = ((t * 0.9 + d.offset + s.phase) % 1.4) / 1.4;
        d.mesh.position.set(
          s.ch.root.position.x + Math.sin(r) * 0.55 + Math.sin(t * 3 + d.offset) * 0.12,
          s.y + 0.08 + c * 0.4,
          s.z + Math.cos(r) * 0.55
        );
        d.mesh.scale.setScalar(0.5 + c * 1.1);
      });
    });
  });

  function registerHouseHitbox(zoneKey, x, z, w, d) {
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.0, 3.8, d + 1.0),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(x, 1.9, z);
    hit.userData.zoneId = zoneKey;
    cityGroup.add(hit);
    clickableZones.push(hit);
  }

  // ===========================================================================
  // HOUSE 01: CULINARY VILLA — REALISTIC KITCHEN WITH 3 MAIDS (x: 0.0, z: -6.2)
  // ===========================================================================
  const h1 = createCutawayHouseShell({
    x: 0.0,
    z: -6.2,
    w: 7.4,
    d: 5.8,
    wallHeight: 3.35,
    wallColor: '#FFF8EE',
    roofColor: '#C2410C',
    floorTex: createHomeTileTexture('#FAF7F2', '#E8DFD3', true),
    doorSide: 'front'
  });
  cityGroup.add(h1.house);
  registerHouseHitbox('kitchen', 0.0, -6.2, 7.4, 5.8);

  const kIn = h1.interior;
  const cabinetWoodMat = clayMat('#D8B589', 0.74);
  const cabinetDoorMat = clayMat('#E9D5B8', 0.72);
  const marbleMat = clayMat('#F8FAFC', 0.25, 0.08);
  const steelMat = clayMat('#CBD5E1', 0.26, 0.72);
  const darkSteelMat = clayMat('#334155', 0.35, 0.65);
  const chromeMat = clayMat('#E2E8F0', 0.18, 0.88);

  // Subway-tile backsplash along back wall
  const backsplash = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 1.48),
    new THREE.MeshStandardMaterial({ map: createSubwayTileTexture(), roughness: 0.35 })
  );
  backsplash.position.set(0.2, 1.72, -2.76);
  kIn.add(backsplash);

  // Base cabinets + drawer fronts + handles + white marble countertop
  const baseCab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.98, 1.02), cabinetWoodMat);
  baseCab.position.set(0.7, 0.49, -2.26);
  baseCab.castShadow = true;
  baseCab.receiveShadow = true;
  kIn.add(baseCab);

  for (let i = 0; i < 5; i++) {
    const dx = -1.3 + i * 1.0;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.78, 0.05), cabinetDoorMat);
    door.position.set(dx, 0.49, -1.73);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.06), darkSteelMat);
    handle.position.set(dx, 0.76, -1.69);
    kIn.add(door, handle);
  }

  const counterSlab = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 1.1), marbleMat);
  counterSlab.position.set(0.7, 1.02, -2.24);
  counterSlab.castShadow = true;
  counterSlab.receiveShadow = true;
  kIn.add(counterSlab);

  // Upper wall cabinets
  const upL = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.88, 0.54), cabinetDoorMat);
  upL.position.set(-1.1, 2.66, -2.48);
  upL.castShadow = true;
  const upR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.88, 0.54), cabinetDoorMat);
  upR.position.set(2.35, 2.66, -2.48);
  upR.castShadow = true;
  kIn.add(upL, upR);

  const kitchenLight = new THREE.PointLight('#FFE4B5', 0.7, 7.5, 1.6);
  kitchenLight.position.set(0.4, 2.2, -1.8);
  kIn.add(kitchenLight);
  indoorLights.push({ light: kitchenLight, day: 0.7, evening: 2.8 });

  // Double-door Stainless Steel Fridge (left corner)
  const fridge = new THREE.Group();
  fridge.position.set(-2.75, 0, -2.22);
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.38, 1.02), steelMat);
  fBody.position.y = 1.19;
  fBody.castShadow = true;
  const fSeamV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.65, 0.04), darkSteelMat);
  fSeamV.position.set(0, 1.52, 0.51);
  const fSeamH = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.04), darkSteelMat);
  fSeamH.position.set(0, 0.7, 0.51);
  const fhL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 8), chromeMat);
  fhL.position.set(-0.08, 1.52, 0.55);
  const fhR = fhL.clone();
  fhR.position.x = 0.08;
  fridge.add(fBody, fSeamV, fSeamH, fhL, fhR);
  kIn.add(fridge);

  // 4-Burner Stove + Glowing Wok + Soup Pot + Range Hood + Oven
  const stove = new THREE.Group();
  stove.position.set(0.45, 1.07, -2.22);
  stove.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.86), clayMat('#0F172A', 0.2, 0.3)));
  [[-0.36, -0.2], [0.36, -0.2], [-0.36, 0.2], [0.36, 0.2]].forEach(([bx, bz], idx) => {
    const active = idx === 2 || idx === 1;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.022, 8, 14),
      active
        ? new THREE.MeshStandardMaterial({ color: '#FB923C', emissive: '#F97316', emissiveIntensity: 1.4 })
        : darkSteelMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(bx, 0.03, bz);
    stove.add(ring);
  });

  const wok = new THREE.Group();
  wok.position.set(-0.36, 0.06, 0.2);
  const wokBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    darkSteelMat
  );
  wokBowl.position.y = 0.21;
  const wokFood = new THREE.Group();
  wokFood.position.y = 0.11;
  ['#22C55E', '#EF4444', '#FACC15', '#FB923C'].forEach((fc, idx) => {
    const a = (idx / 4) * Math.PI * 2;
    const veg = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), clayMat(fc, 0.65));
    veg.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1);
    wokFood.add(veg);
  });
  wok.add(wokBowl, wokFood);
  stove.add(wok);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.26, 14), steelMat);
  pot.position.set(0.36, 0.15, -0.2);
  pot.castShadow = true;
  stove.add(pot);

  const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.68, 0.08), darkSteelMat);
  ovenDoor.position.set(0, -0.58, 0.54);
  const ovenWin = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.38),
    new THREE.MeshStandardMaterial({ color: '#1E293B', emissive: '#F59E0B', emissiveIntensity: 0.38 })
  );
  ovenWin.position.set(0, -0.6, 0.585);
  stove.add(ovenDoor, ovenWin);
  kIn.add(stove);

  // Stainless Range Hood
  const hood = new THREE.Group();
  hood.position.set(0.45, 2.38, -2.35);
  hood.add(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.2, 0.84), steelMat));
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.95, 0.42), steelMat);
  chimney.position.set(0, 0.52, -0.18);
  hood.add(chimney);
  kIn.add(hood);

  // Sink + Faucet + Rice Cooker
  const sink = new THREE.Group();
  sink.position.set(2.35, 1.07, -2.22);
  sink.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.68), darkSteelMat));
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.4, 8), chromeMat);
  faucet.position.set(0, 0.2, -0.32);
  sink.add(faucet);
  kIn.add(sink);

  const riceCooker = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.26, 14), clayMat('#FFFFFF', 0.35));
  riceCooker.position.set(-1.15, 1.2, -2.2);
  riceCooker.castShadow = true;
  kIn.add(riceCooker);

  // Center Butcher-Block Kitchen Island + Cutting Board + Plated Food + 2 Bar Stools
  const island = new THREE.Group();
  island.position.set(0.2, 0, 1.05);
  const islBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.96, 1.2), clayMat('#1E3A8A', 0.82));
  islBase.position.y = 0.48;
  islBase.castShadow = true;
  const islTop = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.1, 1.38), clayMat('#E3B688', 0.65));
  islTop.position.y = 1.0;
  islTop.castShadow = true;
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.5), clayMat('#C68B59'));
  board.position.set(-0.7, 1.07, 0);
  island.add(islBase, islTop, board);

  [[-0.85, 1.13, -0.04, '#EF4444'], [-0.66, 1.12, 0.08, '#22C55E'], [-0.52, 1.12, -0.02, '#F97316']].forEach(([vx, vy, vz, col]) => {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), clayMat(col, 0.65));
    v.position.set(vx, vy, vz);
    island.add(v);
  });

  // Plated meals ready to serve
  [0.65, 1.15].forEach((px) => {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.03, 14), clayMat('#FFFFFF', 0.3));
    pl.position.set(px, 1.07, 0);
    const fd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), clayMat('#EA580C', 0.7));
    fd.scale.set(1.1, 0.5, 1.1);
    fd.position.set(px, 1.1, 0);
    island.add(pl, fd);
  });

  [-0.95, 0.95].forEach((sx) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.64, 14), clayMat('#D97757', 0.82));
    st.position.set(sx, 0.32, 0.98);
    st.castShadow = true;
    island.add(st);
  });
  kIn.add(island);

  // 3 Busy Kitchen Maids inside Culinary Villa!
  const maidChef = createChibiCharacter({
    skin: '#ECC09B',
    hairStyle: 'headscarf',
    headscarfColor: '#FEF3C7',
    shirtColor: '#EA580C',
    pantsColor: '#1E293B'
  });
  maidChef.root.position.set(0.25, 0, -1.05);
  maidChef.root.rotation.y = Math.PI;
  const spatula = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.42), steelMat);
  spatula.position.set(0.22, 0.86, 0.46);
  maidChef.root.add(spatula);
  kIn.add(maidChef.root);

  const maidPrep = createChibiCharacter({
    skin: '#E8B894',
    hairStyle: 'bun',
    shirtColor: '#2563EB',
    pantsColor: '#0F172A'
  });
  maidPrep.root.position.set(-0.55, 0, -0.05);
  maidPrep.root.rotation.y = 0.08;
  const knife = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.28), chromeMat);
  knife.position.set(0.28, 0.84, 0.38);
  maidPrep.root.add(knife);
  kIn.add(maidPrep.root);

  const maidDish = createChibiCharacter({
    skin: '#F2C5A2',
    hairStyle: 'ponytail',
    shirtColor: '#0D9488',
    pantsColor: '#134E4A',
    apronColor: '#FFFBEB'
  });
  maidDish.root.position.set(2.25, 0, -1.08);
  maidDish.root.rotation.y = Math.PI * 0.92;
  kIn.add(maidDish.root);

  // Rising Kitchen Steam Clouds
  const kSteam = [];
  const steamMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.52, roughness: 1 });
  [
    { x: 0.1, z: -2.02, y0: 1.42 },
    { x: 0.8, z: -2.42, y0: 1.48 },
    { x: -1.15, z: -2.2, y0: 1.42 }
  ].forEach((src, sIdx) => {
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), steamMat);
      kIn.add(puff);
      kSteam.push({ mesh: puff, src, offset: i * 0.42 + sIdx * 0.6 });
    }
  });

  animatedItems.push((t) => {
    const stir = Math.sin(t * 5.2);
    maidChef.bodyPivot.position.y = 0.48 + Math.abs(stir) * 0.04;
    maidChef.rightArm.rotation.x = -0.95 + stir * 0.3;
    maidChef.leftArm.rotation.x = -0.82;
    spatula.position.x = 0.22 + stir * 0.1;
    wokFood.rotation.y = t * 2.8;
    wokFood.position.y = 0.11 + Math.abs(Math.sin(t * 7.5)) * 0.05;

    const chop = Math.abs(Math.sin(t * 6.4));
    maidPrep.rightArm.rotation.x = -0.78 - chop * 0.42;
    maidPrep.leftArm.rotation.x = -0.88;
    knife.position.y = 0.8 + chop * 0.12;

    const wash = Math.sin(t * 3.8);
    maidDish.bodyPivot.position.y = 0.48 + Math.abs(wash) * 0.035;
    maidDish.leftArm.rotation.x = -0.92 + wash * 0.2;
    maidDish.rightArm.rotation.x = -0.92 - wash * 0.2;

    kSteam.forEach((p) => {
      const cycle = ((t * 0.55 + p.offset) % 1.4) / 1.4;
      p.mesh.position.set(
        p.src.x + Math.sin(t * 2.4 + p.offset) * 0.1,
        p.src.y0 + cycle * 0.95,
        p.src.z + Math.cos(t * 1.9 + p.offset) * 0.08
      );
      const sc = cycle < 0.2 ? 0.4 + cycle * 2.5 : 0.9 + (cycle - 0.2) * 0.8;
      p.mesh.scale.setScalar(sc * (1 - cycle * 0.45));
    });
  });

  // ===========================================================================
  // HOUSE 02: TERRACE RESIDENCE — HOUSE CLEANING WITH 2 MAIDS (x: -8.8, z: +6.5)
  // ===========================================================================
  const h2 = createCutawayHouseShell({
    x: -8.8,
    z: 6.5,
    w: 7.0,
    d: 5.4,
    wallHeight: 3.1,
    wallColor: '#F4F8FF',
    roofColor: '#1D4ED8',
    floorTex: createHomeTileTexture('#F6F1EA', '#EDE6DB', false),
    doorSide: 'back'
  });
  cityGroup.add(h2.house);
  registerHouseHitbox('cleaning', -8.8, 6.5, 7.0, 5.4);

  const cIn = h2.interior;
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.04, 2.5), clayMat('#DBEAFE', 0.95));
  rug.position.set(0.1, 0.02, 0.25);
  rug.receiveShadow = true;
  cIn.add(rug);

  // Plush Navy Sofa
  const sofa = new THREE.Group();
  sofa.position.set(-2.45, 0, 0.1);
  const sofaMat = clayMat('#1E40AF', 0.88);
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 3.0), sofaMat);
  sBase.position.y = 0.26;
  sBase.castShadow = true;
  const sBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 3.0), sofaMat);
  sBack.position.set(-0.46, 0.58, 0);
  sBack.castShadow = true;
  const pil1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.38), clayMat('#FB7185', 0.9));
  pil1.position.set(-0.15, 0.64, -0.92);
  const pil2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.38), clayMat('#FBBF24', 0.9));
  pil2.position.set(-0.15, 0.64, 0.92);
  sofa.add(sBase, sBack, pil1, pil2);
  cIn.add(sofa);

  // Coffee Table & TV Console along back wall
  const coffee = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.44, 0.85), clayMat('#C68B59', 0.78));
  coffee.position.set(-0.1, 0.22, 1.15);
  coffee.castShadow = true;
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 0.58), clayMat('#8C5A3C', 0.8));
  tvStand.position.set(0.9, 0.26, -2.2);
  tvStand.castShadow = true;
  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.88, 0.08), clayMat('#0F172A', 0.25, 0.3));
  tvScreen.position.set(0.9, 1.02, -2.28);
  cIn.add(coffee, tvStand, tvScreen);

  // Floor Lamp
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: '#FEF3C7',
    emissive: '#F59E0B',
    emissiveIntensity: 0.22,
    roughness: 0.7
  });
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 8), darkSteelMat);
  lampPole.position.set(-2.65, 0.88, -1.95);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 0.44, 14), lampShadeMat);
  lampShade.position.set(-2.65, 1.82, -1.95);
  cIn.add(lampPole, lampShade);

  const livingLight = new THREE.PointLight('#FDBA74', 0.3, 8.5, 1.5);
  livingLight.position.set(-2.2, 1.75, -1.5);
  cIn.add(livingLight);
  indoorLights.push({ light: livingLight, day: 0.3, evening: 3.0, shadeMat: lampShadeMat });

  // Maid #1 Sweeping Living Room + Maid #2 Dusting TV Console!
  const maidClean1 = createChibiCharacter({
    skin: '#ECC09B',
    hairStyle: 'bun',
    shirtColor: '#3B82F6',
    pantsColor: '#1E3A8A'
  });
  maidClean1.root.position.set(-0.2, 0, -0.2);
  maidClean1.root.rotation.y = 0.4;
  const broom = new THREE.Group();
  const bStick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.35, 8), clayMat('#D99B58'));
  bStick.position.y = 0.32;
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.12), clayMat('#F59E0B'));
  bHead.position.y = -0.34;
  broom.add(bStick, bHead);
  broom.position.set(0.18, 0.56, 0.42);
  broom.rotation.x = 0.25;
  maidClean1.root.add(broom);
  cIn.add(maidClean1.root);

  const maidClean2 = createChibiCharacter({
    skin: '#E8B894',
    hairStyle: 'ponytail',
    shirtColor: '#0EA5E9',
    pantsColor: '#1E293B'
  });
  maidClean2.root.position.set(1.55, 0, -1.35);
  maidClean2.root.rotation.y = Math.PI * 0.88;
  const duster = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), clayMat('#F472B6', 0.9));
  duster.position.set(0.25, 0.78, 0.42);
  maidClean2.root.add(duster);
  cIn.add(maidClean2.root);

  // 2 Nasav-Branded Royal Blue Helpers: mopping the floor & wiping the window
  const brandMop = createChibiCharacter({ branded: true, hairStyle: 'bun', skin: '#F2C5A2' });
  brandMop.root.position.set(2.35, 0, 1.3);
  brandMop.root.rotation.y = -Math.PI / 2;
  const mop = new THREE.Group();
  const mopStick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.3, 8), clayMat('#94A3B8', 0.5, 0.3));
  mopStick.position.y = 0.3;
  const mopHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 10), clayMat('#E0F2FE', 0.9));
  mopHead.position.y = -0.36;
  mop.add(mopStick, mopHead);
  mop.position.set(0.15, 0.56, 0.45);
  mop.rotation.x = 0.3;
  brandMop.root.add(mop);
  cIn.add(brandMop.root);

  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 12), clayMat('#3B82F6', 0.5));
  bucket.position.set(2.95, 0.15, 2.1);
  bucket.castShadow = true;
  cIn.add(bucket);

  const wetShine = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 20),
    new THREE.MeshStandardMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.4, roughness: 0.05 })
  );
  wetShine.rotation.x = -Math.PI / 2;
  wetShine.position.set(1.9, 0.015, 1.3);
  cIn.add(wetShine);

  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 0.06), clayMat('#B9845B', 0.8));
  winFrame.position.set(-1.2, 1.75, -2.6);
  const winGlassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.85),
    new THREE.MeshStandardMaterial({ color: '#BAE6FD', emissive: '#93C5FD', emissiveIntensity: 0.4, roughness: 0.15 })
  );
  winGlassPane.position.set(-1.2, 1.75, -2.565);
  cIn.add(winFrame, winGlassPane);

  const brandWindow = createChibiCharacter({ branded: true, hairStyle: 'ponytail', skin: '#E8B894' });
  brandWindow.root.position.set(-1.2, 0, -2.1);
  brandWindow.root.rotation.y = Math.PI;
  const wipeCloth = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.04), clayMat('#FDE047', 0.9));
  wipeCloth.position.set(0.3, 1.15, 0.4);
  brandWindow.root.add(wipeCloth);
  cIn.add(brandWindow.root);

  animatedItems.push((t) => {
    const m = Math.sin(t * 2.6);
    brandMop.root.position.x = 2.35 + Math.sin(t * 0.9) * 0.45;
    brandMop.bodyPivot.position.y = 0.48 + Math.abs(m) * 0.04;
    brandMop.rightArm.rotation.x = -0.9 + m * 0.25;
    brandMop.leftArm.rotation.x = -0.8 - m * 0.2;
    mop.rotation.z = m * 0.4;
    wetShine.position.x = brandMop.root.position.x - 0.45;

    const w = Math.sin(t * 4.2);
    brandWindow.rightArm.rotation.x = -2.3 + w * 0.15;
    brandWindow.rightArm.rotation.z = w * 0.35;
    brandWindow.leftArm.rotation.x = -0.4;
    wipeCloth.position.x = 0.3 + w * 0.18;
    brandWindow.bodyPivot.position.y = 0.48 + Math.abs(w) * 0.02;
  });

  const sparkles = [];
  const sparkleMat = new THREE.MeshStandardMaterial({ color: '#FDE047', emissive: '#FACC15', emissiveIntensity: 0.7 });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), sparkleMat);
    sp.position.set(-1.1 + Math.random() * 2.6, 0.28 + Math.random() * 0.65, -0.9 + Math.random() * 1.8);
    cIn.add(sp);
    sparkles.push({ mesh: sp, phase: i * 1.1, baseY: sp.position.y });
  }

  animatedItems.push((t) => {
    const sw = Math.sin(t * 3.4);
    maidClean1.root.position.x = -0.25 + Math.sin(t * 1.1) * 0.55;
    maidClean1.root.rotation.y = 0.4 + sw * 0.28;
    maidClean1.bodyPivot.position.y = 0.48 + Math.abs(sw) * 0.05;
    maidClean1.rightArm.rotation.x = -0.85 + sw * 0.25;
    broom.rotation.z = sw * 0.35;

    const dust = Math.sin(t * 4.5);
    maidClean2.rightArm.rotation.x = -0.9 + dust * 0.28;
    maidClean2.bodyPivot.position.y = 0.48 + Math.abs(dust) * 0.035;
    duster.position.x = 0.25 + dust * 0.12;

    sparkles.forEach((s) => {
      const p = (Math.sin(t * 3.5 + s.phase) + 1) * 0.5;
      s.mesh.scale.setScalar(0.25 + p * 0.95);
      s.mesh.rotation.y = t * 2.4 + s.phase;
    });
  });

  // ===========================================================================
  // HOUSE 03: LAUNDRY COURTYARD HOME (x: -11.4, z: -6.2)
  // ===========================================================================
  const h3 = createCutawayHouseShell({
    x: -11.4,
    z: -6.2,
    w: 6.2,
    d: 5.6,
    wallHeight: 3.1,
    wallColor: '#F0FDFA',
    roofColor: '#0F766E',
    floorTex: createHomeTileTexture('#E6F4F7', '#D6ECEF', true),
    doorSide: 'front'
  });
  cityGroup.add(h3.house);
  registerHouseHitbox('laundry', -11.4, -6.2, 6.2, 5.6);

  const lIn = h3.interior;
  // Front-load Washing Machine + Spinning Drum
  const washer = new THREE.Group();
  washer.position.set(-1.95, 0, -2.05);
  const wBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.36, 1.04), clayMat('#FFFFFF', 0.45));
  wBody.position.y = 0.68;
  wBody.castShadow = true;
  const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 20), clayMat('#94A3B8', 0.35, 0.3));
  wRim.position.set(0, 0.62, 0.53);
  const drumPivot = new THREE.Group();
  drumPivot.position.set(0, 0.62, 0.48);
  ['#F472B6', '#38BDF8', '#FACC15', '#34D399'].forEach((col, idx) => {
    const a = (idx / 4) * Math.PI * 2;
    const cl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), clayMat(col, 0.9));
    cl.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0);
    drumPivot.add(cl);
  });
  washer.add(wBody, wRim, drumPivot);
  lIn.add(washer);

  // Folding bench + stacked pastel towels
  const lCounter = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.02, 0.96), clayMat('#E6C9A8', 0.8));
  lCounter.position.set(0.25, 0.51, -2.1);
  lCounter.castShadow = true;
  lIn.add(lCounter);
  ['#60A5FA', '#F9A8D4', '#A7F3D0', '#FDE68A'].forEach((c, idx) => {
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.36), clayMat(c, 0.92));
    tw.position.set(0.15, 1.08 + idx * 0.095, -2.05);
    lIn.add(tw);
  });

  // Laundry basket
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.34, 0.58, 14), clayMat('#D6A672', 0.88));
  basket.position.set(-2.05, 0.29, 0.1);
  basket.castShadow = true;
  lIn.add(basket);

  // Drying rack with swaying shirts
  const rack = new THREE.Group();
  rack.position.set(0.85, 0, 1.15);
  const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.48, 8), steelMat);
  pL.position.set(-0.8, 0.74, 0);
  const pR = pL.clone();
  pR.position.x = 0.8;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.68, 8), steelMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.y = 1.44;
  rack.add(pL, pR, rod);
  const hangingShirts = [];
  ['#60A5FA', '#F472B6', '#34D399', '#FBBF24'].forEach((c, i) => {
    const sp = new THREE.Group();
    sp.position.set(-0.54 + i * 0.36, 1.42, 0);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.42, 0.06), clayMat(c, 0.9));
    sh.position.y = -0.24;
    sh.castShadow = true;
    sp.add(sh);
    rack.add(sp);
    hangingShirts.push({ pivot: sp, phase: i * 0.85 });
  });
  lIn.add(rack);

  // Maid doing laundry inside Courtyard Home
  const maidLaundry = createChibiCharacter({
    skin: '#E8B894',
    hairStyle: 'ponytail',
    shirtColor: '#0D9488',
    pantsColor: '#134E4A',
    apronColor: '#F8FAFC'
  });
  maidLaundry.root.position.set(-0.2, 0, -0.75);
  maidLaundry.root.rotation.y = Math.PI * 0.92;
  const heldCloth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.25), clayMat('#F9A8D4', 0.9));
  heldCloth.position.set(0, 0.72, 0.38);
  maidLaundry.root.add(heldCloth);
  lIn.add(maidLaundry.root);

  // 2 Nasav-Branded Royal Blue Helpers: ironing clothes & carrying a fresh laundry basket
  const ironBoard = new THREE.Group();
  ironBoard.position.set(2.15, 0, -0.55);
  const boardTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.05, 0.42), clayMat('#E0E7FF', 0.85));
  boardTop.position.y = 0.86;
  boardTop.castShadow = true;
  const legA = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.04), steelMat);
  legA.position.set(-0.3, 0.43, 0);
  legA.rotation.z = 0.45;
  const legB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.04), steelMat);
  legB.position.set(0.3, 0.43, 0);
  legB.rotation.z = -0.45;
  const shirtOnBoard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.34), clayMat('#F472B6', 0.9));
  shirtOnBoard.position.set(0.2, 0.9, 0);
  const iron = new THREE.Group();
  const ironBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.13), clayMat('#0EA5E9', 0.4));
  const ironHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.04), clayMat('#1E293B'));
  ironHandle.position.y = 0.09;
  iron.add(ironBody, ironHandle);
  iron.position.set(-0.2, 0.94, 0);
  ironBoard.add(boardTop, legA, legB, shirtOnBoard, iron);
  lIn.add(ironBoard);

  const brandIron = createChibiCharacter({ branded: true, hairStyle: 'bun', skin: '#F0C09B' });
  brandIron.root.position.set(2.15, 0, 0.12);
  brandIron.root.rotation.y = Math.PI;
  lIn.add(brandIron.root);

  const brandCarry = createChibiCharacter({ branded: true, hairStyle: 'headscarf', headscarfColor: '#DBEAFE', skin: '#ECC09B' });
  brandCarry.root.position.set(-1.6, 0, 2.0);
  const carryBasket = new THREE.Group();
  const cbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.26, 12), clayMat('#D6A672', 0.88));
  const cbClothA = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), clayMat('#93C5FD', 0.9));
  cbClothA.position.set(-0.08, 0.14, 0);
  const cbClothB = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), clayMat('#FDE68A', 0.9));
  cbClothB.position.set(0.09, 0.15, 0.04);
  carryBasket.add(cbBody, cbClothA, cbClothB);
  carryBasket.position.set(0, 0.62, 0.45);
  brandCarry.root.add(carryBasket);
  lIn.add(brandCarry.root);

  animatedItems.push((t) => {
    const ir = Math.sin(t * 3.2);
    iron.position.x = -0.15 + ir * 0.32;
    brandIron.rightArm.rotation.x = -1.05 + Math.abs(ir) * 0.08;
    brandIron.rightArm.rotation.z = -ir * 0.25;
    brandIron.leftArm.rotation.x = -0.7;
    brandIron.headGroup.rotation.x = 0.18;
    brandIron.bodyPivot.position.y = 0.48 + Math.abs(ir) * 0.02;

    const a = t * 0.5;
    brandCarry.root.position.x = -1.6 + Math.sin(a) * 0.9;
    brandCarry.root.rotation.y = Math.cos(a) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    animateWalkCycle(brandCarry, t);
    brandCarry.leftArm.rotation.x = -1.1;
    brandCarry.rightArm.rotation.x = -1.1;
  });

  const bubbles = [];
  const bubbleMat = new THREE.MeshStandardMaterial({ color: '#E0F2FE', emissive: '#7DD3FC', emissiveIntensity: 0.25, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + Math.random() * 0.05, 10, 8), bubbleMat);
    lIn.add(b);
    bubbles.push({ mesh: b, bx: -1.95 + (Math.random() - 0.5) * 0.85, bz: -1.55 + (Math.random() - 0.5) * 0.5, offset: Math.random() * 6, speed: 0.35 + Math.random() * 0.2 });
  }

  animatedItems.push((t) => {
    drumPivot.rotation.z = -t * 4.2;
    const fold = Math.sin(t * 3.0);
    maidLaundry.bodyPivot.position.y = 0.48 + Math.abs(fold) * 0.045;
    maidLaundry.leftArm.rotation.x = -0.95 + fold * 0.25;
    maidLaundry.rightArm.rotation.x = -0.95 - fold * 0.25;
    heldCloth.position.y = 0.74 + Math.abs(fold) * 0.06;
    hangingShirts.forEach((h) => (h.pivot.rotation.x = Math.sin(t * 1.8 + h.phase) * 0.12));
    bubbles.forEach((b) => {
      const cycle = ((t * b.speed + b.offset) % 1.5) / 1.5;
      b.mesh.position.set(b.bx + Math.sin(t * 2.2 + b.offset) * 0.14, 1.32 + cycle * 1.5, b.bz);
      const sc = cycle < 0.15 ? cycle / 0.15 : cycle > 0.85 ? (1 - cycle) / 0.15 : 1;
      b.mesh.scale.setScalar(Math.max(0.01, sc));
    });
  });

  // ===========================================================================
  // HOUSE 04: FAMILY NURSERY HOME — BABY ON CRADLE + 2 MAIDS (x: +11.4, z: -6.2)
  // ===========================================================================
  const h4 = createCutawayHouseShell({
    x: 11.4,
    z: -6.2,
    w: 6.6,
    d: 5.8,
    wallHeight: 3.15,
    wallColor: '#FFFBEB',
    roofColor: '#D97706',
    floorTex: createHomeTileTexture('#F5E6CF', '#EDD8B8', false),
    doorSide: 'front'
  });
  cityGroup.add(h4.house);
  registerHouseHitbox('childcare', 11.4, -6.2, 6.6, 5.8);

  const nIn = h4.interior;
  // Rocking Wooden Baby Cradle with Sleeping Baby!
  const cradleAnchor = new THREE.Group();
  cradleAnchor.position.set(1.05, 0, -1.45);
  cradleAnchor.rotation.y = -0.18;
  nIn.add(cradleAnchor);
  const cradleRockPivot = new THREE.Group();
  cradleAnchor.add(cradleRockPivot);

  const cWood = clayMat('#D9A06B', 0.78);
  const cTrim = clayMat('#B9845B', 0.8);
  [-0.78, 0.78].forEach((rx) => {
    const rocker = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.048, 8, 18, Math.PI * 0.56), cTrim);
    rocker.rotation.y = Math.PI / 2;
    rocker.rotation.z = Math.PI * 1.22;
    rocker.position.set(rx, 0.68, 0);
    cradleRockPivot.add(rocker);
  });

  const cBot = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.1, 0.98), cWood);
  cBot.position.y = 0.34;
  cBot.castShadow = true;
  const cMat = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.2, 0.88), clayMat('#FFF1F2', 0.94));
  cMat.position.y = 0.46;
  cradleRockPivot.add(cBot, cMat);

  [-0.8, 0.8].forEach((ex) => {
    const eb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.98), cWood);
    eb.position.set(ex, 0.68, 0);
    cradleRockPivot.add(eb);
  });
  [-0.47, 0.47].forEach((sz) => {
    const sr = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.075, 0.075), cWood);
    sr.position.set(0, 0.94, sz);
    cradleRockPivot.add(sr);
    for (let sx = -0.6; sx <= 0.6; sx += 0.24) {
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6), cWood);
      sl.position.set(sx, 0.64, sz);
      cradleRockPivot.add(sl);
    }
  });

  const babyBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.76), clayMat('#F9A8D4', 0.92));
  babyBlanket.position.set(0.18, 0.62, 0);
  const babyFaceTex = createFaceTexture({ skin: '#F7D2B4', sleeping: true, smile: true, blush: true });
  const babyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 14),
    new THREE.MeshStandardMaterial({ map: babyFaceTex, roughness: 0.76 })
  );
  babyHead.position.set(-0.34, 0.74, 0);
  babyHead.rotation.set(0, -Math.PI * 0.15, -Math.PI * 0.42);
  const babyCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.252, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    clayMat('#FEF08A', 0.9)
  );
  babyCap.position.set(-0.34, 0.74, 0);
  babyCap.rotation.z = Math.PI * 0.48;
  cradleRockPivot.add(babyBlanket, babyHead, babyCap);

  const mobilePivot = new THREE.Group();
  mobilePivot.position.set(0.1, 1.62, -0.05);
  ['#FBBF24', '#F472B6', '#60A5FA', '#34D399'].forEach((c, idx) => {
    const a = (idx / 4) * Math.PI * 2;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), clayMat(c, 0.5));
    star.position.set(Math.cos(a) * 0.3, -0.18, Math.sin(a) * 0.3);
    mobilePivot.add(star);
  });
  cradleRockPivot.add(mobilePivot);

  // Infant-Care Maid rocking the cradle!
  const maidBaby = createChibiCharacter({
    skin: '#F0C09B',
    hairStyle: 'headscarf',
    headscarfColor: '#FCE7F3',
    shirtColor: '#EC4899',
    pantsColor: '#475569'
  });
  maidBaby.root.position.set(-0.35, 0, -1.35);
  maidBaby.root.rotation.y = Math.PI * 0.45;
  nIn.add(maidBaby.root);

  // Pastel Playmat + Reading Nanny + Bouncing Toddler!
  const playmat = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.04, 24), clayMat('#FEF3C7', 0.95));
  playmat.position.set(0.2, 0.02, 1.15);
  playmat.receiveShadow = true;
  nIn.add(playmat);

  const maidChild = createChibiCharacter({
    skin: '#F2C5A2',
    hairStyle: 'bun',
    shirtColor: '#F59E0B',
    pantsColor: '#475569',
    apronColor: '#FFFBEB'
  });
  maidChild.root.position.set(-0.95, 0.03, 0.95);
  maidChild.root.rotation.y = 0.95;
  nIn.add(maidChild.root);

  const toddler = createChibiCharacter({
    skin: '#F5CCA8',
    hairStyle: 'toddler',
    shirtColor: '#38BDF8',
    pantsColor: '#0284C7',
    hasApron: false,
    scale: 0.66
  });
  toddler.root.position.set(0.25, 0.03, 1.35);
  toddler.root.rotation.y = -2.2;
  nIn.add(toddler.root);

  const hearts = [];
  for (let i = 0; i < 6; i++) {
    const isCradle = i >= 3;
    const h = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 8, 8),
      clayMat(i % 2 === 0 ? '#FB7185' : '#FBBF24', 0.45, 0.05, {
        emissive: i % 2 === 0 ? '#F43F5E' : '#F59E0B',
        emissiveIntensity: 0.35
      })
    );
    nIn.add(h);
    hearts.push({ mesh: h, offset: i * 1.15, x: isCradle ? 0.8 + (i - 4) * 0.25 : -0.3 + (i - 1) * 0.25, z: isCradle ? -1.45 : 1.15 });
  }

  animatedItems.push((t) => {
    mobilePivot.rotation.y = t * 0.85;
    const rock = Math.sin(t * 2.2);
    cradleRockPivot.rotation.x = rock * 0.14;
    maidBaby.leftArm.rotation.x = -0.92 + rock * 0.16;
    maidBaby.rightArm.rotation.x = -0.92 + rock * 0.16;
    maidBaby.bodyPivot.rotation.x = 0.1 + rock * 0.05;
    babyBlanket.scale.y = 1 + Math.sin(t * 2.6) * 0.06;

    const bounce = Math.abs(Math.sin(t * 4.0));
    toddler.root.position.y = 0.03 + bounce * 0.14;
    toddler.leftArm.rotation.z = 0.35 + Math.sin(t * 6.0) * 0.4;
    toddler.rightArm.rotation.z = -0.35 - Math.sin(t * 6.0) * 0.4;

    hearts.forEach((h) => {
      const cycle = ((t * 0.35 + h.offset) % 1.4) / 1.4;
      h.mesh.position.set(h.x + Math.sin(t * 2 + h.offset) * 0.12, 1.4 + cycle * 1.15, h.z);
      const sc = cycle < 0.2 ? cycle / 0.2 : cycle > 0.8 ? (1 - cycle) / 0.2 : 1;
      h.mesh.scale.setScalar(Math.max(0.01, sc));
    });
  });

  // ===========================================================================
  // HOUSE 05: HERITAGE GARDEN BUNGALOW — ELDERLY CARE (x: +8.8, z: +6.5)
  // ===========================================================================
  const h5 = createCutawayHouseShell({
    x: 8.8,
    z: 6.5,
    w: 7.0,
    d: 5.4,
    wallHeight: 3.1,
    wallColor: '#FFF5F7',
    roofColor: '#BE185D',
    floorTex: createHomeTileTexture('#FAF2ED', '#F2E5DD', false),
    doorSide: 'back'
  });
  cityGroup.add(h5.house);
  registerHouseHitbox('elderly', 8.8, 6.5, 7.0, 5.4);

  const eIn = h5.interior;
  const eRug = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.04, 24), clayMat('#FCE7F3', 0.95));
  eRug.position.set(0.2, 0.02, 0.1);
  eRug.receiveShadow = true;
  eIn.add(eRug);

  const chair = new THREE.Group();
  chair.position.set(1.1, 0, -0.35);
  chair.rotation.y = -0.68;
  const chairMat = clayMat('#D97757', 0.88);
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.48, 1.12), chairMat);
  cSeat.position.y = 0.26;
  cSeat.castShadow = true;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.06, 0.28), chairMat);
  cBack.position.set(0, 0.72, -0.44);
  cBack.castShadow = true;
  chair.add(cSeat, cBack);
  eIn.add(chair);

  const teaTable = new THREE.Group();
  teaTable.position.set(0.0, 0, 1.2);
  const ttTop = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 18), clayMat('#C68B59', 0.75));
  ttTop.position.y = 0.62;
  ttTop.castShadow = true;
  const ttPed = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.6, 10), clayMat('#8C5A3C'));
  ttPed.position.y = 0.3;
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), clayMat('#FFFFFF', 0.35));
  teapot.position.set(-0.14, 0.78, 0);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.15, 10), clayMat('#EC4899', 0.45));
  mug.position.set(0.18, 0.74, 0.1);
  teaTable.add(ttTop, ttPed, teapot, mug);
  eIn.add(teaTable);

  // Potted indoor plant
  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.54, 12), clayMat('#B45309', 0.85));
  plantPot.position.set(2.35, 0.27, -1.75);
  const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), clayMat('#16A34A', 0.82));
  foliage.position.set(2.35, 0.88, -1.75);
  foliage.castShadow = true;
  eIn.add(plantPot, foliage);

  const grandpa = createChibiCharacter({
    skin: '#EBC2A4',
    hairColor: '#E2E8F0',
    hairStyle: 'elderly',
    shirtColor: '#A78BFA',
    pantsColor: '#475569',
    hasApron: false,
    glasses: true,
    seated: true
  });
  grandpa.root.position.set(1.05, 0.3, -0.28);
  grandpa.root.rotation.y = -0.68;
  eIn.add(grandpa.root);

  const maidElderly = createChibiCharacter({
    skin: '#EBB892',
    hairStyle: 'bun',
    shirtColor: '#1E3A8A',
    pantsColor: '#0F172A'
  });
  maidElderly.root.position.set(-0.55, 0, -0.25);
  maidElderly.root.rotation.y = 1.48;
  const tray = new THREE.Group();
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), clayMat('#A97142', 0.78));
  const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.13, 10), clayMat('#FDE047', 0.45));
  tCup.position.set(-0.1, 0.09, 0);
  const pill = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.1), clayMat('#FFFFFF', 0.5));
  pill.position.set(0.12, 0.05, 0.04);
  tray.add(tBase, tCup, pill);
  tray.position.set(0, 0.74, 0.44);
  maidElderly.root.add(tray);
  eIn.add(maidElderly.root);

  // 2 Nasav-Branded Royal Blue Helpers: watering the indoor plant & organising medicine
  const brandWater = createChibiCharacter({ branded: true, hairStyle: 'ponytail', skin: '#F0C09B' });
  brandWater.root.position.set(2.35, 0, -0.9);
  brandWater.root.rotation.y = Math.PI;
  const wCan = new THREE.Group();
  const wcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), clayMat('#22C55E', 0.5));
  const wcSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), clayMat('#16A34A', 0.5));
  wcSpout.rotation.x = Math.PI / 2.6;
  wcSpout.position.set(0, 0.06, 0.2);
  wCan.add(wcBody, wcSpout);
  wCan.position.set(0.22, 0.6, 0.42);
  brandWater.root.add(wCan);
  eIn.add(brandWater.root);

  const droplets = [];
  const dropMat = new THREE.MeshStandardMaterial({ color: '#7DD3FC', transparent: true, opacity: 0.75, roughness: 0.1 });
  for (let i = 0; i < 3; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), dropMat);
    eIn.add(dr);
    droplets.push({ mesh: dr, offset: i * 0.33 });
  }

  const medCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 1.3), clayMat('#E9D5B8', 0.75));
  medCabinet.position.set(-3.1, 0.475, -1.3);
  medCabinet.castShadow = true;
  eIn.add(medCabinet);
  ['#FFFFFF', '#FCA5A5', '#FDE68A', '#A7F3D0'].forEach((c, i) => {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), clayMat(c, 0.4));
    bottle.position.set(-3.1, 1.02, -1.75 + i * 0.3);
    eIn.add(bottle);
  });

  const brandMed = createChibiCharacter({ branded: true, hairStyle: 'bun', skin: '#E8B894' });
  brandMed.root.position.set(-2.35, 0, -1.3);
  brandMed.root.rotation.y = -Math.PI / 2;
  const pillBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), clayMat('#FFFFFF', 0.5));
  pillBox.position.set(-0.2, 0.72, 0.42);
  brandMed.root.add(pillBox);
  eIn.add(brandMed.root);

  animatedItems.push((t) => {
    const wv = Math.sin(t * 1.8);
    wCan.rotation.x = 0.45 + wv * 0.12;
    brandWater.rightArm.rotation.x = -1.0 + wv * 0.08;
    brandWater.leftArm.rotation.x = -0.4;
    brandWater.headGroup.rotation.x = 0.15;
    droplets.forEach((d) => {
      const c = ((t * 1.4 + d.offset) % 1.0);
      d.mesh.position.set(2.15, 0.95 - c * 0.45, -1.42 - c * 0.12);
      d.mesh.scale.setScalar(c > 0.9 ? 0.01 : 1);
    });

    const reach = Math.sin(t * 2.4);
    brandMed.rightArm.rotation.x = -1.15 + reach * 0.25;
    brandMed.leftArm.rotation.x = -0.95 - reach * 0.2;
    brandMed.headGroup.rotation.y = reach * 0.15;
    brandMed.bodyPivot.position.y = 0.48 + Math.abs(reach) * 0.02;
  });

  const eSteam = [];
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), steamMat);
    eIn.add(puff);
    eSteam.push({ mesh: puff, offset: i * 0.45 });
  }

  animatedItems.push((t) => {
    grandpa.headGroup.rotation.x = Math.sin(t * 1.6) * 0.08;
    const offer = Math.sin(t * 2.0);
    maidElderly.bodyPivot.position.y = 0.48 + Math.abs(offer) * 0.025;
    maidElderly.leftArm.rotation.x = -0.92;
    maidElderly.rightArm.rotation.x = -0.92;
    tray.position.z = 0.44 + offer * 0.04;
    eSteam.forEach((p) => {
      const cycle = ((t * 0.42 + p.offset) % 1.4) / 1.4;
      p.mesh.position.set(0.18 + Math.sin(t * 2.2 + p.offset) * 0.07, 0.94 + cycle * 0.8, 1.3);
      p.mesh.scale.setScalar(0.4 + cycle * 1.0);
    });
  });

  return {
    cityGroup,
    animatedItems,
    streetLightMaterials,
    indoorLights
  };
}

/**
 * Main Bootstrapper — True Isometric Orthographic Camera with Smooth Scroll Glide
 */
async function initNasavHomeDiorama() {
  const scrollTrack = document.getElementById('heroDioramaSection');
  const stageEl = document.getElementById('dioramaStage');
  const canvasWrap = document.getElementById('dioramaCanvasWrap');
  const glideFill = document.getElementById('dioramaGlideFill');
  const loaderEl = document.getElementById('dioramaLoader');
  const loaderText = document.getElementById('dioramaLoaderText');
  const pinsLayer = document.getElementById('dioramaPins');
  const editorialCard = document.getElementById('dioramaEditorialCard');
  const infoTag = document.getElementById('dioramaInfoTag');
  const infoTitle = document.getElementById('dioramaInfoTitle');
  const infoDesc = document.getElementById('dioramaInfoDesc');
  const infoBadges = document.getElementById('dioramaInfoBadges');
  const infoWhatsapp = document.getElementById('dioramaInfoWhatsapp');
  const infoCtaLabel = document.getElementById('dioramaInfoCtaLabel');
  const infoServiceLink = document.getElementById('dioramaInfoServiceLink');
  const secondaryLabel = document.getElementById('dioramaSecondaryLabel');
  const interactiveBadge = document.getElementById('dioramaInteractiveBadge');
  const modeToggleBtn = document.getElementById('dioramaLightingBtn');
  const resetBtn = document.getElementById('dioramaResetBtn');
  const zoomInBtn = document.getElementById('dioramaZoomInBtn');
  const zoomOutBtn = document.getElementById('dioramaZoomOutBtn');
  const stepButtons = Array.from(document.querySelectorAll('.emons-step-btn'));

  if (!stageEl || !canvasWrap) return;

  function getFrustumSize() {
    return canvasWrap.clientWidth >= 900 ? 25.5 : 34.0;
  }

  function getOverviewTarget() {
    return canvasWrap.clientWidth >= 900
      ? new THREE.Vector3(-2.6, 0.2, 0.8)
      : new THREE.Vector3(0, 1.8, 0.4);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    if (loaderText) loaderText.textContent = '3D view unavailable on this browser.';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const aspect = canvasWrap.clientWidth / Math.max(1, canvasWrap.clientHeight);
  const frustum = getFrustumSize();
  const camera = new THREE.OrthographicCamera(
    (-frustum * aspect) / 2,
    (frustum * aspect) / 2,
    frustum / 2,
    -frustum / 2,
    -60,
    240
  );

  const initialTarget = getOverviewTarget();
  camera.position.copy(initialTarget).add(ISO_OFFSET);
  camera.zoom = 1.0;
  camera.updateProjectionMatrix();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.4;
  controls.minAzimuthAngle = -Math.PI * 0.05;
  controls.maxAzimuthAngle = Math.PI * 0.55;
  controls.target.copy(initialTarget);
  controls.update();

  // Bright Architectural Daylight Studio Lighting across the entire city!
  const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#CBD5E1', 1.28);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFF7EA', 1.85);
  sunLight.position.set(22, 30, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 90;
  const d = 23;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#DBEAFE', 0.52);
  rimLight.position.set(-20, 14, -16);
  scene.add(rimLight);

  // Active selection ring around hovered/focused house
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#2563EB',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  });
  const highlightRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.8, 40), ringMat);
  highlightRing.rotation.x = -Math.PI / 2;
  highlightRing.position.y = 0.16;
  scene.add(highlightRing);

  // Animated pulsing beacons on all 5 houses during City View
  const overviewBeacons = [];
  ['kitchen', 'cleaning', 'laundry', 'childcare', 'elderly'].forEach((key, idx) => {
    const z = ZONES[key];
    const bMat = new THREE.MeshBasicMaterial({
      color: z.color,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const bRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.75, 32), bMat);
    bRing.rotation.x = -Math.PI / 2;
    bRing.position.set(z.ringPos.x, 0.16, z.ringPos.z);
    scene.add(bRing);
    overviewBeacons.push({ mesh: bRing, mat: bMat, phase: idx * 0.72 });
  });

  const clickableZones = [];
  let mixer = null;
  let cityScene = null;

  // Render procedural Malaysian City Neighborhood IMMEDIATELY so startup never blocks!
  window.__nasavDioramaReady = true;
  cityScene = buildMalaysianCityNeighborhood(scene, clickableZones);

  if (loaderEl) {
    requestAnimationFrame(() => loaderEl.classList.add('is-hidden'));
  }

  // Optional: check in the background for a custom Blender export at assets/models/nasav-home.glb
  if (window.location.protocol !== 'file:') {
    fetch(BLENDER_MODEL_URL, { method: 'HEAD' })
      .then(async (headRes) => {
        if (!headRes.ok) return;
        const loader = new GLTFLoader();
        const draco = new DRACOLoader();
        draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/libs/draco/');
        loader.setDRACOLoader(draco);

        const gltf = await loader.loadAsync(BLENDER_MODEL_URL);
        if (cityScene && cityScene.cityGroup) {
          scene.remove(cityScene.cityGroup);
          cityScene = null;
        }
        clickableZones.length = 0;
        const model = gltf.scene;
        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const lower = obj.name.toLowerCase();
            if (lower.includes('zone_kitchen')) obj.userData.zoneId = 'kitchen';
            if (lower.includes('zone_cleaning')) obj.userData.zoneId = 'cleaning';
            if (lower.includes('zone_laundry')) obj.userData.zoneId = 'laundry';
            if (lower.includes('zone_childcare')) obj.userData.zoneId = 'childcare';
            if (lower.includes('zone_elderly')) obj.userData.zoneId = 'elderly';
            if (obj.userData.zoneId) clickableZones.push(obj);
          }
        });
        scene.add(model);
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
        }
      })
      .catch(() => {
        // Keep built-in procedural city neighborhood
      });
  }

  // Clickable Floating Room Labels over all 5 houses
  const pinElements = {};
  ['kitchen', 'cleaning', 'laundry', 'childcare', 'elderly'].forEach((key) => {
    const z = ZONES[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diorama-pin';
    btn.dataset.zone = key;
    btn.setAttribute('aria-label', `Explore ${z.label} home`);
    btn.innerHTML = `
      <span class="diorama-pin-dot-wrap" aria-hidden="true">
        <span class="diorama-pin-pulse" style="background:${z.color}"></span>
        <span class="diorama-pin-dot" style="background:${z.color}"></span>
      </span>
      <span>${z.label}</span>
      <span class="diorama-pin-arrow" aria-hidden="true">›</span>
    `;
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      selectZone(key);
    });
    pinsLayer.appendChild(btn);
    pinElements[key] = btn;
  });

  let activeZone = 'overview';
  let desiredTarget = initialTarget.clone();
  let desiredZoom = 1.0;
  let userZoomMultiplier = 1.0;
  let userDraggingOrbit = false;
  let manualAngleActive = false;

  controls.addEventListener('start', () => {
    userDraggingOrbit = true;
    manualAngleActive = true;
  });
  controls.addEventListener('end', () => {
    userDraggingOrbit = false;
  });

  let cardSwitchTimer = null;
  function updateZoneUI(zoneKey, force = false) {
    const z = ZONES[zoneKey] || ZONES.overview;
    if (!force && activeZone === z.id) return;
    activeZone = z.id;

    if (editorialCard && !force) {
      editorialCard.classList.add('is-switching');
      clearTimeout(cardSwitchTimer);
      cardSwitchTimer = setTimeout(() => editorialCard.classList.remove('is-switching'), 160);
    }

    stepButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.zone === activeZone));
    Object.entries(pinElements).forEach(([k, el]) => el.classList.toggle('is-active', k === activeZone));

    if (infoTag) infoTag.textContent = z.tag;
    if (infoTitle) infoTitle.textContent = z.title;
    if (infoDesc) infoDesc.textContent = z.desc;
    if (infoBadges && z.badges) {
      infoBadges.innerHTML = z.badges.map((b) => `<span class="emons-badge">${b}</span>`).join('');
    }
    if (infoServiceLink) infoServiceLink.href = z.serviceHref || 'services.html';
    if (secondaryLabel) secondaryLabel.textContent = z.secondaryLabel || 'View details';
    if (infoWhatsapp) {
      infoWhatsapp.href = `https://wa.me/60143332566?text=${encodeURIComponent(z.whatsappText)}`;
    }
    if (infoCtaLabel) infoCtaLabel.textContent = z.ctaLabel || 'Hire a maid now';

    if (activeZone === 'overview') {
      ringMat.opacity = 0;
      if (interactiveBadge) {
        interactiveBadge.querySelector('span:last-child').textContent =
          'Scroll to glide across the city • Click any home label';
      }
    } else {
      if (interactiveBadge) {
        interactiveBadge.querySelector('span:last-child').textContent =
          `Inside ${z.label} Home • Keep scrolling or click another home`;
      }
      highlightRing.position.set(z.ringPos.x, 0.16, z.ringPos.z);
      ringMat.color.set(z.color);
      ringMat.opacity = 0.5;
    }
  }

  function evaluateScrollGlide() {
    if (!scrollTrack) return;
    const rect = scrollTrack.getBoundingClientRect();
    const navbarH = 72;
    const scrollable = Math.max(1, rect.height - (window.innerHeight - navbarH));
    const progress = THREE.MathUtils.clamp((navbarH - rect.top) / scrollable, 0, 1);

    if (glideFill) glideFill.style.width = `${(progress * 100).toFixed(1)}%`;

    const keyframes = GLIDE_SEQUENCE.map((key) => {
      const z = ZONES[key];
      return {
        key,
        stop: z.scrollStop,
        target: key === 'overview' ? getOverviewTarget() : z.target,
        zoom: z.zoom
      };
    });

    let k0 = keyframes[0];
    let k1 = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (progress >= keyframes[i].stop && progress <= keyframes[i + 1].stop) {
        k0 = keyframes[i];
        k1 = keyframes[i + 1];
        break;
      }
    }
    if (progress >= keyframes[keyframes.length - 1].stop) {
      k0 = keyframes[keyframes.length - 1];
      k1 = k0;
    }

    const span = Math.max(0.0001, k1.stop - k0.stop);
    const localT = k0 === k1 ? 1 : THREE.MathUtils.clamp((progress - k0.stop) / span, 0, 1);
    const eased = localT * localT * (3 - 2 * localT);

    desiredTarget.lerpVectors(k0.target, k1.target, eased);
    desiredZoom = THREE.MathUtils.lerp(k0.zoom, k1.zoom, eased);

    let nearestKey = 'overview';
    let nearestDist = Infinity;
    keyframes.forEach((kf) => {
      const dist = Math.abs(progress - kf.stop);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestKey = kf.key;
      }
    });
    updateZoneUI(nearestKey);
  }

  function selectZone(zoneKey) {
    const z = ZONES[zoneKey] || ZONES.overview;
    manualAngleActive = false;
    userZoomMultiplier = 1.0;

    if (scrollTrack) {
      const navbarH = 72;
      const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, scrollTrack.offsetHeight - (window.innerHeight - navbarH));
      const targetY = Math.max(0, trackTop - navbarH + z.scrollStop * scrollable);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
    desiredTarget.copy(z.id === 'overview' ? getOverviewTarget() : z.target);
    desiredZoom = z.zoom;
    updateZoneUI(z.id, true);
  }

  window.addEventListener(
    'scroll',
    () => {
      manualAngleActive = false;
      evaluateScrollGlide();
    },
    { passive: true }
  );
  updateZoneUI('overview', true);
  evaluateScrollGlide();

  function zoomByFactor(factor) {
    userZoomMultiplier = THREE.MathUtils.clamp(userZoomMultiplier * factor, 0.72, 1.6);
  }

  if (zoomInBtn) zoomInBtn.addEventListener('click', () => zoomByFactor(1.18));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => zoomByFactor(0.84));
  stepButtons.forEach((btn) => btn.addEventListener('click', () => selectZone(btn.dataset.zone)));
  if (resetBtn) resetBtn.addEventListener('click', () => selectZone('overview'));

  let isEvening = false;
  if (modeToggleBtn) {
    modeToggleBtn.addEventListener('click', () => {
      isEvening = !isEvening;
      stageEl.classList.toggle('evening-mode', isEvening);
      modeToggleBtn.innerHTML = isEvening
        ? '<span>☀️</span><span>Studio</span>'
        : '<span>🌙</span><span>Evening</span>';

      if (isEvening) {
        sunLight.color.set('#FDBA74');
        sunLight.intensity = 0.78;
        hemiLight.color.set('#818CF8');
        hemiLight.groundColor.set('#1E1B4B');
        hemiLight.intensity = 0.65;
        if (cityScene) {
          cityScene.streetLightMaterials.forEach((m) => (m.emissiveIntensity = 1.8));
          cityScene.indoorLights.forEach((l) => {
            l.light.intensity = l.evening;
            if (l.shadeMat) l.shadeMat.emissiveIntensity = 1.15;
          });
        }
      } else {
        sunLight.color.set('#FFF7EA');
        sunLight.intensity = 1.85;
        hemiLight.color.set('#FFFFFF');
        hemiLight.groundColor.set('#CBD5E1');
        hemiLight.intensity = 1.28;
        if (cityScene) {
          cityScene.streetLightMaterials.forEach((m) => (m.emissiveIntensity = 0.25));
          cityScene.indoorLights.forEach((l) => {
            l.light.intensity = l.day;
            if (l.shadeMat) l.shadeMat.emissiveIntensity = 0.22;
          });
        }
      }
    });
  }

  // Click & hover raycasting on all 5 houses
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableZones, false);
    if (hits.length > 0) {
      const zid = hits[0].object.userData.zoneId;
      canvasWrap.classList.add('is-hovering');
      if (activeZone === 'overview' && ZONES[zid]) {
        highlightRing.position.set(ZONES[zid].ringPos.x, 0.16, ZONES[zid].ringPos.z);
        ringMat.color.set(ZONES[zid].color);
        ringMat.opacity = 0.35;
      }
    } else {
      canvasWrap.classList.remove('is-hovering');
      if (activeZone === 'overview') ringMat.opacity = 0;
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableZones, false);
    if (hits.length > 0 && hits[0].object.userData.zoneId) {
      selectZone(hits[0].object.userData.zoneId);
    }
  });

  const projVec = new THREE.Vector3();
  function updatePins() {
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    Object.entries(pinElements).forEach(([key, el]) => {
      const z = ZONES[key];
      projVec.copy(z.pinPos).project(camera);
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;

      const outOfBounds = projVec.z > 1 || x < 42 || x > w - 42 || y < 52 || y > h - 84;
      el.classList.toggle('is-hidden', outOfBounds);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    });
  }

  const resizeObserver = new ResizeObserver(() => {
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (!w || !h) return;
    const asp = w / h;
    const f = getFrustumSize();
    camera.left = (-f * asp) / 2;
    camera.right = (f * asp) / 2;
    camera.top = f / 2;
    camera.bottom = -f / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    evaluateScrollGlide();
  });
  resizeObserver.observe(canvasWrap);

  let isVisible = true;
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0].isIntersecting;
    },
    { threshold: 0.05 }
  );
  visibilityObserver.observe(stageEl);

  const desiredCamPosVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (mixer) mixer.update(delta);
    if (cityScene) {
      cityScene.animatedItems.forEach((fn) => fn(elapsed));
    }

    if (!userDraggingOrbit) {
      controls.target.lerp(desiredTarget, 0.085);
      if (!manualAngleActive) {
        desiredCamPosVec.copy(controls.target).add(ISO_OFFSET);
        camera.position.lerp(desiredCamPosVec, 0.085);
      }
      const targetZoom = THREE.MathUtils.clamp(desiredZoom * userZoomMultiplier, 0.72, 3.2);
      if (Math.abs(camera.zoom - targetZoom) > 0.001) {
        camera.zoom = THREE.MathUtils.lerp(camera.zoom, targetZoom, 0.085);
        camera.updateProjectionMatrix();
      }
    }

    if (ringMat.opacity > 0.01) {
      const s = 1 + Math.sin(elapsed * 3.5) * 0.04;
      highlightRing.scale.set(s, s, 1);
    }

    const showBeacons = activeZone === 'overview';
    overviewBeacons.forEach((b) => {
      b.mesh.visible = showBeacons;
      if (showBeacons) {
        const cycle = (elapsed * 0.72 + b.phase) % 1.0;
        const sc = 0.7 + cycle * 1.45;
        b.mesh.scale.set(sc, sc, 1);
        b.mat.opacity = (1 - cycle) * 0.4;
      }
    });

    controls.update();
    updatePins();
    renderer.render(scene, camera);
  }

  animate();
}

function safeStart() {
  initNasavHomeDiorama().catch((err) => {
    console.error('[Nasav 3D Diorama]', err);
    const loader = document.getElementById('dioramaLoader');
    if (loader) loader.classList.add('is-hidden');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', safeStart);
} else {
  safeStart();
}
