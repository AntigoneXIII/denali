// Denali wordmark — the official logo asset (recolored to the brand token,
// transparent background) served from /public.
export default function Wordmark({ onClick, sub = "DATA SOLUTIONS", height = 26 }) {
  return (
    <div className={`wordmark ${onClick ? "is-link" : ""}`} onClick={onClick} role={onClick ? "button" : undefined}>
      <img src="/denali-logo.png" alt="Denali" className="wordmark-img" style={{ height }} />
      {sub && <span className="wordmark-sub2">{sub}</span>}
    </div>
  );
}
