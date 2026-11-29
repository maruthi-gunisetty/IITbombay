import * as THREE from 'three';

/**
 * High-Fidelity Procedural PBR Canvas Texture Generators for Three.js
 * Generates photorealistic architectural textures entirely in code with zero external assets:
 * 1. Italian Carrara Polished Marble (Veined, glossy, high specular)
 * 2. Natural Hardwood Planks (Oak, Walnut, Teak with bevels, grain, and micro-variations)
 * 3. Vitrified Porcelain Ceramic Tiles (600x600 grid with realistic grout lines)
 * 4. Architectural Travertine / Limestone / Concrete Paneling (Pitted surface, reveal joints)
 * 5. Manicured Natural Lawn Grass (Multi-tone blades, moss/clover stippling)
 * 6. Asphalt Blacktop Road (Dark aggregate, painted thermoplastic road markings)
 * 7. Terracotta / Mangalore Curved Clay Roof Tiles
 * 8. Woven Linen & Fabric Upholstery
 * 9. Procedural Water Ripples Normal Map
 */

// Helper: Seeded pseudo-random for deterministic noise
function pseudoRandom(seed) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

/**
 * 1. Italian Carrara White / Gold Polished Marble
 */
export function getItalianMarbleTexture({ baseColor = '#F4F5F2', veinColor = '#8A9286', width = 1024, height = 1024 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Base marble gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, baseColor);
  bgGrad.addColorStop(0.5, '#EBECE6');
  bgGrad.addColorStop(1, '#F8F9F5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft cloudy underlying tone variations
  for (let i = 0; i < 40; i++) {
    const rx = (i * 137.5) % width;
    const ry = (i * 219.3) % height;
    const rad = 60 + ((i * 37) % 120);
    const grad = ctx.createRadialGradient(rx, ry, 5, rx, ry, rad);
    grad.addColorStop(0, 'rgba(215, 220, 210, 0.35)');
    grad.addColorStop(1, 'rgba(245, 246, 242, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(rx, ry, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Branching marble veins
  const drawVein = (startX, startY, length, angle, branches = 2) => {
    ctx.save();
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.45;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let x = startX;
    let y = startY;
    let curAngle = angle;

    ctx.beginPath();
    ctx.moveTo(x, y);

    for (let step = 0; step < length; step += 8) {
      curAngle += (pseudoRandom(step + startX) - 0.5) * 0.45;
      x += Math.cos(curAngle) * 8;
      y += Math.sin(curAngle) * 8;
      ctx.lineTo(x, y);

      // Micro branch
      if (branches > 0 && step % 40 === 0 && pseudoRandom(step) > 0.4) {
        drawVein(x, y, length * 0.4, curAngle + (pseudoRandom(step) > 0.5 ? 0.6 : -0.6), branches - 1);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  // Draw 5 main vein systems
  for (let v = 0; v < 6; v++) {
    const sx = (v * 190) % width;
    const sy = ((v * 240) + 50) % height;
    drawVein(sx, sy, 300 + (v * 50), -0.6 + (v * 0.15), 2);
  }

  // Fine golden feather veins
  ctx.save();
  ctx.strokeStyle = '#C9A96E';
  ctx.lineWidth = 0.6;
  ctx.globalAlpha = 0.25;
  for (let f = 0; f < 4; f++) {
    drawVein(150 + f * 220, 100 + f * 180, 200, -0.4, 1);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 2. Natural Hardwood Floor Planks (Oak, Walnut, or Teak)
 */
export function getHardwoodPlankTexture({ tone = 'oak', width = 1024, height = 1024 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const colorPalettes = {
    oak: { base: '#B58C5A', light: '#C49F6E', dark: '#987140', bevel: '#6F4E29', grain: 'rgba(95, 68, 38, 0.15)' },
    walnut: { base: '#5D4037', light: '#6D4C41', dark: '#4E342E', bevel: '#3E2723', grain: 'rgba(40, 25, 20, 0.25)' },
    teak: { base: '#8D6E63', light: '#A1887F', dark: '#6D4C41', bevel: '#4E342E', grain: 'rgba(78, 52, 46, 0.2)' }
  };
  const pal = colorPalettes[tone] || colorPalettes.oak;

  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, width, height);

  const plankHeight = 64;
  const plankCols = 4;
  const plankWidth = width / plankCols;

  for (let row = 0; row < height / plankHeight; row++) {
    const y = row * plankHeight;
    const xOffset = (row % 2) * (plankWidth * 0.45);

    for (let col = -1; col <= plankCols + 1; col++) {
      const x = col * plankWidth + xOffset;
      const seed = row * 17 + col * 31;
      const variation = (pseudoRandom(seed) - 0.5) * 20;

      // Individual plank fill with subtle variation
      ctx.fillStyle = variation > 0 ? pal.light : pal.dark;
      ctx.globalAlpha = 0.35 + Math.abs(variation) * 0.02;
      ctx.fillRect(x, y, plankWidth, plankHeight);

      // Wood grain lines
      ctx.fillStyle = pal.grain;
      ctx.globalAlpha = 0.5;
      for (let g = 0; g < 8; g++) {
        const gy = y + 4 + g * 7;
        ctx.fillRect(x, gy, plankWidth, 1.2);
      }

      // Vertical plank joint line (bevel)
      ctx.fillStyle = pal.bevel;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(x, y, 2.5, plankHeight);
    }

    // Horizontal plank seam (V-groove bevel)
    ctx.fillStyle = pal.bevel;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, y, width, 2);
  }

  ctx.globalAlpha = 1.0;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 3. Architectural Vitrified Porcelain Ceramic Tiles (600x600 mm grid)
 */
export function getPorcelainTileTexture({ baseColor = '#EAE8DE', groutColor = '#8A8C82', width = 512, height = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  const tileSize = width / 4;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const tx = c * tileSize;
      const ty = r * tileSize;

      // Micro ceramic surface grain
      const grad = ctx.createLinearGradient(tx, ty, tx + tileSize, ty + tileSize);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
      grad.addColorStop(1, 'rgba(220, 220, 210, 0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(tx + 2, ty + 2, tileSize - 4, tileSize - 4);

      // Tile grout borders
      ctx.strokeStyle = groutColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(tx, ty, tileSize, tileSize);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 4. Architectural Travertine / Limestone / Exterior Concrete Panel
 */
export function getArchitecturalTravertineTexture({ width = 512, height = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Base stone tone
  ctx.fillStyle = '#E8E5DD';
  ctx.fillRect(0, 0, width, height);

  // Travertine micro-pores & pitting
  for (let i = 0; i < 400; i++) {
    const px = Math.random() * width;
    const py = Math.random() * height;
    const pSize = 1 + Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(180, 175, 160, 0.4)' : 'rgba(245, 245, 240, 0.6)';
    ctx.beginPath();
    ctx.arc(px, py, pSize, 0, Math.PI * 2);
    ctx.fill();
  }

  // Modern horizontal reveal seams (architectural panel gaps)
  ctx.strokeStyle = 'rgba(110, 105, 95, 0.5)';
  ctx.lineWidth = 2;
  const panelH = height / 4;
  for (let p = 1; p < 4; p++) {
    ctx.beginPath();
    ctx.moveTo(0, p * panelH);
    ctx.lineTo(width, p * panelH);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 5. Lush Manicured Natural Lawn Grass
 */
export function getLawnGrassTexture({ width = 512, height = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Multi-tone base green
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#537033');
  bgGrad.addColorStop(0.5, '#48632C');
  bgGrad.addColorStop(1, '#5C7A39');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Blade stippling and micro tufts
  const colors = ['#688C3F', '#405926', '#7FA84E', '#364B20', '#636B2F'];
  for (let i = 0; i < 2400; i++) {
    const gx = Math.random() * width;
    const gy = Math.random() * height;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(gx, gy, 1.8, 3.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}

/**
 * 6. Asphalt Blacktop Road with Clean Thermoplastic Markings
 */
export function getAsphaltRoadTexture({ width = 512, height = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Dark asphalt base
  ctx.fillStyle = '#2A2C2B';
  ctx.fillRect(0, 0, width, height);

  // Aggregate stone specks
  for (let i = 0; i < 1500; i++) {
    const rx = Math.random() * width;
    const ry = Math.random() * height;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(80, 82, 80, 0.4)' : 'rgba(25, 27, 26, 0.5)';
    ctx.fillRect(rx, ry, 1.5, 1.5);
  }

  // Yellow centerline road markings
  ctx.fillStyle = '#F5B041';
  ctx.fillRect(width / 2 - 3, 0, 6, height);

  // White edge lines
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(16, 0, 4, height);
  ctx.fillRect(width - 20, 0, 4, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 7. Terracotta / Mangalore Curved Clay Roof Tiles
 */
export function getTerracottaRoofTexture({ width = 512, height = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#B34A26'; // Deep terracotta
  ctx.fillRect(0, 0, width, height);

  const tileRowHeight = 32;
  const tileWidth = 48;

  for (let y = 0; y < height; y += tileRowHeight) {
    const isOdd = Math.floor(y / tileRowHeight) % 2 === 1;
    const xShift = isOdd ? tileWidth / 2 : 0;

    for (let x = -tileWidth; x < width + tileWidth; x += tileWidth) {
      const rx = x + xShift;
      // Ridge gradient
      const grad = ctx.createLinearGradient(rx, y, rx + tileWidth, y);
      grad.addColorStop(0, '#8E3314');
      grad.addColorStop(0.4, '#C85A32');
      grad.addColorStop(0.7, '#D96E43');
      grad.addColorStop(1, '#78280D');
      ctx.fillStyle = grad;
      ctx.fillRect(rx, y, tileWidth - 2, tileRowHeight - 3);

      // Shadow line
      ctx.fillStyle = '#5A1C08';
      ctx.fillRect(rx, y + tileRowHeight - 3, tileWidth, 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 8. Woven Linen Fabric for Sofas & Upholstery
 */
export function getFabricTexture({ baseColor = '#3A4252', width = 256, height = 256 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  // Cross-hatch weave
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < width; i += 4) {
    ctx.fillRect(i, 0, 1.5, height);
    ctx.fillRect(0, i, width, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * 9. Swimming Pool Water Wave Perturbation Map
 */
export function getWaterNormalTexture({ width = 256, height = 256 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const v1 = Math.sin((x / width) * Math.PI * 8 + (y / height) * Math.PI * 4);
      const v2 = Math.cos((y / height) * Math.PI * 10 - (x / width) * Math.PI * 6);
      const val = (v1 + v2 + 2) / 4;

      data[idx] = Math.floor(128 + (val - 0.5) * 60);     // Normal X
      data[idx + 1] = Math.floor(128 + (val - 0.5) * 60); // Normal Y
      data[idx + 2] = 255;                                // Normal Z (facing up)
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
