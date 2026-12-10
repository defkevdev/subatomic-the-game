import React from 'react';

interface ScaleReferenceIconProps {
  /** Metric unit returned by formatQuantumScale().unit ('km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm', 'µm', 'nm', 'pm', 'fm', 'am') */
  unit: string;
  className?: string;
}

/**
 * Minimal 16x16 crispEdges retro pixel-art icons representing real-world objects
 * for each metric scale band.
 */
export const ScaleReferenceIcon: React.FC<ScaleReferenceIconProps> = ({
  unit,
  className = 'w-6 h-6',
}) => {
  switch (unit) {
    case 'km':
      // City skyline (รูปเมือง)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="7" width="4" height="8" fill="#1E3A5F" />
          <rect x="2" y="8" width="1" height="1" fill="#FACC15" />
          <rect x="2" y="10" width="1" height="1" fill="#38BDF8" />
          <rect x="6" y="3" width="5" height="12" fill="#38BDF8" fillOpacity="0.85" />
          <rect x="8" y="1" width="1" height="2" fill="#94A3B8" />
          <rect x="7" y="5" width="1" height="1" fill="#071122" />
          <rect x="9" y="5" width="1" height="1" fill="#FACC15" />
          <rect x="7" y="7" width="1" height="1" fill="#FACC15" />
          <rect x="9" y="7" width="1" height="1" fill="#071122" />
          <rect x="7" y="9" width="1" height="1" fill="#071122" />
          <rect x="9" y="9" width="1" height="1" fill="#FACC15" />
          <rect x="12" y="6" width="3" height="9" fill="#0284C7" />
          <rect x="13" y="8" width="1" height="1" fill="#FACC15" />
          <rect x="13" y="11" width="1" height="1" fill="#E0F2FE" />
          <rect x="0" y="14" width="16" height="1" fill="#38BDF8" fillOpacity="0.5" />
        </svg>
      );

    case 'hm':
      // Football field (สนามฟุตบอล)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="3" width="14" height="10" fill="#065F46" />
          <rect x="1" y="3" width="14" height="1" fill="#A7F3D0" />
          <rect x="1" y="12" width="14" height="1" fill="#A7F3D0" />
          <rect x="1" y="3" width="1" height="10" fill="#A7F3D0" />
          <rect x="14" y="3" width="1" height="10" fill="#A7F3D0" />
          <rect x="7" y="4" width="2" height="8" fill="#10B981" fillOpacity="0.35" />
          <rect x="7" y="3" width="1" height="10" fill="#A7F3D0" />
          <rect x="6" y="7" width="3" height="2" fill="#A7F3D0" />
          <rect x="2" y="6" width="2" height="4" fill="#A7F3D0" fillOpacity="0.45" />
          <rect x="12" y="6" width="2" height="4" fill="#A7F3D0" fillOpacity="0.45" />
        </svg>
      );

    case 'dam':
      // 3-story building (ตึก 3 ชั้น)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="2" y="2" width="12" height="1" fill="#38BDF8" />
          <rect x="3" y="3" width="10" height="12" fill="#1E293B" />
          <rect x="3" y="3" width="1" height="12" fill="#475569" />
          <rect x="12" y="3" width="1" height="12" fill="#475569" />
          {/* Floor 3 */}
          <rect x="5" y="4" width="2" height="2" fill="#38BDF8" />
          <rect x="9" y="4" width="2" height="2" fill="#FACC15" />
          {/* Floor 2 */}
          <rect x="5" y="7" width="2" height="2" fill="#FACC15" />
          <rect x="9" y="7" width="2" height="2" fill="#38BDF8" />
          {/* Floor 1 */}
          <rect x="5" y="10" width="2" height="2" fill="#38BDF8" />
          <rect x="9" y="10" width="2" height="2" fill="#38BDF8" />
          {/* Door */}
          <rect x="7" y="13" width="2" height="2" fill="#94A3B8" />
          <rect x="1" y="14" width="14" height="1" fill="#475569" />
        </svg>
      );

    case 'm':
      // Door handle / door panel (ลูกบิดประตู / บานประตู)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="3" y="1" width="10" height="14" fill="#1E293B" />
          <rect x="4" y="2" width="8" height="12" fill="#0F766E" />
          <rect x="5" y="3" width="6" height="4" fill="#14B8A6" fillOpacity="0.45" />
          <rect x="5" y="9" width="6" height="4" fill="#14B8A6" fillOpacity="0.45" />
          {/* Brass doorknob */}
          <rect x="9" y="7" width="3" height="2" fill="#FACC15" />
          <rect x="10" y="7" width="1" height="1" fill="#FEF08A" />
        </svg>
      );

    case 'dm':
      // Human palm (ฝ่ามือ)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* 4 fingers */}
          <rect x="4" y="2" width="1" height="5" fill="#34D399" />
          <rect x="6" y="1" width="1" height="6" fill="#6EE7B7" />
          <rect x="8" y="1" width="1" height="6" fill="#34D399" />
          <rect x="10" y="3" width="1" height="4" fill="#6EE7B7" />
          {/* Thumb */}
          <rect x="2" y="7" width="2" height="2" fill="#6EE7B7" />
          <rect x="3" y="8" width="2" height="2" fill="#34D399" />
          {/* Palm & wrist */}
          <rect x="4" y="7" width="7" height="5" fill="#10B981" />
          <rect x="5" y="8" width="5" height="3" fill="#6EE7B7" fillOpacity="0.65" />
          <rect x="5" y="12" width="5" height="3" fill="#059669" />
        </svg>
      );

    case 'cm':
      // Fingernail (เล็บมือ)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Finger body */}
          <rect x="4" y="3" width="8" height="12" fill="#FDBA74" />
          <rect x="5" y="2" width="6" height="1" fill="#FDBA74" />
          <rect x="4" y="11" width="8" height="4" fill="#FB923C" fillOpacity="0.7" />
          {/* Nail plate */}
          <rect x="5" y="3" width="6" height="6" fill="#FCE7F3" />
          <rect x="6" y="4" width="4" height="4" fill="#F9A8D4" />
          <rect x="6" y="3" width="4" height="1" fill="#FFFFFF" />
          {/* Width arrows */}
          <rect x="2" y="5" width="1" height="2" fill="#34D399" />
          <rect x="13" y="5" width="1" height="2" fill="#34D399" />
        </svg>
      );

    case 'mm':
      // Coin (เหรียญ)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="12" fill="#F59E0B" />
          <rect x="3" y="4" width="10" height="8" fill="#F59E0B" />
          <rect x="4" y="3" width="8" height="10" fill="#FACC15" />
          <rect x="5" y="4" width="6" height="8" fill="#FDE047" />
          {/* Inner stamp + glint */}
          <rect x="7" y="5" width="2" height="6" fill="#D97706" />
          <rect x="5" y="4" width="2" height="2" fill="#FEF9C3" />
        </svg>
      );

    case 'µm':
      // Microscopic cell / bacteria (เซลล์ / แบคทีเรีย)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Membrane */}
          <rect x="3" y="4" width="10" height="8" fill="#7C3AED" fillOpacity="0.55" />
          <rect x="2" y="5" width="12" height="6" fill="#A78BFA" fillOpacity="0.5" />
          <rect x="4" y="3" width="8" height="1" fill="#C4B5FD" />
          <rect x="4" y="12" width="8" height="1" fill="#C4B5FD" />
          <rect x="2" y="5" width="1" height="6" fill="#C4B5FD" />
          <rect x="13" y="5" width="1" height="6" fill="#C4B5FD" />
          {/* Nucleus & organelles */}
          <rect x="6" y="6" width="4" height="4" fill="#F472B6" />
          <rect x="7" y="7" width="2" height="2" fill="#FCE7F3" />
          <rect x="4" y="6" width="1" height="1" fill="#34D399" />
          <rect x="11" y="9" width="1" height="1" fill="#38BDF8" />
        </svg>
      );

    case 'nm':
      // Atom (อะตอม)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Nucleus */}
          <rect x="7" y="7" width="2" height="2" fill="#F472B6" />
          <rect x="6" y="7" width="1" height="1" fill="#FACC15" />
          {/* Orbit rings */}
          <rect x="4" y="2" width="8" height="1" fill="#38BDF8" fillOpacity="0.7" />
          <rect x="4" y="13" width="8" height="1" fill="#38BDF8" fillOpacity="0.7" />
          <rect x="2" y="4" width="1" height="8" fill="#A78BFA" fillOpacity="0.7" />
          <rect x="13" y="4" width="1" height="8" fill="#A78BFA" fillOpacity="0.7" />
          <rect x="3" y="3" width="2" height="2" fill="#38BDF8" />
          <rect x="11" y="11" width="2" height="2" fill="#38BDF8" />
          <rect x="11" y="3" width="2" height="2" fill="#F472B6" />
          <rect x="3" y="11" width="2" height="2" fill="#F472B6" />
        </svg>
      );

    default:
      // Quantum / Sub-nanometer quark singularity (pm / fm / am)
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="1" width="2" height="14" fill="#FACC15" fillOpacity="0.45" />
          <rect x="1" y="7" width="14" height="2" fill="#F472B6" fillOpacity="0.45" />
          <rect x="6" y="4" width="4" height="3" fill="#F472B6" />
          <rect x="4" y="9" width="3" height="3" fill="#38BDF8" />
          <rect x="9" y="9" width="3" height="3" fill="#FACC15" />
          <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
        </svg>
      );
  }
};
