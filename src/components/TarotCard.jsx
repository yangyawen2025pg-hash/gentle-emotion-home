import { motion } from "framer-motion";

export default function TarotCard({ card, revealed = false, variant = "active" }) {
  const classes = `tarot-card ${variant}`;
  // The result screen flips the selected card to reveal its symbolic front.

  return (
    <motion.div
      className={classes}
      layout
      initial={{ opacity: 0, x: variant.includes("left") ? -80 : variant.includes("right") ? 80 : 0, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, scale: variant.includes("side") ? 0.78 : 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 170, damping: 22 }}
    >
      <motion.div
        className="tarot-card-inner"
        animate={{ rotateY: revealed ? 180 : 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="tarot-card-face tarot-card-back">
          <div className="card-ornament top">✦</div>
          <div className="card-back-sigil">☾</div>
          <div className="card-back-lines" />
          <div className="card-ornament bottom">✦</div>
        </div>
        <div className="tarot-card-face tarot-card-front" style={{ background: card.image.gradient }}>
          <div className="front-glow" />
          <span className="front-symbol">{card.image.symbol}</span>
          <h2>{card.name}</h2>
          <p>{card.keywords.join(" · ")}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
