import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function ReflectionEnvelope({ question, onSave, savedCount }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isRolling, setIsRolling] = useState(false);

  function submitLetter() {
    if (!message.trim()) return;
    setIsRolling(true);
    window.setTimeout(() => {
      onSave(message);
      setMessage("");
      setIsRolling(false);
      setIsOpen(false);
    }, 1500);
  }

  return (
    <>
      <button className="envelope-plugin" onClick={() => setIsOpen(true)} aria-label="打开说给自己听信纸">
        <span className="envelope-flap" />
        <span className="envelope-body">说给自己听</span>
        <i>{savedCount}</i>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="letter-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`letter-paper ${isRolling ? "is-rolling" : ""}`}
              initial={{ y: 40, rotate: -2, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
            >
              <button className="letter-close" onClick={() => setIsOpen(false)} aria-label="关闭信纸">×</button>
              <p className="eyebrow">A letter to myself</p>
              <h2>说给自己听</h2>
              <p className="letter-question">想问的问题：{question || "今天只是想安静地听听自己"}</p>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="把此时此刻的心情留在这里。可以很短，也可以很乱，它都会被好好收起来。"
              />
              <button className="letter-save" onClick={submitLetter} disabled={!message.trim() || isRolling}>
                写完了，变成一颗星星
              </button>
              {isRolling && (
                <div className="letter-stardust" aria-hidden="true">
                  {Array.from({ length: 18 }).map((_, index) => (
                    <i key={index} style={{ "--dust": index }} />
                  ))}
                  <b>✦</b>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
