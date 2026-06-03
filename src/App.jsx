import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { tarotCards } from "./data/tarotCards.js";
import TarotTable from "./components/TarotTable.jsx";
import TarotCard from "./components/TarotCard.jsx";
import GestureCamera from "./components/GestureCamera.jsx";
import ReadingPanel from "./components/ReadingPanel.jsx";
import ReflectionEnvelope from "./components/ReflectionEnvelope.jsx";
import MemoryArchive from "./components/MemoryArchive.jsx";
import WellnessChart from "./components/WellnessChart.jsx";
import SideNav from "./components/SideNav.jsx";
import CrystalOrb from "./components/CrystalOrb.jsx";

const STORAGE_KEY = "gentle-tarot-reflections";

const states = {
  LANDING: "landing",
  DRAWING: "drawing",
  RESULT: "result",
  ARCHIVE: "archive"
};

const ritualSteps = {
  WAITING: "waiting",
  SHUFFLING: "shuffling",
  DRAWING: "drawing",
  READY: "ready"
};

const spreadPositions = [
  { key: "emotion", title: "第一张", label: "我现在的情绪" },
  { key: "reason", title: "第二张", label: "为什么会这样" },
  { key: "ignored", title: "第三张", label: "我忽略了什么" },
  { key: "care", title: "第四张", label: "我该如何照顾自己" }
];

function randomValue() {
  if (globalThis.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    globalThis.crypto.getRandomValues(values);
    return values[0] / 4294967296;
  }
  return Math.random();
}

function shuffleCards(cards) {
  const deck = [...cards];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(randomValue() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

function readSavedReflections() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveSavedReflections(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export default function App() {
  const [pageState, setPageState] = useState(states.LANDING);
  const [question, setQuestion] = useState("");
  const [ritualStep, setRitualStep] = useState(ritualSteps.WAITING);
  const [shuffleProgress, setShuffleProgress] = useState(0);
  const [drawnCards, setDrawnCards] = useState([]);
  const [readingDeck, setReadingDeck] = useState(() => shuffleCards(tarotCards));
  const [handDetected, setHandDetected] = useState(false);
  const [cameraMessage, setCameraMessage] = useState("");
  const [gestureLabel, setGestureLabel] = useState("");
  const [reflections, setReflections] = useState([]);

  useEffect(() => {
    setReflections(readSavedReflections());
  }, []);

  useEffect(() => {
    document.body.classList.toggle("can-scroll", pageState === states.LANDING || pageState === states.ARCHIVE || pageState === states.RESULT);
  }, [pageState]);

  const nextSpreadPosition = spreadPositions[drawnCards.length];
  const canDraw = ritualStep === ritualSteps.DRAWING || ritualStep === ritualSteps.READY;

  const deckCard = useMemo(() => {
    const offset = (drawnCards.length + Math.floor(shuffleProgress / 25)) % readingDeck.length;
    return readingDeck[offset];
  }, [drawnCards.length, readingDeck, shuffleProgress]);

  const completeShuffle = useCallback(() => {
    setRitualStep(ritualSteps.DRAWING);
    setShuffleProgress(100);
    setGestureLabel("洗牌完成，请向前推出手掌抽牌");
  }, []);

  const handleShuffleCircle = useCallback(() => {
    setRitualStep((current) => current === ritualSteps.WAITING ? ritualSteps.SHUFFLING : current);
    setShuffleProgress((current) => {
      const next = Math.min(100, current + 34);
      if (next >= 100) completeShuffle();
      return next;
    });
    setGestureLabel("正在顺时针洗牌");
  }, [completeShuffle]);

  const drawNextCard = useCallback(() => {
    setDrawnCards((current) => {
      if (current.length >= spreadPositions.length) return current;
      const position = spreadPositions[current.length];
      const nextCard = readingDeck[current.length % readingDeck.length];
      const nextCards = [...current, { ...position, card: nextCard }];
      setRitualStep(nextCards.length === spreadPositions.length ? ritualSteps.READY : ritualSteps.DRAWING);
      setGestureLabel(nextCards.length === spreadPositions.length ? "四张牌已经抽齐，双击前推查看报告" : `已抽出：${position.label}`);
      return nextCards;
    });
  }, [readingDeck]);

  const revealReading = useCallback(() => {
    if (drawnCards.length < spreadPositions.length) {
      setGestureLabel("请先抽齐四张牌");
      return;
    }
    setGestureLabel("牌阵已翻开");
    setPageState(states.RESULT);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [drawnCards.length]);

  const handleForwardTap = useCallback(() => {
    if (canDraw && drawnCards.length < spreadPositions.length) {
      drawNextCard();
    }
  }, [canDraw, drawNextCard, drawnCards.length]);

  function startReading() {
    setCameraMessage("");
    setGestureLabel("");
    setRitualStep(ritualSteps.WAITING);
    setShuffleProgress(0);
    setDrawnCards([]);
    setReadingDeck(shuffleCards(tarotCards));
    setPageState(states.DRAWING);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetReading() {
    setPageState(states.LANDING);
    setQuestion("");
    setRitualStep(ritualSteps.WAITING);
    setShuffleProgress(0);
    setDrawnCards([]);
    setReadingDeck(shuffleCards(tarotCards));
    setHandDetected(false);
    setGestureLabel("");
    setCameraMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveReflection(message) {
    const entry = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.round(randomValue() * 1_000_000)}`,
      date: new Date().toISOString(),
      question: question.trim() || "今天只是想安静地听听自己",
      message: message.trim(),
      cards: drawnCards.map((item) => ({ label: item.label, name: item.card.name, keywords: item.card.keywords }))
    };
    const nextEntries = [entry, ...reflections];
    setReflections(nextEntries);
    saveSavedReflections(nextEntries);
  }

  function goArchive() {
    setPageState(states.ARCHIVE);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToMemory() {
    if (pageState !== states.LANDING) {
      setPageState(states.LANDING);
      setTimeout(() => document.getElementById("memory-vault")?.scrollIntoView({ behavior: "smooth" }), 80);
      return;
    }
    document.getElementById("memory-vault")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <TarotTable scene={pageState}>
      <SideNav
        onHome={resetReading}
        onStart={startReading}
        onMemory={scrollToMemory}
        onArchive={goArchive}
        onChart={() => {
          setPageState(states.LANDING);
          setTimeout(() => document.getElementById("weekly-index")?.scrollIntoView({ behavior: "smooth" }), 80);
        }}
      />
      <main className="app-shell">
        <AnimatePresence mode="wait">
          {pageState === states.LANDING && (
            <motion.div
              key="landing"
              className="scroll-story"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <section className="landing-view">
                <div className="deck-stage" aria-hidden="true">
                  {[4, 3, 2, 1, 0].map((card) => (
                    <motion.div
                      className="deck-shadow-card"
                      key={card}
                      style={{ rotate: `${(card - 2) * 4}deg`, y: card * -3 }}
                      animate={{ y: [card * -3, card * -3 - 5, card * -3] }}
                      transition={{ duration: 3 + card * 0.25, repeat: Infinity, ease: "easeInOut" }}
                    />
                  ))}
                </div>
                <motion.div className="landing-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                  <p className="eyebrow">Velvet Tarot Room</p>
                  <h1>今天的情绪，想问塔罗什么呢？</h1>
                  <p>不用说出口，把问题放在心里也可以。</p>
                </motion.div>
                <div className="question-form">
                  <input
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="写下你的问题，或者什么都不写"
                    aria-label="写下你的问题"
                  />
                  <button onClick={startReading}>打开摄像头，开始抽牌</button>
                </div>
              </section>

              <section className="memory-vault-section" id="memory-vault">
                <div className="section-copy">
                  <p className="eyebrow">Crystal Memory</p>
                  <h1 className="memory-title">
                    <span>过去的自己，请向前走吧！</span>
                    <span>你看，今天的自己也没有那么糟糕</span>
                  </h1>
                  <p>每一次写给自己的话，都会卷起、散成微光，最后变成一颗星星住进水晶球里。</p>
                  <button onClick={goArchive}>打开往日心情</button>
                </div>
                <CrystalOrb reflections={reflections} onOpen={goArchive} />
              </section>

              <section className="weekly-section" id="weekly-index">
                <WellnessChart reflections={reflections} />
              </section>
            </motion.div>
          )}

          {pageState === states.DRAWING && (
            <motion.section
              key="drawing"
              className="drawing-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.45 }}
            >
              <div className="ritual-board">
                <div className={`shuffle-ring ${ritualStep === ritualSteps.SHUFFLING ? "is-shuffling" : ""}`}>
                  <div className="shuffle-progress" style={{ "--progress": `${shuffleProgress}%` }} />
                  <TarotCard key={`${deckCard.id}-${drawnCards.length}`} card={deckCard} variant="active ritual-deck" />
                </div>
                <div className="spread-grid">
                  {spreadPositions.map((position, index) => {
                    const drawn = drawnCards[index];
                    return (
                      <motion.div
                        className={`spread-slot ${drawn ? "is-filled" : ""} ${index === drawnCards.length ? "is-next" : ""}`}
                        key={position.key}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                      >
                        <div className="slot-copy">
                          <span>{position.title}</span>
                          <strong>{position.label}</strong>
                        </div>
                        {drawn ? (
                          <TarotCard card={drawn.card} variant="mini-spread" />
                        ) : (
                          <div className="empty-card">☾</div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
              <div className="drawing-hints">
                <p>
                  {ritualStep === ritualSteps.WAITING && "张开手掌，顺时针画圈开始洗牌"}
                  {ritualStep === ritualSteps.SHUFFLING && "继续顺时针画圈，让牌慢慢被洗开"}
                  {ritualStep === ritualSteps.DRAWING && `向前推出手掌，抽出「${nextSpreadPosition?.label ?? "下一张牌"}」`}
                  {ritualStep === ritualSteps.READY && "四张牌已经抽齐，双击向前推开情绪诊断报告"}
                </p>
                <span className={handDetected ? "status-pill is-ready" : "status-pill"}>
                  {handDetected ? "已检测到手掌" : "等待手掌进入画面"}
                </span>
                <span className="status-pill">{drawnCards.length} / {spreadPositions.length} 张已抽出</span>
                {gestureLabel && <span className="status-pill gesture-pill">{gestureLabel}</span>}
                {cameraMessage && <span className="status-note">{cameraMessage}</span>}
              </div>
              <div className="manual-actions">
                {ritualStep !== ritualSteps.DRAWING && ritualStep !== ritualSteps.READY && (
                  <button className="manual-button" onClick={completeShuffle}>手动完成洗牌</button>
                )}
                {drawnCards.length < spreadPositions.length && (
                  <button className="manual-button" onClick={drawNextCard} disabled={!canDraw}>手动抽一张</button>
                )}
                {drawnCards.length === spreadPositions.length && (
                  <button className="manual-button" onClick={revealReading}>查看情绪诊断报告</button>
                )}
              </div>
              <GestureCamera
                active={pageState === states.DRAWING}
                canDraw={canDraw}
                canReveal={drawnCards.length === spreadPositions.length}
                onShuffleCircle={handleShuffleCircle}
                onForwardTap={handleForwardTap}
                onDoubleForwardTap={revealReading}
                onHandDetected={setHandDetected}
                onMessage={setCameraMessage}
              />
            </motion.section>
          )}

          {pageState === states.RESULT && (
            <motion.section
              key="result"
              className="result-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="result-spread">
                {drawnCards.map((item, index) => (
                  <motion.div
                    className="result-spread-card"
                    key={item.key}
                    initial={{ opacity: 0, y: 28, rotate: -3 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ delay: index * 0.12 }}
                  >
                    <span>{item.label}</span>
                    <TarotCard card={item.card} variant="revealed mini-result" revealed />
                  </motion.div>
                ))}
              </div>
              <ReadingPanel cards={drawnCards} question={question} onReset={resetReading} />
              <ReflectionEnvelope
                question={question}
                cards={drawnCards}
                onSave={saveReflection}
                savedCount={reflections.length}
              />
            </motion.section>
          )}

          {pageState === states.ARCHIVE && (
            <motion.section
              key="archive"
              className="archive-view"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45 }}
            >
              <MemoryArchive reflections={reflections} onBack={resetReading} />
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </TarotTable>
  );
}
