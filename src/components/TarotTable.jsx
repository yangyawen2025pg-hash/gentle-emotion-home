export default function TarotTable({ children, scene = "landing" }) {
  return (
    <div className={`tarot-table scene-${scene}`}>
      {/* Decorative layers create the top-down velvet tarot-room scene without image assets. */}
      <div className="sun-motes" />
      <div className="velvet-texture" />
      <div className="candle candle-left"><span /></div>
      <div className="candle candle-right"><span /></div>
      <div className="crystal crystal-amethyst" />
      <div className="crystal crystal-rose" />
      <div className="astrology-chart">
        <div />
        <span>☉</span>
        <span>☽</span>
        <span>♃</span>
      </div>
      <div className="dry-flowers">
        <i /><i /><i /><i />
      </div>
      <div className="scattered-card card-a" />
      <div className="scattered-card card-b" />
      <div className="scattered-card card-c" />
      <div className="smoke smoke-one" />
      <div className="smoke smoke-two" />
      <div className="particles" />
      {children}
    </div>
  );
}
