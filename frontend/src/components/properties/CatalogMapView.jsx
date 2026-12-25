import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PropertyImage from '../common/PropertyImage';
import { formatINR } from '../../utils/stampDuty';

const CITY_CENTROIDS = {
  mumbai: [19.076, 72.8777],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  hyderabad: [17.385, 78.4867],
  chennai: [13.0827, 80.2707],
  delhi: [28.6139, 77.209],
  gurugram: [28.4595, 77.0266],
  pune: [18.5204, 73.8567],
  kolkata: [22.5726, 88.3639],
  ahmedabad: [23.0225, 72.5714],
  goa: [15.2993, 74.124],
  vijayawada: [16.5062, 80.648],
  guntur: [16.3067, 80.4365],
  tirupati: [13.6288, 79.4192],
  chandigarh: [30.7333, 76.7794],
  visakhapatnam: [17.6868, 83.2185],
  lucknow: [26.8467, 80.9462]
};

function getCoords(p) {
  if (Number.isFinite(Number(p.latitude)) && Number.isFinite(Number(p.longitude)) && Number(p.latitude) !== 0) {
    return [Number(p.latitude), Number(p.longitude)];
  }
  const key = (p.city || '').trim().toLowerCase();
  return CITY_CENTROIDS[key] || [20.5937, 78.9629];
}

function createPricePin(priceText, active) {
  return L.divIcon({
    className: 'vestora-price-marker',
    html: `<div style="background:${active ? '#10B981' : '#111111'};color:#FFFFFF;font-size:11px;font-weight:700;padding:4px 9px;border-radius:9999px;border:2px solid #FFFFFF;box-shadow:0 4px 12px rgba(0,0,0,0.28);white-space:nowrap;transform:translate(-50%,-50%);cursor:pointer;">${priceText}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });
}

function MapViewportController({ points, focusCoords }) {
  const map = useMap();

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 12, { duration: 0.7 });
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], 12);
    } else if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
      }
    }
  }, [map, points, focusCoords]);

  return null;
}

export default function CatalogMapView({ properties = [] }) {
  const [selectedId, setSelectedId] = useState(properties[0]?.id || null);
  const [focusCoords, setFocusCoords] = useState(null);

  const mappable = useMemo(
    () =>
      properties.map((p) => ({
        ...p,
        coords: getCoords(p)
      })),
    [properties]
  );

  const allPoints = useMemo(() => mappable.map((p) => p.coords), [mappable]);

  const quickRegions = [
    { label: 'All India', coords: null },
    { label: 'Mumbai', coords: [19.076, 72.8777] },
    { label: 'Bengaluru', coords: [12.9716, 77.5946] },
    { label: 'Hyderabad', coords: [17.385, 78.4867] },
    { label: 'Delhi NCR', coords: [28.5355, 77.15] },
    { label: 'Chennai', coords: [13.0827, 80.2707] }
  ];

  return (
    <div className="w-full bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-col gap-4">
      {/* Quick City Jump Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center flex-wrap gap-1.5">
          <span className="text-xs font-semibold text-[#111111] mr-1">Jump to Hub:</span>
          {quickRegions.map((reg) => (
            <button
              key={reg.label}
              type="button"
              onClick={() => setFocusCoords(reg.coords)}
              className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#F7F7F7] hover:bg-[#111111] hover:text-white text-[#111111] border border-[#E5E5E5] transition-colors cursor-pointer"
            >
              {reg.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-[#737373]">
          Showing <strong className="text-[#111111]">{mappable.length}</strong> geo-tagged properties across India
        </span>
      </div>

      {/* Split Map & Property List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 h-[540px] rounded-xl overflow-hidden border border-[#EAEAEA] relative z-10">
          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            style={{ width: '100%', height: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewportController points={allPoints} focusCoords={focusCoords} />

            {mappable.map((p) => {
              const shortLabel =
                (p.estimated_value || 0) >= 10000000
                  ? `${((p.estimated_value || 0) / 10000000).toFixed(1)}Cr`
                  : `${Math.round((p.estimated_value || 0) / 100000)}L`;

              return (
                <Marker
                  key={p.id}
                  position={p.coords}
                  icon={createPricePin(shortLabel, selectedId === p.id)}
                  eventHandlers={{
                    click: () => setSelectedId(p.id)
                  }}
                >
                  <Popup maxWidth={260}>
                    <div className="w-56 space-y-2 font-sans">
                      <div className="h-28 w-full rounded-lg overflow-hidden bg-[#F4F4F5]">
                        <PropertyImage
                          src={p.image_url}
                          alt={p.name}
                          propertyType={p.property_type}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#10B981]">
                          {p.property_type}
                        </p>
                        <p className="text-xs font-bold text-[#111111] leading-snug mt-0.5">{p.name}</p>
                        <p className="text-[11px] text-[#737373] mt-0.5">{p.locality}, {p.city}</p>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-[#EAEAEA]">
                        <span className="text-xs font-bold text-[#111111]">
                          {formatINR(p.estimated_value || 0)}
                        </span>
                        <Link
                          to={`/property/${p.id}`}
                          className="px-2.5 py-1 rounded-full bg-[#111111] text-white text-[10px] font-semibold hover:bg-[#262626]"
                        >
                          Inspect &rarr;
                        </Link>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Scrollable Synchronized Property Sidebar */}
        <div className="lg:col-span-4 h-[540px] overflow-y-auto pr-1 space-y-2.5">
          {mappable.map((p) => {
            const active = selectedId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => {
                  setSelectedId(p.id);
                  setFocusCoords(p.coords);
                }}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-[#F7F7F7] text-[#111111] border-[#EAEAEA] hover:border-[#111111]'
                }`}
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-black/10">
                  <PropertyImage
                    src={p.image_url}
                    alt={p.name}
                    propertyType={p.property_type}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] font-semibold uppercase ${active ? 'text-emerald-400' : 'text-[#737373]'}`}>
                    {p.property_type}
                  </p>
                  <p className="text-xs font-semibold truncate">{p.name}</p>
                  <p className={`text-[11px] truncate ${active ? 'text-gray-300' : 'text-[#737373]'}`}>
                    {p.locality}, {p.city}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold">{formatINR(p.estimated_value || 0)}</span>
                    <Link
                      to={`/property/${p.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`text-[10px] font-semibold underline ${active ? 'text-emerald-400' : 'text-[#111111]'}`}
                    >
                      Open Dossier
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
