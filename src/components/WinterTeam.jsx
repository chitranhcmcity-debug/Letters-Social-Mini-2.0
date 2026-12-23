const artwork = import.meta.env.BASE_URL + "images/winter-team.png";

export default function WinterTeam() {
  return (
    <svg viewBox="0 0 300 160" aria-hidden="true">
      <defs>
        <radialGradient id="trail-shadow">
          <stop stopColor="#254672" stopOpacity=".46" />
          <stop offset="1" stopColor="#4269a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="leg-fur">
          <stop stopColor="#804423" />
          <stop offset=".6" stopColor="#dc914f" />
          <stop offset="1" stopColor="#f4ba78" />
        </linearGradient>
        <linearGradient id="boot-leather" x2=".3" y2="1">
          <stop stopColor="#24151a" />
          <stop offset=".65" stopColor="#663932" />
          <stop offset="1" stopColor="#321c20" />
        </linearGradient>
        <g id="hoof">
          <rect x="-7" width="14" height="35" rx="7" fill="url(#leg-fur)" />
          <rect
            x="-7"
            y="26"
            width="16"
            height="11"
            rx="5"
            fill="url(#boot-leather)"
          />
        </g>
        <g id="boot">
          <rect x="-10" width="20" height="28" rx="9" fill="#ae1420" />
          <path
            d="M-10 15H10V22Q25 22 21 34Q19 38 -6 37Q-11 37 -10 30Z"
            fill="url(#boot-leather)"
          />
          <rect x="-11" y="14" width="23" height="8" rx="4" fill="#ffe4c7" />
        </g>
      </defs>
      <ellipse cx="57" cy="142" rx="58" ry="10" fill="url(#trail-shadow)" />
      <ellipse cx="231" cy="142" rx="49" ry="10" fill="url(#trail-shadow)" />
      <g className="deer-run">
        <g transform="translate(41 102)">
          <use href="#hoof" className="stride far" />
        </g>
        <g transform="translate(82 102)">
          <use href="#hoof" className="stride" />
        </g>
        <g transform="translate(30 104)">
          <use href="#hoof" className="stride" />
        </g>
        <g transform="translate(72 104)">
          <use href="#hoof" className="stride far" />
        </g>
        <svg width="117" height="125" overflow="hidden">
          <image href={artwork} width="248" height="124" />
        </svg>
      </g>
      <path
        d="M94 92 Q136 115 177 75"
        fill="none"
        stroke="#a84320"
        strokeWidth="3"
      />
      <path
        d="M94 91 Q136 114 177 74"
        fill="none"
        stroke="#ffc15e"
        strokeWidth="1"
      />
      <g className="santa-run">
        <g transform="translate(244 104)">
          <use href="#boot" className="stride far" />
        </g>
        <g transform="translate(219 104)">
          <use href="#boot" className="stride" />
        </g>
        <svg x="165" width="135" height="125" overflow="hidden">
          <image href={artwork} x="-117" width="248" height="124" />
        </svg>
      </g>
    </svg>
  );
}
