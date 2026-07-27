export default function TypingIndicator({ username }) {
  if (!username) return null;

  return (
    <div className="typing-indicator">
      <span className="typing-text">{username} is typing</span>
      <span className="typing-dots">
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="dot"></span>
      </span>
    </div>
  );
}
