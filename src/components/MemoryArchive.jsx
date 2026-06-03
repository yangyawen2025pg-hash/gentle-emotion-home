function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export default function MemoryArchive({ reflections, onBack }) {
  return (
    <div className="archive-panel">
      <div className="archive-header">
        <div>
          <p className="eyebrow">Letters from past me</p>
          <h1>往日心情</h1>
          <p>这些信不是为了证明你一直很好，而是提醒你：那些不太好的时刻，也都被你一步一步走过来了。</p>
        </div>
        <button onClick={onBack}>回到占卜室</button>
      </div>

      {reflections.length === 0 ? (
        <div className="empty-archive">
          <h2>水晶球还是空的</h2>
          <p>完成一次占卜后，可以在右侧信封里给自己留下一句话。</p>
        </div>
      ) : (
        <div className="letter-grid">
          {reflections.map((entry) => (
            <article className="memory-letter" key={entry.id}>
              <time>{formatDate(entry.date)}</time>
              <p><strong>想问的问题：</strong>{entry.question}</p>
              <p><strong>想给自己说的话：</strong>{entry.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
