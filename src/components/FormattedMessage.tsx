import type { ReactNode } from 'react';

interface FormattedMessageProps {
  text: string;
  inverted?: boolean;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInline(line: string, inverted: boolean): ReactNode[] {
  // Safely tokenize **bold** and bare https:// links without any raw HTML injection
  const pattern = /(\*\*[^*]+\*\*|https?:\/\/[^\s,)]+)/g;
  const parts = line.split(pattern);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('https://') || part.startsWith('http://')) {
      const cleaned = part.replace(/[.;:!?]+$/, '');
      const trailing = part.slice(cleaned.length);
      if (isSafeHttpUrl(cleaned)) {
        return (
          <span key={idx}>
            <a
              href={cleaned}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 break-all ${
                inverted ? 'text-sky-200 hover:text-white' : 'text-[#0E85B5] hover:text-[#0B2240]'
              }`}
            >
              {cleaned}
            </a>
            {trailing}
          </span>
        );
      }
    }
    return part;
  });
}

export function FormattedMessage({ text, inverted = false }: FormattedMessageProps) {
  const blocks = text.split(/\n{2,}/);

  return (
    <div className="space-y-2.5 leading-relaxed">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trimEnd())
          .filter((l) => l.trim().length > 0);

        const isList =
          lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l.trim()));

        if (isList) {
          return (
            <ul key={bIdx} className="space-y-1.5 pl-4 list-disc">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="pl-0.5">
                  {renderInline(line.trim().replace(/^[-*•]\s+/, ''), inverted)}
                </li>
              ))}
            </ul>
          );
        }

        // Mixed paragraph + bullet lines within a block
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex gap-2 pl-1">
                    <span aria-hidden="true" className="select-none">
                      •
                    </span>
                    <span>{renderInline(trimmed.replace(/^[-*•]\s+/, ''), inverted)}</span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInline(trimmed, inverted)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
