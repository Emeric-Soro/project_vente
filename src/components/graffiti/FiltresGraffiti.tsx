/**
 * Filtres SVG des effets graffiti, à poser une fois dans la page.
 * - graffiti-bombe : bords irréguliers et grain de peinture en bombe (rares petits manques).
 * - graffiti-tampon : tampon encreur un peu usé.
 */
export function FiltresGraffiti() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        <filter id="graffiti-bombe" x="-6%" y="-12%" width="112%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="ondes" />
          <feDisplacementMap in="SourceGraphic" in2="ondes" scale="5" xChannelSelector="R" yChannelSelector="G" result="bords" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -9 0 0 0 7.3" result="trous" />
          <feComposite in="bords" in2="trous" operator="in" />
        </filter>
        <filter id="graffiti-tampon" x="-4%" y="-10%" width="108%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="11" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7 0 0 0 5.75" result="trous" />
          <feComposite in="SourceGraphic" in2="trous" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
