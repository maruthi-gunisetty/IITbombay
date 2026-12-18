/**
 * Deterministic Architectural, Area & Surroundings Profile Generator
 * Derives a unique 3D architectural style, environmental surroundings,
 * proportional footprint scale, color palette, variant geometry, floor
 * layouts, and room dimensional schedule for all 50+ houses.
 */

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function fmtDims(wFt, dFt) {
  const wM = (wFt * 0.3048).toFixed(2);
  const dM = (dFt * 0.3048).toFixed(2);
  return {
    dimensions_ft: `${wFt}' 0" x ${dFt}' 0"`,
    dimensions_m: `${wM}m x ${dM}m`,
    area_sqft: Math.round(wFt * dFt)
  };
}

const ARCHITECTURAL_PALETTES = [
  { wallHex: 0xf4f2ed, trimHex: 0x262626, accentHex: 0x8b6f47, roofHex: 0x2b303a }, // Alabaster & Walnut
  { wallHex: 0xf9f6f0, trimHex: 0x3d2b1f, accentHex: 0x0ea5e9, roofHex: 0x2a2420 }, // Coastal Cedar & Ocean Glass
  { wallHex: 0xefe9de, trimHex: 0x4a3525, accentHex: 0xc26d3a, roofHex: 0x7c3f2c }, // Warm Sandstone & Terracotta
  { wallHex: 0xfafaf8, trimHex: 0x1f2937, accentHex: 0x10b981, roofHex: 0x18181b }, // Alpine White & Fairway Emerald
  { wallHex: 0xe9e6df, trimHex: 0x37393a, accentHex: 0x9c8b75, roofHex: 0x2c2e30 }, // Deccan Granite & Limestone
  { wallHex: 0xf5efe6, trimHex: 0x5b3a29, accentHex: 0xd97706, roofHex: 0x8c3b20 }, // Rajasthan Haveli Pink-Ochre
  { wallHex: 0xf2f4f7, trimHex: 0x1e293b, accentHex: 0x38bdf8, roofHex: 0x0f172a }, // Metro Cool Slate & Glass
  { wallHex: 0xfaf7f0, trimHex: 0xd6cfc2, accentHex: 0x6b4c35, roofHex: 0x7c3f2c }, // Heritage Ivory & Teak
];

export function getPropertyArchitecturalProfile(property = {}, transparency = {}) {
  const id = Number(property?.id || 1);
  const name = (property?.name || 'Residence').trim();
  const typeStr = (property?.property_type || 'Residential').trim();
  const city = (property?.city || '').trim();
  const locality = (property?.locality || '').trim();
  const state = (property?.state || '').trim();
  const combined = `${name} ${typeStr} ${locality} ${city} ${state}`.toLowerCase();

  const variantSeed = hashString(`${id}-${name}-${locality}`) + id * 13;

  const builtUpSqft = Number(property?.built_up_area_sqft || transparency?.built_up_area_sqft || 2400);
  const landSqft = Number(property?.land_area_sqft || transparency?.property_type_details?.total_project_land_area_sqft || 0);
  const carpetSqft = Number(
    transparency?.carpet_area_sqft ||
      (builtUpSqft > 0 ? Math.round(builtUpSqft * 0.8) : 0)
  );
  const bedrooms = Math.max(0, Number(property?.bedrooms ?? 3));
  const bathrooms = Math.max(1, Number(property?.bathrooms ?? Math.max(2, bedrooms)));
  const floors = Math.max(1, Number(property?.floors ?? 1));
  const parking = Math.max(0, Number(property?.parking_spaces ?? 2));

  // 1. Sector / Surrounding Environment Detection across all 50+ homes
  let archetype = 'villa';
  let envType = 'urban_avenue';
  let envLabel = `${locality || city || 'Residential'} Neighborhood`;
  let roadLabel = `${locality ? locality.toUpperCase() : 'AVENUE'} ACCESS ROAD`;
  let blueprintTemplate = 'courtyard_villa';
  let hasPool = false;
  let hasGarage = parking >= 1;
  let paletteIdx = variantSeed % ARCHITECTURAL_PALETTES.length;
  let groundHex = 0x5c7a44;
  let waterHex = 0x00a8c6;

  if (combined.includes('plot') || combined.includes('land parcel') || (typeStr.toLowerCase().includes('plot') && builtUpSqft === 0)) {
    archetype = 'plot';
    envType = 'capital_plot';
    envLabel = `${locality || city || 'Growth'} Corridor Plains & Paved Avenue`;
    roadLabel = '40 FT BITUMEN LAYOUT ROAD';
    blueprintTemplate = 'plot';
    groundHex = 0x628547;
    paletteIdx = 3;
  } else if (
    typeStr.toLowerCase().includes('commercial') ||
    combined.includes('cyber') ||
    combined.includes('executive floor') ||
    combined.includes('executive wing') ||
    combined.includes('executive suite') ||
    combined.includes('executive tech') ||
    combined.includes('hitec city') ||
    combined.includes('itpb') ||
    combined.includes('gift city') ||
    combined.includes('tidel') ||
    combined.includes('it corridor')
  ) {
    archetype = 'commercial';
    envType = 'it_corridor';
    envLabel = `${locality || city} Glass Corporate Skyline & Tech Plaza`;
    roadLabel = `${city ? city.toUpperCase() : 'IT'} EXPRESS CORRIDOR PLAZA`;
    blueprintTemplate = 'commercial_floor';
    hasGarage = false;
    groundHex = 0x334155;
    paletteIdx = 6;
  } else if (
    combined.includes('udaipur') ||
    combined.includes('jaipur') ||
    combined.includes('pichola') ||
    combined.includes('haveli') ||
    combined.includes('sandstone')
  ) {
    archetype = 'heritage';
    envType = 'desert_courtyard';
    envLabel = `${locality || city} Sandstone Courtyard Arches & Lotus Pool`;
    roadLabel = 'SANDSTONE ARCHWAY ARRIVAL COURT';
    blueprintTemplate = 'heritage_estate';
    hasPool = true;
    hasGarage = true;
    groundHex = 0x8f7a53;
    paletteIdx = 5;
  } else if (
    combined.includes('historic') ||
    combined.includes('heritage') ||
    combined.includes('colonial') ||
    combined.includes('malabar') ||
    combined.includes('lutyens') ||
    combined.includes('white town') ||
    combined.includes('fort kochi')
  ) {
    archetype = 'heritage';
    envType = 'heritage_park';
    envLabel = `${locality || city} Heritage Banyan Lawn & Carriage Fountain`;
    roadLabel = 'CIRCULAR CARRIAGE DRIVE & HERITAGE GATE';
    blueprintTemplate = 'heritage_estate';
    hasPool = false;
    hasGarage = true;
    groundHex = 0x4f6f3a;
    paletteIdx = 7;
  } else if (
    combined.includes('powai') ||
    combined.includes('hussain sagar') ||
    combined.includes('ulsoor') ||
    combined.includes('bhojtal') ||
    combined.includes('sukhna') ||
    combined.includes('lakefront') ||
    combined.includes('lakeview') ||
    combined.includes('highline')
  ) {
    archetype = 'penthouse';
    envType = 'lake';
    envLabel = `${locality || city} Lakefront Waterfront & Hillside Horizon`;
    roadLabel = 'SKY ELEVATOR CORE & LAKESIDE PLUNGE DECK';
    blueprintTemplate = 'sky_duplex';
    hasPool = true;
    hasGarage = false;
    groundHex = 0x3b6e8c;
    paletteIdx = variantSeed % 2 === 0 ? 6 : 0;
  } else if (combined.includes('golf') || combined.includes('magnolias') || combined.includes('fairway')) {
    archetype = 'villa';
    envType = 'golf';
    envLabel = `${locality || city} 18-Hole Championship Golf Fairways & Bunkers`;
    roadLabel = 'PRIVATE FAIRWAY CART PATH & ARRIVAL COURT';
    blueprintTemplate = 'golf_villa';
    hasPool = true;
    hasGarage = true;
    groundHex = 0x3f8f47;
    paletteIdx = 3;
  } else if (
    combined.includes('worli') ||
    combined.includes('sea face') ||
    combined.includes('ocean') ||
    combined.includes('alibaug') ||
    combined.includes('mandwa') ||
    combined.includes('anjuna') ||
    combined.includes('goa') ||
    combined.includes('ecr') ||
    combined.includes('marine drive') ||
    combined.includes('rushikonda')
  ) {
    archetype = 'villa';
    envType = 'ocean';
    envLabel = `${locality || city} Oceanfront Promenade & Coastal Palm Shore`;
    roadLabel = 'SEAFRONT PROMENADE DRIVE';
    blueprintTemplate = 'seafront_villa';
    hasPool = true;
    hasGarage = true;
    groundHex = 0x527a48;
    paletteIdx = 1;
  } else if (
    combined.includes('pali hill') ||
    combined.includes('whitefield palm') ||
    combined.includes('koregaon park') ||
    combined.includes('vasant vihar') ||
    combined.includes('boat club') ||
    combined.includes('sanctuary') ||
    combined.includes('bamboo')
  ) {
    archetype = 'villa';
    envType = 'bamboo_garden';
    envLabel = `${locality || city} Botanical Bamboo Groves & Terraced Court`;
    roadLabel = `${locality.toUpperCase()} PRIVATE STONE LANE`;
    blueprintTemplate = 'courtyard_villa';
    hasPool = true;
    hasGarage = true;
    groundHex = 0x496d38;
    paletteIdx = 2;
  } else if (
    combined.includes('jubilee hills') ||
    combined.includes('banjara hills') ||
    combined.includes('lonavala') ||
    combined.includes('yercaud') ||
    combined.includes('hilltop') ||
    combined.includes('granite') ||
    combined.includes('basalt')
  ) {
    archetype = 'villa';
    envType = 'hills_granite';
    envLabel = `${locality || city} Granite Boulders & Elevated Hilltop Ridge`;
    roadLabel = 'HILLTOP CREST MOTOR COURT';
    blueprintTemplate = 'hilltop_villa';
    hasPool = true;
    hasGarage = true;
    groundHex = 0x6b7b4c;
    paletteIdx = 4;
  } else if (
    combined.includes('yadiki') ||
    combined.includes('leelavathi') ||
    combined.includes('school') ||
    combined.includes('vidyanagar') ||
    combined.includes('tirupati') ||
    combined.includes('campus')
  ) {
    archetype = 'house';
    envType = 'school_town';
    envLabel = `${locality || 'Campus Road'}, ${city || 'Town'} Education Zone Lane`;
    roadLabel = 'CAMPUS AVENUE · 30 FT TOWN ROAD';
    blueprintTemplate = floors <= 1 ? 'compact_home' : 'independent_g1';
    hasPool = false;
    hasGarage = true;
    groundHex = 0x65834a;
    paletteIdx = 2;
  } else if (typeStr.toLowerCase().includes('independent') || combined.includes('nilayam') || combined.includes('gokulam') || combined.includes('benz circle') || combined.includes('sector 9')) {
    archetype = 'house';
    envType = 'coastal_sector';
    envLabel = `${locality || 'Sector Lane'}, ${city || 'Metro'} Residential Enclave`;
    roadLabel = `${locality ? locality.toUpperCase() : 'RESIDENTIAL'} SECTOR STREET`;
    blueprintTemplate = 'independent_g1';
    hasPool = false;
    hasGarage = true;
    groundHex = 0x5b7c42;
    paletteIdx = 0;
  } else if (typeStr.toLowerCase().includes('apartment') || typeStr.toLowerCase().includes('flat')) {
    archetype = 'apartment';
    envType = 'urban_avenue';
    envLabel = `${locality || 'Main Road'}, ${city || 'Metro'} Tree-Lined Urban Avenue`;
    roadLabel = `${city ? city.toUpperCase() : 'METRO'} AVENUE & LIFT CORE`;
    blueprintTemplate = 'urban_apartment';
    hasPool = false;
    hasGarage = false;
    groundHex = 0x527944;
    paletteIdx = 6;
  } else if (typeStr.toLowerCase().includes('penthouse')) {
    archetype = 'penthouse';
    envType = 'urban_avenue';
    envLabel = `${locality || city || 'Metro'} High-Rise Skyline & Rooftop Deck`;
    roadLabel = 'PRIVATE SKY LOBBY & TERRACE';
    blueprintTemplate = 'sky_duplex';
    hasPool = true;
    hasGarage = false;
  } else if (typeStr.toLowerCase().includes('villa')) {
    archetype = 'villa';
    envType = 'coastal_sector';
    envLabel = `${locality || city || 'Private'} Landscaped Villa Compound`;
    roadLabel = 'PRIVATE COMPOUND DRIVEWAY';
    blueprintTemplate = 'courtyard_villa';
    hasPool = true;
    hasGarage = true;
  } else {
    archetype = 'house';
    envType = 'coastal_sector';
    envLabel = `${locality || city || 'Residential'} Town Enclave`;
    roadLabel = 'RESIDENTIAL FRONTAGE STREET';
    blueprintTemplate = 'independent_g1';
  }

  // Per-property deterministic visual variations so no two homes match
  const wingLayouts = ['L_wing_left', 'L_wing_right', 'U_courtyard', 'pavilion_split'];
  const poolSides = ['right', 'front', 'left'];
  const roofStyles = ['flat_cantilever', 'pergola_overhang', 'stepped_crown'];

  const wingLayout = wingLayouts[variantSeed % wingLayouts.length];
  const poolSide = envType === 'ocean' ? 'front' : poolSides[(variantSeed >> 2) % poolSides.length];
  const roofStyle = archetype === 'house' || archetype === 'heritage' ? 'pitched_gable' : roofStyles[(variantSeed >> 3) % roofStyles.length];

  const basePal = ARCHITECTURAL_PALETTES[paletteIdx];
  const palette = {
    ...basePal,
    groundHex,
    waterHex
  };

  // Proportional Scale Factor derived from Built-up Area
  const refSqft = builtUpSqft > 0 ? builtUpSqft : landSqft || 2400;
  const rawScale = Math.sqrt(refSqft / 3200);
  const footprintScale = Number(Math.min(1.42, Math.max(0.72, rawScale)).toFixed(2));

  const areaRatio = Math.max(0.58, Math.min(2.2, refSqft / 2400));
  const lin = Math.sqrt(areaRatio);
  const s = (ft) => Math.max(5, Math.round(ft * lin));

  let rooms = [];
  let floorLayouts = [];

  if (blueprintTemplate === 'plot') {
    const plotW = Math.max(30, Math.round(Math.sqrt((landSqft || 2400) * 0.67)));
    const plotD = Math.max(40, Math.round((landSqft || 2400) / plotW));
    rooms = [
      { name: 'Demarcated Buildable Envelope', ...fmtDims(plotW - 8, plotD - 10), floor: 'Ground Grade', type: 'Buildable Zone' },
      { name: 'Front Road Setback Buffer', ...fmtDims(plotW, 6), floor: 'Front Edge', type: 'Setback' },
      { name: 'Rear & Side Setback Corridor', ...fmtDims(plotW, 4), floor: 'Perimeter', type: 'Setback' }
    ];
    floorLayouts = [
      {
        floor_label: `Cadastral Survey Plot (${plotW} ft x ${plotD} ft)`,
        carpet_sqft: 0,
        built_up_sqft: landSqft,
        features: ['P1-P4 Boundary Stones', `${plotW}' Road Frontage`, 'Clear Setback Markers']
      }
    ];
  } else if (blueprintTemplate === 'commercial_floor') {
    const wBoard = s(24), dBoard = s(16);
    const wOpen = s(36), dOpen = s(22);
    const wRec = s(18), dRec = s(14);
    const wConf = s(15), dConf = s(12);
    const wServ = s(12), dServ = s(10);
    rooms = [
      { name: 'Open Workstation Bay (48 Seats)', ...fmtDims(wOpen, dOpen), floor: 'Executive Level', type: 'Workspace' },
      { name: '16-Seat Glass Executive Boardroom', ...fmtDims(wBoard, dBoard), floor: 'Executive Level', type: 'Boardroom' },
      { name: 'Arrival Reception & Sky Atrium', ...fmtDims(wRec, dRec), floor: 'Executive Level', type: 'Reception' },
      { name: 'Director Cabin & Meeting Pod', ...fmtDims(wConf, dConf), floor: 'Executive Level', type: 'Cabin' },
      { name: 'IT Server Core & Cafe Pantry', ...fmtDims(wServ, dServ), floor: 'Executive Level', type: 'Utility' },
      { name: `Executive Restrooms (${bathrooms} Units)`, ...fmtDims(14, 10), floor: 'Executive Level', type: 'Sanitary' }
    ];
    floorLayouts = [
      {
        floor_label: 'Floor 1 – Executive Corporate Plate',
        carpet_sqft: carpetSqft,
        built_up_sqft: builtUpSqft,
        features: ['16-Seat Boardroom', 'Workstation Pods', 'Lift Lobby Core', 'IT Server Room']
      }
    ];
  } else {
    const livingRoom = {
      name: archetype === 'heritage' ? 'Grand Reception & Ballroom' : archetype === 'penthouse' ? 'Double-Height Sky Living Salon' : 'Living & Dining Room',
      ...fmtDims(s(19), s(14)),
      floor: 'Floor 1',
      type: 'Living Space'
    };
    const kitchenRoom = {
      name: builtUpSqft > 5000 ? 'Show Kitchen & Culinary Prep' : 'Modular Kitchen',
      ...fmtDims(s(12), s(10)),
      floor: 'Floor 1',
      type: 'Kitchen'
    };
    const foyerRoom = {
      name: archetype === 'heritage' ? 'Pillared Veranda & Portico Hall' : 'Entry Hall / Foyer',
      ...fmtDims(s(10), s(8)),
      floor: 'Floor 1',
      type: 'Foyer'
    };

    rooms.push(foyerRoom, livingRoom, kitchenRoom);

    for (let b = 1; b <= Math.max(1, bedrooms); b++) {
      const floorNum = floors >= 2 && b > 1 ? (floors >= 3 && b > Math.ceil(bedrooms * 0.6) ? 'Floor 3' : 'Floor 2') : 'Floor 1';
      rooms.push({
        name: b === 1 ? 'Master Bedroom Suite' : `Bedroom ${b}`,
        ...fmtDims(b === 1 ? s(15) : s(12), b === 1 ? s(13) : s(11)),
        floor: floorNum,
        type: 'Bedroom'
      });
    }

    rooms.push({
      name: bathrooms > 1 ? `Primary Bath (+ ${bathrooms - 1} Attached Baths)` : 'Main Bathroom',
      ...fmtDims(s(9), s(7)),
      floor: 'Floor 1',
      type: 'Bathroom'
    });

    if (hasGarage) {
      rooms.push({
        name: parking > 2 ? `Multi-Car Portico & Garage (${parking} Cars)` : 'Covered Garage / Car Porch',
        ...fmtDims(Math.min(24, 10 + parking * 4), 18),
        floor: 'Ground Level',
        type: 'Parking'
      });
    }

    if (hasPool) {
      rooms.push({
        name: archetype === 'penthouse' ? 'Cantilevered Sky Plunge Pool Deck' : 'Infinity Pool & Outdoor Lounge',
        ...fmtDims(s(18), s(9)),
        floor: 'Terrace / Deck',
        type: 'Pool & Deck'
      });
    } else {
      rooms.push({
        name: floors > 1 ? 'Front Balcony & Sit-Out' : 'Rear Backyard & Utility Porch',
        ...fmtDims(s(14), s(6)),
        floor: floors > 1 ? 'Floor 2' : 'Ground Exterior',
        type: 'Outdoor'
      });
    }

    const perFloorCarpet = Math.round(carpetSqft / floors);
    const perFloorBuiltUp = Math.round(builtUpSqft / floors);
    for (let fl = 1; fl <= floors; fl++) {
      let label = `Floor ${fl}`;
      let features = [];
      if (fl === 1) {
        label = floors === 1 ? `Single Level – ${bedrooms} BHK & Living` : 'Ground Floor – Living, Kitchen & Arrival';
        features = [foyerRoom.name, livingRoom.name, kitchenRoom.name, hasPool ? 'Pool Deck' : hasGarage ? 'Garage Portico' : 'Balcony'];
      } else if (fl === 2) {
        label = archetype === 'penthouse' ? 'Floor 2 – Mezzanine Master & Sky Suites' : 'First Floor – Bedrooms & Balcony';
        features = ['Family Lounge', 'Master Suite', `${Math.max(1, bedrooms - 1)} Bedrooms`, 'View Balcony'];
      } else {
        label = 'Floor 3 – Top Pavilion & Open Terrace';
        features = ['Top Suite', 'Open Terrace', 'Sky Lounge'];
      }
      floorLayouts.push({
        floor_label: label,
        carpet_sqft: perFloorCarpet,
        built_up_sqft: perFloorBuiltUp,
        features
      });
    }
  }

  return {
    id,
    name,
    typeStr,
    city,
    locality,
    state,
    archetype,
    envType,
    envLabel,
    roadLabel,
    blueprintTemplate,
    palette,
    variantSeed,
    wingLayout,
    poolSide,
    roofStyle,
    footprintScale,
    builtUpSqft,
    landSqft,
    carpetSqft,
    bedrooms,
    bathrooms,
    floors,
    parking,
    hasPool,
    hasGarage,
    rooms,
    floorLayouts,
    summaryTag: `${builtUpSqft > 0 ? `${builtUpSqft.toLocaleString()} sq.ft` : `${landSqft.toLocaleString()} sq.ft Land`} · ${floors > 0 ? `${floors}F` : 'Plot'} · ${envLabel.split(',')[0]}`
  };
}
