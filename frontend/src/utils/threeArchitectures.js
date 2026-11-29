import * as THREE from 'three';
import {
  getItalianMarbleTexture,
  getHardwoodPlankTexture,
  getPorcelainTileTexture,
  getArchitecturalTravertineTexture,
  getLawnGrassTexture,
  getAsphaltRoadTexture,
  getTerracottaRoofTexture,
  getFabricTexture,
  getWaterNormalTexture
} from './threeTextures';

/**
 * Detects the architectural archetype for a given property
 */
export function detectPropertyArchetype(property) {
  const typeStr = (property?.property_type || '').toLowerCase();
  const nameStr = (property?.name || '').toLowerCase();
  const descStr = (property?.description || '').toLowerCase();
  const combined = `${typeStr} ${nameStr} ${descStr}`;

  if (combined.includes('plot') || combined.includes('land') || combined.includes('palms')) {
    return 'plot';
  }
  if (combined.includes('commercial') || combined.includes('office') || combined.includes('executive floor') || combined.includes('gateway')) {
    return 'commercial';
  }
  if (combined.includes('historic') || combined.includes('heritage') || combined.includes('colonial') || combined.includes('malabar')) {
    return 'heritage';
  }
  if (combined.includes('independent house') || combined.includes('nilayam') || combined.includes('cottage') || combined.includes('independent')) {
    return 'house';
  }
  if (combined.includes('penthouse') || combined.includes('sky duplex') || combined.includes('duplex') || combined.includes('flat') || combined.includes('apartment') || combined.includes('highline') || combined.includes('emerald')) {
    return 'penthouse';
  }
  if (combined.includes('villa') || combined.includes('sanctuary') || combined.includes('sea face') || combined.includes('compound') || combined.includes('magnolias')) {
    return 'villa';
  }

  // Fallback based on bedrooms or land area
  if ((property?.land_area_sqft || 0) > 4000) return 'villa';
  return 'penthouse';
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 1: PENTHOUSE / HIGH-RISE LUXURY APARTMENT
// ---------------------------------------------------------------------------------------------
export function buildPenthouseModel(scene, property) {
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  // PBR Textures
  const marbleTex = getItalianMarbleTexture();
  const woodTex = getHardwoodPlankTexture({ tone: 'walnut' });
  const fabricDarkTex = getFabricTexture({ baseColor: '#2C3540' });
  const waterNorm = getWaterNormalTexture();

  // Materials
  const marbleFloorMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.15,
    metalness: 0.08
  });
  const mezzanineWoodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.45,
    metalness: 0.05
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xF8F9FA, roughness: 0.7 });
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x1E2229, roughness: 0.3, metalness: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x98C5E9,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.9,
    transparent: true,
    opacity: 0.35,
    ior: 1.52
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x00A8CC,
    normalMap: waterNorm,
    roughness: 0.05,
    metalness: 0.85,
    transparent: true,
    opacity: 0.88
  });

  // 1. Skyscraper Tower Base (Podium 30 floors below)
  const towerBase = new THREE.Mesh(
    new THREE.BoxGeometry(32, 40, 26),
    new THREE.MeshStandardMaterial({ color: 0x1B2330, roughness: 0.5, metalness: 0.3 })
  );
  towerBase.position.set(0, -20, 0);
  towerBase.receiveShadow = true;
  modelGroup.add(towerBase);

  // Vertical curtain wall glass bands on tower facade
  for (let z of [-13.1, 13.1]) {
    for (let x = -12; x <= 12; x += 4) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.5, 38, 0.2), glassMat);
      band.position.set(x, -20, z);
      modelGroup.add(band);
    }
  }

  // 2. Penthouse Grand Main Floor Slab (Carrara Marble)
  const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 20), marbleFloorMat);
  mainFloor.position.set(0, 0.2, 0);
  mainFloor.receiveShadow = true;
  modelGroup.add(mainFloor);
  floorMeshes.push(mainFloor);

  // 3. Double-Height Living Salon Walls (Back and Side structural walls)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 7.5, 0.4), wallMat);
  backWall.position.set(0, 3.95, -10);
  backWall.castShadow = true;
  modelGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.5, 20), wallMat);
  leftWall.position.set(-13, 3.95, 0);
  leftWall.castShadow = true;
  modelGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.5, 20), wallMat);
  rightWall.position.set(13, 3.95, 0);
  rightWall.castShadow = true;
  modelGroup.add(rightWall);

  // 4. Floor-to-Ceiling Front Glass Curtain Wall with Dark Mullions
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(25.6, 7.2, 0.1), glassMat);
  frontGlass.position.set(0, 3.8, 9.9);
  modelGroup.add(frontGlass);

  // Mullion grid
  for (let x = -10; x <= 10; x += 5) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7.5, 0.3), mullionMat);
    mullion.position.set(x, 3.95, 10);
    modelGroup.add(mullion);
  }
  const transMullion = new THREE.Mesh(new THREE.BoxGeometry(25.8, 0.25, 0.3), mullionMat);
  transMullion.position.set(0, 4.0, 10);
  modelGroup.add(transMullion);

  // 5. Cantilevered Sky Terrace with Private Plunge Pool
  const terraceSlab = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x2A2E35, roughness: 0.6 })
  );
  terraceSlab.position.set(0, 0.2, 14);
  terraceSlab.receiveShadow = true;
  modelGroup.add(terraceSlab);
  floorMeshes.push(terraceSlab);

  // Frameless glass railing along terrace perimeter
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(26, 1.3, 0.08), glassMat);
  railFront.position.set(0, 1.05, 17.9);
  modelGroup.add(railFront);

  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 8), glassMat);
  railLeft.position.set(-12.95, 1.05, 14);
  modelGroup.add(railLeft);

  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 8), glassMat);
  railRight.position.set(12.95, 1.05, 14);
  modelGroup.add(railRight);

  // Sky Plunge Pool on terrace
  const poolBorder = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.6, 5),
    new THREE.MeshStandardMaterial({ color: 0xDCDED8, roughness: 0.3 })
  );
  poolBorder.position.set(7, 0.5, 14);
  modelGroup.add(poolBorder);

  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 4.4), waterMat);
  poolWater.position.set(7, 0.75, 14);
  modelGroup.add(poolWater);

  const poolLight = new THREE.PointLight(0x00E5FF, 1.4, 12);
  poolLight.position.set(7, 0.8, 14);
  scene.add(poolLight);

  // 6. Mezzanine Master Suite Floor
  const mezzanine = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 10), mezzanineWoodMat);
  mezzanine.position.set(-4.8, 4.2, -4.8);
  mezzanine.receiveShadow = true;
  modelGroup.add(mezzanine);
  floorMeshes.push(mezzanine);

  // Mezzanine glass balustrade looking over living room
  const mezBalustrade = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 0.08), glassMat);
  mezBalustrade.position.set(-4.8, 4.9, 0.2);
  modelGroup.add(mezBalustrade);

  // Floating open-tread staircase up to mezzanine
  for (let s = 0; s < 14; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 0.65), mezzanineWoodMat);
    step.position.set(4.0, 0.3 + s * 0.28, -8.0 + s * 0.55);
    step.castShadow = true;
    modelGroup.add(step);
  }

  // 7. Luxury Living Salon Furniture
  const sofaMat = new THREE.MeshStandardMaterial({ map: fabricDarkTex, roughness: 0.85 });
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 2.8), sofaMat);
  sofa.position.set(-5, 0.85, 4);
  sofa.castShadow = true;
  modelGroup.add(sofa);

  const sofaL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 4.5), sofaMat);
  sofaL.position.set(-9.2, 0.85, 4.8);
  sofaL.castShadow = true;
  modelGroup.add(sofaL);

  const coffeeTable = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.45, 1.8),
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.15 })
  );
  coffeeTable.position.set(-5, 0.65, 5.5);
  coffeeTable.castShadow = true;
  modelGroup.add(coffeeTable);

  // Minimalist Media Wall
  const mediaWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 3.5, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x1E2229, roughness: 0.4 })
  );
  mediaWall.position.set(-5, 2.5, -9.8);
  modelGroup.add(mediaWall);

  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 2.4, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x05070A, roughness: 0.2, metalness: 0.9 })
  );
  tvScreen.position.set(-5, 2.5, -9.65);
  modelGroup.add(tvScreen);

  // 8. Open Island Kitchen
  const island = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 1.3, 2.2),
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.2 })
  );
  island.position.set(6.5, 1.05, 3.5);
  island.castShadow = true;
  modelGroup.add(island);

  for (let bx = 4.5; bx <= 8.5; bx += 1.8) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.05, 16), mullionMat);
    stool.position.set(bx, 0.95, 5.2);
    stool.castShadow = true;
    modelGroup.add(stool);
  }

  // 9. Master Bedroom Suite on Mezzanine
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.7, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x2C3540, roughness: 0.7 })
  );
  bedFrame.position.set(-6, 4.75, -5.5);
  bedFrame.castShadow = true;
  modelGroup.add(bedFrame);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.5, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.6 })
  );
  mattress.position.set(-6, 5.2, -5.4);
  modelGroup.add(mattress);

  // 10. Penthouse Crown Roof Slab (Removable in Dollhouse mode)
  const roofGroup = new THREE.Group();
  const roofSlab = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.6, 24),
    new THREE.MeshStandardMaterial({ color: 0x1E2229, roughness: 0.5, metalness: 0.5 })
  );
  roofSlab.position.set(0, 7.8, 0);
  roofSlab.castShadow = true;
  roofGroup.add(roofSlab);
  modelGroup.add(roofGroup);

  // 11. Recessed Interior Spotlights
  const salonLight = new THREE.PointLight(0xFFF1DE, 1.6, 20);
  salonLight.position.set(-5, 6.5, 4);
  scene.add(salonLight);
  interiorLights.push(salonLight);

  const kitchenLight = new THREE.PointLight(0xFFF1DE, 1.5, 18);
  kitchenLight.position.set(6.5, 6.5, 3.5);
  scene.add(kitchenLight);
  interiorLights.push(kitchenLight);

  const bedLight = new THREE.PointLight(0xFFE4C4, 1.2, 14);
  bedLight.position.set(-6, 7.0, -5.5);
  scene.add(bedLight);
  interiorLights.push(bedLight);

  // Waypoints
  const waypoints = [
    { id: 'living', name: 'Grand Living Salon', pos: new THREE.Vector3(-4.5, 2.6, 3.5), floorY: 0.42, floorX: -4.5, floorZ: 3.5, yaw: -Math.PI * 0.75 },
    { id: 'kitchen', name: 'Chef Island Kitchen', pos: new THREE.Vector3(6.0, 2.6, 3.5), floorY: 0.42, floorX: 6.0, floorZ: 3.5, yaw: -Math.PI * 0.85 },
    { id: 'bedroom', name: 'Mezzanine Master Suite', pos: new THREE.Vector3(-5.5, 6.6, -4.5), floorY: 4.42, floorX: -5.5, floorZ: -4.5, yaw: 0 },
    { id: 'terrace', name: 'Sky Deck & Plunge Pool', pos: new THREE.Vector3(0, 2.4, 14.0), floorY: 0.42, floorX: 0, floorZ: 14.0, yaw: 0 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    poolLight,
    waterMesh: poolWater,
    waypoints,
    bounds: { minX: -11.5, maxX: 11.5, minZ: -8.5, maxZ: 16.5 },
    initialCamera: { pos: new THREE.Vector3(26, 18, 30), lookAt: new THREE.Vector3(0, 4, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 2: LUXURY CONTEMPORARY VILLA
// ---------------------------------------------------------------------------------------------
export function buildVillaModel(scene, property) {
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  // PBR Textures
  const travertineTex = getArchitecturalTravertineTexture();
  const lawnTex = getLawnGrassTexture();
  const oakTex = getHardwoodPlankTexture({ tone: 'oak' });
  const teakTex = getHardwoodPlankTexture({ tone: 'teak' });
  const waterNorm = getWaterNormalTexture();

  // Materials
  const travertineMat = new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.65 });
  const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.85 });
  const oakFloorMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.4 });
  const teakDeckMat = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3D2E24, roughness: 0.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8AC0E2,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.9,
    transparent: true,
    opacity: 0.4,
    ior: 1.5
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x00A8C6,
    normalMap: waterNorm,
    roughness: 0.08,
    metalness: 0.8,
    transparent: true,
    opacity: 0.85
  });

  // 1. Manicured Estate Grounds
  const grounds = new THREE.Mesh(new THREE.PlaneGeometry(85, 85), lawnMat);
  grounds.rotation.x = -Math.PI / 2;
  grounds.receiveShadow = true;
  modelGroup.add(grounds);
  floorMeshes.push(grounds);

  // 2. Villa Base Foundation Slab
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 22), travertineMat);
  foundation.position.set(-2, 0.2, 0);
  foundation.receiveShadow = true;
  modelGroup.add(foundation);
  floorMeshes.push(foundation);

  // Interior Oak Floor
  const intFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 20), oakFloorMat);
  intFloor.position.set(-2, 0.45, 0);
  intFloor.receiveShadow = true;
  modelGroup.add(intFloor);
  floorMeshes.push(intFloor);

  // 3. Sprawling Exterior Facades (Multi-Tier Volumes)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 0.4), travertineMat);
  backWall.position.set(-2, 3.3, -10);
  backWall.castShadow = true;
  modelGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, 20), travertineMat);
  leftWall.position.set(-15, 3.3, 0);
  leftWall.castShadow = true;
  modelGroup.add(leftWall);

  const midPillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.2, 0.6), darkWoodMat);
  midPillar.position.set(-2, 3.3, 10);
  midPillar.castShadow = true;
  modelGroup.add(midPillar);

  // Panoramic Motorized Glass Sliders to Pool
  const glassSliders = new THREE.Mesh(new THREE.BoxGeometry(24, 5.8, 0.1), glassMat);
  glassSliders.position.set(-2, 3.3, 10);
  modelGroup.add(glassSliders);

  // 4. Large Infinity Swimming Pool & Teak Sun Deck
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.35, 20), teakDeckMat);
  poolDeck.position.set(16, 0.2, 0);
  poolDeck.receiveShadow = true;
  modelGroup.add(poolDeck);
  floorMeshes.push(poolDeck);

  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 15), waterMat);
  poolWater.position.set(16, 0.38, 0);
  modelGroup.add(poolWater);

  const poolLight = new THREE.PointLight(0x00E5FF, 1.5, 14);
  poolLight.position.set(16, 0.5, 0);
  scene.add(poolLight);

  // Sun Loungers with Parasols
  for (let z of [-5, 0, 5]) {
    const lounger = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.35, 3.8),
      new THREE.MeshStandardMaterial({ color: 0xF5F5F0, roughness: 0.5 })
    );
    lounger.position.set(10.5, 0.45, z);
    lounger.castShadow = true;
    modelGroup.add(lounger);
  }

  // 5. Entrance Car Portico & Driveway
  const drive = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 24),
    new THREE.MeshStandardMaterial({ color: 0x3A3C38, roughness: 0.7 })
  );
  drive.rotation.x = -Math.PI / 2;
  drive.position.set(-10, 0.05, 20);
  drive.receiveShadow = true;
  modelGroup.add(drive);
  floorMeshes.push(drive);

  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 8), darkWoodMat);
  porticoRoof.position.set(-10, 4.5, 14);
  porticoRoof.castShadow = true;
  modelGroup.add(porticoRoof);

  // 6. Lush Tropical Palms & Landscaping
  const palmCoords = [[-24, 12], [-24, -12], [-20, 24], [25, 15], [25, -15]];
  palmCoords.forEach(([px, pz]) => {
    const palm = new THREE.Group();
    palm.position.set(px, 0, pz);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.4, 6.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.9 })
    );
    trunk.position.y = 3.25;
    trunk.castShadow = true;
    palm.add(trunk);

    for (let f = 0; f < 6; f++) {
      const frond = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 0.05, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x486B2F, roughness: 0.7 })
      );
      frond.position.set(0, 6.5, 0);
      frond.rotation.y = (f * Math.PI) / 3;
      frond.rotation.z = -0.35;
      frond.castShadow = true;
      palm.add(frond);
    }
    modelGroup.add(palm);
  });

  // 7. Interior Living Room & Kitchen
  const sofa = new THREE.Mesh(
    new THREE.BoxGeometry(7, 0.9, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x4A5568, roughness: 0.8 })
  );
  sofa.position.set(-5, 0.9, 4);
  sofa.castShadow = true;
  modelGroup.add(sofa);

  const island = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 1.3, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x2D3748, roughness: 0.5 })
  );
  island.position.set(5, 1.05, 3.5);
  modelGroup.add(island);

  // 8. Villa Flat Overhang Roof (Removable in Dollhouse mode)
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.5, 24),
    new THREE.MeshStandardMaterial({ color: 0x2E3440, roughness: 0.5 })
  );
  roof.position.set(-2, 6.5, 0);
  roof.castShadow = true;
  roofGroup.add(roof);
  modelGroup.add(roofGroup);

  // Interior Lights
  const salonLight = new THREE.PointLight(0xFFEEDD, 1.6, 18);
  salonLight.position.set(-5, 5.0, 3.5);
  scene.add(salonLight);
  interiorLights.push(salonLight);

  const kitchenLight = new THREE.PointLight(0xFFEEDD, 1.5, 18);
  kitchenLight.position.set(5, 5.0, 3.5);
  scene.add(kitchenLight);
  interiorLights.push(kitchenLight);

  const waypoints = [
    { id: 'living', name: 'Grand Living Pavilion', pos: new THREE.Vector3(-5.0, 2.7, 3.5), floorY: 0.52, floorX: -5.0, floorZ: 3.5, yaw: -Math.PI * 0.75 },
    { id: 'kitchen', name: 'Designer Kitchen', pos: new THREE.Vector3(5.0, 2.7, 3.5), floorY: 0.52, floorX: 5.0, floorZ: 3.5, yaw: -Math.PI * 0.85 },
    { id: 'bedroom', name: 'Master Garden Suite', pos: new THREE.Vector3(-6.0, 2.7, -4.5), floorY: 0.52, floorX: -6.0, floorZ: -4.5, yaw: -Math.PI * 0.95 },
    { id: 'pool', name: 'Poolside Teak Deck', pos: new THREE.Vector3(12.0, 2.2, 0), floorY: 0.42, floorX: 12.0, floorZ: 0, yaw: -Math.PI * 0.5 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    poolLight,
    waterMesh: poolWater,
    waypoints,
    bounds: { minX: -13.5, maxX: 19.5, minZ: -8.5, maxZ: 14.5 },
    initialCamera: { pos: new THREE.Vector3(30, 20, 32), lookAt: new THREE.Vector3(0, 3, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 3: INDEPENDENT HOUSE (G+1 RESIDENTIAL HOME)
// ---------------------------------------------------------------------------------------------
export function buildIndependentHouseModel(scene, property) {
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  // PBR Textures
  const roofTileTex = getTerracottaRoofTexture();
  const tileFloorTex = getPorcelainTileTexture();
  const lawnTex = getLawnGrassTexture();
  const woodPlankTex = getHardwoodPlankTexture({ tone: 'oak' });

  // Materials
  const stuccoMat = new THREE.MeshStandardMaterial({ color: 0xF5F3EE, roughness: 0.75 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x9A9E8F, roughness: 0.8 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: roofTileTex, roughness: 0.65 });
  const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileFloorTex, roughness: 0.35 });
  const lawnMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.85 });
  const teakMat = new THREE.MeshStandardMaterial({ map: woodPlankTex, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x90BFE0,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.88,
    transparent: true,
    opacity: 0.4,
    ior: 1.5
  });

  // 1. Plot Perimeter Compound Wall & Entrance Gate
  const grounds = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), lawnMat);
  grounds.rotation.x = -Math.PI / 2;
  grounds.receiveShadow = true;
  modelGroup.add(grounds);
  floorMeshes.push(grounds);

  // Perimeter boundary wall
  const compWallMat = new THREE.MeshStandardMaterial({ color: 0xD7DDD0, roughness: 0.8 });
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 40), compWallMat);
  wallL.position.set(-18, 1.1, 0);
  modelGroup.add(wallL);

  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 40), compWallMat);
  wallR.position.set(18, 1.1, 0);
  modelGroup.add(wallR);

  const wallB = new THREE.Mesh(new THREE.BoxGeometry(36, 2.2, 0.4), compWallMat);
  wallB.position.set(0, 1.1, -20);
  modelGroup.add(wallB);

  // Front Wall with Entrance Gate
  const wallFL = new THREE.Mesh(new THREE.BoxGeometry(13, 2.2, 0.4), compWallMat);
  wallFL.position.set(-11.5, 1.1, 20);
  modelGroup.add(wallFL);

  const wallFR = new THREE.Mesh(new THREE.BoxGeometry(13, 2.2, 0.4), compWallMat);
  wallFR.position.set(11.5, 1.1, 20);
  modelGroup.add(wallFR);

  // Entrance Gate Pillars & Nameplate
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 1.4), baseMat);
  pillarL.position.set(-5, 1.3, 20);
  modelGroup.add(pillarL);

  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 1.4), baseMat);
  pillarR.position.set(5, 1.3, 20);
  modelGroup.add(pillarR);

  // 2. Concrete Car Porch / Portico Driveway
  const drive = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 24),
    new THREE.MeshStandardMaterial({ color: 0x484B46, roughness: 0.75 })
  );
  drive.rotation.x = -Math.PI / 2;
  drive.position.set(0, 0.05, 10);
  drive.receiveShadow = true;
  modelGroup.add(drive);
  floorMeshes.push(drive);

  // 3. Ground Floor Building Structure (G)
  const gfSlab = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 18), tileFloorMat);
  gfSlab.position.set(0, 0.2, -1);
  gfSlab.receiveShadow = true;
  modelGroup.add(gfSlab);
  floorMeshes.push(gfSlab);

  // Exterior Walls Ground Floor
  const gfWallB = new THREE.Mesh(new THREE.BoxGeometry(20, 4.2, 0.4), stuccoMat);
  gfWallB.position.set(0, 2.3, -10);
  gfWallB.castShadow = true;
  modelGroup.add(gfWallB);

  const gfWallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 18), stuccoMat);
  gfWallL.position.set(-10, 2.3, -1);
  gfWallL.castShadow = true;
  modelGroup.add(gfWallL);

  const gfWallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 18), stuccoMat);
  gfWallR.position.set(10, 2.3, -1);
  gfWallR.castShadow = true;
  modelGroup.add(gfWallR);

  // Front Porch Columns
  for (let px of [-4.5, 4.5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 4.2, 16), stuccoMat);
    col.position.set(px, 2.3, 7.5);
    col.castShadow = true;
    modelGroup.add(col);
  }

  // 4. First Floor Structure (G+1) & Balcony
  const ffSlab = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 18), tileFloorMat);
  ffSlab.position.set(0, 4.4, -1);
  ffSlab.receiveShadow = true;
  modelGroup.add(ffSlab);
  floorMeshes.push(ffSlab);

  // First Floor Balcony Cantilever
  const ffBalcony = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 4.5), teakMat);
  ffBalcony.position.set(0, 4.4, 7.2);
  ffBalcony.receiveShadow = true;
  modelGroup.add(ffBalcony);
  floorMeshes.push(ffBalcony);

  // Balcony stainless steel & glass railing
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 0.08), glassMat);
  railFront.position.set(0, 5.1, 9.4);
  modelGroup.add(railFront);

  // 5. Terracotta Pitched Roof Overhangs
  const roofGroup = new THREE.Group();
  const roofGable = new THREE.Mesh(new THREE.ConeGeometry(14, 4.5, 4), roofTileMat);
  roofGable.rotation.y = Math.PI / 4;
  roofGable.position.set(0, 8.8, -1);
  roofGable.castShadow = true;
  roofGroup.add(roofGable);

  // Porch sloped tiled canopy
  const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 4.5), roofTileMat);
  porchCanopy.rotation.x = 0.25;
  porchCanopy.position.set(0, 4.6, 7.2);
  porchCanopy.castShadow = true;
  roofGroup.add(porchCanopy);

  modelGroup.add(roofGroup);

  // 6. Ground Floor Interior Furniture
  const sofa = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.8, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x556040, roughness: 0.7 })
  );
  sofa.position.set(-4.5, 0.8, 2.5);
  sofa.castShadow = true;
  modelGroup.add(sofa);

  const dining = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.1, 2.2),
    teakMat
  );
  dining.position.set(4.5, 0.95, -2);
  modelGroup.add(dining);

  // Interior Point Lights
  const livingLight = new THREE.PointLight(0xFFEEDD, 1.5, 14);
  livingLight.position.set(-4.5, 3.4, 2.5);
  scene.add(livingLight);
  interiorLights.push(livingLight);

  const ffLight = new THREE.PointLight(0xFFEEDD, 1.4, 14);
  ffLight.position.set(0, 6.8, 2);
  scene.add(ffLight);
  interiorLights.push(ffLight);

  const waypoints = [
    { id: 'living', name: 'Formal Living Room', pos: new THREE.Vector3(-4.5, 2.4, 2.5), floorY: 0.42, floorX: -4.5, floorZ: 2.5, yaw: -Math.PI * 0.75 },
    { id: 'dining', name: 'Family Dining & Kitchen', pos: new THREE.Vector3(4.5, 2.4, -2.0), floorY: 0.42, floorX: 4.5, floorZ: -2.0, yaw: -Math.PI * 0.85 },
    { id: 'bedroom', name: 'Ground Master Bedroom', pos: new THREE.Vector3(-5.0, 2.4, -5.5), floorY: 0.42, floorX: -5.0, floorZ: -5.5, yaw: -Math.PI * 0.95 },
    { id: 'balcony', name: 'First Floor Balcony', pos: new THREE.Vector3(0, 5.8, 7.2), floorY: 4.6, floorX: 0, floorZ: 7.2, yaw: 0 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -16.5, maxX: 16.5, minZ: -18.5, maxZ: 18.5 },
    initialCamera: { pos: new THREE.Vector3(26, 18, 28), lookAt: new THREE.Vector3(0, 3, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 4: RESIDENTIAL PLOTTED DEVELOPMENT (SURVEY PILLARS & ROAD)
// ---------------------------------------------------------------------------------------------
export function buildPlotModel(scene, property) {
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  // PBR Textures
  const roadTex = getAsphaltRoadTexture();
  const lawnTex = getLawnGrassTexture();

  // Materials
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.75 });
  const plotGrassMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.85 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xD0D4CC, roughness: 0.65 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xF8F9FA, roughness: 0.5 });
  const pillarCapMat = new THREE.MeshStandardMaterial({ color: 0xD32F2F, roughness: 0.4 }); // Statutory survey red cap

  // 1. Surrounding Development Land
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x5D7A42, roughness: 0.9 }));
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  modelGroup.add(terrain);
  floorMeshes.push(terrain);

  // 2. 40-Foot Wide Blacktop Access Road in Front
  const road = new THREE.Mesh(new THREE.PlaneGeometry(76, 14), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.05, 18);
  road.receiveShadow = true;
  modelGroup.add(road);
  floorMeshes.push(road);

  // Concrete road curbs along road boundary
  const curbFront = new THREE.Mesh(new THREE.BoxGeometry(76, 0.35, 0.4), curbMat);
  curbFront.position.set(0, 0.2, 11);
  modelGroup.add(curbFront);

  // 3. Clear Demarcated Plot Parcel (e.g. 40 ft x 60 ft = 2,400 sq.ft)
  const plotParcel = new THREE.Mesh(new THREE.PlaneGeometry(28, 36), plotGrassMat);
  plotParcel.rotation.x = -Math.PI / 2;
  plotParcel.position.set(0, 0.12, -7);
  plotParcel.receiveShadow = true;
  modelGroup.add(plotParcel);
  floorMeshes.push(plotParcel);

  // White boundary marker curbs delineating the plot borders
  const bFront = new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 0.25), curbMat);
  bFront.position.set(0, 0.2, 11);
  modelGroup.add(bFront);

  const bBack = new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 0.25), curbMat);
  bBack.position.set(0, 0.2, -25);
  modelGroup.add(bBack);

  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 36), curbMat);
  bLeft.position.set(-14, 0.2, -7);
  modelGroup.add(bLeft);

  const bRight = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 36), curbMat);
  bRight.position.set(14, 0.2, -7);
  modelGroup.add(bRight);

  // 4. Cadastral RCC Survey Demarcation Stones (4 Corners)
  const cornerCoords = [
    [-14, 11, 'P1 - NW'],
    [14, 11, 'P2 - NE'],
    [-14, -25, 'P3 - SW'],
    [14, -25, 'P4 - SE']
  ];

  cornerCoords.forEach(([cx, cz, label]) => {
    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(cx, 0, cz);

    // Concrete pillar body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.7), pillarMat);
    body.position.y = 0.7;
    body.castShadow = true;
    pillarGroup.add(body);

    // Official red pyramid top
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.45, 4), pillarCapMat);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.6;
    pillarGroup.add(cap);

    modelGroup.add(pillarGroup);
  });

  // 5. Professional Layout Signboard & Billboard
  const signGroup = new THREE.Group();
  signGroup.position.set(-8, 0, 9);

  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.8, 12), curbMat);
  postL.position.set(-2.5, 1.9, 0);
  signGroup.add(postL);

  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.8, 12), curbMat);
  postR.position.set(2.5, 1.9, 0);
  signGroup.add(postR);

  // Billboard Canvas
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 256;
  const sctx = signCanvas.getContext('2d');
  sctx.fillStyle = '#1E293B';
  sctx.fillRect(0, 0, 512, 256);
  sctx.strokeStyle = '#636B2F';
  sctx.lineWidth = 8;
  sctx.strokeRect(4, 4, 504, 248);

  sctx.fillStyle = '#D4DE95';
  sctx.font = 'bold 26px sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText(property?.name || 'RESIDENTIAL PLOT #42', 256, 60);

  sctx.fillStyle = '#FFFFFF';
  sctx.font = '18px sans-serif';
  sctx.fillText('RERA APPROVED · CLEAR TITLE DEED', 256, 110);
  sctx.fillText('40 FT ROAD FRONTAGE · G+2 ZONE', 256, 145);

  sctx.fillStyle = '#636B2F';
  sctx.fillRect(40, 180, 432, 45);
  sctx.fillStyle = '#FFFFFF';
  sctx.font = 'bold 20px sans-serif';
  sctx.fillText('READY FOR VILLA CONSTRUCTION', 256, 210);

  const signTex = new THREE.CanvasTexture(signCanvas);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 2.6, 0.15),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
  );
  signBoard.position.set(0, 2.7, 0);
  signGroup.add(signBoard);
  modelGroup.add(signGroup);

  // 6. Surveyor Tripod & Theodolite Station on Corner
  const tripodGroup = new THREE.Group();
  tripodGroup.position.set(11, 0, 8);
  for (let a = 0; a < 3; a++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), pillarMat);
    leg.position.set(Math.cos(a * 2.1) * 0.5, 1.1, Math.sin(a * 2.1) * 0.5);
    leg.rotation.z = Math.cos(a * 2.1) * 0.25;
    leg.rotation.x = Math.sin(a * 2.1) * 0.25;
    tripodGroup.add(leg);
  }
  const theodolite = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.5, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.3 })
  );
  theodolite.position.y = 2.4;
  tripodGroup.add(theodolite);
  modelGroup.add(tripodGroup);

  // 7. Avenue Trees & Solar Street Light Poles along Road
  for (let tx of [-28, -14, 14, 28]) {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, 13);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.3, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.9 })
    );
    trunk.position.y = 1.6;
    tree.add(trunk);
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x4B6B2F, roughness: 0.8 })
    );
    foliage.position.y = 3.6;
    tree.add(foliage);
    modelGroup.add(tree);
  }

  // Streetlight
  const streetLight = new THREE.PointLight(0xFFF4D0, 1.8, 25);
  streetLight.position.set(0, 6.5, 14);
  scene.add(streetLight);
  interiorLights.push(streetLight);

  // Waypoints for Land Parcel
  const waypoints = [
    { id: 'road', name: '40-Ft Road Frontage', pos: new THREE.Vector3(0, 2.2, 16.0), floorY: 0.15, floorX: 0, floorZ: 16.0, yaw: Math.PI },
    { id: 'center', name: 'Plot Center Benchmark', pos: new THREE.Vector3(0, 2.2, -7.0), floorY: 0.15, floorX: 0, floorZ: -7.0, yaw: 0 },
    { id: 'cornerP1', name: 'Corner Pillar P1 (NW)', pos: new THREE.Vector3(-12.0, 2.0, 9.0), floorY: 0.15, floorX: -14.0, floorZ: 11.0, yaw: -Math.PI * 0.75 },
    { id: 'cornerP4', name: 'Rear Boundary P4 (SE)', pos: new THREE.Vector3(12.0, 2.0, -23.0), floorY: 0.15, floorX: 14.0, floorZ: -25.0, yaw: Math.PI * 0.25 }
  ];

  return {
    modelGroup,
    roofGroup: new THREE.Group(),
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -24, maxX: 24, minZ: -32, maxZ: 22 },
    initialCamera: { pos: new THREE.Vector3(28, 22, 32), lookAt: new THREE.Vector3(0, 2, -5) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 5: COMMERCIAL EXECUTIVE FLOOR
// ---------------------------------------------------------------------------------------------
export function buildCommercialModel(scene, property) {
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  const tileTex = getPorcelainTileTexture({ baseColor: '#DFE2D6', groutColor: '#8C9084' });
  const floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.25 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xF3F4F1, roughness: 0.65 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x90BFE0,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.9,
    transparent: true,
    opacity: 0.35
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 22), floorMat);
  floor.position.set(0, 0.2, 0);
  floor.receiveShadow = true;
  modelGroup.add(floor);
  floorMeshes.push(floor);

  // Exterior Glass Curtain Walls
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 5.5, 0.15), glassMat);
  backGlass.position.set(0, 3.0, -11);
  modelGroup.add(backGlass);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 5.5, 0.15), glassMat);
  frontGlass.position.set(0, 3.0, 11);
  modelGroup.add(frontGlass);

  // Boardroom Glass Cubicle
  const boardRoom = new THREE.Mesh(new THREE.BoxGeometry(10, 5.0, 0.1), glassMat);
  boardRoom.position.set(-6, 2.7, 0);
  modelGroup.add(boardRoom);

  // Conference Table
  const confTable = new THREE.Mesh(
    new THREE.BoxGeometry(7, 1.2, 3),
    new THREE.MeshStandardMaterial({ color: 0x2A3342, roughness: 0.4 })
  );
  confTable.position.set(-6, 1.0, -5);
  modelGroup.add(confTable);

  const roofGroup = new THREE.Group();
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.4, 22),
    new THREE.MeshStandardMaterial({ color: 0x2B313B, roughness: 0.6 })
  );
  ceiling.position.set(0, 5.5, 0);
  roofGroup.add(ceiling);
  modelGroup.add(roofGroup);

  const officeLight = new THREE.PointLight(0xFFFFFF, 1.6, 18);
  officeLight.position.set(0, 4.8, 0);
  scene.add(officeLight);
  interiorLights.push(officeLight);

  const waypoints = [
    { id: 'boardroom', name: 'Executive Boardroom', pos: new THREE.Vector3(-6.0, 2.5, -4.5), floorY: 0.42, floorX: -6.0, floorZ: -4.5, yaw: 0 },
    { id: 'reception', name: 'Reception & Workstations', pos: new THREE.Vector3(6.0, 2.5, 4.0), floorY: 0.42, floorX: 6.0, floorZ: 4.0, yaw: -Math.PI * 0.75 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -12, maxX: 12, minZ: -9, maxZ: 9 },
    initialCamera: { pos: new THREE.Vector3(26, 16, 26), lookAt: new THREE.Vector3(0, 2.5, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 6: HISTORIC COLONIAL / HERITAGE ESTATE
// ---------------------------------------------------------------------------------------------
export function buildHeritageModel(scene, property) {
  // Delegate to enhanced villa model with heritage classical tweaks
  return buildVillaModel(scene, property);
}
