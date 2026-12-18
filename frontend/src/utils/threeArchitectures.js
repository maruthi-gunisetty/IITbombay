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
import { getPropertyArchitecturalProfile } from './propertyProfiles';

/**
 * Detects the architectural archetype for a given property using its unified profile.
 */
export function detectPropertyArchetype(property) {
  return getPropertyArchitecturalProfile(property).archetype;
}

/**
 * Builds property-specific environmental surroundings around the residence.
 */
function buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes) {
  const { envType, palette } = profile;
  const lawnTex = getLawnGrassTexture();
  const roadTex = getAsphaltRoadTexture();
  const waterNorm = getWaterNormalTexture();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: lawnTex,
    color: palette.groundHex,
    roughness: 0.88
  });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78 });
  const envWaterMat = new THREE.MeshStandardMaterial({
    color: palette.waterHex,
    normalMap: waterNorm,
    roughness: 0.08,
    metalness: 0.82,
    transparent: true,
    opacity: 0.9
  });

  if (envType === 'lake') {
    // Powai Lake panoramic water basin + distant hillside silhouettes
    const lakePlane = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), envWaterMat);
    lakePlane.rotation.x = -Math.PI / 2;
    lakePlane.position.set(0, -34, 0);
    modelGroup.add(lakePlane);

    const hillMat = new THREE.MeshStandardMaterial({ color: 0x375239, roughness: 0.92 });
    [[-45, -34, -55, 22], [35, -34, -60, 26], [62, -34, -20, 18]].forEach(([hx, hy, hz, hr]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hr * 0.75, 7), hillMat);
      hill.position.set(hx, hy + hr * 0.3, hz);
      modelGroup.add(hill);
    });
    return;
  }

  if (envType === 'ocean') {
    // Endless Arabian Sea horizon along +Z seafront + promenade seawall + coastal palms
    const coastalLawn = new THREE.Mesh(new THREE.PlaneGeometry(130, 80), terrainMat);
    coastalLawn.rotation.x = -Math.PI / 2;
    coastalLawn.position.set(0, 0, -16);
    coastalLawn.receiveShadow = true;
    modelGroup.add(coastalLawn);
    floorMeshes.push(coastalLawn);

    const seawall = new THREE.Mesh(
      new THREE.BoxGeometry(130, 1.2, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xe5e2da, roughness: 0.7 })
    );
    seawall.position.set(0, 0.5, 24);
    modelGroup.add(seawall);

    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(220, 110), envWaterMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, -0.4, 79);
    modelGroup.add(ocean);

    // Coastal palms
    [[-26, 20], [-14, 21], [24, 20], [34, 21]].forEach(([px, pz]) => {
      addTropicalPalm(modelGroup, px, pz, 7.2);
    });
    return;
  }

  // Standard base grounds
  const baseGround = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), terrainMat);
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.receiveShadow = true;
  modelGroup.add(baseGround);
  floorMeshes.push(baseGround);

  if (envType === 'golf') {
    // Championship 18-hole fairways, putting green, sand bunkers & golf flagstick
    const fairwayMat = new THREE.MeshStandardMaterial({ color: 0x357a38, roughness: 0.8 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.65 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xead8b1, roughness: 0.95 });

    const fairway = new THREE.Mesh(new THREE.BoxGeometry(85, 0.08, 28), fairwayMat);
    fairway.position.set(0, 0.04, 34);
    fairway.receiveShadow = true;
    modelGroup.add(fairway);
    floorMeshes.push(fairway);

    const puttingGreen = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.12, 24), greenMat);
    puttingGreen.position.set(18, 0.06, 33);
    modelGroup.add(puttingGreen);

    const bunker = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5, 0.09, 18), sandMat);
    bunker.position.set(-14, 0.05, 31);
    modelGroup.add(bunker);

    const flagPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    flagPole.position.set(18, 1.8, 33);
    modelGroup.add(flagPole);

    const flagCloth = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.65, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xdc2626 })
    );
    flagCloth.position.set(18.55, 3.25, 33);
    modelGroup.add(flagCloth);
  } else if (envType === 'hills_granite') {
    // Jubilee Hills Deccan granite boulders around plateau
    const graniteMat = new THREE.MeshStandardMaterial({ color: 0x73706a, roughness: 0.95 });
    [
      [-28, 1.8, -16, 3.4],
      [-32, 2.5, -12, 4.6],
      [30, 1.5, -20, 3.8],
      [33, 2.2, 14, 3.2],
      [-26, 1.2, 22, 2.7]
    ].forEach(([bx, by, bz, br]) => {
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), graniteMat);
      boulder.scale.set(1.2, 0.72, 1.0);
      boulder.position.set(bx, by * 0.6, bz);
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      modelGroup.add(boulder);
    });
  } else if (envType === 'bamboo_garden') {
    // Pali Hill stone planter walls + tall segmented bamboo stalks
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x5f8d38, roughness: 0.6 });
    [
      [-22, -16], [-21, -14], [-22, -12], [-21, -10],
      [-22, 6], [-21, 8], [-22, 10],
      [25, -14], [26, -12], [25, -10]
    ].forEach(([bx, bz]) => {
      for (let k = 0; k < 3; k++) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 8.2 + k * 0.8, 6), bambooMat);
        stalk.position.set(bx + (k - 1) * 0.45, 4.1, bz + (k % 2) * 0.4);
        stalk.castShadow = true;
        modelGroup.add(stalk);
      }
    });
  } else if (envType === 'desert_courtyard') {
    // Rajasthan Sandstone Courtyard Arches, Desert Palms & Reflecting Oasis Pool
    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.85 });
    const pavMat = new THREE.MeshStandardMaterial({ color: 0xc27c4e, roughness: 0.75 });
    // Desert oasis reflection pool in courtyard
    const oasisRim = new THREE.Mesh(new THREE.BoxGeometry(14, 0.7, 10), sandstoneMat);
    oasisRim.position.set(0, 0.35, 22);
    modelGroup.add(oasisRim);
    const oasisWater = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.12, 8.2), envWaterMat);
    oasisWater.position.set(0, 0.72, 22);
    modelGroup.add(oasisWater);
    // Flanking sandstone chhatri pillars
    [[-16, 18], [16, 18], [-22, -14], [22, -14]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.2, 1.6), sandstoneMat);
      col.position.set(px, 2.6, pz);
      modelGroup.add(col);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 8), pavMat);
      dome.position.set(px, 6.0, pz);
      modelGroup.add(dome);
      addTropicalPalm(modelGroup, px + (px < 0 ? -5 : 5), pz, 6.8);
    });
  } else if (envType === 'heritage_park') {
    // Circular carriage driveway & stone water fountain
    const driveMat = new THREE.MeshStandardMaterial({ color: 0xc2b9a7, roughness: 0.9 });
    const circleDrive = new THREE.Mesh(new THREE.RingGeometry(10, 15, 36), driveMat);
    circleDrive.rotation.x = -Math.PI / 2;
    circleDrive.position.set(0, 0.05, 22);
    circleDrive.receiveShadow = true;
    modelGroup.add(circleDrive);

    const fountainRim = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.6, 0.8, 24),
      new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.65 })
    );
    fountainRim.position.set(0, 0.4, 22);
    modelGroup.add(fountainRim);

    const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.1, 24), envWaterMat);
    fountainWater.position.set(0, 0.82, 22);
    modelGroup.add(fountainWater);

    // Wide-canopy heritage Banyan trees
    [[-26, 20], [26, 20], [-28, -14], [28, -14]].forEach(([tx, tz]) => {
      addCanopyTree(modelGroup, tx, tz, 1.45);
    });
  } else if (envType === 'it_corridor') {
    // HITEC City plaza road + adjacent glass skyscraper silhouettes
    const road = new THREE.Mesh(new THREE.PlaneGeometry(110, 16), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.04, 28);
    modelGroup.add(road);

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x1e2d40, roughness: 0.3, metalness: 0.65 });
    [[-42, -26, 16, 46, 16], [42, -24, 18, 52, 16], [-44, 18, 14, 34, 14]].forEach(([tx, tz, w, h, d]) => {
      const bgTower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
      bgTower.position.set(tx, h / 2, tz);
      modelGroup.add(bgTower);
    });
  } else if (envType === 'school_town' || envType === 'urban_avenue' || envType === 'coastal_sector') {
    // Street lane in front + street trees
    const road = new THREE.Mesh(new THREE.PlaneGeometry(110, 11), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.04, 27);
    road.receiveShadow = true;
    modelGroup.add(road);
    floorMeshes.push(road);

    if (envType === 'school_town') {
      // Neighboring school campus gate block across the street
      const schoolWall = new THREE.Mesh(
        new THREE.BoxGeometry(36, 3.2, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.85 })
      );
      schoolWall.position.set(0, 1.6, 36);
      modelGroup.add(schoolWall);
      const schoolBldg = new THREE.Mesh(
        new THREE.BoxGeometry(26, 6.2, 10),
        new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.8 })
      );
      schoolBldg.position.set(0, 3.1, 44);
      modelGroup.add(schoolBldg);
    }

    [-26, -14, 14, 26].forEach((tx) => {
      if (envType === 'coastal_sector') addTropicalPalm(modelGroup, tx, 20.5, 5.5);
      else addCanopyTree(modelGroup, tx, 20.5, 1.0);
    });
  }
}

function addTropicalPalm(group, px, pz, height = 6.5) {
  const palm = new THREE.Group();
  palm.position.set(px, 0, pz);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.36, height, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  trunk.position.y = height / 2;
  trunk.castShadow = true;
  palm.add(trunk);

  for (let f = 0; f < 6; f++) {
    const frond = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.05, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x486b2f, roughness: 0.7 })
    );
    frond.position.set(0, height, 0);
    frond.rotation.y = (f * Math.PI) / 3;
    frond.rotation.z = -0.35;
    frond.castShadow = true;
    palm.add(frond);
  }
  group.add(palm);
}

function addCanopyTree(group, px, pz, scale = 1.0) {
  const tree = new THREE.Group();
  tree.position.set(px, 0, pz);
  tree.scale.setScalar(scale);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.36, 3.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  trunk.position.y = 1.75;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0x3e6632, roughness: 0.85 })
  );
  canopy.position.y = 4.2;
  canopy.castShadow = true;
  tree.add(canopy);
  group.add(tree);
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 1: PENTHOUSE / SKY DUPLEX OVER WATER OR SKYLINE
// ---------------------------------------------------------------------------------------------
export function buildPenthouseModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const marbleTex = getItalianMarbleTexture();
  const woodTex = getHardwoodPlankTexture({ tone: 'walnut' });
  const fabricDarkTex = getFabricTexture({ baseColor: '#2C3540' });
  const waterNorm = getWaterNormalTexture();

  const marbleFloorMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.15, metalness: 0.08 });
  const mezzanineWoodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45, metalness: 0.05 });
  const wallMat = new THREE.MeshStandardMaterial({ color: profile.palette.wallHex, roughness: 0.7 });
  const mullionMat = new THREE.MeshStandardMaterial({ color: profile.palette.trimHex, roughness: 0.3, metalness: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x98c5e9,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.88,
    transparent: true,
    opacity: 0.35,
    ior: 1.52
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: profile.palette.waterHex,
    normalMap: waterNorm,
    roughness: 0.05,
    metalness: 0.85,
    transparent: true,
    opacity: 0.88
  });

  // 1. Skyscraper Tower Podium
  const towerBase = new THREE.Mesh(
    new THREE.BoxGeometry(30, 34, 24),
    new THREE.MeshStandardMaterial({ color: profile.palette.trimHex, roughness: 0.5, metalness: 0.3 })
  );
  towerBase.position.set(0, -17, 0);
  towerBase.receiveShadow = true;
  modelGroup.add(towerBase);

  for (let z of [-12.1, 12.1]) {
    for (let x = -10; x <= 10; x += 5) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.4, 32, 0.2), glassMat);
      band.position.set(x, -17, z);
      modelGroup.add(band);
    }
  }

  // 2. Penthouse Main Floor
  const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 20), marbleFloorMat);
  mainFloor.position.set(0, 0.2, 0);
  mainFloor.receiveShadow = true;
  modelGroup.add(mainFloor);
  floorMeshes.push(mainFloor);

  // 3. Structural Walls + Curtain Glass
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

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(25.6, 7.2, 0.1), glassMat);
  frontGlass.position.set(0, 3.8, 9.9);
  modelGroup.add(frontGlass);

  for (let x = -10; x <= 10; x += 5) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7.5, 0.3), mullionMat);
    mullion.position.set(x, 3.95, 10);
    modelGroup.add(mullion);
  }

  // 4. Cantilevered Sky Terrace & Plunge Pool
  const terraceSlab = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.6 })
  );
  terraceSlab.position.set(0, 0.2, 14);
  terraceSlab.receiveShadow = true;
  modelGroup.add(terraceSlab);
  floorMeshes.push(terraceSlab);

  const railFront = new THREE.Mesh(new THREE.BoxGeometry(26, 1.3, 0.08), glassMat);
  railFront.position.set(0, 1.05, 17.9);
  modelGroup.add(railFront);

  const poolBorder = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.6, 5),
    new THREE.MeshStandardMaterial({ color: 0xdcded8, roughness: 0.3 })
  );
  poolBorder.position.set(7, 0.5, 14);
  modelGroup.add(poolBorder);

  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 4.4), waterMat);
  poolWater.position.set(7, 0.75, 14);
  modelGroup.add(poolWater);

  const poolLight = new THREE.PointLight(0x00e5ff, 1.4, 12);
  poolLight.position.set(7, 0.8, 14);
  scene.add(poolLight);

  // 5. Mezzanine Floor & Staircase
  const mezzanine = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 10), mezzanineWoodMat);
  mezzanine.position.set(-4.8, 4.2, -4.8);
  mezzanine.receiveShadow = true;
  modelGroup.add(mezzanine);
  floorMeshes.push(mezzanine);

  for (let s = 0; s < 14; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 0.65), mezzanineWoodMat);
    step.position.set(4.0, 0.3 + s * 0.28, -8.0 + s * 0.55);
    step.castShadow = true;
    modelGroup.add(step);
  }

  // 6. Living Salon & Island Kitchen
  const sofaMat = new THREE.MeshStandardMaterial({ map: fabricDarkTex, roughness: 0.85 });
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 2.8), sofaMat);
  sofa.position.set(-5, 0.85, 4);
  sofa.castShadow = true;
  modelGroup.add(sofa);

  const island = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.3, 2.2), marbleFloorMat);
  island.position.set(6.5, 1.05, 3.5);
  island.castShadow = true;
  modelGroup.add(island);

  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.7, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x2c3540, roughness: 0.7 })
  );
  bedFrame.position.set(-6, 4.75, -5.5);
  modelGroup.add(bedFrame);

  // Roof
  const roofGroup = new THREE.Group();
  const roofSlab = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.6, 24),
    new THREE.MeshStandardMaterial({ color: profile.palette.roofHex, roughness: 0.5, metalness: 0.4 })
  );
  roofSlab.position.set(0, 7.8, 0);
  roofSlab.castShadow = true;
  roofGroup.add(roofSlab);
  modelGroup.add(roofGroup);

  const salonLight = new THREE.PointLight(0xfff1de, 1.6, 20);
  salonLight.position.set(-5, 6.5, 4);
  scene.add(salonLight);
  interiorLights.push(salonLight);

  const waypoints = [
    { id: 'living', name: 'Sky Living Salon', pos: new THREE.Vector3(-4.5, 2.6, 3.5), floorY: 0.42, floorX: -4.5, floorZ: 3.5, yaw: -Math.PI * 0.75 },
    { id: 'kitchen', name: 'Island Kitchen', pos: new THREE.Vector3(6.0, 2.6, 3.5), floorY: 0.42, floorX: 6.0, floorZ: 3.5, yaw: -Math.PI * 0.85 },
    { id: 'bedroom', name: 'Mezzanine Master Suite', pos: new THREE.Vector3(-5.5, 6.6, -4.5), floorY: 4.42, floorX: -5.5, floorZ: -4.5, yaw: 0 },
    { id: 'terrace', name: 'Sky Pool Deck', pos: new THREE.Vector3(0, 2.4, 14.0), floorY: 0.42, floorX: 0, floorZ: 14.0, yaw: 0 }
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
// ARCHETYPE 1B: BOUTIQUE MULTI-FLOOR URBAN APARTMENT (e.g. Emerald Heights Indiranagar)
// ---------------------------------------------------------------------------------------------
export function buildApartmentModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const tileTex = getPorcelainTileTexture();
  const woodTex = getHardwoodPlankTexture({ tone: 'oak' });
  const floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35 });
  const oakMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 });
  const facadeMat = new THREE.MeshStandardMaterial({ color: profile.palette.wallHex, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: profile.palette.accentHex, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9bd0f0,
    roughness: 0.06,
    metalness: 0.1,
    transmission: 0.85,
    transparent: true,
    opacity: 0.38
  });

  // 4-Storey Boutique Apartment Tower Massing underneath top showcase flat
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(24, 14, 18),
    new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.7 })
  );
  podium.position.set(0, 7, 0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  modelGroup.add(podium);

  // Stacked front balconies on lower floors
  for (let fy = 3.5; fy <= 11; fy += 3.6) {
    const lowerBalc = new THREE.Mesh(new THREE.BoxGeometry(10, 0.35, 3.2), facadeMat);
    lowerBalc.position.set(-4, fy, 10.6);
    modelGroup.add(lowerBalc);
    const lowerGlass = new THREE.Mesh(new THREE.BoxGeometry(10, 1.0, 0.08), glassMat);
    lowerGlass.position.set(-4, fy + 0.6, 12.1);
    modelGroup.add(lowerGlass);
    const planterStrip = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.4, 2.2), accentMat);
    planterStrip.position.set(7.5, fy, 10.1);
    modelGroup.add(planterStrip);
  }

  // Top Cutaway Showcase Flat at y=14.2
  const baseY = 14.2;
  const flatFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.35, 18), floorMat);
  flatFloor.position.set(0, baseY, 0);
  flatFloor.receiveShadow = true;
  modelGroup.add(flatFloor);
  floorMeshes.push(flatFloor);

  // Back & side walls
  const bw = new THREE.Mesh(new THREE.BoxGeometry(24, 4.2, 0.35), facadeMat);
  bw.position.set(0, baseY + 2.2, -9);
  modelGroup.add(bw);
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.2, 18), facadeMat);
  lw.position.set(-12, baseY + 2.2, 0);
  modelGroup.add(lw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.2, 18), facadeMat);
  rw.position.set(12, baseY + 2.2, 0);
  modelGroup.add(rw);

  // Front deep corner balcony
  const topBalc = new THREE.Mesh(new THREE.BoxGeometry(13, 0.3, 4.2), oakMat);
  topBalc.position.set(-4, baseY, 11.1);
  modelGroup.add(topBalc);
  floorMeshes.push(topBalc);

  const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(13, 1.1, 0.08), glassMat);
  balconyRail.position.set(-4, baseY + 0.7, 13.1);
  modelGroup.add(balconyRail);

  // Sofa & Dining
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  sofa.position.set(-5, baseY + 0.6, 3);
  modelGroup.add(sofa);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 4.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  bed.position.set(6.5, baseY + 0.55, -4);
  modelGroup.add(bed);

  // Roof Crown
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(25.2, 0.5, 19.2),
    new THREE.MeshStandardMaterial({ color: profile.palette.roofHex, roughness: 0.5 })
  );
  roof.position.set(0, baseY + 4.4, 0);
  roofGroup.add(roof);
  modelGroup.add(roofGroup);

  const light = new THREE.PointLight(0xfff1de, 1.5, 18);
  light.position.set(0, baseY + 3.4, 2);
  scene.add(light);
  interiorLights.push(light);

  const waypoints = [
    { id: 'living', name: 'Apartment Living Salon', pos: new THREE.Vector3(-4.5, baseY + 1.8, 4.0), floorY: baseY + 0.2, floorX: -4.5, floorZ: 4.0, yaw: -Math.PI * 0.75 },
    { id: 'bedroom', name: 'Master Suite', pos: new THREE.Vector3(6.0, baseY + 1.8, -3.0), floorY: baseY + 0.2, floorX: 6.0, floorZ: -3.0, yaw: -Math.PI * 0.25 },
    { id: 'balcony', name: 'Avenue View Balcony', pos: new THREE.Vector3(-4.0, baseY + 1.8, 11.2), floorY: baseY + 0.2, floorX: -4.0, floorZ: 11.2, yaw: 0 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -11, maxX: 11, minZ: -8, maxZ: 12.5 },
    initialCamera: { pos: new THREE.Vector3(28, 28, 30), lookAt: new THREE.Vector3(0, 12, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 2: LUXURY CONTEMPORARY VILLA (Adapts by Floors, Scale, Palette & Surroundings)
// ---------------------------------------------------------------------------------------------
export function buildVillaModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const travertineTex = getArchitecturalTravertineTexture();
  const oakTex = getHardwoodPlankTexture({ tone: 'oak' });
  const teakTex = getHardwoodPlankTexture({ tone: 'teak' });
  const waterNorm = getWaterNormalTexture();

  const travertineMat = new THREE.MeshStandardMaterial({
    map: travertineTex,
    color: profile.palette.wallHex,
    roughness: 0.65
  });
  const oakFloorMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.4 });
  const teakDeckMat = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.55 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: profile.palette.trimHex, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: profile.palette.accentHex, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8ac0e2,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.88,
    transparent: true,
    opacity: 0.38,
    ior: 1.5
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: profile.palette.waterHex,
    normalMap: waterNorm,
    roughness: 0.08,
    metalness: 0.82,
    transparent: true,
    opacity: 0.86
  });

  const s = profile.footprintScale;
  const fW = Math.round(25 * s);
  const fD = Math.round(19 * s);
  const flipX = profile.wingLayout === 'L_wing_right' || profile.variantSeed % 2 === 1 ? -1 : 1;

  // 1. Foundation Slab & Hardwood Interior
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(fW + 2, 0.45, fD + 2), travertineMat);
  foundation.position.set(-2 * flipX, 0.22, 0);
  foundation.receiveShadow = true;
  modelGroup.add(foundation);
  floorMeshes.push(foundation);

  const intFloor = new THREE.Mesh(new THREE.BoxGeometry(fW, 0.1, fD), oakFloorMat);
  intFloor.position.set(-2 * flipX, 0.48, 0);
  intFloor.receiveShadow = true;
  modelGroup.add(intFloor);
  floorMeshes.push(intFloor);

  // 2. Ground Level Walls & Glass Sliders
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(fW, 5.2, 0.4), travertineMat);
  backWall.position.set(-2 * flipX, 3.0, -fD / 2);
  backWall.castShadow = true;
  modelGroup.add(backWall);

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, fD), travertineMat);
  sideWall.position.set((-2 - (fW / 2) * flipX), 3.0, 0);
  sideWall.castShadow = true;
  modelGroup.add(sideWall);

  // Secondary Courtyard Wing Volume for U_courtyard / pavilion_split
  if (profile.wingLayout === 'U_courtyard' || profile.wingLayout === 'pavilion_split') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(8, 5.0, 12), travertineMat);
    wing.position.set((fW / 2 - 2) * flipX, 2.7, -4);
    wing.castShadow = true;
    modelGroup.add(wing);
  }

  const midPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 0.6), trimWoodMat);
  midPillar.position.set(-2 * flipX, 3.0, fD / 2);
  midPillar.castShadow = true;
  modelGroup.add(midPillar);

  const glassSliders = new THREE.Mesh(new THREE.BoxGeometry(fW - 2, 4.8, 0.1), glassMat);
  glassSliders.position.set(-2 * flipX, 2.9, fD / 2);
  modelGroup.add(glassSliders);

  // 3. Unique Upper Tier Volumes Based on Floors & Variant
  const upperOffset = (profile.variantSeed % 3 === 0 ? 2.8 : profile.variantSeed % 3 === 1 ? -2.8 : 0) * flipX;
  const secondFloorSlab = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.82, 0.38, fD * 0.78), travertineMat);
  secondFloorSlab.position.set(-2 * flipX + upperOffset, 5.6, -1.5);
  secondFloorSlab.castShadow = true;
  secondFloorSlab.receiveShadow = true;
  modelGroup.add(secondFloorSlab);
  floorMeshes.push(secondFloorSlab);

  const sfWallB = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.82, 4.2, 0.35), travertineMat);
  sfWallB.position.set(-2 * flipX + upperOffset, 7.8, -1.5 - (fD * 0.78) / 2);
  sfWallB.castShadow = true;
  modelGroup.add(sfWallB);

  const sfGlassF = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.8, 3.8, 0.1), glassMat);
  sfGlassF.position.set(-2 * flipX + upperOffset, 7.7, -1.5 + (fD * 0.78) / 2);
  modelGroup.add(sfGlassF);

  const sfTrim = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.84, 0.3, fD * 0.8), accentMat);
  sfTrim.position.set(-2 * flipX + upperOffset, 5.45, -1.5);
  modelGroup.add(sfTrim);

  let topRoofY = 10.1;
  if (profile.floors >= 3) {
    const thirdSlab = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.5, 0.35, fD * 0.55), travertineMat);
    thirdSlab.position.set(-4 * flipX, 10.0, -2.5);
    thirdSlab.castShadow = true;
    modelGroup.add(thirdSlab);
    const thirdGlass = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.48, 3.6, fD * 0.52), glassMat);
    thirdGlass.position.set(-4 * flipX, 11.9, -2.5);
    modelGroup.add(thirdGlass);
    topRoofY = 13.8;
  }

  // 4. Pool Placement Driven by profile.poolSide (front, left, or right)
  const isFrontPool = profile.poolSide === 'front';
  const poolX = isFrontPool ? -2 * flipX : profile.poolSide === 'left' ? -(fW / 2 + 5.5) : fW / 2 + 4.5;
  const poolZ = isFrontPool ? fD / 2 + 5.5 : 0;
  const poolW = isFrontPool ? 16 : 11;
  const poolD = isFrontPool ? 8 : 16;

  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(poolW + 2, 0.35, poolD + 2), teakDeckMat);
  poolDeck.position.set(poolX, 0.2, poolZ);
  poolDeck.receiveShadow = true;
  modelGroup.add(poolDeck);
  floorMeshes.push(poolDeck);

  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(poolW - 1.5, 0.12, poolD - 2), waterMat);
  poolWater.position.set(poolX, 0.39, poolZ);
  modelGroup.add(poolWater);

  const poolLight = new THREE.PointLight(0x00e5ff, 1.5, 16);
  poolLight.position.set(poolX, 0.6, poolZ);
  scene.add(poolLight);

  // 5. Roof Crown (Varying Pergola Sun-Louvers vs Cantilevered Crown vs Stepped Roof)
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(fW + 2, 0.5, fD + 2),
    new THREE.MeshStandardMaterial({ color: profile.palette.roofHex, roughness: 0.5 })
  );
  roof.position.set(-2 * flipX, topRoofY, -1.5);
  roof.castShadow = true;
  roofGroup.add(roof);

  if (profile.roofStyle === 'pergola_overhang') {
    for (let px = -fW / 2; px <= fW / 2; px += 2.2) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 6), trimWoodMat);
      slat.position.set(px, 5.7, fD / 2 + 2.5);
      roofGroup.add(slat);
    }
  } else if (profile.roofStyle === 'stepped_crown') {
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(fW * 0.55, 0.6, fD * 0.55),
      accentMat
    );
    crown.position.set(-2 * flipX, topRoofY + 0.55, -1.5);
    roofGroup.add(crown);
  }
  modelGroup.add(roofGroup);

  // Interior Sofa & Island
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 2.8), new THREE.MeshStandardMaterial({ color: 0x4a5568 }));
  sofa.position.set(-5, 0.9, 3.8);
  modelGroup.add(sofa);

  const island = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 2.0), trimWoodMat);
  island.position.set(4.5, 1.05, 3.2);
  modelGroup.add(island);

  const salonLight = new THREE.PointLight(0xffeedd, 1.6, 18);
  salonLight.position.set(-5, 4.6, 3.5);
  scene.add(salonLight);
  interiorLights.push(salonLight);

  const waypoints = [
    { id: 'living', name: 'Grand Living Pavilion', pos: new THREE.Vector3(-5.0, 2.7, 3.5), floorY: 0.52, floorX: -5.0, floorZ: 3.5, yaw: -Math.PI * 0.75 },
    { id: 'kitchen', name: 'Show Kitchen', pos: new THREE.Vector3(4.5, 2.7, 3.5), floorY: 0.52, floorX: 4.5, floorZ: 3.5, yaw: -Math.PI * 0.85 },
    { id: 'pool', name: 'Infinity Pool Deck', pos: new THREE.Vector3(poolX, 2.2, poolZ), floorY: 0.42, floorX: poolX, floorZ: poolZ, yaw: -Math.PI * 0.5 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    poolLight,
    waterMesh: poolWater,
    waypoints,
    bounds: { minX: -14, maxX: 18, minZ: -12, maxZ: 18 },
    initialCamera: { pos: new THREE.Vector3(32, 22, 34), lookAt: new THREE.Vector3(0, 4, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 3: INDEPENDENT HOUSE (Supports Both G+1 Coastal & Compact Single-Storey Town Home)
// ---------------------------------------------------------------------------------------------
export function buildIndependentHouseModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const roofTileTex = getTerracottaRoofTexture();
  const tileFloorTex = getPorcelainTileTexture();
  const woodPlankTex = getHardwoodPlankTexture({ tone: 'oak' });

  const stuccoMat = new THREE.MeshStandardMaterial({ color: profile.palette.wallHex, roughness: 0.75 });
  const baseMat = new THREE.MeshStandardMaterial({ color: profile.palette.trimHex, roughness: 0.8 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: roofTileTex, color: profile.palette.roofHex, roughness: 0.65 });
  const tileFloorMat = new THREE.MeshStandardMaterial({ map: tileFloorTex, roughness: 0.35 });
  const teakMat = new THREE.MeshStandardMaterial({ map: woodPlankTex, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x90bfe0,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.88,
    transparent: true,
    opacity: 0.4
  });

  const isSingleFloor = profile.floors <= 1 || profile.builtUpSqft <= 1600;
  const s = profile.footprintScale;
  const hW = Math.round(20 * s);
  const hD = Math.round(17 * s);

  // Compound Wall around Plot
  const compWallMat = new THREE.MeshStandardMaterial({ color: 0xdedad0, roughness: 0.8 });
  const cwW = hW + 14;
  const cwD = hD + 16;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.0, cwD), compWallMat);
  wallL.position.set(-cwW / 2, 1.0, 0);
  modelGroup.add(wallL);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.0, cwD), compWallMat);
  wallR.position.set(cwW / 2, 1.0, 0);
  modelGroup.add(wallR);
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(cwW, 2.0, 0.4), compWallMat);
  wallB.position.set(0, 1.0, -cwD / 2);
  modelGroup.add(wallB);

  const drive = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, cwD * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x484b46, roughness: 0.75 })
  );
  drive.rotation.x = -Math.PI / 2;
  drive.position.set(0, 0.05, cwD * 0.25);
  drive.receiveShadow = true;
  modelGroup.add(drive);
  floorMeshes.push(drive);

  // Ground Floor Slab + Walls
  const gfSlab = new THREE.Mesh(new THREE.BoxGeometry(hW, 0.4, hD), tileFloorMat);
  gfSlab.position.set(0, 0.2, -1);
  gfSlab.receiveShadow = true;
  modelGroup.add(gfSlab);
  floorMeshes.push(gfSlab);

  const gfWallB = new THREE.Mesh(new THREE.BoxGeometry(hW, 4.1, 0.4), stuccoMat);
  gfWallB.position.set(0, 2.25, -1 - hD / 2);
  gfWallB.castShadow = true;
  modelGroup.add(gfWallB);

  const gfWallL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.1, hD), stuccoMat);
  gfWallL.position.set(-hW / 2, 2.25, -1);
  gfWallL.castShadow = true;
  modelGroup.add(gfWallL);

  const gfWallR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.1, hD), stuccoMat);
  gfWallR.position.set(hW / 2, 2.25, -1);
  gfWallR.castShadow = true;
  modelGroup.add(gfWallR);

  for (let px of [-3.8 * s, 3.8 * s]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 4.1, 16), stuccoMat);
    col.position.set(px, 2.25, hD / 2 - 1.2);
    modelGroup.add(col);
  }

  let roofY = 6.2;
  if (!isSingleFloor) {
    // Second Floor (G+1) & Balcony
    const ffSlab = new THREE.Mesh(new THREE.BoxGeometry(hW, 0.4, hD), tileFloorMat);
    ffSlab.position.set(0, 4.4, -1);
    ffSlab.receiveShadow = true;
    modelGroup.add(ffSlab);
    floorMeshes.push(ffSlab);

    const ffWalls = new THREE.Mesh(new THREE.BoxGeometry(hW - 0.6, 3.6, hD - 2), stuccoMat);
    ffWalls.position.set(0, 6.2, -2);
    ffWalls.castShadow = true;
    modelGroup.add(ffWalls);

    const ffBalcony = new THREE.Mesh(new THREE.BoxGeometry(hW * 0.55, 0.3, 4.0), teakMat);
    ffBalcony.position.set(0, 4.4, hD / 2 + 0.5);
    modelGroup.add(ffBalcony);
    floorMeshes.push(ffBalcony);

    const railFront = new THREE.Mesh(new THREE.BoxGeometry(hW * 0.55, 1.0, 0.08), glassMat);
    railFront.position.set(0, 5.05, hD / 2 + 2.45);
    modelGroup.add(railFront);
    roofY = 9.8;
  }

  // Pitched Terracotta Roof
  const roofGroup = new THREE.Group();
  const roofGable = new THREE.Mesh(new THREE.ConeGeometry(Math.max(hW, hD) * 0.72, 4.2, 4), roofTileMat);
  roofGable.rotation.y = Math.PI / 4;
  roofGable.position.set(0, roofY, -1);
  roofGable.castShadow = true;
  roofGroup.add(roofGable);
  modelGroup.add(roofGroup);

  const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.8, 2.0), baseMat);
  sofa.position.set(-3.5, 0.8, 2.0);
  modelGroup.add(sofa);

  const livingLight = new THREE.PointLight(0xffeedd, 1.5, 14);
  livingLight.position.set(-3.5, 3.2, 2.0);
  scene.add(livingLight);
  interiorLights.push(livingLight);

  const waypoints = [
    { id: 'living', name: 'Formal Living Hall', pos: new THREE.Vector3(-3.5, 2.4, 2.5), floorY: 0.42, floorX: -3.5, floorZ: 2.5, yaw: -Math.PI * 0.75 },
    { id: 'kitchen', name: 'Family Kitchen', pos: new THREE.Vector3(3.5, 2.4, -2.0), floorY: 0.42, floorX: 3.5, floorZ: -2.0, yaw: -Math.PI * 0.85 }
  ];
  if (!isSingleFloor) {
    waypoints.push({ id: 'balcony', name: 'First Floor Balcony', pos: new THREE.Vector3(0, 5.8, hD / 2 + 0.5), floorY: 4.6, floorX: 0, floorZ: hD / 2 + 0.5, yaw: 0 });
  }

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -14, maxX: 14, minZ: -16, maxZ: 16 },
    initialCamera: { pos: new THREE.Vector3(24, 16, 26), lookAt: new THREE.Vector3(0, 3, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 4: RESIDENTIAL PLOT (Survey Stones, Signage, 40-ft Road & Theodolite)
// ---------------------------------------------------------------------------------------------
export function buildPlotModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  const roadTex = getAsphaltRoadTexture();
  const lawnTex = getLawnGrassTexture();
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.75 });
  const plotGrassMat = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.85 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xd0d4cc, roughness: 0.65 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.5 });
  const pillarCapMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.4 });

  const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 110),
    new THREE.MeshStandardMaterial({ color: 0x5d7a42, roughness: 0.9 })
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  modelGroup.add(terrain);
  floorMeshes.push(terrain);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 14), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.05, 18);
  road.receiveShadow = true;
  modelGroup.add(road);
  floorMeshes.push(road);

  const plotParcel = new THREE.Mesh(new THREE.PlaneGeometry(28, 36), plotGrassMat);
  plotParcel.rotation.x = -Math.PI / 2;
  plotParcel.position.set(0, 0.12, -7);
  plotParcel.receiveShadow = true;
  modelGroup.add(plotParcel);
  floorMeshes.push(plotParcel);

  [
    [-14, 11],
    [14, 11],
    [-14, -25],
    [14, -25]
  ].forEach(([cx, cz]) => {
    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(cx, 0, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.7), pillarMat);
    body.position.y = 0.7;
    pillarGroup.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.45, 4), pillarCapMat);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.6;
    pillarGroup.add(cap);
    modelGroup.add(pillarGroup);
  });

  // Dynamic Signboard
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 256;
  const sctx = signCanvas.getContext('2d');
  sctx.fillStyle = '#0B3D82';
  sctx.fillRect(0, 0, 512, 256);
  sctx.strokeStyle = '#FFFFFF';
  sctx.lineWidth = 6;
  sctx.strokeRect(8, 8, 496, 240);
  sctx.fillStyle = '#FFFFFF';
  sctx.font = 'bold 24px sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText(profile.name.slice(0, 32), 256, 72);
  sctx.font = '18px monospace';
  sctx.fillText(`${profile.landSqft.toLocaleString()} SQ. FT. · ${profile.city.toUpperCase()}`, 256, 126);
  sctx.fillText('RERA APPROVED PLOTTED LAND', 256, 170);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.8, 0.15),
    new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(signCanvas), roughness: 0.4 })
  );
  signBoard.position.set(-8, 2.5, 9);
  modelGroup.add(signBoard);

  [-28, -14, 14, 28].forEach((tx) => addCanopyTree(modelGroup, tx, 13, 0.9));

  const streetLight = new THREE.PointLight(0xfff4d0, 1.8, 25);
  streetLight.position.set(0, 6.5, 14);
  scene.add(streetLight);
  interiorLights.push(streetLight);

  const waypoints = [
    { id: 'road', name: '40-Ft Road Frontage', pos: new THREE.Vector3(0, 2.2, 16.0), floorY: 0.15, floorX: 0, floorZ: 16.0, yaw: Math.PI },
    { id: 'center', name: 'Plot Center Benchmark', pos: new THREE.Vector3(0, 2.2, -7.0), floorY: 0.15, floorX: 0, floorZ: -7.0, yaw: 0 },
    { id: 'cornerP1', name: 'Corner Pillar P1 (NW)', pos: new THREE.Vector3(-12.0, 2.0, 9.0), floorY: 0.15, floorX: -14.0, floorZ: 11.0, yaw: -Math.PI * 0.75 }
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
// ARCHETYPE 5: COMMERCIAL EXECUTIVE FLOOR (With Surrounding HITEC IT Campus Skyline)
// ---------------------------------------------------------------------------------------------
export function buildCommercialModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const tileTex = getPorcelainTileTexture({ baseColor: '#DFE2D6', groutColor: '#8C9084' });
  const floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x90bfe0,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.9,
    transparent: true,
    opacity: 0.35
  });

  // Lower commercial tower base so executive floor sits elevated above HITEC plaza
  const towerCore = new THREE.Mesh(
    new THREE.BoxGeometry(28, 12, 22),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
  );
  towerCore.position.set(0, 6, 0);
  modelGroup.add(towerCore);

  const baseY = 12.2;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 22), floorMat);
  floor.position.set(0, baseY, 0);
  floor.receiveShadow = true;
  modelGroup.add(floor);
  floorMeshes.push(floor);

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 0.15), glassMat);
  backGlass.position.set(0, baseY + 2.8, -11);
  modelGroup.add(backGlass);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 0.15), glassMat);
  frontGlass.position.set(0, baseY + 2.8, 11);
  modelGroup.add(frontGlass);

  const confTable = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 1.2, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x2a3342, roughness: 0.4 })
  );
  confTable.position.set(-6, baseY + 0.8, -5);
  modelGroup.add(confTable);

  const roofGroup = new THREE.Group();
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.4, 22),
    new THREE.MeshStandardMaterial({ color: 0x2b313b, roughness: 0.6 })
  );
  ceiling.position.set(0, baseY + 5.3, 0);
  roofGroup.add(ceiling);
  modelGroup.add(roofGroup);

  const officeLight = new THREE.PointLight(0xffffff, 1.6, 18);
  officeLight.position.set(0, baseY + 4.5, 0);
  scene.add(officeLight);
  interiorLights.push(officeLight);

  const waypoints = [
    { id: 'boardroom', name: 'Executive Boardroom', pos: new THREE.Vector3(-6.0, baseY + 2.1, -4.5), floorY: baseY + 0.2, floorX: -6.0, floorZ: -4.5, yaw: 0 },
    { id: 'reception', name: 'Workstation Bays', pos: new THREE.Vector3(6.0, baseY + 2.1, 4.0), floorY: baseY + 0.2, floorX: 6.0, floorZ: 4.0, yaw: -Math.PI * 0.75 }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -12, maxX: 12, minZ: -9, maxZ: 9 },
    initialCamera: { pos: new THREE.Vector3(30, 26, 30), lookAt: new THREE.Vector3(0, 12, 0) }
  };
}

// ---------------------------------------------------------------------------------------------
// ARCHETYPE 6: HISTORIC COLONIAL HERITAGE ESTATE (Dedicated Tuscan Colonnade & H-Wings)
// ---------------------------------------------------------------------------------------------
export function buildHeritageModel(scene, property) {
  const profile = getPropertyArchitecturalProfile(property);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const floorMeshes = [];
  const interiorLights = [];

  buildSurroundingLandmarks(scene, modelGroup, profile, floorMeshes);

  const marbleTex = getItalianMarbleTexture();
  const roofTex = getTerracottaRoofTexture();
  const ivoryMat = new THREE.MeshStandardMaterial({ color: profile.palette.wallHex, roughness: 0.7 });
  const teakTrimMat = new THREE.MeshStandardMaterial({ color: profile.palette.accentHex, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, color: profile.palette.roofHex, roughness: 0.65 });
  const floorMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25 });

  // Grand Symmetric Colonial Platform
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(36, 0.7, 24), floorMat);
  plinth.position.set(0, 0.35, -3);
  plinth.receiveShadow = true;
  modelGroup.add(plinth);
  floorMeshes.push(plinth);

  // Main 2-Storey Central Block + Left/Right Symmetrical Wings
  const centerBody = new THREE.Mesh(new THREE.BoxGeometry(20, 9.6, 18), ivoryMat);
  centerBody.position.set(0, 5.5, -3);
  centerBody.castShadow = true;
  modelGroup.add(centerBody);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(8, 8.2, 20), ivoryMat);
  leftWing.position.set(-14, 4.8, -2);
  leftWing.castShadow = true;
  modelGroup.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(8, 8.2, 20), ivoryMat);
  rightWing.position.set(14, 4.8, -2);
  rightWing.castShadow = true;
  modelGroup.add(rightWing);

  // Monumental 6-Column Tuscan Front Portico
  for (let cx = -7.5; cx <= 7.5; cx += 3.0) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 9.2, 16), ivoryMat);
    col.position.set(cx, 5.3, 8.2);
    col.castShadow = true;
    modelGroup.add(col);
  }

  // Grand Teak Entry Doors
  const door = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.2, 0.35), teakTrimMat);
  door.position.set(0, 3.8, 6.0);
  modelGroup.add(door);

  // Hipped Colonial Roof & Classical Pediment
  const roofGroup = new THREE.Group();
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(16, 4.2, 4), roofMat);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.position.set(0, 12.2, -3);
  mainRoof.castShadow = true;
  roofGroup.add(mainRoof);

  const porticoPediment = new THREE.Mesh(new THREE.ConeGeometry(8.8, 2.8, 4), roofMat);
  porticoPediment.rotation.y = Math.PI / 4;
  porticoPediment.position.set(0, 11.1, 7.6);
  roofGroup.add(porticoPediment);

  modelGroup.add(roofGroup);

  const grandLight = new THREE.PointLight(0xffe8c2, 1.8, 24);
  grandLight.position.set(0, 7.5, 4);
  scene.add(grandLight);
  interiorLights.push(grandLight);

  const waypoints = [
    { id: 'portico', name: 'Tuscan Portico Entrance', pos: new THREE.Vector3(0, 2.6, 9.5), floorY: 0.72, floorX: 0, floorZ: 9.5, yaw: Math.PI },
    { id: 'lawn', name: 'Circular Carriage Fountain', pos: new THREE.Vector3(0, 2.4, 17.0), floorY: 0.15, floorX: 0, floorZ: 17.0, yaw: Math.PI }
  ];

  return {
    modelGroup,
    roofGroup,
    floorMeshes,
    interiorLights,
    waypoints,
    bounds: { minX: -18, maxX: 18, minZ: -12, maxZ: 24 },
    initialCamera: { pos: new THREE.Vector3(34, 22, 38), lookAt: new THREE.Vector3(0, 5, 0) }
  };
}
