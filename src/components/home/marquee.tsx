export function MarqueeText({ text }: { text: string }) {
  return (
    <div className="py-6 bg-secondary border-y overflow-hidden">
      <div className="marquee-track animate-marquee">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="flex items-center gap-12 text-2xl md:text-3xl font-display tracking-wider whitespace-nowrap">
            {text} <span className="text-gold-500">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}