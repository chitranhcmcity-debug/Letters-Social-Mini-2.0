const clusters = [
  [24, 98], [45, 79], [31, 52], [67, 61], [59, 26],
  [91, 42], [111, 20], [131, 61], [103, 81], [79, 105],
  [119, 115], [146, 91], [37, 132],
];

function BlossomTree({ kind }) {
  const flower = "#flower-" + kind;
  return (
    <div className={"tet-edge " + kind}>
      <svg className="tet-tree" viewBox="0 0 170 220">
        <defs>
          <g id={flower.slice(1)}>
            {[0, 72, 144, 216, 288].map(angle => (
              <ellipse key={angle} transform={`rotate(${angle})`} cy="-5" rx="4.1" ry="5.3"
                fill="currentColor" stroke="var(--rim)" strokeWidth=".7" />
            ))}
            <circle r="4" fill="var(--heart)" />
            <circle r="2.8" fill="none" stroke="#fff7be" strokeWidth="1.6" strokeDasharray="1 1.9" />
          </g>
        </defs>
        <path fill="#633426" d="M46 184Q90 168 56 128Q30 91 89 45Q46 97 72 125Q92 145 81 169L95 185Z" />
        <g stroke="#713925" fill="none" strokeLinecap="round">
          <path strokeWidth="5" d="M73 149Q67 106 119 115L146 91M56 122Q17 108 31 52M54 91Q85 98 103 81L131 61M64 71Q91 58 111 20" />
          <path strokeWidth="3" d="M31 105L24 98M28 84L45 79M65 72L59 26M74 60L91 42M82 122L79 105M67 140L37 132M109 114L119 95" />
        </g>
        {clusters.map(([x,y], i) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${i * 47})`}>
            <path fill="#719338" d="M0 0Q4-17 21-15Q17-3 0 0" />
            <use href={flower} transform="translate(-12 6) scale(.72)" />
            <use href={flower} transform="translate(4 -12) scale(.57)" />
            <use href={flower} />
            <ellipse cx="13" cy="5" rx="3" ry="4" fill="var(--heart)" />
          </g>
        ))}
        <path fill="#a51622" stroke="#f3b342" strokeWidth="2" d="M27 184H110L99 214H38Z" />
        <rect x="22" y="177" width="93" height="10" rx="4" fill="#de3526" stroke="#ffd775" strokeWidth="2" />
        <path fill="#ffcb57" d="M68 190l11 10-11 10-11-10zM37 201h15v2H37zm47 0h17v2H84z" />
      </svg>
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} className="tet-flower" viewBox="-11 -11 22 22" style={{
          left: (7 + (i * 37) % 76) + "%",
          width: (9 + (i * 3) % 8) + "px",
          animationDuration: (10 + (i * 5) % 7) + "s",
          animationDelay: -(i * 2.39 + (kind === "dao" ? 4 : 0)) + "s",
        }}>
          <use href={flower} />
        </svg>
      ))}
    </div>
  );
}

export default function TetGarden() {
  return (
    <div className="tet-garden" aria-hidden="true">
      <BlossomTree kind="mai" />
      <BlossomTree kind="dao" />
    </div>
  );
}
