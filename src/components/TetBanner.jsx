import { TetScrolls } from "./TetGarden";

export default function TetBanner({ login = false }) {
  return (
    <>
    <div className="tet-banner">
      <svg viewBox="0 0 130 110" aria-hidden="true">
        <defs>
          <g id="lantern" stroke="#ffda78" strokeWidth="1.5">
            <path d="M0 0V80m-2-12v10m4-10v10" />
            <ellipse cy="40" rx="26" ry="22" fill="#e52824" />
            <ellipse cy="40" rx="17" ry="22" fill="#ff4930" />
            <ellipse cy="40" rx="7" ry="22" fill="#ff7035" />
            <path d="M-10 18H10M-10 62H10" strokeWidth="5" />
          </g>
        </defs>
        <use href="#lantern" transform="translate(35 16) scale(1.12)" />
        <path d="M35 0V17" stroke="#ffda78" />
        <use href="#lantern" transform="translate(87 -6) scale(.8)" />
        <path fill="#ffdc7c" d="M87 72l2 8 6 2-6 2-2 8-2-8-6-2 6-2z" />
      </svg>
      {login ? (
        <div><small>Chúc mừng năm mới</small><h1>Letters Social Mini</h1></div>
      ) : (
        <div><small>Xuân Đinh Mùi · 2027</small><strong>Chúc mừng năm mới</strong></div>
      )}
      <svg viewBox="0 0 130 110" aria-hidden="true">
        <defs>
          <g id="mai">
            {[0,72,144,216,288].map(angle => (
              <ellipse key={angle} transform={`rotate(${angle})`} cy="-9" rx="7" ry="9" fill="#ffda52" stroke="#fff395" />
            ))}
            <circle r="5" fill="#f68b17" />
            <circle r="3" fill="none" stroke="#fff7af" strokeDasharray="1 2" />
          </g>
        </defs>
        <path d="M138 2Q107 44 58 49L15 82M92 40L65 18M105 31L99 80L77 102" fill="none" stroke="#662120" strokeWidth="4" />
        <path fill="#99b450" d="M52 54Q35 29 18 42Q28 56 52 54M99 78Q129 76 125 51Q104 54 99 78" />
        <use href="#mai" transform="translate(61 18) scale(.7)" />
        <use href="#mai" transform="translate(102 30) scale(1.2)" />
        <use href="#mai" transform="translate(54 54)" />
        <use href="#mai" transform="translate(22 78) scale(.6)" />
        <use href="#mai" transform="translate(91 87) scale(.86)" />
      </svg>
    </div>
    <TetScrolls />
    </>
  );
}
