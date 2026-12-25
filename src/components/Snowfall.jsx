// Hạt lớn ở gần hơn nên rơi nhanh và rõ hơn.
const flakes = Array.from({ length: 72 }, () => {
  const depth = Math.random();
  return {
    left: Math.random() * 100 + "%",
    fontSize: 6 + depth * 10 + "px",
    opacity: 0.45 + depth * 0.5,
    animationDuration: 20 - depth * 10 + Math.random() * 2 + "s",
    animationDelay: -Math.random() * 22 + "s",
    "--drift": Math.random() * 100 - 50 + "px",
  };
});

export default function Snowfall() {
  return (
    <div aria-hidden="true">
      <div className="christmas-corners">
        {["left", "right"].map((side) => (
          <div className={"snow-player " + side} key={side}>
            <img src={import.meta.env.BASE_URL + "images/christmas.png"} alt="" />
            <div className="snow-flight">
              <div className="snowball" />
            </div>
            <div className="snow-splash" />
          </div>
        ))}
      </div>
      <div className="snowfall">
        {flakes.map((style, i) => (
          <span key={i} style={style}>
            ●
          </span>
        ))}
      </div>
    </div>
  );
}
