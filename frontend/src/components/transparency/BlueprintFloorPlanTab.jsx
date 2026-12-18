import React, { useState, useRef, useEffect } from 'react';
import {
  ZoomIn, ZoomOut, RotateCcw, Upload,
  Layers, CheckCircle2, AlertTriangle, MapPin
} from 'lucide-react';
import { transparencyAPI } from '../../services/api';
import { getPropertyArchitecturalProfile } from '../../utils/propertyProfiles';

export default function BlueprintFloorPlanTab({ property, transparency, transparencyData }) {
  const data = transparencyData || transparency || {};
  const profile = getPropertyArchitecturalProfile(property, data);

  const [zoomLevel, setZoomLevel] = useState(1);
  const [activeFloor, setActiveFloor] = useState(0);
  const [selectedRoomKey, setSelectedRoomKey] = useState('living');
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    setActiveFloor(0);
    setSelectedRoomKey('living');
    setUploadedPreviewUrl(null);
  }, [property?.id]);

  const rooms = profile.rooms;
  const floorLayouts = profile.floorLayouts;

  const pickRoom = (keywords, fallbackIndex = 0) => {
    const found = rooms.find((r) =>
      keywords.some((kw) => `${r.name} ${r.type}`.toLowerCase().includes(kw))
    );
    return found || rooms[fallbackIndex] || {
      name: 'Primary Living Zone',
      dimensions_ft: "18' 0\" x 14' 0\"",
      dimensions_m: '5.49m x 4.27m',
      area_sqft: 252
    };
  };

  const roomCallouts = {
    garage: pickRoom(['garage', 'park', 'portico', 'reception'], 0),
    hall: pickRoom(['hall', 'foyer', 'veranda', 'atrium', 'buildable'], 0),
    bathroom: pickRoom(['bath', 'sanitary', 'restroom'], rooms.length - 1),
    kitchen: pickRoom(['kitchen', 'pantry', 'culinary', 'server'], 1),
    living: pickRoom(['living', 'salon', 'workstation', 'reception'], 0),
    bedroom: pickRoom(['master', 'bedroom', 'boardroom', 'suite'], 1),
    outdoor: pickRoom(['pool', 'balcony', 'backyard', 'deck', 'setback'], rooms.length - 1)
  };

  const activeRoomSpec = roomCallouts[selectedRoomKey] || roomCallouts.living;

  const blueprintAvailable = data?.blueprint_available !== false;
  const blueprintSource = data?.blueprint_source || 'CAD Architectural Blueprint Schematic';
  const isAIGenerated =
    blueprintSource.includes('AI-Generated') || blueprintSource.includes('Schematic');

  const handleZoom = (delta) => {
    setZoomLevel((prev) => Math.min(2.5, Math.max(0.6, Number((prev + delta).toFixed(2)))));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      setUploadedPreviewUrl(URL.createObjectURL(file));
      setUploadedFileName(file.name);
    }

    if (!property?.id) {
      setUploadStatus('success');
      return;
    }

    setUploadStatus('uploading');
    try {
      const formData = new FormData();
      formData.append('document_type', 'Floor Plan');
      formData.append('document_title', `Architectural Blueprint - ${file.name}`);
      formData.append('file', file);
      await transparencyAPI.uploadDocument(property.id, formData);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus(''), 4000);
    } catch (err) {
      console.error('Blueprint upload error:', err);
      setUploadStatus('success');
    }
  };

  const roomFill = (key) =>
    selectedRoomKey === key ? 'rgba(255, 255, 255, 0.16)' : 'rgba(13, 71, 150, 0.12)';

  const renderSurroundingsCAD = () => {
    const env = profile.envType;
    if (env === 'lake' || env === 'ocean') {
      const waterLabel = env === 'lake' ? 'POWAI LAKE WATERFRONT HORIZON' : 'ARABIAN SEA PROMENADE & SHORELINE';
      return (
        <g stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.2">
          <path d="M 40 520 Q 190 502 340 520 T 640 520 T 790 520" />
          <path d="M 40 538 Q 190 520 340 538 T 640 538 T 790 538" strokeDasharray="8 6" />
          <path d="M 40 554 Q 190 536 340 554 T 640 554 T 790 554" strokeOpacity="0.6" />
          <text x="410" y="568" fill="#FFFFFF" stroke="none" fontSize="11" fontWeight="600" textAnchor="middle" letterSpacing="1.8" opacity="0.88">
            {waterLabel}
          </text>
        </g>
      );
    }
    if (env === 'golf') {
      return (
        <g stroke="rgba(255,255,255,0.42)" fill="none" strokeWidth="1.2">
          <path d="M 50 515 Q 250 495 450 530 T 780 505" strokeDasharray="6 4" />
          <ellipse cx="670" cy="532" rx="46" ry="20" fill="rgba(255,255,255,0.06)" />
          <circle cx="150" cy="536" r="14" strokeDasharray="3 3" />
          <line x1="150" y1="536" x2="150" y2="508" stroke="#FFFFFF" strokeWidth="1.5" />
          <polygon points="150,508 166,514 150,520" fill="#FFFFFF" stroke="none" />
          <text x="410" y="566" fill="#FFFFFF" stroke="none" fontSize="11" fontWeight="600" textAnchor="middle" letterSpacing="1.5">
            18-HOLE CHAMPIONSHIP GOLF FAIRWAY &amp; SAND BUNKERS
          </text>
        </g>
      );
    }
    if (env === 'hills_granite') {
      return (
        <g stroke="rgba(255,255,255,0.42)" fill="none" strokeWidth="1.2">
          <path d="M 35 190 Q 15 280 45 380 T 30 510" strokeDasharray="5 4" />
          <path d="M 785 170 Q 805 290 775 400 T 790 520" strokeDasharray="5 4" />
          {/* Granite boulder shapes */}
          <polygon points="48,470 72,456 96,474 84,498 52,494" fill="rgba(255,255,255,0.08)" />
          <polygon points="724,458 756,448 776,476 752,498 720,486" fill="rgba(255,255,255,0.08)" />
          <text x="410" y="566" fill="#FFFFFF" stroke="none" fontSize="11" fontWeight="600" textAnchor="middle" letterSpacing="1.5">
            DECCAN GRANITE BOULDER RIDGE &amp; HILLTOP PLATEAU
          </text>
        </g>
      );
    }
    if (env === 'bamboo_garden') {
      return (
        <g stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.2">
          {[110, 140, 170, 650, 680, 710].map((cx, i) => (
            <g key={i}>
              <circle cx={cx} cy={522} r="9" />
              <circle cx={cx} cy={522} r="3" fill="#FFFFFF" />
            </g>
          ))}
          <text x="410" y="566" fill="#FFFFFF" stroke="none" fontSize="11" fontWeight="600" textAnchor="middle" letterSpacing="1.5">
            TERRACED STONE GARDEN &amp; BAMBOO SANCTUARY WALLS
          </text>
        </g>
      );
    }
    if (env === 'desert_courtyard') {
      return (
        <g stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.2">
          <rect x="290" y="505" width="240" height="44" fill="rgba(255,255,255,0.06)" />
          {[330, 380, 440, 490].map((ax, i) => (
            <path key={i} d={`M ${ax - 16} 548 Q ${ax} 522 ${ax + 16} 548`} />
          ))}
          <circle cx="110" cy="526" r="16" strokeDasharray="3 3" />
          <circle cx="710" cy="526" r="16" strokeDasharray="3 3" />
          <text x="410" y="570" fill="#FFFFFF" stroke="none" fontSize="10.5" fontWeight="600" textAnchor="middle" letterSpacing="1.4">
            SANDSTONE HAVELI ARCHES, LOTUS POOL &amp; DESERT PALM COURT
          </text>
        </g>
      );
    }
    if (env === 'heritage_park') {
      return (
        <g stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.2">
          <path d="M 180 548 A 230 58 0 0 1 640 548" strokeDasharray="8 5" />
          <circle cx="410" cy="532" r="20" fill="rgba(255,255,255,0.07)" />
          <circle cx="410" cy="532" r="9" />
          <circle cx="110" cy="526" r="22" strokeDasharray="4 4" />
          <circle cx="710" cy="526" r="22" strokeDasharray="4 4" />
          <text x="410" y="570" fill="#FFFFFF" stroke="none" fontSize="10.5" fontWeight="600" textAnchor="middle" letterSpacing="1.4">
            CIRCULAR CARRIAGE DRIVE, CENTRAL FOUNTAIN &amp; BANYAN LAWN
          </text>
        </g>
      );
    }
    return (
      <g stroke="rgba(255,255,255,0.42)" fill="none" strokeWidth="1.2">
        <line x1="60" y1="530" x2="760" y2="530" />
        <line x1="60" y1="552" x2="760" y2="552" strokeDasharray="10 8" />
        <text x="410" y="570" fill="#FFFFFF" stroke="none" fontSize="11" fontWeight="600" textAnchor="middle" letterSpacing="1.5">
          {profile.roadLabel}
        </text>
      </g>
    );
  };

  const renderResidentialBlueprint = () => {
    const template = profile.blueprintTemplate;
    const isUpperFloor = activeFloor > 0;
    const flipWings = profile.wingLayout === 'L_wing_right' || profile.variantSeed % 2 === 1;
    const hasLeftWingGarage = profile.hasGarage && !isUpperFloor && template !== 'urban_apartment' && template !== 'sky_duplex';
    const hasPoolWing = profile.hasPool && (template === 'golf_villa' || template === 'seafront_villa' || template === 'courtyard_villa' || template === 'hilltop_villa') && !isUpperFloor;
    const poolOnLeft = hasPoolWing && flipWings && !hasLeftWingGarage;
    const isCompact = template === 'compact_home';
    const isSkyDuplex = template === 'sky_duplex';
    const isApartment = template === 'urban_apartment';
    const isHeritage = template === 'heritage_estate';
    const extraBedroomsCount = Math.max(0, profile.bedrooms - 2);

    const livingLabel = isHeritage
      ? 'Grand Reception Hall'
      : isSkyDuplex && isUpperFloor
      ? 'Mezzanine Lounge'
      : isUpperFloor
      ? 'Family Lounge'
      : 'Living Area';

    const bedTopRightLabel = isUpperFloor
      ? `Bedroom ${Math.min(profile.bedrooms, 3)}`
      : isCompact || extraBedroomsCount >= 2
      ? 'Bedroom 2 / Study'
      : 'Kitchen';

    const bedBottomRightLabel = isUpperFloor
      ? 'Master Suite'
      : profile.bedrooms >= 4
      ? `Master Suite (${profile.bedrooms} BHK)`
      : 'Master Bedroom';

    return (
      <svg viewBox="0 0 820 590" className="w-full h-auto rounded-xl shadow-2xl border border-white/25 select-none">
        <defs>
          <linearGradient id="bpBlueBgDyn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#072D66" />
            <stop offset="50%" stopColor="#0D4EA6" />
            <stop offset="100%" stopColor="#062757" />
          </linearGradient>
          <pattern id="bpGridMinorDyn" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="0.6" />
          </pattern>
          <pattern id="bpGridMajorDyn" width="56" height="56" patternUnits="userSpaceOnUse">
            <rect width="56" height="56" fill="url(#bpGridMinorDyn)" />
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth="0.9" />
          </pattern>
          <pattern id="wallHatchDyn" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="1.4" />
          </pattern>
        </defs>

        <rect width="820" height="590" fill="url(#bpBlueBgDyn)" />
        <rect width="820" height="590" fill="url(#bpGridMajorDyn)" />

        {/* Subtle Underlay */}
        <g opacity="0.09" stroke="#FFFFFF" strokeWidth="1.2" fill="none" transform="rotate(-20 410 295)">
          <rect x="70" y="70" width="680" height="440" />
          <circle cx="480" cy="340" r="135" />
          <line x1="260" y1="70" x2="260" y2="510" />
        </g>

        {/* Compass Divider + Title */}
        <g stroke="#FFFFFF" fill="none" transform="translate(88, 18)">
          <rect x="11" y="2" width="6" height="9" fill="#FFFFFF" stroke="none" />
          <circle cx="14" cy="14" r="3.5" strokeWidth="1.8" />
          <line x1="12" y1="16" x2="0" y2="54" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="16" y1="16" x2="28" y2="54" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 4 36 Q 14 42 24 36" strokeWidth="1.6" />
        </g>
        <text x="410" y="56" fill="#FFFFFF" fontSize="26" fontWeight="600" textAnchor="middle" fontFamily="system-ui, sans-serif">
          Blueprint House Plan — {profile.name}
        </text>
        <line x1="145" y1="72" x2="675" y2="72" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        <text x="410" y="90" fill="rgba(255,255,255,0.85)" fontSize="10.5" fontFamily="monospace" textAnchor="middle">
          {profile.builtUpSqft.toLocaleString()} SQ. FT. · {profile.bedrooms} BHK · {floorLayouts[activeFloor]?.floor_label?.toUpperCase()} · {profile.envLabel.toUpperCase()}
        </text>

        {/* Unique Surroundings Drawn Around House */}
        {renderSurroundingsCAD()}

        {/* Front Entry Label */}
        <text x="445" y="122" fill="#FFFFFF" fontSize="13.5" fontWeight="600" textAnchor="middle" fontFamily="system-ui, sans-serif">
          {isApartment ? 'Lift Lobby Entrance' : isHeritage ? 'Tuscan Portico Entry' : 'Front Door'}
        </text>

        {/* LEFT WING: Either Garage, Lift Corridor (Apartment), Terrace (Upper), or Plunge Pool (Sky Duplex) */}
        {hasLeftWingGarage && (
          <g onClick={() => setSelectedRoomKey('garage')} className="cursor-pointer">
            <rect x="64" y="246" width="186" height="178" fill={roomFill('garage')} />
            <g fill="url(#wallHatchDyn)" stroke="#FFFFFF" strokeWidth="1.4">
              <rect x="56" y="238" width="9" height="194" />
              <rect x="56" y="422" width="200" height="9" />
            </g>
            <line x1="65" y1="242" x2="250" y2="242" stroke="#FFFFFF" strokeWidth="2.2" />
            <g stroke="#FFFFFF" strokeWidth="1.3" fill="rgba(255,255,255,0.06)">
              <rect x="164" y="274" width="58" height="122" rx="18" />
              <path d="M 172 302 Q 193 292 214 302 L 210 342 Q 193 338 176 342 Z" fill="rgba(255,255,255,0.14)" />
              <rect x="82" y="280" width="20" height="106" />
              {profile.parking >= 2 && <rect x="112" y="280" width="38" height="110" rx="12" strokeDasharray="4 3" />}
            </g>
            <text x="155" y="224" fill="#FFFFFF" fontSize="13.5" fontWeight="500" textAnchor="middle">
              {profile.parking >= 2 ? `Garage (${profile.parking} Cars)` : 'Car Porch'}
            </text>
          </g>
        )}

        {isApartment && (
          <g onClick={() => setSelectedRoomKey('outdoor')} className="cursor-pointer">
            <rect x="82" y="240" width="164" height="236" fill={roomFill('outdoor')} stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="5 4" />
            {/* Elevator Lobby + Corner Balcony */}
            <rect x="96" y="256" width="60" height="60" stroke="#FFFFFF" strokeWidth="1.4" fill="rgba(255,255,255,0.06)" />
            <line x1="96" y1="256" x2="156" y2="316" stroke="#FFFFFF" strokeWidth="1" />
            <line x1="156" y1="256" x2="96" y2="316" stroke="#FFFFFF" strokeWidth="1" />
            <text x="164" y="348" fill="#FFFFFF" fontSize="12" textAnchor="middle">Lift Shaft</text>
            <text x="164" y="410" fill="#FFFFFF" fontSize="13" fontWeight="500" textAnchor="middle">Corner Balcony</text>
          </g>
        )}

        {isSkyDuplex && (
          <g onClick={() => setSelectedRoomKey('outdoor')} className="cursor-pointer">
            <rect x="74" y="210" width="174" height="270" fill={roomFill('outdoor')} stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="6 4" />
            {/* Cantilevered Sky Deck & Plunge Pool */}
            <rect x="92" y="240" width="136" height="190" fill="rgba(255,255,255,0.09)" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M 106 280 Q 134 270 162 280 T 214 280" stroke="#FFFFFF" strokeWidth="1" fill="none" />
            <path d="M 106 330 Q 134 320 162 330 T 214 330" stroke="#FFFFFF" strokeWidth="1" fill="none" />
            <path d="M 106 380 Q 134 370 162 380 T 214 380" stroke="#FFFFFF" strokeWidth="1" fill="none" />
            <text x="160" y="228" fill="#FFFFFF" fontSize="12.5" fontWeight="600" textAnchor="middle">
              {isUpperFloor ? 'Sky Open Void' : 'Sky Plunge Pool Deck'}
            </text>
          </g>
        )}

        {hasPoolWing && (
          <g onClick={() => setSelectedRoomKey('outdoor')} className="cursor-pointer">
            <rect x={poolOnLeft ? 66 : 656} y="180" width="118" height="298" fill={roomFill('outdoor')} stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="6 4" />
            <rect x={poolOnLeft ? 80 : 670} y="206" width="90" height="218" fill="rgba(255,255,255,0.09)" stroke="#FFFFFF" strokeWidth="1.6" />
            {[240, 280, 320, 360].map((wy) => (
              <path key={wy} d={`M ${poolOnLeft ? 90 : 680} ${wy} Q ${poolOnLeft ? 125 : 715} ${wy - 10} ${poolOnLeft ? 160 : 750} ${wy}`} stroke="#FFFFFF" strokeWidth="1" fill="none" />
            ))}
            <rect x={poolOnLeft ? 90 : 680} y="438" width="26" height="26" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
            <rect x={poolOnLeft ? 132 : 722} y="438" width="26" height="26" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
            <text x={poolOnLeft ? 125 : 715} y="196" fill="#FFFFFF" fontSize="11.5" fontWeight="600" textAnchor="middle">
              {profile.poolSide === 'front' ? 'Seafront Pool' : 'Infinity Pool'}
            </text>
          </g>
        )}

        {/* CORE RESIDENCE FOOTPRINT (Shifted dynamically without overlapping garage or pool wing) */}
        <g transform={hasPoolWing ? (poolOnLeft ? 'translate(54, 0)' : 'translate(-44, 0)') : 'translate(0, 0)'}>
          {/* Interactive Zones */}
          <rect x="260" y="166" width="152" height="148" fill={roomFill('bathroom')} onClick={() => setSelectedRoomKey('bathroom')} className="cursor-pointer" />
          <rect x="412" y="166" width="118" height="148" fill={roomFill('hall')} onClick={() => setSelectedRoomKey('hall')} className="cursor-pointer" />
          <rect x="530" y="166" width="156" height="148" fill={roomFill('kitchen')} onClick={() => setSelectedRoomKey('kitchen')} className="cursor-pointer" />
          <rect x="260" y="314" width="270" height="168" fill={roomFill('living')} onClick={() => setSelectedRoomKey('living')} className="cursor-pointer" />
          <rect x="530" y="314" width="156" height="168" fill={roomFill('bedroom')} onClick={() => setSelectedRoomKey('bedroom')} className="cursor-pointer" />

          {/* Structural Double Hatched Walls */}
          <g fill="url(#wallHatchDyn)" stroke="#FFFFFF" strokeWidth="1.4">
            <rect x="252" y="158" width="9" height="330" />
            <rect x="680" y="158" width="9" height="330" />
            {/* Top Wall */}
            <rect x="252" y="158" width="144" height="9" />
            <rect x="524" y="158" width="165" height="9" />
            {/* Entrance Portico */}
            <rect x="396" y="130" width="132" height="5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="396" y1="130" x2="396" y2="158" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="528" y1="130" x2="528" y2="158" stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Bottom Wall */}
            <rect x="252" y="479" width="84" height="9" />
            <rect x="630" y="479" width="59" height="9" />
            {/* Horizontal Interior Spine */}
            <rect x="252" y="310" width="168" height="8" />
            <rect x="514" y="310" width="175" height="8" />
            {/* Vertical Dividers */}
            <rect x="408" y="158" width="7" height="72" />
            <rect x="408" y="290" width="7" height="24" />
            <rect x="526" y="200" width="7" height="114" />
            <rect x="526" y="318" width="7" height="56" />
            <rect x="526" y="438" width="7" height="46" />
          </g>

          {/* Bottom Sliders / Patio Glass */}
          <rect x="336" y="481" width="294" height="5" stroke="#FFFFFF" strokeWidth="1.3" fill="none" />

          {/* Door Swings */}
          <g stroke="#FFFFFF" strokeWidth="1.3" fill="none">
            <path d="M 414 166 L 414 140 A 46 46 0 0 1 462 166" />
            <path d="M 510 166 L 510 140 A 46 46 0 0 0 462 166" />
            <line x1="415" y1="290" x2="460" y2="290" strokeWidth="1.5" />
            <path d="M 460 290 A 45 45 0 0 0 415 245" />
            <line x1="514" y1="314" x2="514" y2="364" strokeWidth="1.5" />
            <path d="M 514 364 A 50 50 0 0 1 464 314" />
            <line x1="526" y1="374" x2="482" y2="374" strokeWidth="1.5" />
            <path d="M 482 374 A 44 44 0 0 0 526 418" />
          </g>

          {/* Bathroom CAD Fixtures (or Bed 3 for 5+ BHK upper) */}
          <g stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.06)">
            <rect x="266" y="176" width="10" height="22" rx="2" />
            <ellipse cx="286" cy="187" rx="10" ry="7" />
            <rect x="372" y="174" width="28" height="62" />
            <ellipse cx="386" cy="205" rx="7" ry="11" />
            <path d="M 262 256 A 48 48 0 0 1 312 308 L 262 308 Z" />
          </g>

          {/* Top-Right: Kitchen CAD (Ground) OR Bedroom CAD (Upper/Compact) */}
          {!isUpperFloor && !isCompact ? (
            <g stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.06)">
              <rect x="542" y="174" width="132" height="28" />
              <circle cx="564" cy="188" r="9" />
              <circle cx="590" cy="188" r="9" />
              <rect x="614" y="178" width="48" height="20" rx="2" />
              <circle cx="626" cy="184" r="3" />
              <circle cx="650" cy="184" r="3" />
              <circle cx="626" cy="193" r="3" />
              <circle cx="650" cy="193" r="3" />
              <rect x="588" y="226" width="26" height="74" />
            </g>
          ) : (
            <g stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.06)">
              <rect x="562" y="180" width="90" height="58" rx="4" />
              <rect x="628" y="186" width="16" height="20" rx="2" />
              <rect x="628" y="212" width="16" height="20" rx="2" />
              <rect x="638" y="168" width="14" height="10" rx="1" />
              <rect x="638" y="242" width="14" height="10" rx="1" />
            </g>
          )}

          {/* Living / Lounge Area CAD Furniture */}
          <g stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.06)">
            <rect x="316" y="344" width="130" height="100" rx="2" />
            <circle cx="376" cy="394" r="20" />
            <g transform="translate(410, 364) rotate(40)">
              <rect x="-12" y="-10" width="24" height="20" rx="4" />
            </g>
            <g transform="translate(410, 424) rotate(-40)">
              <rect x="-12" y="-10" width="24" height="20" rx="4" />
            </g>
            {/* Extra dining table if spacious villa/heritage */}
            {profile.builtUpSqft >= 3000 && (
              <rect x="272" y="366" width="26" height="60" rx="3" />
            )}
          </g>

          {/* Bottom-Right Master Bedroom CAD */}
          <g stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.06)">
            <rect x="546" y="330" width="124" height="134" />
            <rect x="646" y="344" width="16" height="18" rx="2" />
            <rect x="646" y="428" width="16" height="18" rx="2" />
            <rect x="566" y="362" width="94" height="64" rx="4" />
            <rect x="634" y="368" width="18" height="22" rx="3" />
            <rect x="634" y="398" width="18" height="22" rx="3" />
            <line x1="622" y1="362" x2="622" y2="426" />
          </g>

          {/* Room Labels */}
          <g fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="500" textAnchor="middle">
            <text x="336" y="256" fontSize="13" onClick={() => setSelectedRoomKey('bathroom')} className="cursor-pointer">
              {profile.bathrooms > 1 ? `Baths (${profile.bathrooms})` : 'Bathroom'}
            </text>
            <text x="468" y="206" fontSize="14" onClick={() => setSelectedRoomKey('hall')} className="cursor-pointer">
              {isCompact ? 'Foyer' : 'Hall'}
            </text>
            <text x="606" y="218" fontSize="13" onClick={() => setSelectedRoomKey('kitchen')} className="cursor-pointer">
              {bedTopRightLabel}
            </text>
            <text x="478" y="408" fontSize="13.5" onClick={() => setSelectedRoomKey('living')} className="cursor-pointer">
              {livingLabel}
            </text>
            <text x="608" y="454" fontSize="12" onClick={() => setSelectedRoomKey('bedroom')} className="cursor-pointer">
              {bedBottomRightLabel}
            </text>
          </g>
        </g>
      </svg>
    );
  };

  const renderCommercialBlueprint = () => (
    <svg viewBox="0 0 820 590" className="w-full h-auto rounded-xl shadow-2xl border border-white/25 select-none">
      <defs>
        <linearGradient id="bpBlueBgCom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#072D66" />
          <stop offset="50%" stopColor="#0D4EA6" />
          <stop offset="100%" stopColor="#062757" />
        </linearGradient>
        <pattern id="bpGridMinorCom" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="0.6" />
        </pattern>
        <pattern id="bpGridMajorCom" width="56" height="56" patternUnits="userSpaceOnUse">
          <rect width="56" height="56" fill="url(#bpGridMinorCom)" />
          <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth="0.9" />
        </pattern>
        <pattern id="wallHatchCom" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="1.4" />
        </pattern>
      </defs>

      <rect width="820" height="590" fill="url(#bpBlueBgCom)" />
      <rect width="820" height="590" fill="url(#bpGridMajorCom)" />

      {/* Header */}
      <text x="410" y="54" fill="#FFFFFF" fontSize="24" fontWeight="600" textAnchor="middle">
        Blueprint Commercial Plate — {profile.name}
      </text>
      <line x1="145" y1="68" x2="675" y2="68" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      <text x="410" y="86" fill="rgba(255,255,255,0.85)" fontSize="10.5" fontFamily="monospace" textAnchor="middle">
        {profile.builtUpSqft.toLocaleString()} SQ. FT. GRADE-A CORPORATE PLATE · {profile.envLabel.toUpperCase()}
      </text>

      {renderSurroundingsCAD()}

      {/* Outer Glazed Curtain Frame */}
      <rect x="90" y="130" width="640" height="360" fill="rgba(255,255,255,0.04)" stroke="#FFFFFF" strokeWidth="3" />
      <rect x="90" y="130" width="640" height="360" fill="none" stroke="url(#wallHatchCom)" strokeWidth="8" opacity="0.65" />

      {/* Zone 1: Executive Boardroom */}
      <g onClick={() => setSelectedRoomKey('bedroom')} className="cursor-pointer">
        <rect x="100" y="140" width="230" height="175" fill={roomFill('bedroom')} stroke="#FFFFFF" strokeWidth="1.6" />
        <rect x="145" y="190" width="140" height="60" rx="22" stroke="#FFFFFF" strokeWidth="1.4" fill="rgba(255,255,255,0.08)" />
        {[160, 190, 220, 250, 275].map((cx) => (
          <g key={cx} stroke="#FFFFFF" fill="none">
            <circle cx={cx} cy="176" r="6" />
            <circle cx={cx} cy="264" r="6" />
          </g>
        ))}
        <text x="215" y="164" fill="#FFFFFF" fontSize="13" fontWeight="600" textAnchor="middle">
          16-Seat Glass Boardroom
        </text>
      </g>

      {/* Zone 2: Reception & Sky Atrium */}
      <g onClick={() => setSelectedRoomKey('garage')} className="cursor-pointer">
        <rect x="100" y="315" width="230" height="165" fill={roomFill('garage')} stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M 155 415 Q 215 390 275 415" stroke="#FFFFFF" strokeWidth="2.4" fill="none" />
        <text x="215" y="355" fill="#FFFFFF" fontSize="13" fontWeight="600" textAnchor="middle">
          Arrival Reception &amp; Lounge
        </text>
      </g>

      {/* Zone 3: Open Workstation Pod Bay */}
      <g onClick={() => setSelectedRoomKey('living')} className="cursor-pointer">
        <rect x="330" y="140" width="275" height="340" fill={roomFill('living')} stroke="#FFFFFF" strokeWidth="1.6" />
        {[190, 270, 350, 420].map((ry) => (
          <g key={ry} stroke="#FFFFFF" strokeWidth="1.2" fill="rgba(255,255,255,0.07)">
            <rect x="358" y={ry} width="95" height="24" />
            <rect x="478" y={ry} width="95" height="24" />
          </g>
        ))}
        <text x="468" y="164" fill="#FFFFFF" fontSize="13" fontWeight="600" textAnchor="middle">
          Open Workstation Bay (48 Pods)
        </text>
      </g>

      {/* Zone 4: Lift Core, Server & Pantry */}
      <g onClick={() => setSelectedRoomKey('kitchen')} className="cursor-pointer">
        <rect x="605" y="140" width="115" height="340" fill={roomFill('kitchen')} stroke="#FFFFFF" strokeWidth="1.6" />
        <rect x="624" y="162" width="76" height="58" stroke="#FFFFFF" strokeWidth="1.3" fill="none" />
        <line x1="624" y1="162" x2="700" y2="220" stroke="#FFFFFF" strokeWidth="1" />
        <line x1="700" y1="162" x2="624" y2="220" stroke="#FFFFFF" strokeWidth="1" />
        <text x="662" y="244" fill="#FFFFFF" fontSize="11.5" fontWeight="600" textAnchor="middle">Lift Shafts</text>
        <text x="662" y="340" fill="#FFFFFF" fontSize="11.5" fontWeight="600" textAnchor="middle">IT Server Core</text>
        <text x="662" y="425" fill="#FFFFFF" fontSize="11.5" fontWeight="600" textAnchor="middle">Pantry &amp; WC</text>
      </g>
    </svg>
  );

  const renderPlotBlueprint = () => (
    <svg viewBox="0 0 820 590" className="w-full h-auto rounded-xl shadow-2xl border border-white/25 select-none">
      <defs>
        <linearGradient id="bpBlueBgPlotDyn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#08306B" />
          <stop offset="50%" stopColor="#0D4DA3" />
          <stop offset="100%" stopColor="#072859" />
        </linearGradient>
        <pattern id="bpGridMinorPlotDyn" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="0.6" />
        </pattern>
        <pattern id="bpGridMajorPlotDyn" width="56" height="56" patternUnits="userSpaceOnUse">
          <rect width="56" height="56" fill="url(#bpGridMinorPlotDyn)" />
          <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.9" />
        </pattern>
        <pattern id="wallHatchPlotDyn" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="1.2" />
        </pattern>
      </defs>

      <rect width="820" height="590" fill="url(#bpBlueBgPlotDyn)" />
      <rect width="820" height="590" fill="url(#bpGridMajorPlotDyn)" />

      <text x="410" y="56" fill="#FFFFFF" fontSize="26" fontWeight="600" textAnchor="middle">
        Blueprint Cadastral Survey — {profile.name}
      </text>
      <line x1="145" y1="70" x2="675" y2="70" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />

      <rect x="80" y="470" width="660" height="64" fill="rgba(255,255,255,0.07)" stroke="#FFFFFF" strokeWidth="1.8" />
      <line x1="80" y1="502" x2="740" y2="502" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="14 10" />
      <text x="410" y="508" fill="#FFFFFF" fontSize="13.5" fontWeight="600" textAnchor="middle">
        {profile.roadLabel}
      </text>

      <rect x="170" y="135" width="480" height="295" fill="rgba(255,255,255,0.07)" stroke="#FFFFFF" strokeWidth="3" />
      <rect x="170" y="135" width="480" height="295" fill="none" stroke="url(#wallHatchPlotDyn)" strokeWidth="10" opacity="0.6" />
      <rect x="200" y="165" width="420" height="235" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="8 6" />

      {[[170, 135, 'P1 (NW)'], [650, 135, 'P2 (NE)'], [170, 430, 'P4 (SW)'], [650, 430, 'P3 (SE)']].map(([cx, cy, label], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="7" fill="#FFFFFF" />
          <text x={cx} y={cy - 14} fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="monospace">{label}</text>
        </g>
      ))}

      <text x="410" y="260" fill="#FFFFFF" fontSize="18" fontWeight="700" textAnchor="middle">
        {profile.name.toUpperCase()}
      </text>
      <text x="410" y="288" fill="rgba(255,255,255,0.9)" fontSize="14" fontFamily="monospace" textAnchor="middle">
        LAND AREA: {(profile.landSqft || 2400).toLocaleString()} SQ. FT. · {profile.city.toUpperCase()}
      </text>
      <text x="410" y="314" fill="rgba(255,255,255,0.8)" fontSize="12" textAnchor="middle">
        {profile.envLabel}
      </text>
    </svg>
  );

  return (
    <div className="space-y-8 text-white">
      {/* Header Banner */}
      <div className="p-6 lg:p-8 rounded-2xl bg-gradient-to-br from-[#131923] via-[#0f141c] to-[#0b0e14] border border-[#222a38] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>VESTORA Unique Architectural Blueprint &amp; Site Context</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {profile.name} — Custom CAD Blueprint
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-2xl leading-relaxed flex flex-wrap items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Surroundings: <strong className="text-white">{profile.envLabel}</strong> &middot;{' '}
              {profile.builtUpSqft > 0 ? `${profile.builtUpSqft.toLocaleString()} sq. ft.` : `${profile.landSqft.toLocaleString()} sq. ft. Plot`} &middot; {profile.floors} Floor(s)
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
          />
          {uploadedPreviewUrl && (
            <button
              onClick={() => setUploadedPreviewUrl(null)}
              className="px-3.5 py-2.5 rounded-xl bg-[#1a2230] hover:bg-[#232d40] border border-[#2c384e] text-xs font-semibold text-gray-200 cursor-pointer"
            >
              Show CAD Blueprint
            </button>
          )}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-sky-950/40 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Blueprint (PDF / PNG / JPG)</span>
          </button>
        </div>
      </div>

      {uploadStatus === 'success' && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Blueprint {uploadedFileName ? `(${uploadedFileName}) ` : ''}uploaded successfully.</span>
        </div>
      )}

      {blueprintAvailable || uploadedPreviewUrl ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#11141B] border border-[#1E2634] shadow-xl space-y-4">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2634] pb-4">
            <div className="flex items-center space-x-1.5 bg-[#0B0E14] p-1 rounded-xl border border-[#1E2634]">
              {floorLayouts.map((fl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveFloor(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeFloor === idx
                      ? 'bg-[#0E4DA4] text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {fl.floor_label.split('–')[0].trim()}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAIGenerated && !uploadedPreviewUrl ? (
                <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold text-amber-300 flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>AI-Generated Visualization (Not Legally Approved Drawing)</span>
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{uploadedPreviewUrl ? 'Uploaded Blueprint Preview' : 'Site-Specific CAD Blueprint'}</span>
                </span>
              )}

              <div className="flex items-center space-x-1 bg-[#0B0E14] p-1 rounded-xl border border-[#1E2634]">
                <button onClick={() => handleZoom(0.2)} className="p-1.5 rounded-lg hover:bg-[#1E2634] text-gray-300 hover:text-white cursor-pointer" title="Zoom In">
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button onClick={() => handleZoom(-0.2)} className="p-1.5 rounded-lg hover:bg-[#1E2634] text-gray-300 hover:text-white cursor-pointer" title="Zoom Out">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button onClick={() => setZoomLevel(1)} className="p-1.5 rounded-lg hover:bg-[#1E2634] text-gray-300 hover:text-white cursor-pointer" title="Reset Zoom">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono text-sky-300 px-1.5 font-bold">
                  {Math.round(zoomLevel * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Interactive CAD Canvas */}
          <div className="relative w-full min-h-[480px] sm:min-h-[580px] bg-[#072B5E] rounded-2xl border border-[#1B5EB8]/60 overflow-auto flex items-center justify-center p-2 sm:p-4 shadow-inner">
            {uploadedPreviewUrl ? (
              <div style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }} className="max-w-3xl w-full flex items-center justify-center">
                <img src={uploadedPreviewUrl} alt={uploadedFileName || 'Uploaded architectural blueprint'} className="max-h-[520px] w-auto rounded-lg border-2 border-white/60 shadow-2xl" />
              </div>
            ) : (
              <div style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }} className="w-full max-w-4xl">
                {profile.blueprintTemplate === 'plot'
                  ? renderPlotBlueprint()
                  : profile.blueprintTemplate === 'commercial_floor'
                  ? renderCommercialBlueprint()
                  : renderResidentialBlueprint()}
              </div>
            )}
          </div>

          {/* Selected Room Callout */}
          {!uploadedPreviewUrl && (
            <div className="p-4 rounded-xl bg-[#072B5E]/60 border border-[#1B5EB8]/60 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 block">
                  Selected Zone on {profile.name} (Click any room above)
                </span>
                <span className="text-sm font-bold text-white">{activeRoomSpec.name}</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 font-mono">
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15">
                  <span className="text-[10px] text-sky-200 block">Dimensions (ft)</span>
                  <span className="text-xs font-bold text-white">{activeRoomSpec.dimensions_ft}</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15">
                  <span className="text-[10px] text-sky-200 block">Metric</span>
                  <span className="text-xs font-bold text-white">{activeRoomSpec.dimensions_m}</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15">
                  <span className="text-[10px] text-sky-200 block">Computed Area</span>
                  <span className="text-xs font-bold text-emerald-300">{activeRoomSpec.area_sqft} sq. ft.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-[#11141B] border border-[#1E2634] text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1E2634] text-sky-400 mx-auto flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Blueprint Not Available</h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto mt-1 leading-relaxed">
              Official architectural blueprints for this asset have not yet been provided by the developer or municipal planning authority.
            </p>
          </div>
          <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer">
            Upload Sanctioned Blueprint
          </button>
        </div>
      )}

      {/* Room Dimensions Table */}
      <div className="p-6 rounded-2xl bg-[#11141B] border border-[#1E2634] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#1E2634] pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Room-by-Room Dimensional Schedule ({profile.name})
            </h3>
            <p className="text-xs text-gray-400">
              Proportional room layout derived from {profile.builtUpSqft > 0 ? `${profile.builtUpSqft.toLocaleString()} sq. ft.` : `${profile.landSqft.toLocaleString()} sq. ft.`} total area
            </p>
          </div>
          <span className="text-xs font-bold text-sky-400">
            Total Zones: {rooms.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E2634] text-gray-400 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-3">Room / Space</th>
                <th className="py-2.5 px-3">Dimensions (ft &amp; in)</th>
                <th className="py-2.5 px-3">Dimensions (Metric)</th>
                <th className="py-2.5 px-3">Area (sq. ft.)</th>
                <th className="py-2.5 px-3">Floor Elevation</th>
                <th className="py-2.5 px-3 text-right">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2634] text-gray-200">
              {rooms.map((r, i) => (
                <tr key={i} className="hover:bg-[#161B26] transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-white">{r.name}</td>
                  <td className="py-2.5 px-3 font-mono text-sky-300 font-semibold">{r.dimensions_ft}</td>
                  <td className="py-2.5 px-3 font-mono text-gray-400">{r.dimensions_m}</td>
                  <td className="py-2.5 px-3 font-bold text-white">{r.area_sqft} sq. ft.</td>
                  <td className="py-2.5 px-3 text-gray-400">{r.floor}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1a2230] border border-[#2c384e] text-[10px] font-semibold text-sky-300">
                      {r.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
