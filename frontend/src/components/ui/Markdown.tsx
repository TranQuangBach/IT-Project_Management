// Hiển thị câu trả lời của AI (Gemini trả về markdown đơn giản: đoạn văn, gạch đầu dòng, **đậm**, bảng).
import type { ReactNode } from 'react';

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong> : part,
  );
}

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim().startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [, ...body] = rows; // bỏ dòng tiêu đề cho giống thiết kế
      out.push(
        <div key={out.length} className="my-4 overflow-x-auto rounded-lg bg-sage-50 px-3 py-2">
          <table className="w-full text-[11px]">
            <tbody>
              {(body.length ? body : rows).map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={`px-3 py-2.5 text-ink-soft ${ci === r.length - 1 ? 'text-right font-semibold text-ink' : ''}`}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        i++;
      }
      const L = ordered ? 'ol' : 'ul';
      out.push(
        <L key={out.length} className={`my-2 space-y-1.5 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}>
          {items.map((t, k) => <li key={k}>{inline(t)}</li>)}
        </L>,
      );
      continue;
    }
    if (line.trim()) out.push(<p key={out.length} className="my-1.5">{inline(line.replace(/^#+\s*/, ''))}</p>);
    i++;
  }
  return <div className="text-[12px] leading-relaxed text-ink-soft">{out}</div>;
}
