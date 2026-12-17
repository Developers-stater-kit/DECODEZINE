import React from 'react';

export interface LineItem {
  text: string;
  italicWord?: string;
}

interface LinesProps {
  lines: Array<string | LineItem>;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  reveal?: boolean;
}

function renderLineContent(line: string | LineItem) {
  if (typeof line === 'string') return line;
  if (!line.italicWord) return line.text;

  const index = line.text.indexOf(line.italicWord);
  if (index === -1) return line.text;

  const before = line.text.slice(0, index);
  const after = line.text.slice(index + line.italicWord.length);

  return (
    <>
      {before}
      <em className="italic font-normal text-accent">{line.italicWord}</em>
      {after}
    </>
  );
}

export function Lines({
  lines,
  as: Tag = 'h2',
  className = '',
  reveal = true,
}: LinesProps) {
  return (
    <Tag
      data-reveal={reveal ? 'lines' : undefined}
      className={`font-display-tight ${className}`.trim()}
    >
      {lines.map((line, idx) => (
        <span key={idx} className="line-mask">
          <span>{renderLineContent(line)}</span>
        </span>
      ))}
    </Tag>
  );
}
