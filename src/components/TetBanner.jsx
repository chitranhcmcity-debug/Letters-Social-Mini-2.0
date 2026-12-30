import artwork from "../../Tet2027/Tet.svg";
import { TetScrolls } from "./TetGarden";

export default function TetBanner({ login = false }) {
  return (
    <>
      <div className="tet-banner">
        <img
          src={artwork}
          width="900"
          height="144"
          alt="Xuân Đinh Mùi 2027 – Chúc mừng năm mới"
        />
      </div>
      <TetScrolls />
      {login && <h1 className="tet-brand">Letters Social Mini</h1>}
    </>
  );
}
