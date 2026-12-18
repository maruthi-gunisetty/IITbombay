import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  X, Compass, Home, Eye, Sun, Moon, Sunrise, Maximize2, Minimize2,
  RotateCw, ZoomIn, ZoomOut, Layers, MapPin, Building,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, CheckCircle2
} from 'lucide-react';
import {
  detectPropertyArchetype,
  buildPenthouseModel,
  buildApartmentModel,
  buildVillaModel,
  buildIndependentHouseModel,
  buildPlotModel,
  buildCommercialModel,
  buildHeritageModel
} from '../../utils/threeArchitectures';
import { getPropertyArchitecturalProfile } from '../../utils/propertyProfiles';

/**
 * Procedural 3D Architectural Digital Twin & Immersive Walkthrough Viewer
 * Dynamically constructs unique architectural models matching each property's archetype:
 * - Penthouse / Sky Duplex / High-Rise Apartment
 * - Luxury Waterfront / Estate Villa
 * - G+1 Independent House / Compound Home
 * - Plotted Development / Land Parcel with Cadastral Survey Demarcations
 * - Commercial Executive Floor
 * - Historic Colonial Estate
 * 
 * Includes photorealistic procedural PBR canvas textures (Carrara marble, hardwood planks,
 * porcelain tiles, travertine panels, natural lawn grass, asphalt roads, terracotta tiles,
 * woven fabrics, ripple water normals) and smooth first-person cursor look and walk.
 */
export default function Property3DViewerModal({ property, isOpen, onClose }) {
  const mountRef = useRef(null);

  // Viewer State
  const [viewMode, setViewMode] = useState('exterior'); // 'exterior' | 'dollhouse' | 'interior'
  const [activeRoom, setActiveRoom] = useState('living');
  const [timeOfDay, setTimeOfDay] = useState('day'); // 'day' | 'sunset' | 'night'
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [walkNotice, setWalkNotice] = useState('Move cursor to look around · Click floor or use arrows to walk');
  const [activeArchetype, setActiveArchetype] = useState('villa');
  const [activeWaypoints, setActiveWaypoints] = useState([]);

  // References for Three.js engine
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // Dynamic Scene Elements
  const roofGroupRef = useRef(null);
  const interiorLightsRef = useRef([]);
  const sunLightRef = useRef(null);
  const ambientLightRef = useRef(null);
  const poolLightRef = useRef(null);
  const waterMeshRef = useRef(null);
  const floorMeshListRef = useRef([]);
  const waypointMeshListRef = useRef([]);
  const clickRippleRef = useRef(null);
  const boundsRef = useRef({ minX: -15, maxX: 15, minZ: -15, maxZ: 15 });
  const roomCoordsRef = useRef({});

  // Walk Engine & First-Person Camera State
  const viewModeRef = useRef('exterior');
  viewModeRef.current = viewMode;

  const playerPos = useRef(new THREE.Vector3(26, 18, 30));
  const targetPlayerPos = useRef(new THREE.Vector3(26, 18, 30));
  const targetLookAt = useRef(new THREE.Vector3(0, 3, 0));
  const isTransitioning = useRef(true);

  // First-Person Rotation (Yaw & Pitch)
  const yaw = useRef(-Math.PI * 0.7);
  const pitch = useRef(0);
  const cursorOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const keysDown = useRef({});

  useEffect(() => {
    if (!isOpen) return;

    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene with aerial fog
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xdce9f2);
    scene.fog = new THREE.FogExp2(0xdce9f2, 0.010);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.2, 350);
    camera.position.set(26, 18, 30);
    cameraRef.current = camera;
    playerPos.current.copy(camera.position);
    targetPlayerPos.current.copy(camera.position);

    // 3. Renderer with ACES Tone Mapping & Soft Shadows
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.20;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. Orbit Controls (Used for Exterior & Dollhouse view)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 3;
    controls.maxDistance = 90;
    controls.target.set(0, 3, 0);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.8;
    controlsRef.current = controls;

    // 5. Environmental Lighting (Hemisphere Sky + Directional Sun)
    const ambientLight = new THREE.HemisphereLight(0xeef4fa, 0x5a6348, 0.85);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.85);
    sunLight.position.set(35, 48, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 140;
    const d = 35;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.radius = 2.5;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // 6. Detect Property Archetype & Construct Custom Architectural Model
    const archetype = detectPropertyArchetype(property);
    setActiveArchetype(archetype);

    let modelData;
    if (archetype === 'plot') {
      modelData = buildPlotModel(scene, property);
    } else if (archetype === 'house') {
      modelData = buildIndependentHouseModel(scene, property);
    } else if (archetype === 'apartment') {
      modelData = buildApartmentModel(scene, property);
    } else if (archetype === 'commercial') {
      modelData = buildCommercialModel(scene, property);
    } else if (archetype === 'heritage') {
      modelData = buildHeritageModel(scene, property);
    } else if (archetype === 'villa') {
      modelData = buildVillaModel(scene, property);
    } else {
      modelData = buildPenthouseModel(scene, property);
    }

    roofGroupRef.current = modelData.roofGroup;
    interiorLightsRef.current = modelData.interiorLights || [];
    poolLightRef.current = modelData.poolLight || null;
    waterMeshRef.current = modelData.waterMesh || null;
    floorMeshListRef.current = modelData.floorMeshes || [];
    boundsRef.current = modelData.bounds || { minX: -15, maxX: 15, minZ: -15, maxZ: 15 };

    // Dynamic Waypoints & Navigation Preset Coordinates
    const waypointsList = modelData.waypoints || [];
    setActiveWaypoints(waypointsList);
    if (waypointsList.length > 0) {
      setActiveRoom(waypointsList[0].id);
    }

    const dynCoords = {
      exterior: { pos: modelData.initialCamera.pos, lookAt: modelData.initialCamera.lookAt, yaw: -Math.PI * 0.7, pitch: 0 },
      dollhouse: { pos: new THREE.Vector3(0, 32, 24), lookAt: new THREE.Vector3(0, 2, 0), yaw: 0, pitch: -0.65 }
    };
    waypointsList.forEach(wp => {
      dynCoords[wp.id] = { pos: wp.pos, lookAt: wp.pos.clone().add(new THREE.Vector3(0, 0, -2)), yaw: wp.yaw, pitch: 0 };
    });
    roomCoordsRef.current = dynCoords;

    // Initial Camera Setup from Model
    camera.position.copy(modelData.initialCamera.pos);
    controls.target.copy(modelData.initialCamera.lookAt);
    targetPlayerPos.current.copy(modelData.initialCamera.pos);
    targetLookAt.current.copy(modelData.initialCamera.lookAt);

    // 7. Build 3D Interactive Floor Waypoint Markers
    const waypoints = buildWaypoints(scene, waypointsList);
    waypointMeshListRef.current = waypoints;

    // 8. Click Ripple Beacon Effect on Floor
    const rippleGeo = new THREE.RingGeometry(0.1, 0.85, 32);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0x636B2F,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    const ripple = new THREE.Mesh(rippleGeo, rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.y = 0.51;
    scene.add(ripple);
    clickRippleRef.current = ripple;

    // 9. Animation & Dynamic Render Loop
    let rippleAnim = 0;
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      // Animate swimming pool water shimmer and ripple normal offset
      if (waterMeshRef.current && waterMeshRef.current.material && waterMeshRef.current.material.normalMap) {
        waterMeshRef.current.material.normalMap.offset.x += 0.0015;
        waterMeshRef.current.material.normalMap.offset.y += 0.0008;
      }

      const isInterior = viewModeRef.current === 'interior';

      if (isInterior) {
        // --- FIRST PERSON WALK & CURSOR LOOK ENGINE ---
        controls.enabled = false;

        // Smooth transition to target position
        if (isTransitioning.current) {
          playerPos.current.lerp(targetPlayerPos.current, 0.09);
          if (playerPos.current.distanceTo(targetPlayerPos.current) < 0.05) {
            isTransitioning.current = false;
          }
        }

        // Handle keyboard walk movement
        const walkSpeed = 0.14;
        const fwd = new THREE.Vector3(Math.sin(yaw.current), 0, Math.cos(yaw.current));
        const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).normalize();

        let moved = false;
        if (keysDown.current['KeyW'] || keysDown.current['ArrowUp']) {
          targetPlayerPos.current.addScaledVector(fwd, walkSpeed);
          moved = true;
        }
        if (keysDown.current['KeyS'] || keysDown.current['ArrowDown']) {
          targetPlayerPos.current.addScaledVector(fwd, -walkSpeed);
          moved = true;
        }
        if (keysDown.current['KeyA'] || keysDown.current['ArrowLeft']) {
          targetPlayerPos.current.addScaledVector(right, -walkSpeed);
          moved = true;
        }
        if (keysDown.current['KeyD'] || keysDown.current['ArrowRight']) {
          targetPlayerPos.current.addScaledVector(right, walkSpeed);
          moved = true;
        }
        if (keysDown.current['KeyQ']) {
          yaw.current += 0.035;
        }
        if (keysDown.current['KeyE']) {
          yaw.current -= 0.035;
        }

        if (moved) {
          // Clamp inside architectural bounds
          const b = boundsRef.current;
          targetPlayerPos.current.x = THREE.MathUtils.clamp(targetPlayerPos.current.x, b.minX, b.maxX);
          targetPlayerPos.current.z = THREE.MathUtils.clamp(targetPlayerPos.current.z, b.minZ, b.maxZ);
          playerPos.current.lerp(targetPlayerPos.current, 0.20);
        }

        // Apply Player Position with dynamic head cursor sway
        const headSwayX = cursorOffset.current.x * 0.15;
        const headSwayZ = cursorOffset.current.y * 0.15;
        camera.position.set(
          playerPos.current.x + headSwayX,
          playerPos.current.y,
          playerPos.current.z + headSwayZ
        );

        // Effective Look Angle: Base rotation + Natural cursor tracking
        const effectiveYaw = yaw.current - (cursorOffset.current.x * 0.65);
        const effectivePitch = THREE.MathUtils.clamp(pitch.current - (cursorOffset.current.y * 0.45), -0.75, 0.75);

        // Calculate gaze direction vector
        const lookDir = new THREE.Vector3(
          Math.sin(effectiveYaw) * Math.cos(effectivePitch),
          Math.sin(effectivePitch),
          Math.cos(effectiveYaw) * Math.cos(effectivePitch)
        );

        const lookTarget = camera.position.clone().add(lookDir);
        camera.lookAt(lookTarget);

      } else {
        // --- EXTERIOR / DOLLHOUSE ORBIT MODE ---
        controls.enabled = true;

        if (isTransitioning.current) {
          camera.position.lerp(targetPlayerPos.current, 0.06);
          controls.target.lerp(targetLookAt.current, 0.06);
          if (camera.position.distanceTo(targetPlayerPos.current) < 0.2) {
            isTransitioning.current = false;
          }
        }
        controls.update();
      }

      // Animate Click Ripple Beacon
      if (clickRippleRef.current && rippleAnim > 0) {
        rippleAnim -= 0.035;
        const s = (1 - rippleAnim) * 2.2 + 0.5;
        clickRippleRef.current.scale.set(s, s, s);
        clickRippleRef.current.material.opacity = Math.max(0, rippleAnim);
      }

      // Animate 3D Floor Waypoint Beacons
      waypointMeshListRef.current.forEach((wp, idx) => {
        if (wp.ring) {
          wp.ring.rotation.z += 0.02 * (idx % 2 === 0 ? 1 : -1);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    // 10. Mouse & Pointer Movement (Cursor Look in Walk Mode)
    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      cursorOffset.current.x = THREE.MathUtils.clamp(x, -1, 1);
      cursorOffset.current.y = THREE.MathUtils.clamp(y, -1, 1);

      if (isDragging.current && viewModeRef.current === 'interior') {
        const deltaX = e.clientX - lastMousePos.current.x;
        const deltaY = e.clientY - lastMousePos.current.y;
        yaw.current += deltaX * 0.005;
        pitch.current = THREE.MathUtils.clamp(pitch.current - deltaY * 0.004, -0.75, 0.75);
      }
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerDown = (e) => {
      isDragging.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = () => {
      isDragging.current = false;
    };

    // 11. Click on Floor / Waypoint to Walk Directly
    const handleCanvasClick = (e) => {
      if (viewModeRef.current !== 'interior') return;

      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);

      // Check waypoint beacons first
      const wpIntersects = raycaster.intersectObjects(waypointMeshListRef.current.map(w => w.mesh));
      if (wpIntersects.length > 0) {
        const hitWp = waypointMeshListRef.current.find(w => w.mesh === wpIntersects[0].object);
        if (hitWp) {
          teleportToLocation(hitWp.pos, hitWp.yaw, hitWp.id);
          return;
        }
      }

      // Check Floor Meshes to walk forward
      const floorIntersects = raycaster.intersectObjects(floorMeshListRef.current);
      if (floorIntersects.length > 0) {
        const pt = floorIntersects[0].point;
        if (clickRippleRef.current) {
          clickRippleRef.current.position.set(pt.x, pt.y + 0.05, pt.z);
          clickRippleRef.current.scale.set(0.2, 0.2, 0.2);
          clickRippleRef.current.material.opacity = 0.9;
          rippleAnim = 1.0;
        }

        const targetY = pt.y > 4 ? 6.2 : (pt.y > 0.4 ? 2.6 : 2.2);
        targetPlayerPos.current.set(pt.x, targetY, pt.z);
        isTransitioning.current = true;
        setWalkNotice(`Walking to point (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)})`);
      }
    };

    // 12. Keyboard Listeners
    const handleKeyDown = (e) => {
      keysDown.current[e.code] = true;
      if (e.key === 'Escape') onClose();
    };
    const handleKeyUp = (e) => {
      keysDown.current[e.code] = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    dom.addEventListener('click', handleCanvasClick);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // 13. Window Resize
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('click', handleCanvasClick);

      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement.parentNode);
      }
      renderer.dispose();
    };
  }, [isOpen]);

  // Smooth Teleport to Room Preset
  const teleportToLocation = (targetPos, targetYaw, roomId = null) => {
    targetPlayerPos.current.copy(targetPos);
    yaw.current = targetYaw;
    pitch.current = 0;
    cursorOffset.current = { x: 0, y: 0 };
    isTransitioning.current = true;
    if (roomId) setActiveRoom(roomId);
  };

  // Handle View Mode & Room Transitions
  useEffect(() => {
    if (!controlsRef.current) return;
    const coords = roomCoordsRef.current;
    if (!coords || !coords.exterior) return;

    if (viewMode === 'exterior') {
      targetPlayerPos.current.copy(coords.exterior.pos);
      targetLookAt.current.copy(coords.exterior.lookAt);
      isTransitioning.current = true;
      if (roofGroupRef.current) roofGroupRef.current.visible = true;
      setWalkNotice('Exterior orbit mode: Drag to inspect architecture 360°');
    } else if (viewMode === 'dollhouse') {
      targetPlayerPos.current.copy(coords.dollhouse.pos);
      targetLookAt.current.copy(coords.dollhouse.lookAt);
      isTransitioning.current = true;
      if (roofGroupRef.current) roofGroupRef.current.visible = false;
      setWalkNotice('Dollhouse 3D Floorplan: Roof lifted to inspect layout');
    } else if (viewMode === 'interior') {
      if (roofGroupRef.current) roofGroupRef.current.visible = false;
      const room = coords[activeRoom] || (activeWaypoints[0] ? coords[activeWaypoints[0].id] : coords.exterior);
      if (room) {
        teleportToLocation(room.pos, room.yaw, activeRoom);
      }
      setWalkNotice('Walk Mode Active: Move cursor to look · Click floor or use buttons/WASD to walk');
    }
  }, [viewMode, activeRoom]);

  // Handle Day / Sunset / Night Lighting
  useEffect(() => {
    if (!sceneRef.current || !sunLightRef.current || !ambientLightRef.current) return;
    const scene = sceneRef.current;
    const sun = sunLightRef.current;
    const ambient = ambientLightRef.current;
    const interiorLights = interiorLightsRef.current;
    const poolLight = poolLightRef.current;

    if (timeOfDay === 'day') {
      scene.background.setHex(0xdce9f2);
      scene.fog.color.setHex(0xdce9f2);
      ambient.color.setHex(0xeef4fa);
      ambient.groundColor.setHex(0x5a6348);
      ambient.intensity = 0.85;
      sun.color.setHex(0xfffaed);
      sun.intensity = 1.85;
      sun.position.set(35, 48, 28);
      interiorLights.forEach(l => l.intensity = 0.4);
      if (poolLight) poolLight.intensity = 0.3;
    } else if (timeOfDay === 'sunset') {
      scene.background.setHex(0xf5d3b3);
      scene.fog.color.setHex(0xf5d3b3);
      ambient.color.setHex(0xffcb99);
      ambient.groundColor.setHex(0x3d4127);
      ambient.intensity = 0.70;
      sun.color.setHex(0xff7733);
      sun.intensity = 1.65;
      sun.position.set(48, 12, 10);
      interiorLights.forEach(l => l.intensity = 1.4);
      if (poolLight) poolLight.intensity = 1.1;
    } else if (timeOfDay === 'night') {
      scene.background.setHex(0x0c1424);
      scene.fog.color.setHex(0x0c1424);
      ambient.color.setHex(0x1a284a);
      ambient.groundColor.setHex(0x0a101d);
      ambient.intensity = 0.35;
      sun.color.setHex(0x3b5998);
      sun.intensity = 0.4;
      sun.position.set(-20, 35, -20);
      interiorLights.forEach(l => l.intensity = 2.4);
      if (poolLight) poolLight.intensity = 2.4;
    }
  }, [timeOfDay]);

  // Handle Auto-Rotate
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Virtual Walking Pad Navigation (One-touch buttons)
  const handleVirtualWalk = (direction) => {
    if (viewMode !== 'interior') {
      setViewMode('interior');
    }
    const step = 1.4;
    const fwd = new THREE.Vector3(Math.sin(yaw.current), 0, Math.cos(yaw.current));
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).normalize();

    if (direction === 'forward') {
      targetPlayerPos.current.addScaledVector(fwd, step);
    } else if (direction === 'backward') {
      targetPlayerPos.current.addScaledVector(fwd, -step);
    } else if (direction === 'left') {
      targetPlayerPos.current.addScaledVector(right, -step);
    } else if (direction === 'right') {
      targetPlayerPos.current.addScaledVector(right, step);
    } else if (direction === 'turnLeft') {
      yaw.current += 0.35;
    } else if (direction === 'turnRight') {
      yaw.current -= 0.35;
    }
    isTransitioning.current = true;
  };

  // Zoom handlers
  const handleZoom = (delta) => {
    if (viewMode === 'interior') {
      handleVirtualWalk(delta > 0 ? 'forward' : 'backward');
    } else if (cameraRef.current && controlsRef.current) {
      const dir = new THREE.Vector3().subVectors(controlsRef.current.target, cameraRef.current.position).normalize();
      cameraRef.current.position.addScaledVector(dir, delta * 3);
    }
  };

  // Reset Camera View
  const handleResetCamera = () => {
    setViewMode('exterior');
    const coords = roomCoordsRef.current;
    if (coords && coords.exterior) {
      targetPlayerPos.current.copy(coords.exterior.pos);
      targetLookAt.current.copy(coords.exterior.lookAt);
      isTransitioning.current = true;
    }
  };

  if (!isOpen) return null;

  const profile = getPropertyArchitecturalProfile(property);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className={`relative bg-[#0F172A] border border-[#1E293B] rounded-3xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300 ${
        isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[88vh]'
      }`}>
        
        {/* TOP BAR / HEADER */}
        <div className="px-6 py-3.5 bg-[#111827] border-b border-[#1E293B] flex items-center justify-between z-10">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-white text-[#111111] flex items-center justify-center shadow-md">
              <Compass className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate max-w-xs sm:max-w-md">
                  {property?.name || 'Architectural Digital Twin'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-sky-300 text-[10px] font-semibold border border-white/15 uppercase tracking-wider">
                  {activeArchetype === 'plot' ? 'Plotted Development 3D' :
                   activeArchetype === 'house' ? (profile.floors <= 1 ? 'Single-Level Town House 3D' : 'Independent House G+1 3D') :
                   activeArchetype === 'apartment' ? 'Boutique Apartment Tower 3D' :
                   activeArchetype === 'penthouse' ? 'Sky Duplex Penthouse 3D' :
                   activeArchetype === 'commercial' ? 'Commercial Campus Floor 3D' :
                   activeArchetype === 'heritage' ? 'Colonial Heritage Estate 3D' :
                   'Custom Architectural Villa 3D'}
                </span>
              </div>
              <p className="text-[11px] text-gray-300 flex items-center flex-wrap gap-x-1.5 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-400" />
                <span>{profile.envLabel}</span>
                <span>&middot;</span>
                <span>{profile.builtUpSqft > 0 ? `${profile.builtUpSqft.toLocaleString()} sqft` : `${profile.landSqft.toLocaleString()} sqft Plot`}</span>
                <span>&middot;</span>
                <span className="text-emerald-300 font-semibold">
                  INR {property?.estimated_value ? (property.estimated_value / 10000000).toFixed(2) + ' Cr' : '6.50 Cr'}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-[#334155]/60 hover:bg-[#334155] text-[#BAC095] hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#DC2626]/20 hover:bg-[#DC2626] text-[#DC2626] hover:text-white transition-colors cursor-pointer"
              title="Close 3D Tour"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3D CANVAS VIEWPORT */}
        <div className="relative flex-1 w-full h-full bg-[#0b101b] overflow-hidden select-none">
          <div
            ref={mountRef}
            className={`w-full h-full ${viewMode === 'interior' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
          />

          {/* TOP CONTROLS: VIEW MODES */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-1 bg-[#0F172A]/85 backdrop-blur-md p-1 rounded-2xl border border-[#BAC095]/40 shadow-xl">
            <button
              onClick={() => setViewMode('exterior')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'exterior'
                  ? 'bg-[#636B2F] text-white shadow-md'
                  : 'text-[#BAC095] hover:text-white hover:bg-[#334155]/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Exterior Orbit</span>
            </button>

            <button
              onClick={() => setViewMode('dollhouse')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'dollhouse'
                  ? 'bg-[#636B2F] text-white shadow-md'
                  : 'text-[#BAC095] hover:text-white hover:bg-[#334155]/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Cutaway</span>
            </button>

            <button
              onClick={() => {
                setViewMode('interior');
                if (activeWaypoints.length > 0) {
                  const targetWp = activeWaypoints[0];
                  setActiveRoom(targetWp.id);
                  const room = roomCoordsRef.current[targetWp.id];
                  if (room) teleportToLocation(room.pos, room.yaw, targetWp.id);
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'interior'
                  ? 'bg-[#D4DE95] text-[#3D4127] shadow-lg font-extrabold ring-2 ring-[#BAC095]'
                  : 'text-[#BAC095] hover:text-white hover:bg-[#334155]/50'
              }`}
            >
              <Compass className="w-3.5 h-3.5 animate-pulse" />
              <span>Walk Inside</span>
            </button>
          </div>

          {/* DYNAMIC ROOM & LOCATION SELECTOR (WHEN IN INTERIOR OR DOLLHOUSE MODE) */}
          {(viewMode === 'interior' || viewMode === 'dollhouse') && activeWaypoints.length > 0 && (
            <div className="absolute top-18 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-1.5 bg-[#1E293B]/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#3D4127] shadow-xl animate-fade-in max-w-[90vw]">
              <span className="text-[10px] uppercase font-bold text-[#D4DE95] mr-1">Locations:</span>
              {activeWaypoints.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => {
                    setActiveRoom(wp.id);
                    setViewMode('interior');
                    const target = roomCoordsRef.current[wp.id] || wp;
                    teleportToLocation(target.pos, target.yaw, wp.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    activeRoom === wp.id && viewMode === 'interior'
                      ? 'bg-[#D4DE95] text-[#3D4127] shadow-sm font-bold'
                      : 'text-[#BAC095] hover:text-white hover:bg-[#334155]'
                  }`}
                >
                  {wp.name}
                </button>
              ))}
            </div>
          )}

          {/* BOTTOM-LEFT: LIGHTING CONTROLS */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center space-x-1 bg-[#0F172A]/85 backdrop-blur-md p-1.5 rounded-xl border border-[#BAC095]/40 shadow-lg">
            <button
              onClick={() => setTimeOfDay('day')}
              className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                timeOfDay === 'day' ? 'bg-[#D4DE95] text-[#3D4127]' : 'text-[#BAC095] hover:text-white'
              }`}
              title="Daylight Mode"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTimeOfDay('sunset')}
              className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                timeOfDay === 'sunset' ? 'bg-[#D4DE95] text-[#3D4127]' : 'text-[#BAC095] hover:text-white'
              }`}
              title="Sunset Golden Hour Mode"
            >
              <Sunrise className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTimeOfDay('night')}
              className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                timeOfDay === 'night' ? 'bg-[#D4DE95] text-[#3D4127]' : 'text-[#BAC095] hover:text-white'
              }`}
              title="Night Mode with Interior Illumination"
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>

          {/* FIRST-PERSON VIRTUAL WALKING D-PAD (INTERIOR WALK MODE) */}
          {viewMode === 'interior' && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 bg-[#0F172A]/90 backdrop-blur-md p-2.5 rounded-2xl border border-[#BAC095]/40 shadow-2xl">
              <div className="text-[10px] font-bold text-[#D4DE95] uppercase tracking-wider mb-0.5 flex items-center space-x-1">
                <span>Walk Controls</span>
                <span className="text-[#BAC095] font-normal lowercase">(cursor moves gaze)</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => handleVirtualWalk('turnLeft')}
                  className="w-9 h-8 rounded-lg bg-[#334155]/70 hover:bg-[#636B2F] text-white flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                  title="Turn Left (Q)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleVirtualWalk('forward')}
                  className="w-9 h-8 rounded-lg bg-[#636B2F] hover:bg-[#3D4127] text-white flex items-center justify-center shadow-md transition-colors active:scale-95 cursor-pointer"
                  title="Step Forward (W / Up Arrow)"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleVirtualWalk('turnRight')}
                  className="w-9 h-8 rounded-lg bg-[#334155]/70 hover:bg-[#636B2F] text-white flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                  title="Turn Right (E)"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => handleVirtualWalk('left')}
                  className="w-9 h-8 rounded-lg bg-[#334155]/70 hover:bg-[#636B2F] text-white flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                  title="Step Left (A / Left Arrow)"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleVirtualWalk('backward')}
                  className="w-9 h-8 rounded-lg bg-[#636B2F] hover:bg-[#3D4127] text-white flex items-center justify-center shadow-md transition-colors active:scale-95 cursor-pointer"
                  title="Step Backward (S / Down Arrow)"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleVirtualWalk('right')}
                  className="w-9 h-8 rounded-lg bg-[#334155]/70 hover:bg-[#636B2F] text-white flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                  title="Step Right (D / Right Arrow)"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* BOTTOM-RIGHT: CAMERA & INTERACTION TOOLBAR */}
          <div className="absolute bottom-4 right-4 z-20 flex items-center space-x-2 bg-[#0F172A]/85 backdrop-blur-md p-1.5 rounded-xl border border-[#BAC095]/40 shadow-lg">
            {viewMode !== 'interior' && (
              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer ${
                  autoRotate ? 'bg-[#636B2F] text-white' : 'text-[#BAC095] hover:text-white'
                }`}
                title="Toggle 360 Auto-Rotation"
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
                <span className="text-[11px] hidden sm:inline">Orbit</span>
              </button>
            )}

            <button
              onClick={() => handleZoom(1)}
              className="p-1.5 rounded-lg text-[#BAC095] hover:text-white hover:bg-[#334155] transition-colors cursor-pointer"
              title={viewMode === 'interior' ? 'Step Forward' : 'Zoom In'}
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleZoom(-1)}
              className="p-1.5 rounded-lg text-[#BAC095] hover:text-white hover:bg-[#334155] transition-colors cursor-pointer"
              title={viewMode === 'interior' ? 'Step Backward' : 'Zoom Out'}
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <button
              onClick={handleResetCamera}
              className="p-1.5 rounded-lg text-[#BAC095] hover:text-white hover:bg-[#334155] transition-colors cursor-pointer"
              title="Reset View"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          {/* HINT OVERLAY PILL */}
          <div className="absolute bottom-20 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <span className="px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[#D4DE95] text-[11px] border border-[#BAC095]/30 shadow-sm text-center">
              {walkNotice}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

/**
 * 3D Interactive Floor Waypoint Markers with animated glowing rings
 */
function buildWaypoints(scene, waypointsList) {
  return (waypointsList || []).map(wp => {
    const group = new THREE.Group();
    group.position.set(wp.floorX, wp.floorY, wp.floorZ);

    // Glowing Inner Ring
    const ringGeo = new THREE.RingGeometry(0.32, 0.48, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xD4DE95,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    group.add(ring);

    // Center Core Disc
    const discGeo = new THREE.CircleGeometry(0.20, 16);
    const discMat = new THREE.MeshBasicMaterial({ color: 0x636B2F });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    group.add(disc);

    scene.add(group);
    return { mesh: disc, ring, pos: wp.pos, yaw: wp.yaw, id: wp.id, name: wp.name };
  });
}
