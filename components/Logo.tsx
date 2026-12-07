export function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span
      className={`select-none font-black tracking-tight text-ink ${className}`}
      style={{ fontFamily: "'Arial Black', 'Helvetica Neue', Arial, sans-serif" }}
      aria-label="MarkFlix"
    >
      Mark<span className="text-accent">Flix</span>
    </span>
  );
}
