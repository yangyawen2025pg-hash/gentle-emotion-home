const softWords = ["希望", "可以", "慢慢", "谢谢", "好了", "喜欢", "安心", "温柔", "轻松", "明亮"];
const heavyWords = ["难过", "焦虑", "害怕", "糟", "累", "崩溃", "孤独", "失眠", "委屈", "讨厌"];

function weekKey(date) {
  const value = new Date(date);
  const firstDay = new Date(value.getFullYear(), 0, 1);
  const dayOffset = Math.floor((value - firstDay) / 86400000);
  return `${value.getFullYear()} 第 ${Math.ceil((dayOffset + firstDay.getDay() + 1) / 7)} 周`;
}

function scoreEntry(entry) {
  const text = `${entry.question} ${entry.message}`;
  const soft = softWords.reduce((count, word) => count + (text.includes(word) ? 1 : 0), 0);
  const heavy = heavyWords.reduce((count, word) => count + (text.includes(word) ? 1 : 0), 0);
  const lengthCare = Math.min(12, Math.floor(entry.message.length / 12));
  return Math.max(30, Math.min(96, 66 + soft * 5 - heavy * 4 + lengthCare));
}

function buildWeeks(reflections) {
  const groups = reflections.reduce((acc, entry) => {
    const key = weekKey(entry.date);
    acc[key] = acc[key] || [];
    acc[key].push(scoreEntry(entry));
    return acc;
  }, {});

  return Object.entries(groups).map(([label, values]) => ({
    label,
    score: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
    count: values.length
  })).slice(0, 8).reverse();
}

export default function WellnessChart({ reflections }) {
  const weeks = buildWeeks(reflections);

  return (
    <div className="wellness-card">
      <div className="section-copy">
        <p className="eyebrow">Weekly mood index</p>
        <h1>本周心情健康指数</h1>
        <p>指数会根据你写下的话、情绪词和记录频率做一个温柔估算。它不是诊断，只是帮助你看见自己正在变化。</p>
      </div>

      {weeks.length === 0 ? (
        <div className="chart-empty">写下第一封信后，这里会开始亮起。</div>
      ) : (
        <div className="mood-chart">
          {weeks.map((week) => (
            <div className="mood-bar" key={week.label}>
              <span>{week.score}</span>
              <i style={{ height: `${week.score}%` }} />
              <strong>{week.label}</strong>
              <em>{week.count} 封信</em>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
