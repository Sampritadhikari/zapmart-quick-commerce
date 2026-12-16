import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Crosshair,
  LocateFixed,
  MapPin,
  Navigation,
  Store,
} from 'lucide-react';
import {
  getAddressCoordinates,
  getRiderCheckpointLabel,
} from '../data/couponsAndLocations';
import { Address, OrderStatus } from '../types';

interface GoogleDeliveryMapProps {
  address: Address;
  progress: number; // 0 to 1
  status: OrderStatus;
  riderName: string;
  etaMins: number;
  apiKey: string;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildCurvedFallbackPath(start: LatLngPoint, end: LatLngPoint, steps = 28): LatLngPoint[] {
  const pts: LatLngPoint[] = [];
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;
  const ctrlLat = (start.lat + end.lat) / 2 + dLng * 0.18;
  const ctrlLng = (start.lng + end.lng) / 2 - dLat * 0.18;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push({
      lat: inv * inv * start.lat + 2 * inv * t * ctrlLat + t * t * end.lat,
      lng: inv * inv * start.lng + 2 * inv * t * ctrlLng + t * t * end.lng,
    });
  }
  return pts;
}

function lerpPoint(a: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

function interpolateAlongPath(
  path: LatLngPoint[],
  progress: number
): {
  point: LatLngPoint;
  covered: LatLngPoint[];
} {
  if (path.length === 0) return { point: { lat: 0, lng: 0 }, covered: [] };
  if (path.length === 1 || progress <= 0) return { point: path[0], covered: [path[0]] };
  if (progress >= 1) return { point: path[path.length - 1], covered: [...path] };

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const len = haversineKm(path[i], path[i + 1]);
    segLengths.push(len);
    total += len;
  }
  if (total === 0) return { point: path[0], covered: [path[0]] };

  const target = total * progress;
  let acc = 0;
  const covered: LatLngPoint[] = [path[0]];

  for (let i = 0; i < segLengths.length; i++) {
    const seg = segLengths[i];
    if (acc + seg >= target) {
      const ratio = seg > 0 ? (target - acc) / seg : 0;
      const interp: LatLngPoint = {
        lat: path[i].lat + (path[i + 1].lat - path[i].lat) * ratio,
        lng: path[i].lng + (path[i + 1].lng - path[i].lng) * ratio,
      };
      covered.push(interp);
      return { point: interp, covered };
    }
    acc += seg;
    covered.push(path[i + 1]);
  }

  return { point: path[path.length - 1], covered: [...path] };
}

interface DeliveryRouteLayerProps {
  storeLat: number;
  storeLng: number;
  customerLat: number;
  customerLng: number;
  coveredPath: LatLngPoint[];
  onPathResolved: (pts: LatLngPoint[], distanceText: string | null, routeError: string | null) => void;
}

/**
 * Computes the route via modern Promise-based routesLib.Route.computeRoutes()
 * and draws the full static route + static covered segment up to the rider's current location.
 */
const DeliveryRouteLayer: React.FC<DeliveryRouteLayerProps> = ({
  storeLat,
  storeLng,
  customerLat,
  customerLng,
  coveredPath,
  onPathResolved,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const mapsLib = useMapsLibrary('maps');

  const basePolylinesRef = useRef<google.maps.Polyline[]>([]);
  const coveredPolylineRef = useRef<google.maps.Polyline | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const onPathResolvedRef = useRef(onPathResolved);

  useEffect(() => {
    onPathResolvedRef.current = onPathResolved;
  });

  // Compute route via Route.computeRoutes when coordinates or libraries load
  useEffect(() => {
    if (!map || !routesLib || !mapsLib) return;

    const requestKey = `${storeLat},${storeLng}->${customerLat},${customerLng}:DRIVING`;
    if (lastFetchedKeyRef.current === requestKey) {
      basePolylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const origin = { lat: storeLat, lng: storeLng };
    const destination = { lat: customerLat, lng: customerLng };

    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      basePolylinesRef.current.forEach((p) => p.setMap(null));
      basePolylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin,
        destination,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };
      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          const fallback = buildCurvedFallbackPath(origin, destination);
          const poly = new mapsLib.Polyline({
            path: fallback,
            geodesic: true,
            strokeColor: '#94A3B8',
            strokeOpacity: 0.7,
            strokeWeight: 5,
            map,
            zIndex: 1,
          });
          basePolylinesRef.current = [poly];
          onPathResolvedRef.current(fallback, null, null);
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#94A3B8',
            strokeOpacity: 0.7,
            strokeWeight: 5,
            zIndex: 1,
          });
          polyline.setMap(map);
        });
        basePolylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 44);
        }

        const extractedPath =
          primaryRoute.path && primaryRoute.path.length > 1
            ? primaryRoute.path.map((pt) => ({ lat: pt.lat, lng: pt.lng }))
            : buildCurvedFallbackPath(origin, destination);

        const distText =
          typeof primaryRoute.distanceMeters === 'number'
            ? `${(primaryRoute.distanceMeters / 1000).toFixed(1)} km`
            : null;

        onPathResolvedRef.current(extractedPath, distText, null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // Latch requestKey so rejected/quota errors never auto-retry in a loop
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const fallback = buildCurvedFallbackPath(origin, destination);
        const poly = new mapsLib.Polyline({
          path: fallback,
          geodesic: true,
          strokeColor: '#94A3B8',
          strokeOpacity: 0.7,
          strokeWeight: 5,
          map,
          zIndex: 1,
        });
        basePolylinesRef.current = [poly];

        const bounds = new google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, 48);

        const msg = err instanceof Error ? err.message : 'Routes API unavailable for this key';
        onPathResolvedRef.current(fallback, null, msg);
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, mapsLib, storeLat, storeLng, customerLat, customerLng]);

  // Highlight route covered up to delivery partner's current position (static, no animation)
  useEffect(() => {
    if (!map || !mapsLib) return;
    if (!coveredPolylineRef.current) {
      coveredPolylineRef.current = new mapsLib.Polyline({
        path: coveredPath,
        geodesic: true,
        strokeColor: '#7C1FE6',
        strokeOpacity: 0.95,
        strokeWeight: 5,
        map,
        zIndex: 2,
      });
    } else {
      coveredPolylineRef.current.setPath(coveredPath);
      if (coveredPolylineRef.current.getMap() !== map) {
        coveredPolylineRef.current.setMap(map);
      }
    }
  }, [map, mapsLib, coveredPath]);

  // Cleanup static route polylines on unmount
  useEffect(() => {
    return () => {
      basePolylinesRef.current.forEach((p) => p.setMap(null));
      basePolylinesRef.current = [];
      if (coveredPolylineRef.current) {
        coveredPolylineRef.current.setMap(null);
        coveredPolylineRef.current = null;
      }
    };
  }, []);

  return null;
};

interface MapInnerProps {
  address: Address;
  storePoint: LatLngPoint;
  customerPoint: LatLngPoint;
  storeName: string;
  riderPoint: LatLngPoint;
  coveredPath: LatLngPoint[];
  distanceLabel: string;
  status: OrderStatus;
  riderName: string;
  etaMins: number;
  recenterSignal: number;
  onStatusSync: (ready: boolean, error: string | null) => void;
  onPathResolved: (pts: LatLngPoint[], distanceText: string | null, routeError: string | null) => void;
}

const MapInner: React.FC<MapInnerProps> = ({
  address,
  storePoint,
  customerPoint,
  storeName,
  riderPoint,
  coveredPath,
  distanceLabel,
  status,
  riderName,
  etaMins,
  recenterSignal,
  onStatusSync,
  onPathResolved,
}) => {
  const apiStatus = useApiLoadingStatus();
  const map = useMap();

  const [storeMarkerRef, storeMarker] = useAdvancedMarkerRef();
  const [riderMarkerRef, riderMarker] = useAdvancedMarkerRef();
  const [homeMarkerRef, homeMarker] = useAdvancedMarkerRef();
  const [activeInfo, setActiveInfo] = useState<'store' | 'rider' | 'home' | null>(null);

  useEffect(() => {
    if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
      onStatusSync(
        false,
        'Google Maps rejected this API key. Check Maps JavaScript API & referrer restrictions.'
      );
    } else if (apiStatus === APILoadingStatus.LOADED) {
      onStatusSync(true, null);
    }
  }, [apiStatus, onStatusSync]);

  const latestTelemetryRef = useRef({ status, riderPoint, storePoint, customerPoint });
  useEffect(() => {
    latestTelemetryRef.current = { status, riderPoint, storePoint, customerPoint };
  });

  // Handle Re-center button clicks without hijacking manual pan/zoom on every tick
  useEffect(() => {
    if (!map || recenterSignal === 0) return;
    const {
      status: curStatus,
      riderPoint: curRider,
      storePoint: curStore,
      customerPoint: curCustomer,
    } = latestTelemetryRef.current;
    if (curStatus === 'out_for_delivery') {
      map.panTo(curRider);
      map.setZoom(16);
    } else {
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(curStore);
      bounds.extend(curCustomer);
      map.fitBounds(bounds, 48);
    }
  }, [recenterSignal, map]);

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={{
        lat: (storePoint.lat + customerPoint.lat) / 2,
        lng: (storePoint.lng + customerPoint.lng) / 2,
      }}
      defaultZoom={15}
      gestureHandling="greedy"
      mapTypeControl={false}
      streetViewControl={false}
      fullscreenControl={false}
      clickableIcons={false}
      internalUsageAttributionIds={['gmp_git_agentskills_v1']}
      style={{ width: '100%', height: '100%' }}
    >
      <DeliveryRouteLayer
        storeLat={storePoint.lat}
        storeLng={storePoint.lng}
        customerLat={customerPoint.lat}
        customerLng={customerPoint.lng}
        coveredPath={coveredPath}
        onPathResolved={onPathResolved}
      />

      {/* Dark Store Hub Advanced Marker */}
      <AdvancedMarker
        ref={storeMarkerRef}
        position={storePoint}
        title={storeName}
        onClick={() => setActiveInfo('store')}
        zIndex={2}
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#2E0B5E] border-2 border-white shadow-md text-white text-sm font-extrabold">
          ⚡
        </div>
      </AdvancedMarker>

      {/* Customer Doorstep Advanced Marker */}
      <AdvancedMarker
        ref={homeMarkerRef}
        position={customerPoint}
        title={`${address.label} · ${address.title}`}
        onClick={() => setActiveInfo('home')}
        zIndex={2}
      >
        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 border-2 border-white shadow-md text-white text-sm font-extrabold">
          🏠
        </div>
      </AdvancedMarker>

      {/* Delivery Partner Position Marker (Static pin on route, zero animation) */}
      <AdvancedMarker
        ref={riderMarkerRef}
        position={riderPoint}
        title={`${riderName} · ZapMart Partner`}
        onClick={() => setActiveInfo('rider')}
        zIndex={5}
      >
        <div className="relative flex flex-col items-center">
          <span className="mb-1 px-2 py-0.5 rounded-full bg-[#1A1625] text-white text-[10px] font-extrabold shadow-md border border-white/80 whitespace-nowrap">
            {status === 'confirmed' || status === 'packing'
              ? `At Hub · ${distanceLabel}`
              : `${riderName.split(' ')[0]} · ${distanceLabel}`}
          </span>
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#7C1FE6] border-2 border-white shadow-lg text-base">
            🛵
          </div>
        </div>
      </AdvancedMarker>

      {activeInfo === 'store' && storeMarker && (
        <InfoWindow anchor={storeMarker} onCloseClick={() => setActiveInfo(null)}>
          <div className="text-xs font-bold text-[#1A1625]">
            <div className="text-[#2E0B5E]">{storeName}</div>
            <div className="text-slate-500 font-normal">Hyperlocal Dispatch Hub</div>
          </div>
        </InfoWindow>
      )}

      {activeInfo === 'rider' && riderMarker && (
        <InfoWindow anchor={riderMarker} onCloseClick={() => setActiveInfo(null)}>
          <div className="text-xs font-bold text-[#1A1625]">
            <div className="text-[#FF3366]">{riderName}</div>
            <div className="text-slate-500 font-normal">
              {status === 'delivered' ? 'Delivered!' : `Arriving in ${etaMins} min`}
            </div>
          </div>
        </InfoWindow>
      )}

      {activeInfo === 'home' && homeMarker && (
        <InfoWindow anchor={homeMarker} onCloseClick={() => setActiveInfo(null)}>
          <div className="text-xs font-bold text-[#1A1625]">
            <div className="text-emerald-700">{address.label} · {address.title}</div>
            <div className="text-slate-500 font-normal">{address.addressLine}</div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

export const GoogleDeliveryMap: React.FC<GoogleDeliveryMapProps> = ({
  address,
  progress,
  status,
  riderName,
  etaMins,
  apiKey,
}) => {
  const coords = useMemo(() => getAddressCoordinates(address), [address]);
  const storePoint = useMemo<LatLngPoint>(
    () => ({ lat: coords.storeLat, lng: coords.storeLng }),
    [coords.storeLat, coords.storeLng]
  );
  const customerPoint = useMemo<LatLngPoint>(
    () => ({ lat: coords.customerLat, lng: coords.customerLng }),
    [coords.customerLat, coords.customerLng]
  );

  const [routePath, setRoutePath] = useState<LatLngPoint[]>(() =>
    buildCurvedFallbackPath(storePoint, customerPoint)
  );
  const [routeDistanceText, setRouteDistanceText] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [sdkError, setSdkError] = useState<string | null>(null);
  const [recenterSignal, setRecenterSignal] = useState<number>(0);

  const cleanKey = apiKey.trim();

  useEffect(() => {
    setRoutePath(buildCurvedFallbackPath(storePoint, customerPoint));
    setRouteDistanceText(null);
    if (!cleanKey) {
      setMapReady(false);
      setSdkError(null);
    }
  }, [cleanKey, storePoint, customerPoint]);

  const handleStatusSync = useCallback((ready: boolean, error: string | null) => {
    setMapReady(ready);
    setSdkError(error);
  }, []);

  const handlePathResolved = useCallback(
    (pts: LatLngPoint[], distanceText: string | null) => {
      setRoutePath(pts);
      setRouteDistanceText(distanceText);
    },
    []
  );

  // Keep delivery partner stationary at ZapMart Center (0) until status reaches 'out_for_delivery'
  const clampedProgress =
    status === 'confirmed' || status === 'packing' || status === 'cancelled'
      ? 0
      : status === 'delivered'
      ? 1
      : Math.max(0, Math.min(1, progress));

  const { point: riderPoint, covered: coveredPath } = useMemo(
    () => interpolateAlongPath(routePath, clampedProgress),
    [routePath, clampedProgress]
  );

  const totalDistKm = useMemo(
    () => haversineKm(storePoint, customerPoint),
    [storePoint, customerPoint]
  );
  const remainingKm = Math.max(0, totalDistKm * (1 - clampedProgress));
  const distanceLabel =
    status === 'delivered'
      ? '0 km'
      : status === 'out_for_delivery' && clampedProgress >= 0.96
      ? 'At Door'
      : remainingKm < 0.1
      ? `${Math.max(50, Math.round(remainingKm * 1000))} m`
      : `${remainingKm.toFixed(1)} km`;
  const checkpointLabel = useMemo(
    () => getRiderCheckpointLabel(address, clampedProgress),
    [address, clampedProgress]
  );

  const riderPinGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${riderPoint.lat.toFixed(
    6
  )},${riderPoint.lng.toFixed(6)}`;

  // Exact De Casteljau split on P0(64,150) -> P1(195,58) -> P2(336,68) so the route shows reached vs remaining cleanly with zero animation
  const svgCurve = useMemo(() => {
    const p0 = { x: 64, y: 150 };
    const p1 = { x: 195, y: 58 };
    const p2 = { x: 336, y: 68 };
    const t = clampedProgress;
    const q0 = lerpPoint(p0, p1, t);
    const q1 = lerpPoint(p1, p2, t);
    const b = lerpPoint(q0, q1, t);
    return {
      riderPos: b,
      coveredD: `M ${p0.x} ${p0.y} Q ${q0.x.toFixed(1)} ${q0.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      remainingD: `M ${b.x.toFixed(1)} ${b.y.toFixed(1)} Q ${q1.x.toFixed(1)} ${q1.y.toFixed(1)} ${p2.x} ${p2.y}`,
    };
  }, [clampedProgress]);

  const showLiveGoogleMap = Boolean(cleanKey) && !sdkError;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#EBE8F2] bg-slate-100 h-60 sm:h-64 shadow-inner">
        {showLiveGoogleMap ? (
          <APIProvider
            key={cleanKey}
            apiKey={cleanKey}
            libraries={['routes', 'marker']}
            language="en"
            region="IN"
            onError={() => {
              setMapReady(false);
              setSdkError('Failed to load Google Maps JS SDK. Check API key or network.');
            }}
          >
            <MapInner
              address={address}
              storePoint={storePoint}
              customerPoint={customerPoint}
              storeName={coords.storeName}
              riderPoint={riderPoint}
              coveredPath={coveredPath}
              distanceLabel={distanceLabel}
              status={status}
              riderName={riderName}
              etaMins={etaMins}
              recenterSignal={recenterSignal}
              onStatusSync={handleStatusSync}
              onPathResolved={handlePathResolved}
            />
          </APIProvider>
        ) : (
          /* Static Route Map (Zero animation — shows covered route up to delivery partner's position) */
          <div className="relative w-full h-full bg-[#EEF2F6] select-none overflow-hidden">
            <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
              <defs>
                <pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="220" fill="#F1F5F9" />
              <rect width="400" height="220" fill="url(#cityGrid)" />
              <rect x="24" y="22" width="66" height="42" rx="8" fill="#DCFCE7" />
              <rect x="285" y="132" width="84" height="54" rx="10" fill="#DCFCE7" />
              <rect x="130" y="122" width="88" height="56" rx="8" fill="#E2E8F0" fillOpacity="0.65" />

              <path d="M 0 165 Q 160 155 400 95" stroke="#FFFFFF" strokeWidth="14" fill="none" />
              <path d="M 55 0 L 85 220" stroke="#FFFFFF" strokeWidth="11" fill="none" />
              <path d="M 225 0 L 205 220" stroke="#FFFFFF" strokeWidth="10" fill="none" />
              <path d="M 332 0 L 342 220" stroke="#FFFFFF" strokeWidth="11" fill="none" />

              {/* Remaining route ahead of delivery partner */}
              {clampedProgress < 0.99 && (
                <path
                  d={svgCurve.remainingD}
                  stroke="#94A3B8"
                  strokeOpacity="0.7"
                  strokeWidth="4.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {/* Route covered so far up to delivery partner */}
              {clampedProgress > 0.01 && (
                <path
                  d={svgCurve.coveredD}
                  stroke="#7C1FE6"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {/* Dark Store Hub Origin */}
              <g transform="translate(64, 150)">
                <circle r="14" fill="#2E0B5E" stroke="#FFFFFF" strokeWidth="3" />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="sans-serif"
                >
                  ⚡
                </text>
              </g>

              {/* Customer Destination */}
              <g transform="translate(336, 68)">
                <circle r="16" fill="#059669" fillOpacity="0.16" />
                <circle r="13" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />
                <circle r="4" fill="#FFFFFF" />
              </g>

              {/* Static Delivery Partner Pin (Parked at ZapMart Center until On the Way) */}
              <g transform={`translate(${svgCurve.riderPos.x}, ${svgCurve.riderPos.y})`}>
                <circle r="15" fill="#7C1FE6" stroke="#FFFFFF" strokeWidth="3" />
                <text y="4.5" textAnchor="middle" fontSize="13">
                  🛵
                </text>
                <g transform="translate(0, -24)">
                  <rect x="-28" y="-10" width="56" height="17" rx="8.5" fill="#1A1625" />
                  <text
                    y="1.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9"
                    fontWeight="800"
                    fontFamily="sans-serif"
                  >
                    {distanceLabel}
                  </text>
                </g>
              </g>
            </svg>

            <div className="absolute left-3 bottom-12 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg shadow-xs border border-slate-200 flex items-center gap-1.5 text-[10px] font-bold text-[#2E0B5E]">
              <Store className="w-3 h-3 text-[#FF3366]" />
              <span className="max-w-[140px] truncate">{coords.storeName}</span>
            </div>
            <div className="absolute right-3 top-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs border border-slate-200 flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
              <MapPin className="w-3 h-3" />
              <span className="max-w-[140px] truncate">{address.title}</span>
            </div>
          </div>
        )}

        {/* Top Left Static Route Distance Pill (Shows distance instead of %) */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-full shadow-sm border border-slate-200 text-[11px] font-extrabold text-[#1A1625]">
          <span
            className={`w-2 h-2 rounded-full ${
              status === 'delivered'
                ? 'bg-emerald-500'
                : showLiveGoogleMap && mapReady
                ? 'bg-emerald-500'
                : 'bg-[#7C1FE6]'
            }`}
          />
          <span>
            {showLiveGoogleMap
              ? mapReady
                ? 'Google Maps Route'
                : 'Loading Google Maps...'
              : status === 'confirmed'
              ? 'At ZapMart Hub'
              : status === 'packing'
              ? 'Packing at Hub'
              : clampedProgress >= 0.96 && status === 'out_for_delivery'
              ? 'At Doorstep'
              : status === 'delivered'
              ? 'Delivered'
              : 'On the Way'}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-[#2E0B5E]">
            {status === 'delivered'
              ? '0 km'
              : clampedProgress >= 0.96 && status === 'out_for_delivery'
              ? 'Share OTP'
              : `${distanceLabel} away${routeDistanceText ? ` (${routeDistanceText})` : ''}`}
          </span>
        </div>

        {/* Top Right Re-center Control (active on live Google Map) */}
        {showLiveGoogleMap && mapReady && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRecenterSignal((s) => s + 1)}
              title="Re-center on rider"
              className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#2E0B5E] shadow-sm border border-slate-200 flex items-center justify-center cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom Overlay Bar */}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto bg-[#1A1625]/90 backdrop-blur-xs text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-2 shadow-md max-w-[75%]">
            <Navigation className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">
              {status === 'delivered'
                ? `Delivered to ${address.label}`
                : status === 'confirmed' || status === 'packing'
                ? `Bike parked at ${coords.storeName}`
                : clampedProgress >= 0.96 && status === 'out_for_delivery'
                ? `${riderName} arrived · Waiting for OTP handover`
                : `${riderName}: ${checkpointLabel} (${etaMins} min ETA)`}
            </span>
          </div>

          <a
            href={riderPinGoogleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto shrink-0 bg-white/95 hover:bg-white text-[#2E0B5E] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold shadow-md border border-slate-200 flex items-center gap-1"
            title="Open delivery partner's live GPS pin in Google Maps"
          >
            <LocateFixed className="w-3 h-3 text-[#FF3366]" />
            <span>Track Pin</span>
          </a>
        </div>
    </div>
  );
};
