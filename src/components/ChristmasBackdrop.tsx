import React from 'react';

interface ChristmasBackdropProps {
  subtle?: boolean;
}

export const ChristmasBackdrop: React.FC<ChristmasBackdropProps> = React.memo(
  ({ subtle = false }) => {
    return (
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[1] pointer-events-none select-none overflow-hidden transition-opacity duration-500 ${
          subtle ? 'opacity-30' : 'opacity-100'
        }`}
      >
        {/* Festive crimson-red & emerald-pine atmospheric vignette across all 4 corners */}
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(ellipse 48% 44% at 0% 0%, rgba(225, 29, 72, 0.24) 0%, rgba(136, 19, 55, 0.16) 40%, transparent 76%)',
              'radial-gradient(ellipse 48% 44% at 100% 0%, rgba(16, 185, 129, 0.22) 0%, rgba(6, 78, 59, 0.15) 40%, transparent 76%)',
              'radial-gradient(ellipse 50% 46% at 0% 100%, rgba(16, 185, 129, 0.20) 0%, rgba(6, 95, 70, 0.16) 42%, transparent 78%)',
              'radial-gradient(ellipse 50% 46% at 100% 100%, rgba(225, 29, 72, 0.22) 0%, rgba(159, 18, 57, 0.15) 42%, transparent 78%)',
              'radial-gradient(circle at 50% 48%, transparent 44%, rgba(10, 26, 18, 0.42) 82%, rgba(36, 8, 16, 0.56) 100%)',
            ].join(', '),
          }}
        />

        {/* Delicate pixel red & green holly-accent crystals tucked into all 4 screen corners */}
        <svg
          viewBox="0 0 28 28"
          shapeRendering="crispEdges"
          className="absolute top-0 left-0 w-16 sm:w-24 h-auto opacity-48"
        >
          <rect x="0" y="0" width="10" height="1" fill="#FB7185" opacity="0.72" />
          <rect x="0" y="0" width="1" height="10" fill="#FB7185" opacity="0.72" />
          <rect x="2" y="1" width="5" height="1" fill="#E11D48" opacity="0.58" />
          <rect x="1" y="2" width="1" height="5" fill="#E11D48" opacity="0.58" />
          <rect x="3" y="3" width="2" height="1" fill="#34D399" opacity="0.52" />
          <rect x="3" y="3" width="1" height="2" fill="#34D399" opacity="0.52" />
          <rect x="6" y="2" width="1" height="2" fill="#10B981" opacity="0.4" />
          <rect x="2" y="6" width="2" height="1" fill="#10B981" opacity="0.4" />
          <rect x="11" y="0" width="3" height="1" fill="#FDE047" opacity="0.34" />
          <rect x="0" y="11" width="1" height="3" fill="#FDE047" opacity="0.34" />
          <rect x="5" y="5" width="1" height="1" fill="#FEF08A" opacity="0.48" />
        </svg>
        <svg
          viewBox="0 0 28 28"
          shapeRendering="crispEdges"
          className="absolute top-0 right-0 w-16 sm:w-24 h-auto opacity-48 -scale-x-100"
        >
          <rect x="0" y="0" width="10" height="1" fill="#34D399" opacity="0.72" />
          <rect x="0" y="0" width="1" height="10" fill="#34D399" opacity="0.72" />
          <rect x="2" y="1" width="5" height="1" fill="#10B981" opacity="0.58" />
          <rect x="1" y="2" width="1" height="5" fill="#10B981" opacity="0.58" />
          <rect x="3" y="3" width="2" height="1" fill="#FB7185" opacity="0.52" />
          <rect x="3" y="3" width="1" height="2" fill="#FB7185" opacity="0.52" />
          <rect x="6" y="2" width="1" height="2" fill="#E11D48" opacity="0.4" />
          <rect x="2" y="6" width="2" height="1" fill="#E11D48" opacity="0.4" />
          <rect x="11" y="0" width="3" height="1" fill="#FDE047" opacity="0.34" />
          <rect x="0" y="11" width="1" height="3" fill="#FDE047" opacity="0.34" />
          <rect x="5" y="5" width="1" height="1" fill="#FEF08A" opacity="0.48" />
        </svg>
        <svg
          viewBox="0 0 28 28"
          shapeRendering="crispEdges"
          className="absolute bottom-0 left-0 w-16 sm:w-24 h-auto opacity-44 -scale-y-100"
        >
          <rect x="0" y="0" width="11" height="1" fill="#34D399" opacity="0.64" />
          <rect x="0" y="0" width="1" height="11" fill="#34D399" opacity="0.64" />
          <rect x="2" y="1" width="6" height="1" fill="#10B981" opacity="0.48" />
          <rect x="1" y="2" width="1" height="6" fill="#10B981" opacity="0.48" />
          <rect x="4" y="4" width="2" height="1" fill="#FB7185" opacity="0.42" />
          <rect x="4" y="4" width="1" height="2" fill="#FB7185" opacity="0.42" />
          <rect x="7" y="2" width="1" height="2" fill="#E11D48" opacity="0.34" />
          <rect x="2" y="7" width="2" height="1" fill="#E11D48" opacity="0.34" />
        </svg>
        <svg
          viewBox="0 0 28 28"
          shapeRendering="crispEdges"
          className="absolute bottom-0 right-0 w-16 sm:w-24 h-auto opacity-44 -scale-x-100 -scale-y-100"
        >
          <rect x="0" y="0" width="11" height="1" fill="#FB7185" opacity="0.64" />
          <rect x="0" y="0" width="1" height="11" fill="#FB7185" opacity="0.64" />
          <rect x="2" y="1" width="6" height="1" fill="#E11D48" opacity="0.48" />
          <rect x="1" y="2" width="1" height="6" fill="#E11D48" opacity="0.48" />
          <rect x="4" y="4" width="2" height="1" fill="#34D399" opacity="0.42" />
          <rect x="4" y="4" width="1" height="2" fill="#34D399" opacity="0.42" />
          <rect x="7" y="2" width="1" height="2" fill="#10B981" opacity="0.34" />
          <rect x="2" y="7" width="2" height="1" fill="#10B981" opacity="0.34" />
        </svg>

        {/* Warm crimson & pine ground mist hovering gently above horizon */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 sm:h-40"
          style={{
            background:
              'linear-gradient(to top, rgba(76, 5, 25, 0.34) 0%, rgba(6, 78, 59, 0.20) 46%, transparent 100%)',
          }}
        />

        {/* Scenery wrapper keeps gentle opacity during active gameplay */}
        <div className={subtle ? 'opacity-65' : 'opacity-82'}>
          {/* Festive crimson-to-emerald quantum ground horizon line */}
          <div className="absolute inset-x-0 bottom-10 sm:bottom-12 h-px bg-gradient-to-r from-rose-500/60 via-amber-200/35 to-emerald-400/60" />

          {/* Pixel-Art Christmas Tree (lower-left background) */}
          <svg
            viewBox="-2 -3 32 39"
            shapeRendering="crispEdges"
            className="absolute bottom-10 sm:bottom-12 left-2 sm:left-7 md:left-12 w-24 sm:w-36 md:w-44 h-auto overflow-visible"
          >
            {/* Soft emerald snow drift behind tree base */}
            <rect x="0" y="34" width="28" height="2" fill="#064E3B" opacity="0.62" />
            <rect x="2" y="33" width="24" height="1" fill="#D1FAE5" opacity="0.44" />
            <rect x="5" y="32" width="6" height="1" fill="#ECFDF5" opacity="0.34" />
            <rect x="17" y="32" width="7" height="1" fill="#FEE2E2" opacity="0.3" />

            {/* Trunk */}
            <rect x="12" y="29" width="4" height="5" fill="#2A1215" />
            <rect x="13" y="29" width="2" height="5" fill="#4A1D24" />

            {/* Tier 4 (Bottom pine layer) */}
            <rect x="3" y="26" width="22" height="3" fill="#052E1E" />
            <rect x="4" y="24" width="20" height="2" fill="#063B26" />
            <rect x="6" y="22" width="16" height="2" fill="#08472E" />
            <rect x="3" y="28" width="22" height="1" fill="#10B981" opacity="0.55" />
            <rect x="3" y="26" width="1" height="2" fill="#34D399" opacity="0.52" />
            <rect x="24" y="26" width="1" height="2" fill="#34D399" opacity="0.42" />

            {/* Tier 3 */}
            <rect x="5" y="19" width="18" height="3" fill="#063623" />
            <rect x="7" y="17" width="14" height="2" fill="#084A30" />
            <rect x="5" y="21" width="18" height="1" fill="#10B981" opacity="0.54" />
            <rect x="5" y="19" width="1" height="2" fill="#34D399" opacity="0.5" />
            <rect x="22" y="19" width="1" height="2" fill="#34D399" opacity="0.4" />

            {/* Tier 2 */}
            <rect x="7" y="14" width="14" height="3" fill="#07422B" />
            <rect x="9" y="12" width="10" height="2" fill="#0A5437" />
            <rect x="7" y="16" width="14" height="1" fill="#10B981" opacity="0.58" />
            <rect x="7" y="14" width="1" height="2" fill="#34D399" opacity="0.5" />
            <rect x="20" y="14" width="1" height="2" fill="#34D399" opacity="0.42" />

            {/* Tier 1 (Top crown) */}
            <rect x="9" y="9" width="10" height="3" fill="#094D33" />
            <rect x="11" y="7" width="6" height="2" fill="#0B5C3D" />
            <rect x="12" y="5" width="4" height="2" fill="#0D6946" />
            <rect x="13" y="4" width="2" height="1" fill="#34D399" opacity="0.64" />
            <rect x="9" y="11" width="10" height="1" fill="#10B981" opacity="0.58" />

            {/* Frosted snow tips on branches */}
            <rect x="10" y="10" width="2" height="1" fill="#ECFDF5" opacity="0.6" />
            <rect x="16" y="11" width="2" height="1" fill="#ECFDF5" opacity="0.52" />
            <rect x="8" y="15" width="3" height="1" fill="#ECFDF5" opacity="0.56" />
            <rect x="17" y="16" width="2" height="1" fill="#ECFDF5" opacity="0.5" />
            <rect x="6" y="20" width="3" height="1" fill="#ECFDF5" opacity="0.55" />
            <rect x="19" y="21" width="3" height="1" fill="#ECFDF5" opacity="0.5" />
            <rect x="4" y="25" width="3" height="1" fill="#ECFDF5" opacity="0.58" />
            <rect x="21" y="25" width="3" height="1" fill="#ECFDF5" opacity="0.48" />
            {/* Tiny garland drips */}
            <rect x="6" y="29" width="1" height="1" fill="#FB7185" opacity="0.62" />
            <rect x="21" y="29" width="1" height="1" fill="#FB7185" opacity="0.58" />

            {/* Twinkling Star Topper with Cross Sparkle Rays */}
            <g className="xmas-star-aura" style={{ transformOrigin: '14px 2px' }}>
              <rect x="10" y="-2" width="8" height="8" fill="#FDE047" opacity="0.16" />
              <rect x="11" y="-1" width="6" height="6" fill="#FEF08A" opacity="0.22" />
            </g>
            {/* Cross sparkle rays */}
            <g className="xmas-star-rays" style={{ transformOrigin: '14px 2px' }}>
              <rect x="13.5" y="-2.5" width="1" height="2" fill="#FEF9C3" opacity="0.88" />
              <rect x="13.5" y="4.5" width="1" height="1.5" fill="#FEF9C3" opacity="0.72" />
              <rect x="9.5" y="1.5" width="2" height="1" fill="#FEF9C3" opacity="0.86" />
              <rect x="16.5" y="1.5" width="2" height="1" fill="#FEF9C3" opacity="0.86" />
            </g>
            <rect x="13" y="0" width="2" height="4" fill="#FBBF24" />
            <rect x="12" y="1" width="4" height="2" fill="#FDE047" />
            <rect
              x="13"
              y="1"
              width="2"
              height="2"
              fill="#FFFFFF"
              className="xmas-star-core"
            />

            {/* Softly alternating red/emerald/gold neon pixel lights with tiny halos */}
            <g className="xmas-tree-light-a">
              <rect x="10.2" y="12.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="11" y="13" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-b">
              <rect x="15.2" y="14.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="16" y="15" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-c">
              <rect x="12.2" y="17.2" width="2.6" height="2.6" fill="currentColor" opacity="0.3" />
              <rect x="13" y="18" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-d">
              <rect x="8.2" y="19.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="9" y="20" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-a" style={{ animationDelay: '-2.1s' }}>
              <rect x="17.2" y="20.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="18" y="21" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-c" style={{ animationDelay: '-1.6s' }}>
              <rect x="6.2" y="24.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="7" y="25" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-b" style={{ animationDelay: '-2.6s' }}>
              <rect x="14.2" y="25.2" width="2.6" height="2.6" fill="currentColor" opacity="0.3" />
              <rect x="15" y="26" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-d" style={{ animationDelay: '-1.1s' }}>
              <rect x="20.2" y="25.2" width="2.6" height="2.6" fill="currentColor" opacity="0.28" />
              <rect x="21" y="26" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-b" style={{ animationDelay: '-0.8s' }}>
              <rect x="12.2" y="9.2" width="2.6" height="2.6" fill="currentColor" opacity="0.26" />
              <rect x="13" y="10" width="1" height="1" fill="currentColor" />
            </g>
            <g className="xmas-tree-light-a" style={{ animationDelay: '-3.0s' }}>
              <rect x="10.2" y="22.2" width="2.6" height="2.6" fill="currentColor" opacity="0.26" />
              <rect x="11" y="23" width="1" height="1" fill="currentColor" />
            </g>

            {/* Tiny pixel gift boxes */}
            <rect x="6" y="30" width="5" height="4" fill="#4C0519" />
            <rect x="6" y="30" width="5" height="1" fill="#E11D48" opacity="0.82" />
            <rect x="8" y="30" width="1" height="4" fill="#FBBF24" opacity="0.85" />
            <rect x="18" y="31" width="4" height="3" fill="#064E3B" />
            <rect x="18" y="31" width="4" height="1" fill="#10B981" opacity="0.84" />
            <rect x="19" y="31" width="1" height="3" fill="#FDE047" opacity="0.82" />
          </svg>

          {/* Pixel-Art Reindeer (lower-right background, facing left, clear of VerticalScaleBar) */}
          <svg
            viewBox="-6 -1 38 31"
            shapeRendering="crispEdges"
            className="absolute bottom-10 sm:bottom-12 right-12 sm:right-24 md:right-32 w-24 sm:w-32 md:w-40 h-auto overflow-visible"
          >
            {/* Soft ground drift */}
            <rect x="2" y="28" width="28" height="2" fill="#4C0519" opacity="0.54" />
            <rect x="5" y="27" width="22" height="1" fill="#FEE2E2" opacity="0.38" />

            {/* Subtle warm frosty breath puffs drifting out from nose */}
            <g className="xmas-breath-puff xmas-breath-puff-a">
              <rect x="1.2" y="8.2" width="1.8" height="1.2" fill="#FEF2F2" opacity="0.72" />
              <rect x="0.2" y="7.6" width="1.4" height="1" fill="#FECDD3" opacity="0.46" />
            </g>
            <g className="xmas-breath-puff xmas-breath-puff-b">
              <rect x="0.8" y="8.4" width="2.1" height="1.4" fill="#FFFBEB" opacity="0.62" />
              <rect x="-0.5" y="7.4" width="1.2" height="1" fill="#D1FAE5" opacity="0.42" />
            </g>
            <g className="xmas-breath-puff xmas-breath-puff-c">
              <rect x="1.5" y="8.1" width="1.5" height="1.1" fill="#FEF2F2" opacity="0.56" />
            </g>

            {/* Animated Neck, Head, Antlers & Glowing Crimson Nose (gentle nod) */}
            <g className="xmas-reindeer-head">
              {/* Branching Antlers (Warm Gold) */}
              <rect x="10" y="2" width="1" height="4" fill="#FBBF24" opacity="0.82" />
              <rect x="8" y="1" width="1" height="2" fill="#FDE047" opacity="0.76" />
              <rect x="9" y="3" width="1" height="1" fill="#FBBF24" opacity="0.82" />
              <rect x="12" y="1" width="1" height="2" fill="#FDE047" opacity="0.76" />
              <rect x="11" y="2" width="1" height="1" fill="#FBBF24" opacity="0.82" />

              <rect x="14" y="2" width="1" height="4" fill="#D97706" opacity="0.78" />
              <rect x="16" y="1" width="1" height="2" fill="#FBBF24" opacity="0.74" />
              <rect x="15" y="3" width="1" height="1" fill="#D97706" opacity="0.78" />

              {/* Head & Ears */}
              <rect x="11" y="6" width="3" height="1" fill="#3B181C" />
              <rect x="6" y="7" width="7" height="3" fill="#2B1215" />
              <rect x="5" y="8" width="2" height="2" fill="#331519" />
              <rect x="12" y="6" width="2" height="2" fill="#4A1F24" />
              {/* Warm crimson/emerald rim highlight along head */}
              <rect x="6" y="7" width="6" height="1" fill="#FB7185" opacity="0.34" />
              {/* Tiny eye pixel */}
              <rect x="9" y="8" width="1" height="1" fill="#FEF2F2" opacity="0.8" />

              {/* Pulsing Crimson Nose Halo + Core */}
              <g className="xmas-nose-glow">
                <rect x="1.5" y="6" width="5" height="6" fill="#F43F5E" opacity="0.24" />
                <rect x="2.5" y="7" width="3" height="4" fill="#FB7185" opacity="0.44" />
                <rect x="3" y="8" width="1" height="1" fill="#FDA4AF" opacity="0.78" />
              </g>
              <rect x="4" y="8" width="1.2" height="2" fill="#F43F5E" />
              <rect x="4.2" y="8.2" width="0.7" height="0.8" fill="#FFE4E6" opacity="0.92" />

              {/* Neck & Festive Collar */}
              <rect x="9" y="10" width="5" height="4" fill="#241013" />
              <rect x="10" y="13" width="5" height="2" fill="#241013" />
              <rect x="9" y="12" width="5" height="1" fill="#10B981" opacity="0.9" />
              <rect x="10" y="13" width="1" height="1" fill="#FDE047" opacity="0.94" />
            </g>

            {/* Torso with subtle emerald & warm highlight sheen */}
            <g className="xmas-reindeer-body">
              <rect x="10" y="14" width="14" height="6" fill="#1F0D10" />
              <rect x="11" y="13" width="12" height="1" fill="#331519" />
              <rect x="11" y="13" width="12" height="1" fill="#FB7185" opacity="0.28" />
              <rect x="13" y="13" width="5" height="0.7" fill="#FEE2E2" opacity="0.36" />
              <rect x="12" y="19" width="10" height="1" fill="#10B981" opacity="0.28" />

              {/* Tail tuft */}
              <rect x="24" y="14" width="2" height="2" fill="#331519" />
              <rect x="26" y="13" width="1" height="2" fill="#FEE2E2" opacity="0.44" />
            </g>

            {/* Slender Pixel Legs (grounded) */}
            <rect x="11" y="20" width="2" height="7" fill="#1F0D10" />
            <rect x="14" y="20" width="1" height="7" fill="#16090B" />
            <rect x="11" y="20" width="1" height="6" fill="#34D399" opacity="0.2" />
            <rect x="20" y="20" width="2" height="7" fill="#1F0D10" />
            <rect x="23" y="20" width="1" height="7" fill="#16090B" />
            <rect x="22" y="20" width="1" height="6" fill="#FB7185" opacity="0.18" />

            {/* Hooves */}
            <rect x="10" y="27" width="3" height="1" fill="#44403C" />
            <rect x="14" y="27" width="1" height="1" fill="#292524" />
            <rect x="19" y="27" width="3" height="1" fill="#44403C" />
            <rect x="23" y="27" width="1" height="1" fill="#292524" />
          </svg>
        </div>
      </div>
    );
  }
);
