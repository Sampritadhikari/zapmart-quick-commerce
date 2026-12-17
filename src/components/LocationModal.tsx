import React, { useCallback, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  Check,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  Star,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { Address } from '../types';

interface GooglePlaceSearchBoxProps {
  query: string;
  onQueryChange: (q: string) => void;
  onPlacePicked: (addr: Omit<Address, 'id'>) => void;
}

const GooglePlaceSearchBox: React.FC<GooglePlaceSearchBoxProps> = ({
  query,
  onQueryChange,
  onPlacePicked,
}) => {
  const placesLib = useMapsLibrary('places');
  const { suggestions, isLoading, error, retry, resetSession } = useAutocompleteSuggestions(query, {
    includedRegionCodes: ['in'],
    language: 'en',
    region: 'IN',
  });

  const handleSelectPrediction = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'addressComponents'],
        });
        const loc = place.location;
        const lat = loc ? loc.lat() : 12.9352;
        const lng = loc ? loc.lng() : 77.6245;

        const comps = place.addressComponents || [];
        const cityComp =
          comps.find((c) => c.types.includes('locality')) ||
          comps.find((c) => c.types.includes('administrative_area_level_2'));
        const pinComp = comps.find((c) => c.types.includes('postal_code'));
        const areaComp =
          comps.find((c) => c.types.includes('sublocality_level_1')) ||
          comps.find((c) => c.types.includes('sublocality'));

        const title = place.displayName || suggestion.placePrediction.mainText?.text || 'Selected Location';
        const area = areaComp?.longText || title;
        const city = cityComp?.longText || 'India';
        const pincode = pinComp?.longText || '560001';

        onPlacePicked({
          label: 'Other',
          title,
          addressLine: place.formattedAddress || title,
          area,
          city,
          pincode,
          etaMins: 9,
          lat,
          lng,
          darkStoreName: `ZapMart ${area} Hub`,
          darkStoreLat: Number((lat - 0.0072).toFixed(5)),
          darkStoreLng: Number((lng + 0.0081).toFixed(5)),
        });
        onQueryChange('');
        resetSession();
      } catch (err) {
        console.error('Place detail fetch halted:', err);
      }
    },
    [placesLib, onPlacePicked, onQueryChange, resetSession]
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 border border-[#E2DCEB] rounded-xl px-3.5 py-2.5 focus-within:border-[#2E0B5E]">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search any area, street, or landmark via Google Places..."
          className="w-full text-sm focus:outline-none"
        />
        {isLoading && <span className="text-[10px] font-bold text-[#2E0B5E]">Searching...</span>}
      </div>

      {error && (
        <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center justify-between">
          <span>Google Places autocomplete unavailable for this key.</span>
          <button type="button" onClick={retry} className="font-bold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="rounded-2xl border border-[#EBE8F2] bg-white divide-y divide-slate-100 shadow-sm overflow-hidden">
          {suggestions.slice(0, 5).map((s) => {
            const pred = s.placePrediction;
            if (!pred) return null;
            return (
              <button
                key={pred.placeId || pred.text.text}
                type="button"
                onClick={() => void handleSelectPrediction(s)}
                className="w-full px-3.5 py-2.5 text-left hover:bg-[#FAF9FC] flex items-start gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#FF3366] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1A1625] truncate">
                    {pred.mainText?.text || pred.text.text}
                  </div>
                  {pred.secondaryText?.text && (
                    <div className="text-[11px] text-slate-500 truncate">
                      {pred.secondaryText.text}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const LocationModal: React.FC = () => {
  const {
    isLocationOpen,
    setIsLocationOpen,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    captureCurrentCoordinates,
    acceptCurrentLocation,
    googleMapsApiKey,
  } = useStore();

  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [addingNew, setAddingNew] = useState(false);
  const [fillingFormGps, setFillingFormGps] = useState(false);
  const [formGpsCoords, setFormGpsCoords] = useState<{
    lat: number;
    lng: number;
    darkStoreName?: string;
    darkStoreLat?: number;
    darkStoreLng?: number;
  } | null>(null);
  const [newLabel, setNewLabel] = useState<Address['label']>('Home');
  const [newArea, setNewArea] = useState('');
  const [newLine, setNewLine] = useState('');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newPin, setNewPin] = useState('');

  if (!isLocationOpen) return null;

  const filtered = addresses.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.city.toLowerCase().includes(query.toLowerCase()) ||
      a.pincode.includes(query)
  );

  const handleDetectLocation = async () => {
    setGpsError('');
    setDetecting(true);
    const res = await acceptCurrentLocation(true);
    setDetecting(false);
    if (!res.ok && res.error) {
      setGpsError(res.error);
    }
  };

  const handleUseDemoLocation = () => {
    setGpsError('');
    selectAddress({
      id: 'addr-gps',
      label: 'Home',
      title: 'HSR Layout Sector 2 (Demo GPS)',
      addressLine: 'Near 27th Main Road, HSR Layout',
      area: 'HSR Layout',
      city: 'Bengaluru',
      pincode: '560102',
      etaMins: 8,
      lat: 12.9121,
      lng: 77.6446,
      darkStoreName: 'ZapMart HSR Sector 6 Hub',
      darkStoreLat: 12.9188,
      darkStoreLng: 77.6345,
    });
  };

  const handleFillFormWithGps = async () => {
    setGpsError('');
    setFillingFormGps(true);
    const gps = await captureCurrentCoordinates();
    setFillingFormGps(false);
    if (!gps.ok || gps.lat === undefined || gps.lng === undefined) {
      if (gps.error) setGpsError(gps.error);
      return;
    }
    setNewArea(gps.area || 'Current Location');
    setNewLine(gps.addressLine || `GPS (${gps.lat}, ${gps.lng})`);
    if (gps.city) setNewCity(gps.city);
    if (gps.pincode) setNewPin(gps.pincode);
    setFormGpsCoords({
      lat: gps.lat,
      lng: gps.lng,
      darkStoreName: gps.darkStoreName,
      darkStoreLat: gps.darkStoreLat,
      darkStoreLng: gps.darkStoreLng,
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArea.trim() || !newLine.trim()) return;
    addAddress({
      label: newLabel,
      title: newArea.trim(),
      addressLine: newLine.trim(),
      area: newArea.trim(),
      city: newCity.trim() || 'Live Zone',
      pincode: newPin.trim(),
      etaMins: 9,
      ...(formGpsCoords || {}),
    });
    setAddingNew(false);
    setFormGpsCoords(null);
    setNewArea('');
    setNewLine('');
    setNewPin('');
  };

  const hasMapsKey = Boolean(googleMapsApiKey.trim());

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsLocationOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-fade-up sheet-max-h-92 flex flex-col pb-safe"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#EBE8F2] flex items-center justify-between shrink-0">
          <h3 className="text-lg font-extrabold text-[#1A1625]">Your Delivery Location</h3>
          <button
            onClick={() => setIsLocationOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto scroll-sheet">
          {!addingNew ? (
            <>
              {/* Search via Google Places (New) if API key is configured, else local filter */}
              {hasMapsKey ? (
                <APIProvider
                  key={googleMapsApiKey.trim()}
                  apiKey={googleMapsApiKey.trim()}
                  libraries={['places']}
                  language="en"
                  region="IN"
                >
                  <GooglePlaceSearchBox
                    query={query}
                    onQueryChange={setQuery}
                    onPlacePicked={(addr) => addAddress(addr)}
                  />
                </APIProvider>
              ) : (
                <div className="flex items-center gap-2 border border-[#E2DCEB] rounded-xl px-3.5 py-2.5 focus-within:border-[#2E0B5E]">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search saved area, street, city or pincode..."
                    className="w-full text-sm focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={detecting}
                  onClick={() => void handleDetectLocation()}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#FF3366]/8 hover:bg-[#FF3366]/14 disabled:opacity-60 text-[#FF3366] text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <LocateFixed className={`w-4 h-4 ${detecting ? 'animate-spin' : ''}`} />
                  <span>{detecting ? 'Detecting GPS...' : 'Use Current GPS Location'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGpsError('');
                    setAddingNew(true);
                  }}
                  className="py-2.5 px-3.5 rounded-xl border border-[#E2DCEB] hover:border-[#2E0B5E] text-[#2E0B5E] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Address</span>
                </button>
              </div>

              {gpsError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <p className="font-semibold">{gpsError}</p>
                  <button
                    type="button"
                    onClick={handleUseDemoLocation}
                    className="text-[11px] font-extrabold text-[#2E0B5E] underline cursor-pointer"
                  >
                    Use HSR Layout Demo GPS Instead
                  </button>
                </div>
              )}

              {/* Saved / Serviceable Locations */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Saved &amp; Express Dark-Store Zones ({filtered.length})
                </div>
                {filtered.map((addr) => {
                  const active = selectedAddress.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      className={`w-full p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition ${
                        active
                          ? 'border-[#2E0B5E] bg-[#2E0B5E]/5'
                          : 'border-[#EBE8F2] hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectAddress(addr)}
                        className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <MapPin
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            active ? 'text-[#FF3366]' : 'text-slate-400'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              {addr.label}
                            </span>
                            <span className="text-sm font-bold text-[#1A1625] truncate">
                              {addr.title}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {addr.addressLine}, {addr.city}
                            {addr.pincode ? ` - ${addr.pincode}` : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <Zap className="w-2.5 h-2.5 fill-emerald-600" />
                          {addr.etaMins} min
                        </span>
                        <div className="flex items-center gap-1">
                          {active && <Check className="w-4 h-4 text-[#2E0B5E]" />}
                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(addr.id)}
                              className="p-1 text-slate-400 hover:text-amber-500 cursor-pointer"
                              title="Set as default"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {addresses.length > 1 && (
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                              title="Delete address"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <form onSubmit={handleSaveNew} className="space-y-3">
              <button
                type="button"
                disabled={fillingFormGps}
                onClick={() => void handleFillFormWithGps()}
                className="w-full py-2.5 px-3 rounded-xl bg-[#FF3366]/10 hover:bg-[#FF3366]/15 disabled:opacity-60 text-[#FF3366] text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LocateFixed className={`w-4 h-4 ${fillingFormGps ? 'animate-spin' : ''}`} />
                <span>
                  {fillingFormGps
                    ? 'Fetching Current GPS Location...'
                    : 'Auto-Fill Using Current GPS Location'}
                </span>
              </button>

              {formGpsCoords && (
                <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800 flex items-center justify-between">
                  <span>✓ Current GPS Pin Locked ({formGpsCoords.lat.toFixed(4)}°, {formGpsCoords.lng.toFixed(4)}°)</span>
                  <button
                    type="button"
                    onClick={() => setFormGpsCoords(null)}
                    className="underline font-bold cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {gpsError && (
                <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                  {gpsError}
                </div>
              )}

              <div className="flex gap-2">
                {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                  <button
                    type="button"
                    key={lbl}
                    onClick={() => setNewLabel(lbl)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      newLabel === lbl
                        ? 'bg-[#2E0B5E] border-[#2E0B5E] text-white'
                        : 'border-[#E2DCEB] text-slate-600'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <input
                required
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                placeholder="Locality / Area (e.g. Whitefield)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm focus:outline-none focus:border-[#2E0B5E]"
              />
              <input
                required
                value={newLine}
                onChange={(e) => setNewLine(e.target.value)}
                placeholder="House / Flat No., Building, Street"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm focus:outline-none focus:border-[#2E0B5E]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City"
                  className="px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm focus:outline-none focus:border-[#2E0B5E]"
                />
                <input
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Pincode"
                  maxLength={6}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E2DCEB] text-sm focus:outline-none focus:border-[#2E0B5E]"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddingNew(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E2DCEB] text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#FF3366] text-white text-xs font-extrabold cursor-pointer"
                >
                  Save &amp; Deliver Here
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
