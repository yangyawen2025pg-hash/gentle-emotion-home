import { motion } from "framer-motion";

export default function ReadingPanel({ cards, question, onReset }) {
  const [emotion, reason, ignored, care] = cards;
  const sections = [
    [
      "你现在的情绪",
      `「${emotion.card.name}」像一片柔软的月光，照见你此刻的心。关键词是：${emotion.card.keywords.join("、")}。${emotion.card.emotionReading}`
    ],
    [
      "为什么会这样",
      `「${reason.card.name}」提示你，这份低落可能和过度独自消化、太久没有被安静理解有关。${reason.card.meaning}`
    ],
    [
      "你忽略了什么",
      `「${ignored.card.name}」提醒你，心里其实已经有一些细微答案。你忽略的也许不是道理，而是自己真实的需要。${ignored.card.emotionReading}`
    ],
    [
      "你该如何照顾自己",
      `「${care.card.name}」把建议放得很轻：${care.card.advice} 这不是命运的判决，只是一份陪你慢慢恢复的情绪地图。`
    ]
  ];

  return (
    <motion.article
      className="reading-panel"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.55 }}
    >
      <p className="eyebrow">Emotional Healing Spread</p>
      <h1>情绪诊断报告</h1>
      {question && <p className="question-echo">你放在心里的问题：{question}</p>}
      <div className="reading-sections">
        {sections.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      <button onClick={onReset}>重新抽一张牌</button>
    </motion.article>
  );
}
