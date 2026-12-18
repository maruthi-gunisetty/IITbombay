/**
 * Deterministic Architectural, Area & Surroundings Profile Generator
 * Derives a unique 3D architectural style, environmental surroundings,
 * proportional footprint scale, color palette, floor layouts, and room
 * dimensional schedule for every house based on its real attributes.
 */

const SQFT_TO_SQM = 0.092903;

function fmtDims(wFt, dFt) {
  const wM = (wFt * 0.3048).toFixed(2);
  const dM = (dFt * 0.3048).toFixed(2);
  return {
    dimensions_ft: `${wFt}' 0" x ${dFt}' 0"`,
    dimensions_m: `${wM}m x ${dM}m`,
    area_sqft: Math.round(wFt * dFt)
  };
}

export function getPropertyArchitecturalProfile(property = {}, transparency = {}) {
  const id = Number(property?.id || 1);
  const name = (property?.name || 'Residence').trim();
  const typeStr = (property?.property_type || 'Residential').trim();
  const city = (property?.city || '').trim();
  const locality = (property?.locality || '').trim();
  const state = (property?.state || '').trim();
  const combined = `${name} ${typeStr} ${locality} ${city} ${state}`.toLowerCase();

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

  // 1. Determine specific architectural archetype & surroundings
  let archetype = 'villa';
  let envType = 'urban_avenue';
  let envLabel = `${locality || city || 'Residential'} Neighborhood`;
  let roadLabel = `${locality ? locality.toUpperCase() : 'AVENUE'} ACCESS ROAD`;
  let blueprintTemplate = 'courtyard_villa';
  let palette = {
    wallHex: 0xf4f2ed,
    trimHex: 0x262626,
    accentHex: 0x8b6f47,
    roofHex: 0x2b303a,
    groundHex: 0x5c7a44,
    waterHex: 0x00a8c6
  };
  let hasPool = false;
  let hasGarage = parking >= 1;

  if (combined.includes('plot') || combined.includes('land parcel') || (typeStr.toLowerCase().includes('plot') && builtUpSqft === 0)) {
    archetype = 'plot';
    envType = 'capital_plot';
    envLabel = `${locality || city || 'Capital Region'} Plotted Plains & 40-Ft Avenue`;
    roadLabel = '40 FT BITUMEN LAYOUT ROAD';
    blueprintTemplate = 'plot';
    palette = { wallHex: 0xf8f9fa, trimHex: 0xd32f2f, accentHex: 0x1e293b, roofHex: 0x334155, groundHex: 0x628547, waterHex: 0x0284c7 };
  } else if (typeStr.toLowerCase().includes('commercial') || combined.includes('cyber gateway') || combined.includes('executive floor') || combined.includes('hitec city')) {
    archetype = 'commercial';
    envType = 'it_corridor';
    envLabel = `${locality || 'HITEC City'} Glass Corporate Skyline & Plaza`;
    roadLabel = 'IT EXPRESS CORRIDOR PLAZA';
    blueprintTemplate = 'commercial_floor';
    hasGarage = false;
    palette = { wallHex: 0xeaf0f6, trimHex: 0x1d2d44, accentHex: 0x0284c7, roofHex: 0x1b263b, groundHex: 0x334155, waterHex: 0x38bdf8 };
  } else if (combined.includes('historic') || combined.includes('heritage') || combined.includes('colonial') || combined.includes('malabar')) {
    archetype = 'heritage';
    envType = 'heritage_park';
    envLabel = 'Malabar Hill Banyan Lawn, Carriage Fountain & Bay Horizon';
    roadLabel = 'CIRCULAR CARRIAGE DRIVE & HERITAGE GATE';
    blueprintTemplate = 'heritage_estate';
    hasPool = false;
    hasGarage = true;
    palette = { wallHex: 0xfaf7f0, trimHex: 0xd6cfc2, accentHex: 0x6b4c35, roofHex: 0x7c3f2c, groundHex: 0x4f6f3a, waterHex: 0x1d8a99 };
  } else if (combined.includes('highline') || combined.includes('powai') || (combined.includes('sky duplex'))) {
    archetype = 'penthouse';
    envType = 'lake';
    envLabel = 'Powai Lake Waterfront Panorama & Hillside Skyline';
    roadLabel = 'SKY ELEVATOR CORE & PRIVATE PLUNGE DECK';
    blueprintTemplate = 'sky_duplex';
    hasPool = true;
    hasGarage = false;
    palette = { wallHex: 0xf3f5f8, trimHex: 0x1b2330, accentHex: 0x38bdf8, roofHex: 0x151b24, groundHex: 0x3b6e8c, waterHex: 0x0096c7 };
  } else if (combined.includes('magnolias') || combined.includes('golf')) {
    archetype = 'villa';
    envType = 'golf';
    envLabel = 'Golf Course Road 18-Hole Championship Fairways & Sand Bunkers';
    roadLabel = 'PRIVATE FAIRWAY CART PATH & ARRIVAL COURT';
    blueprintTemplate = 'golf_villa';
    hasPool = true;
    hasGarage = true;
    palette = { wallHex: 0xfafaf8, trimHex: 0x2c3531, accentHex: 0x10b981, roofHex: 0x232926, groundHex: 0x3f8f47, waterHex: 0x00b4d8 };
  } else if (combined.includes('worli') || combined.includes('sea face') || combined.includes('ocean') || combined.includes('goa')) {
    archetype = 'villa';
    envType = 'ocean';
    envLabel = 'Worli Arabian Sea Promenade & Coconut Palm Shoreline';
    roadLabel = 'SEA FACE PROMENADE DRIVE';
    blueprintTemplate = 'seafront_villa';
    hasPool = true;
    hasGarage = true;
    palette = { wallHex: 0xf9f6f0, trimHex: 0x3d2b1f, accentHex: 0x0ea5e9, roofHex: 0x2a2420, groundHex: 0x527a48, waterHex: 0x0077b6 };
  } else if (combined.includes('pali hill') || combined.includes('bandra') || combined.includes('sanctuary')) {
    archetype = 'villa';
    envType = 'bamboo_garden';
    envLabel = 'Pali Hill Bamboo Groves & Terraced Stone Courtyard';
    roadLabel = 'PALI HILL PRIVATE STONE LANE';
    blueprintTemplate = 'courtyard_villa';
    hasPool = true;
    hasGarage = true;
    palette = { wallHex: 0xefe9de, trimHex: 0x4a3525, accentHex: 0xc26d3a, roofHex: 0x3a2d24, groundHex: 0x496d38, waterHex: 0x1ca3ec };
  } else if (combined.includes('jubilee hills') || combined.includes('hilltop') || combined.includes('hyderabad')) {
    archetype = 'villa';
    envType = 'hills_granite';
    envLabel = 'Jubilee Hills Deccan Granite Boulders & Elevated Plateau';
    roadLabel = 'HILLTOP CREST MOTOR COURT';
    blueprintTemplate = 'hilltop_villa';
    hasPool = true;
    hasGarage = true;
    palette = { wallHex: 0xe9e6df, trimHex: 0x37393a, accentHex: 0x9c8b75, roofHex: 0x2c2e30, groundHex: 0x6b7b4c, waterHex: 0x00a6fb };
  } else if (combined.includes('yadiki') || combined.includes('leelavathi') || combined.includes('school')) {
    archetype = 'house';
    envType = 'school_town';
    envLabel = `${locality || 'Near High School'}, ${city || 'Yadiki'} Town Lane & Campus Trees`;
    roadLabel = 'HIGH SCHOOL LANE · 30 FT ROAD';
    blueprintTemplate = 'compact_home';
    hasPool = false;
    hasGarage = true;
    palette = { wallHex: 0xf7f4ec, trimHex: 0x4f463c, accentHex: 0xb45309, roofHex: 0x9a3412, groundHex: 0x65834a, waterHex: 0x0284c7 };
  } else if (typeStr.toLowerCase().includes('independent') || combined.includes('nilayam') || combined.includes('visakhapatnam')) {
    archetype = 'house';
    envType = 'coastal_sector';
    envLabel = `${locality || 'MVP Colony'}, ${city || 'Visakhapatnam'} Coastal Palm Sector`;
    roadLabel = 'MVP SECTOR 4 RESIDENTIAL STREET';
    blueprintTemplate = 'independent_g1';
    hasPool = false;
    hasGarage = true;
    palette = { wallHex: 0xf6f1e7, trimHex: 0x5c4033, accentHex: 0xc2410c, roofHex: 0xa44a2a, groundHex: 0x5b7c42, waterHex: 0x0284c7 };
  } else if (typeStr.toLowerCase().includes('apartment') || typeStr.toLowerCase().includes('flat') || combined.includes('emerald')) {
    archetype = 'apartment';
    envType = 'urban_avenue';
    envLabel = `${locality || 'Indiranagar'}, ${city || 'Bengaluru'} Tree-Lined Avenue`;
    roadLabel = 'MAIN AVENUE & RESIDENTIAL LIFT CORE';
    blueprintTemplate = 'urban_apartment';
    hasPool = false;
    hasGarage = false;
    palette = { wallHex: 0xf2f4f7, trimHex: 0x263238, accentHex: 0x10b981, roofHex: 0x1e293b, groundHex: 0x527944, waterHex: 0x0284c7 };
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

  // 2. Proportional Scale Factor derived from Built-up Area
  const refSqft = builtUpSqft > 0 ? builtUpSqft : landSqft || 2400;
  const rawScale = Math.sqrt(refSqft / 3200);
  const footprintScale = Number(Math.min(1.42, Math.max(0.72, rawScale)).toFixed(2));

  // 3. Dynamically compute scaled room dimensions matching bedrooms, bathrooms, area & template
  const areaRatio = Math.max(0.58, Math.min(2.1, refSqft / 2400));
  const lin = Math.sqrt(areaRatio);
  const s = (ft) => Math.max(5, Math.round(ft * lin));

  let rooms = [];
  let floorLayouts = [];

  if (blueprintTemplate === 'plot') {
    const plotW = Math.max(30, Math.round(Math.sqrt(landSqft * 0.67)));
    const plotD = Math.max(40, Math.round(landSqft / plotW));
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
    const wBoard = s(26), dBoard = s(16);
    const wOpen = s(36), dOpen = s(24);
    const wRec = s(20), dRec = s(14);
    const wConf = s(16), dConf = s(12);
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
        features: ['16-Seat Boardroom', '48 Workstation Pods', 'Lift Lobby Core', 'IT Server Room']
      }
    ];
  } else {
    // Residential homes, apartments, villas, heritage estates
    const livingRoom = {
      name: archetype === 'heritage' ? 'Grand Reception & Ballroom' : archetype === 'penthouse' ? 'Double-Height Sky Living Salon' : 'Living & Dining Room',
      ...fmtDims(s(19), s(14)),
      floor: 'Floor 1',
      type: 'Living Space'
    };
    const kitchenRoom = {
      name: builtUpSqft > 5000 ? 'Show Kitchen & Wet Culinary Prep' : 'Modular Kitchen',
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
        name: archetype === 'penthouse' ? 'Cantilevered Sky Plunge Pool Deck' : 'Infinity Swimming Pool & Teak Deck',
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
        label = floors === 1 ? `Single Level – All ${bedrooms} BHK & Living` : 'Ground Floor – Living, Kitchen & Arrival';
        features = [foyerRoom.name, livingRoom.name, kitchenRoom.name, hasPool ? 'Pool Deck' : hasGarage ? 'Garage Portico' : 'Balcony'];
      } else if (fl === 2) {
        label = archetype === 'penthouse' ? 'Floor 2 – Mezzanine Master & Sky Suites' : 'First Floor – Private Bedrooms & Balcony';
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
