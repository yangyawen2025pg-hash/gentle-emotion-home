export default function SideNav({ onHome, onStart, onMemory, onArchive, onChart }) {
  return (
    <nav className="side-nav" aria-label="功能导航">
      <button onClick={onHome} title="回到开屏"><b>🏠</b><span>开屏</span></button>
      <button onClick={onStart} title="开始占卜"><b>🔮</b><span>抽牌</span></button>
      <button onClick={onMemory} title="水晶球"><b>✨</b><span>水晶球</span></button>
      <button onClick={onArchive} title="往日心情"><b>💌</b><span>往日</span></button>
      <button onClick={onChart} title="周情绪指数"><b>📈</b><span>指数</span></button>
    </nav>
  );
}
