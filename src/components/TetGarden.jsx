const clusters = [
  [24, 98], [45, 79], [31, 52], [67, 61], [59, 26],
  [91, 42], [111, 20], [131, 61], [103, 81], [79, 105],
  [119, 115], [146, 91], [37, 132],
];

export function TetScrolls() {
  return (
    <div className="tet-scrolls">
      {["Chúc mừng năm mới", "Chúc thầy vạn sự như ý"].map(line => (
        <div className="tet-scroll" key={line}>
          {line.split(" ").map(word => <span key={word}>{word} </span>)}
        </div>
      ))}
    </div>
  );
}

function BlossomTree({ kind }) {
  const flower = "#flower-" + kind;
  const paint = name => `url(#${kind}-${name})`;
  return (
    <div className={"tet-edge " + kind}>
      <svg className="tet-tree" viewBox="0 0 170 220">
        <defs>
          <linearGradient id={kind + "-petal"} x2="0%" y2="100%">
            <stop stopColor="var(--rim)" />
            <stop offset=".55" stopColor="currentColor" />
            <stop offset="1" stopColor="var(--heart)" />
          </linearGradient>
          <linearGradient id={kind + "-bark"}>
            <stop stopColor="#472020" />
            <stop offset=".35" stopColor="#b56638" />
            <stop offset=".65" stopColor="#713723" />
            <stop offset="1" stopColor="#38161b" />
          </linearGradient>
          <linearGradient id={kind + "-glaze"}>
            {["#64091b","#df3022","#ff7341","#bb101c","#66071a"].map((color,i) =>
              <stop key={color} offset={[0,.2,.32,.65,1][i]} stopColor={color} />
            )}
          </linearGradient>
          <g id={flower.slice(1)}>
            {[0, 72, 144, 216, 288].map(angle => (
              <ellipse key={angle} transform={`rotate(${angle})`} cy="-5" rx="4.1" ry="5.3"
                fill={paint("petal")} stroke="var(--rim)" strokeWidth=".45" />
            ))}
            <circle r="4" fill="var(--heart)" />
            <circle r="2.8" fill="none" stroke="#fff7be" strokeWidth="1.6" strokeDasharray="1 1.9" />
          </g>
        </defs>
        <ellipse cx="69" cy="214" rx="56" ry="6" fill="#461320" opacity=".24" />
        <ellipse cx="69" cy="182" rx="46" ry="8" fill="#51321e" stroke="#ffc551" strokeWidth="3" />
        <g className="tet-back">
          {clusters.map(([x,y], i) => (
            <g key={x} transform={`translate(${x*.78+14} ${y*.84+17}) rotate(${i*31})`}>
              <path fill="#486426" d="M-21 6Q-13-19 0 0Q14-21 22-2Q8 5 0 0Q-7 12-21 6" />
              <use href={flower} transform="translate(-7 3) scale(.92)" />
              <use href={flower} transform="translate(9 -5) scale(.8)" />
            </g>
          ))}
        </g>
        <path fill={paint("bark")} d="M46 184Q90 168 56 128Q30 91 89 45Q46 97 72 125Q92 145 81 169L95 185Z" />
        <path d="M61 178Q86 160 61 126Q42 94 70 67" fill="none" stroke="#e39855" strokeWidth="2" />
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
        <g className="tet-front">
          {[[43,103],[73,69],[114,95],[100,120],[35,65]].map(([x,y]) =>
            <use key={x} href={flower} transform={`translate(${x} ${y}) rotate(${x}) scale(1.22)`} />
          )}
        </g>
        <path fill={paint("glaze")} stroke="#eca337" strokeWidth="2" d="M26 184Q69 194 112 184L100 212Q69 220 38 212Z" />
        <path fill={paint("glaze")} stroke="#ffda77" strokeWidth="2" d="M22 181Q69 193 116 181V188Q69 201 22 188Z" />
        <path fill="#ffdb73" d="M69 196l10 9-10 9-10-9zM38 202l16 2v2l-16-2zm46 2l16-2v2l-16 2z" />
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
      <TetScrolls />
      <BlossomTree kind="mai" />
      <BlossomTree kind="dao" />
    </div>
  );
}
