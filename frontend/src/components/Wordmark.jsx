// Denali wordmark lockup. Swap the text node for the official logo SVG when
// you have it — the mark + "DATA SOLUTIONS" tracking match the brand sheet.
export default function Wordmark({ onClick, sub = "DATA SOLUTIONS" }) {
  return (
    <div className="wordmark" onClick={onClick} role={onClick ? "button" : undefined}>
      <div className="wordmark-mark" />
      <div className="wordmark-text">
        <span className="wordmark-name">denali</span>
        {sub && <span className="wordmark-sub">{sub}</span>}
      </div>
    </div>
  );
}
