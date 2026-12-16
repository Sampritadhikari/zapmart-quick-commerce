import React, { useEffect, useState } from 'react';
import { ArtworkKind } from '../types';

interface ProductArtworkProps {
  kind: ArtworkKind;
  accentColor: string;
  secondaryColor: string;
  label?: string;
  imageUrl?: string;
  alt?: string;
  className?: string;
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  kind,
  accentColor,
  secondaryColor,
  label,
  imageUrl,
  alt,
  className = 'w-full h-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const shortLabel = (label || '').slice(0, 7).toUpperCase();

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt || label || kind}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover rounded-xl select-none`}
      />
    );
  }

  switch (kind) {
    case 'milk-carton':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="105" rx="28" ry="6" fill="#000" fillOpacity="0.08" />
          <path d="M36 36L60 22L84 36V98C84 100.2 82.2 102 80 102H40C37.8 102 36 100.2 36 98V36Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M36 36L60 22L84 36H36Z" fill={secondaryColor} stroke="#CBD5E1" strokeWidth="2" />
          <rect x="48" y="15" width="24" height="8" rx="2" fill={accentColor} />
          <rect x="37" y="48" width="46" height="28" fill={accentColor} />
          <circle cx="60" cy="62" r="9" fill="#FFFFFF" fillOpacity="0.22" />
          <text x="60" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            MILK
          </text>
          <rect x="44" y="83" width="32" height="5" rx="2.5" fill="#E2E8F0" />
        </svg>
      );

    case 'butter-pack':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="96" rx="38" ry="7" fill="#000" fillOpacity="0.09" />
          <rect x="20" y="44" width="80" height="44" rx="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <rect x="24" y="48" width="72" height="14" rx="4" fill="#DC2626" />
          <text x="60" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            BUTTER
          </text>
          <rect x="28" y="67" width="64" height="14" rx="4" fill="#FEF9C3" />
          <path d="M36 74H84" stroke="#EAB308" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'bread-loaf':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="34" ry="7" fill="#000" fillOpacity="0.08" />
          <path d="M26 52C26 37 41 28 60 28C79 28 94 37 94 52V90C94 94.4 90.4 98 86 98H34C29.6 98 26 94.4 26 90V52Z" fill="#D97706" />
          <path d="M32 54C32 43 44 35 60 35C76 35 88 43 88 54V92H32V54Z" fill="#FDE68A" />
          <rect x="38" y="56" width="44" height="24" rx="5" fill="#FFFFFF" fillOpacity="0.88" stroke="#D97706" strokeWidth="1.5" />
          <text x="60" y="70" textAnchor="middle" fill="#92400E" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            WHEAT
          </text>
        </svg>
      );

    case 'egg-tray':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="96" rx="40" ry="7" fill="#000" fillOpacity="0.08" />
          <rect x="20" y="60" width="80" height="28" rx="8" fill="#E7E5E4" stroke="#A8A29E" strokeWidth="2" />
          {[36, 60, 84].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="52" rx="11" ry="15" fill="#FFFBEB" stroke="#D6D3D1" strokeWidth="1.5" />
              <ellipse cx={cx - 3} cy="47" rx="3" ry="5" fill="#FFFFFF" />
            </g>
          ))}
          <rect x="24" y="66" width="72" height="16" rx="4" fill={accentColor} />
          <text x="60" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            FARM EGGS
          </text>
        </svg>
      );

    case 'paneer-pack':
    case 'yogurt-cup':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="30" ry="6" fill="#000" fillOpacity="0.08" />
          <path d="M32 38H88L82 92C81.6 95.3 78.8 98 75.5 98H44.5C41.2 98 38.4 95.3 38 92L32 38Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="28" y="30" width="64" height="10" rx="5" fill={accentColor} />
          <rect x="37" y="50" width="46" height="28" rx="6" fill={secondaryColor} />
          <circle cx="60" cy="64" r="9" fill={accentColor} />
          <text x="60" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="800" fontFamily="sans-serif">
            {kind === 'paneer-pack' ? 'PANEER' : 'GREEK'}
          </text>
        </svg>
      );

    case 'coffee-iced':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="105" rx="25" ry="5" fill="#000" fillOpacity="0.1" />
          <path d="M64 12L58 38" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
          <path d="M36 36H84L77 98C76.6 101 74 103 71 103H49C46 103 43.4 101 43 98L36 36Z" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <path d="M38 50H82L77 98C76.6 101 74 103 71 103H49C46 103 43.4 101 43 98L38 50Z" fill="#78350F" fillOpacity="0.86" />
          <rect x="44" y="42" width="12" height="12" rx="2" transform="rotate(-12 44 42)" fill="#FFFFFF" fillOpacity="0.7" />
          <rect x="61" y="44" width="12" height="12" rx="2" transform="rotate(14 61 44)" fill="#FFFFFF" fillOpacity="0.7" />
          <path d="M34 32C34 27 86 27 86 32V37H34V32Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="60" cy="74" r="10" fill="#FFFFFF" fillOpacity="0.2" />
          <text x="60" y="77" textAnchor="middle" fill="#FEF3C7" fontSize="7" fontWeight="800" fontFamily="sans-serif">
            CAFE
          </text>
        </svg>
      );

    case 'coffee-hot':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="104" rx="24" ry="5" fill="#000" fillOpacity="0.09" />
          <path d="M47 22C47 17 51 15 49 11M60 20C60 15 64 13 62 9M73 22C73 17 77 15 75 11" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M37 38H83L77 98C76.5 101 74 103 71 103H49C46 103 43.5 101 43 98L37 38Z" fill={accentColor} />
          <path d="M39 56H81L79 78H41L39 56Z" fill="#D97706" />
          <rect x="34" y="30" width="52" height="10" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="60" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            HOT
          </text>
        </svg>
      );

    case 'croissant':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="92" rx="38" ry="8" fill="#000" fillOpacity="0.09" />
          <path d="M22 72C22 50 40 36 60 36C80 36 98 50 98 72C98 80 90 84 82 80C76 77 70 74 60 74C50 74 44 77 38 80C30 84 22 80 22 72Z" fill="#D97706" />
          <path d="M38 42C44 50 44 64 38 76M82 42C76 50 76 64 82 76M54 37C58 48 58 62 55 74M66 37C62 48 62 62 65 74" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M46 56C54 50 66 50 74 56" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'sandwich':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="38" ry="7" fill="#000" fillOpacity="0.09" />
          <path d="M22 82L62 34L98 82H22Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 82H94" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <path d="M30 75H90" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
          <path d="M36 68H84" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          <circle cx="58" cy="54" r="3" fill="#B45309" />
          <circle cx="67" cy="60" r="2.5" fill="#B45309" />
        </svg>
      );

    case 'noodles-bowl':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="34" ry="6" fill="#000" fillOpacity="0.1" />
          <path d="M30 56C30 44 90 44 90 56" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <path d="M38 52C44 46 52 54 60 48C68 43 76 54 84 50" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 56H96L86 90C84 95 78 97 72 97H48C42 97 36 95 34 90L24 56Z" fill="#DC2626" />
          <rect x="40" y="67" width="40" height="14" rx="4" fill="#FEF08A" />
          <text x="60" y="77" textAnchor="middle" fill="#991B1B" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            MAGGI
          </text>
        </svg>
      );

    case 'mango':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M64 25C76 16 90 22 86 35C74 37 66 32 64 25Z" fill="#16A34A" />
          <path d="M58 26C78 24 92 42 86 68C81 89 62 100 44 94C29 89 27 71 35 52C41 37 46 27 58 26Z" fill="#F59E0B" />
          <path d="M52 34C66 34 74 44 72 60" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.7" />
          <circle cx="48" cy="70" r="8" fill="#EA580C" fillOpacity="0.35" />
        </svg>
      );

    case 'avocado':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M54 22C68 22 84 46 84 72C84 89 71 99 54 99C37 99 26 89 26 72C26 46 40 22 54 22Z" fill="#14532D" />
          <path d="M70 30C82 30 94 50 94 74C94 89 83 98 70 98C57 98 48 89 48 74C48 50 58 30 70 30Z" fill="#D9F99D" stroke="#15803D" strokeWidth="3" />
          <circle cx="70" cy="74" r="12" fill="#78350F" />
          <circle cx="67" cy="70" r="3.5" fill="#A16207" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="28" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M30 46C30 30 90 30 90 46C90 68 72 98 60 98C48 98 30 68 30 46Z" fill="#E11D48" />
          <path d="M40 34L52 24L60 32L68 24L80 34L68 40H52L40 34Z" fill="#16A34A" />
          {[
            [45, 52], [60, 50], [75, 52],
            [50, 66], [65, 65], [58, 80],
          ].map(([cx, cy], idx) => (
            <ellipse key={idx} cx={cx} cy={cy} rx="1.8" ry="3" fill="#FDE047" />
          ))}
        </svg>
      );

    case 'tomato':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="32" ry="6" fill="#000" fillOpacity="0.09" />
          <circle cx="60" cy="64" r="32" fill="#DC2626" />
          <path d="M46 34L60 28L74 34L65 40L60 33L55 40L46 34Z" fill="#15803D" />
          <path d="M42 52C44 46 50 42 56 42" stroke="#FCA5A5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'onion':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M60 20C65 32 90 46 90 70C90 88 76 96 60 96C44 96 30 88 30 70C30 46 55 32 60 20Z" fill="#9D174D" />
          <path d="M60 24C52 44 48 64 52 94M60 24C68 44 72 64 68 94" stroke="#FBCFE8" strokeWidth="2" strokeOpacity="0.45" />
        </svg>
      );

    case 'spinach':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="30" ry="6" fill="#000" fillOpacity="0.08" />
          <path d="M44 82C25 65 28 32 52 28C68 26 74 44 62 66Z" fill="#16A34A" />
          <path d="M68 84C92 68 92 34 68 28C52 24 46 44 58 68Z" fill="#15803D" />
          <path d="M58 92V44" stroke="#BBF7D0" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'coconut':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M32 54C32 34 45 24 60 24C75 24 88 34 88 54C88 82 75 96 60 96C45 96 32 82 32 54Z" fill="#16A34A" />
          <ellipse cx="60" cy="34" rx="18" ry="7" fill="#ECFDF5" stroke="#15803D" strokeWidth="2" />
          <path d="M60 34L74 14" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'banana':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="32" ry="6" fill="#000" fillOpacity="0.08" />
          <path d="M28 74C46 88 80 78 90 36C92 28 84 26 80 34C70 62 46 70 30 66C24 65 24 71 28 74Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <path d="M22 64C42 78 72 68 82 28" stroke="#EAB308" strokeWidth="9" strokeLinecap="round" />
          <rect x="82" y="23" width="6" height="9" rx="2" fill="#78350F" />
        </svg>
      );

    case 'chips-bag':
    case 'nachos-bag':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <defs>
            <linearGradient id="nachosGrad" x1="28" y1="20" x2="92" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={accentColor} />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="104" rx="30" ry="5.5" fill="#000" fillOpacity="0.12" />
          <path d="M31 24H89L85 98H35L31 24Z" fill="url(#nachosGrad)" />
          <path d="M37 26C39 50 41 72 39 94" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="5" strokeLinecap="round" />
          <rect x="29" y="19" width="62" height="7" rx="3" fill={secondaryColor} />
          <rect x="33" y="96" width="54" height="6" rx="3" fill={secondaryColor} />
          <polygon points="60,42 78,74 42,74" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" strokeLinejoin="round" />
          <text x="60" y="69" textAnchor="middle" fill="#991B1B" fontSize="7" fontWeight="900" fontFamily="sans-serif">
            {kind === 'nachos-bag' ? 'NACHO' : 'CHIPS'}
          </text>
        </svg>
      );

    case 'chocolate-bar':
    case 'chocolate-box':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="34" ry="6" fill="#000" fillOpacity="0.09" />
          <rect x="26" y="30" width="68" height="64" rx="8" fill={accentColor} />
          <rect x="34" y="38" width="52" height="48" rx="4" fill={secondaryColor} fillOpacity="0.92" />
          <rect x="40" y="46" width="40" height="32" rx="4" fill={accentColor} />
          <text x="60" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" fontFamily="sans-serif">
            {kind === 'chocolate-box' ? 'ROCHER' : 'SILK'}
          </text>
        </svg>
      );

    case 'ice-cream-tub':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" fillOpacity="0.1" />
          <path d="M30 42H90L82 94C81.5 97 79 99 76 99H44C41 99 38.5 97 38 94L30 42Z" fill={secondaryColor} stroke={accentColor} strokeWidth="2" />
          <rect x="26" y="32" width="68" height="12" rx="5" fill={accentColor} />
          <circle cx="60" cy="68" r="14" fill={accentColor} />
          <text x="60" y="71" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800" fontFamily="sans-serif">
            CHOC
          </text>
        </svg>
      );

    case 'soda-can':
    case 'energy-can':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <defs>
            <linearGradient id="canBody" x1="38" y1="24" x2="82" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#09090B" />
              <stop offset="35%" stopColor="#27272A" />
              <stop offset="100%" stopColor={accentColor} />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="104" rx="22" ry="5" fill="#000" fillOpacity="0.14" />
          <rect x="38" y="24" width="44" height="76" rx="10" fill="url(#canBody)" />
          <rect x="43" y="28" width="5" height="66" rx="2.5" fill="#FFFFFF" fillOpacity="0.2" />
          <rect x="41" y="21" width="38" height="6" rx="3" fill="#E2E8F0" />
          <rect x="41" y="96" width="38" height="5" rx="2.5" fill="#CBD5E1" />
          <path d="M38 48H82V74H38V48Z" fill={secondaryColor} />
          <text x="60" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900" fontFamily="sans-serif">
            {kind === 'energy-can' ? 'ENERGY' : 'ZERO'}
          </text>
        </svg>
      );

    case 'juice-bottle':
    case 'water-bottle':
    case 'oil-bottle':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="105" rx="24" ry="5" fill="#000" fillOpacity="0.09" />
          <rect x="52" y="16" width="16" height="10" rx="3" fill={accentColor} />
          <path d="M46 28H74L80 44V96C80 99 77 102 74 102H46C43 102 40 99 40 96V44L46 28Z" fill={secondaryColor} stroke={accentColor} strokeWidth="2" />
          <rect x="41" y="54" width="38" height="28" fill={accentColor} />
          <text x="60" y="71" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="800" fontFamily="sans-serif">
            {kind === 'water-bottle' ? 'PURE' : kind === 'oil-bottle' ? 'OIL' : 'JUICE'}
          </text>
        </svg>
      );

    case 'atta-bag':
    case 'rice-bag':
    case 'dal-pack':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="34" ry="6" fill="#000" fillOpacity="0.1" />
          <rect x="28" y="24" width="64" height="76" rx="10" fill={secondaryColor} stroke={accentColor} strokeWidth="2.5" />
          <rect x="28" y="42" width="64" height="36" fill={accentColor} />
          <circle cx="60" cy="60" r="14" fill="#FFFFFF" />
          <text x="60" y="63" textAnchor="middle" fill={accentColor} fontSize="7" fontWeight="900" fontFamily="sans-serif">
            {shortLabel || (kind === 'rice-bag' ? 'RICE' : 'ATTA')}
          </text>
        </svg>
      );

    case 'earbuds':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="32" ry="6" fill="#000" fillOpacity="0.1" />
          <rect x="28" y="34" width="64" height="58" rx="22" fill={accentColor} />
          <path d="M28 52H92" stroke={secondaryColor} strokeWidth="3" />
          <circle cx="46" cy="46" r="6" fill="#FFFFFF" />
          <circle cx="74" cy="46" r="6" fill="#FFFFFF" />
          <circle cx="60" cy="67" r="3" fill="#22C55E" />
        </svg>
      );

    case 'powerbank':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="28" ry="5" fill="#000" fillOpacity="0.1" />
          <rect x="34" y="22" width="52" height="76" rx="10" fill={accentColor} />
          <rect x="44" y="34" width="32" height="6" rx="3" fill={secondaryColor} />
          <path d="M62 48L52 64H60L57 78L69 60H61L62 48Z" fill="#FACC15" />
        </svg>
      );

    case 'usb-cable':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="32" ry="6" fill="#000" fillOpacity="0.08" />
          <circle cx="60" cy="58" r="24" stroke={accentColor} strokeWidth="7" />
          <rect x="40" y="76" width="12" height="18" rx="3" fill="#0F172A" />
          <rect x="68" y="76" width="12" height="18" rx="3" fill="#0F172A" />
          <rect x="43" y="92" width="6" height="6" rx="1" fill="#94A3B8" />
          <rect x="71" y="92" width="6" height="6" rx="1" fill="#94A3B8" />
        </svg>
      );

    case 'charger':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="26" ry="5" fill="#000" fillOpacity="0.1" />
          <rect x="38" y="36" width="44" height="54" rx="11" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="42" y="40" width="8" height="44" rx="4" fill="#F8FAFC" />
          <rect x="46" y="21" width="7" height="16" rx="3" fill="#94A3B8" />
          <rect x="67" y="21" width="7" height="16" rx="3" fill="#94A3B8" />
          <rect x="49" y="66" width="22" height="9" rx="4.5" fill={accentColor} />
          <rect x="54" y="69" width="12" height="3" rx="1.5" fill="#FFFFFF" />
          <text x="60" y="55" textAnchor="middle" fill={accentColor} fontSize="10" fontWeight="900" fontFamily="sans-serif">
            20W PD
          </text>
        </svg>
      );

    case 'phone-case':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="103" rx="26" ry="5" fill="#000" fillOpacity="0.09" />
          <rect x="35" y="20" width="50" height="78" rx="11" fill={secondaryColor} stroke={accentColor} strokeWidth="3" />
          <rect x="41" y="26" width="18" height="18" rx="5" fill="#FFFFFF" stroke={accentColor} strokeWidth="2" />
          <circle cx="60" cy="60" r="13" stroke={accentColor} strokeWidth="3.5" />
          <path d="M60 75V83" stroke={accentColor} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'sunscreen':
    case 'facewash':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="24" ry="5" fill="#000" fillOpacity="0.1" />
          <path d="M36 22H84L76 86H44L36 22Z" fill="#FFFFFF" stroke={accentColor} strokeWidth="2" />
          <path d="M40 26L46 82" stroke="#F1F5F9" strokeWidth="4" strokeLinecap="round" />
          <rect x="47" y="86" width="26" height="12" rx="3" fill={accentColor} />
          <rect x="42" y="37" width="36" height="26" rx="5" fill={secondaryColor} />
          <text x="60" y="53" textAnchor="middle" fill={accentColor} fontSize="8" fontWeight="900" fontFamily="sans-serif">
            {kind === 'sunscreen' ? 'SPF 50' : 'CLEAN'}
          </text>
        </svg>
      );

    case 'serum-dropper':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="22" ry="5" fill="#000" fillOpacity="0.1" />
          <path d="M52 20C52 14 68 14 68 20V35H52V20Z" fill="#18181B" />
          <rect x="47" y="33" width="26" height="8" rx="2.5" fill="#E4E4E7" />
          <rect x="38" y="41" width="44" height="55" rx="10" fill={secondaryColor} stroke={accentColor} strokeWidth="2" />
          <rect x="43" y="45" width="5" height="45" rx="2.5" fill="#FFFFFF" fillOpacity="0.45" />
          <rect x="45" y="54" width="30" height="28" rx="5" fill={accentColor} />
          <text x="60" y="71" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900" fontFamily="sans-serif">
            VIT C
          </text>
        </svg>
      );

    case 'lip-balm':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="96" rx="28" ry="6" fill="#000" fillOpacity="0.1" />
          <rect x="34" y="54" width="52" height="36" rx="10" fill={accentColor} />
          <rect x="32" y="38" width="56" height="19" rx="8" fill={secondaryColor} stroke={accentColor} strokeWidth="2" />
          <rect x="38" y="42" width="44" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.65" />
          <text x="60" y="75" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900" fontFamily="sans-serif">
            BERRY
          </text>
        </svg>
      );

    case 'detergent':
    case 'dish-liquid':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="103" rx="28" ry="5" fill="#000" fillOpacity="0.09" />
          <rect x="48" y="16" width="18" height="10" rx="3" fill="#EF4444" />
          <path d="M36 30H78L88 50V94C88 97 85 100 82 100H36C33 100 30 97 30 94V50L36 30Z" fill={accentColor} />
          <circle cx="58" cy="66" r="14" fill={secondaryColor} />
          <text x="58" y="69" textAnchor="middle" fill="#0F172A" fontSize="7" fontWeight="900" fontFamily="sans-serif">
            {kind === 'dish-liquid' ? 'VIM' : 'MATIC'}
          </text>
        </svg>
      );

    case 'mop-set':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="34" ry="6" fill="#000" fillOpacity="0.09" />
          <path d="M26 52H94L86 94H34L26 52Z" fill={accentColor} />
          <path d="M72 18L56 76" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="55" cy="76" rx="16" ry="6" fill={secondaryColor} />
        </svg>
      );

    case 'battery-pack':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="32" ry="6" fill="#000" fillOpacity="0.09" />
          <rect x="24" y="22" width="72" height="74" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          {[36, 52, 68, 84].map((x) => (
            <g key={x}>
              <rect x={x - 5} y="34" width="10" height="48" rx="2" fill="#111827" />
              <rect x={x - 5} y="34" width="10" height="16" rx="2" fill="#D97706" />
              <rect x={x - 2.5} y="30" width="5" height="4" rx="1" fill="#94A3B8" />
            </g>
          ))}
        </svg>
      );

    case 'toy-blocks':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="98" rx="36" ry="6" fill="#000" fillOpacity="0.09" />
          <rect x="24" y="54" width="36" height="36" rx="5" fill="#EF4444" />
          <rect x="60" y="54" width="36" height="36" rx="5" fill="#2563EB" />
          <rect x="42" y="24" width="36" height="36" rx="5" fill="#FACC15" />
          <rect x="48" y="18" width="9" height="6" rx="2" fill="#EAB308" />
          <rect x="63" y="18" width="9" height="6" rx="2" fill="#EAB308" />
        </svg>
      );

    case 'board-game':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <rect x="34" y="24" width="52" height="70" rx="8" fill={accentColor} />
          <ellipse cx="60" cy="59" rx="20" ry="26" transform="rotate(-18 60 59)" fill={secondaryColor} />
          <text x="60" y="64" textAnchor="middle" fill={accentColor} fontSize="14" fontWeight="900" fontFamily="sans-serif">
            UNO
          </text>
        </svg>
      );

    case 'plush-toy':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" fillOpacity="0.09" />
          <circle cx="38" cy="36" r="11" fill="#1E293B" />
          <circle cx="82" cy="36" r="11" fill="#1E293B" />
          <circle cx="60" cy="60" r="30" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx="48" cy="56" rx="7" ry="9" fill="#1E293B" />
          <ellipse cx="72" cy="56" rx="7" ry="9" fill="#1E293B" />
          <circle cx="49" cy="54" r="2.5" fill="#FFFFFF" />
          <circle cx="71" cy="54" r="2.5" fill="#FFFFFF" />
          <circle cx="42" cy="70" r="5" fill="#F9A8D4" />
          <circle cx="78" cy="70" r="5" fill="#F9A8D4" />
          <ellipse cx="60" cy="66" rx="4" ry="3" fill="#1E293B" />
        </svg>
      );

    case 'sunglasses':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="90" rx="38" ry="6" fill="#000" fillOpacity="0.08" />
          <rect x="18" y="46" width="36" height="26" rx="8" fill={accentColor} />
          <rect x="66" y="46" width="36" height="26" rx="8" fill={accentColor} />
          <path d="M54 54H66" stroke={accentColor} strokeWidth="5" />
          <path d="M24 52L34 62M72 52L82 62" stroke={secondaryColor} strokeWidth="3" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );

    case 'cap':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="92" rx="38" ry="6" fill="#000" fillOpacity="0.08" />
          <path d="M26 68C26 42 44 30 62 30C80 30 92 44 92 68H26Z" fill={accentColor} />
          <path d="M68 68H106C106 76 92 78 72 76L68 68Z" fill="#1E293B" />
          <circle cx="60" cy="28" r="4" fill={secondaryColor} />
        </svg>
      );

    case 'tote-bag':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="102" rx="30" ry="5" fill="#000" fillOpacity="0.08" />
          <path d="M44 42V28C44 20 76 20 76 28V42" stroke={accentColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M30 42H90L85 96H35L30 42Z" fill={secondaryColor} stroke={accentColor} strokeWidth="2.5" />
          <rect x="44" y="56" width="32" height="22" rx="4" fill={accentColor} fillOpacity="0.2" />
        </svg>
      );

    case 'paan-box':
    case 'mint-tin':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <ellipse cx="60" cy="96" rx="34" ry="6" fill="#000" fillOpacity="0.09" />
          <rect x="26" y="34" width="68" height="54" rx="12" fill={accentColor} />
          <rect x="34" y="42" width="52" height="38" rx="8" fill={secondaryColor} />
          <text x="60" y="64" textAnchor="middle" fill={accentColor} fontSize="10" fontWeight="900" fontFamily="sans-serif">
            {kind === 'paan-box' ? 'PAAN' : 'MINT'}
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="28" y="28" width="64" height="64" rx="16" fill={secondaryColor} />
          <circle cx="60" cy="60" r="18" fill={accentColor} />
        </svg>
      );
  }
};
