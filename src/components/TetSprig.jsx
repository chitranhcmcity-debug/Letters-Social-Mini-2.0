export default function TetSprig() {
  return (
    <svg className="tet-sprig" viewBox="0 0 128 62" aria-hidden="true">
      <g fill="none" stroke="#874124" strokeLinecap="round">
        <path d="M124 7Q98 24 63 20T9 36" strokeWidth="3" />
        <path d="M105 16L81 6M68 21L46 8M50 20Q40 42 22 44" strokeWidth="2" />
      </g>
      <path fill="#789239" d="M28 26Q9 28 5 15Q22 13 28 26M72 21Q54 26 56 39Q70 36 72 21M96 17Q106 2 116 5Q108 17 96 17" />
      <g className="tet-envelope">
        <path d="M94 19V32" stroke="#d19124" strokeWidth="1.6" />
        <rect x="84" y="30" width="20" height="28" rx="3" fill="#b41420" stroke="#f6b73f" />
        <path d="M85 31H103V36Q94 45 85 36Z" fill="#f74021" stroke="#ffd774" />
        <path d="M94 40L100 46L94 52L88 46Z" fill="#ffd669" />
        <circle cx="94" cy="46" r="2" fill="#be2217" />
      </g>
      {[[14,34,.66],[29,42,.8],[42,21,1.1],[56,10,.64],[76,19,.92],[96,14,.6],[113,17,.81]].map(([x,y,s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s}) rotate(${x})`}>
          <use className="sprig-mai" href="#flower-mai" />
          <use className="sprig-dao" href="#flower-dao" />
        </g>
      ))}
    </svg>
  );
}
