import { useState } from "react";

export default function CrystalOrb({ reflections, onOpen }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const visibleStars = reflections.slice(0, 18);

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  }

  function resetTilt() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <button
      className="crystal-orb"
      onClick={onOpen}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={{ "--tilt-x": tilt.x, "--tilt-y": tilt.y }}
      aria-label="打开往日心情页面"
    >
      <span className="orb-aura" />
      <span className="orb-ring ring-one" />
      <span className="orb-ring ring-two" />
      <span className="orb-glass">
        <span className="orb-fog fog-one" />
        <span className="orb-fog fog-two" />
        <span className="orb-horizon" />
        {visibleStars.map((entry, index) => (
          <i key={entry.id} style={{ "--star": index }} />
        ))}
        {visibleStars.length === 0 && <em>✦</em>}
      </span>
      <span className="orb-base" />
      <span className="orb-plaque">记忆星星</span>
      <strong>{reflections.length}</strong>
    </button>
  );
}
