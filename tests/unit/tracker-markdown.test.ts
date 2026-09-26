import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../../tracker/src/markdown';

const sourcePath = 'docs/backlog/tickets/t012-trade.md';
const sources = [
  { id: 'ticket:T012', path: sourcePath },
  { id: 'epic:E03', path: 'docs/backlog/epics/e03-trading.md' },
  { id: 'doc:items', path: 'docs/items-and-equipment.md' },
];
const render = (text: string) => renderMarkdown(text, sourcePath, sources);

describe('tracker Markdown — unit, pure rendering without network or DOM', () => {
  it('escapes HTML, attributes and executable input while preserving readable text', () => {
    const result = render(
      '<script>alert("x")</script>\n<img src=x onerror="alert(1)">\nA & B < C; \'quoted\'',
    );
    expect(result).not.toMatch(/<(?:script|img)\b/i);
    expect(result).toContain(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
    expect(result).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    expect(result).toContain('A &amp; B &lt; C; &#39;quoted&#39;');
  });

  it('routes only allowlisted relative repository documents, including section links', () => {
    const result = render(
      '[Epic](../epics/e03-trading.md) [Items](../../items-and-equipment.md#trading) [Here](#acceptance-criteria)',
    );
    expect(result).toContain('<a href="#source/epic%3AE03">Epic</a>');
    expect(result).toContain('<a href="#source/doc%3Aitems">Items</a>');
    expect(result).toContain('<a href="#source/ticket%3AT012">Here</a>');
    expect(result).not.toContain('#trading');
  });

  it('renders external, unknown, malformed and image URLs as text without a request-capable element', () => {
    const result = render(
      '[Outside](https://example.com/a) [Script](javascript:alert) [Encoded](%6aavascript:alert) [File](file:///secret) [Missing](missing.md) [Invalid](%ZZ.md) ![Image](https://example.com/a.png)',
    );
    expect(result).not.toMatch(/<(?:a|img|iframe|script)\b/i);
    expect(result).toContain('Outside (https://example.com/a)');
    expect(result).toContain('Script (javascript:alert)');
    expect(result).toContain('Missing (missing.md)');
    expect(result).toContain('Image (https://example.com/a.png)');
  });

  it('cannot inject an attribute through a catalog ID and rejects root traversal', () => {
    const result = renderMarkdown(
      '[Valid](../epics/e03-trading.md) [Escape](../../../../outside.md)',
      sourcePath,
      [
        {
          id: '" onclick="alert(1)',
          path: 'docs/backlog/epics/e03-trading.md',
        },
        { id: 'outside', path: 'outside.md' },
      ],
    );
    expect(result).toContain('href="#source/%22%20onclick%3D%22alert(1)"');
    expect(result).not.toContain('href="#source/outside"');
    expect(result).not.toContain('" onclick="');
  });

  it('renders readable headings, emphasis, inline code and read-only acceptance criteria', () => {
    const result = render(
      '# Ticket\r\n\r\n**Status:** *Ready*; `a < b`\r\n\r\n- [x] Done\r\n- [ ] Pending\r\n  with continuation\r\n\r\n## Validation',
    );
    expect(result).toContain('<h2>Ticket</h2>');
    expect(result).toContain('<h3>Validation</h3>');
    expect(result).toContain(
      '<strong>Status:</strong> <em>Ready</em>; <code>a &lt; b</code>',
    );
    expect(result).toContain('aria-label="Complete">☑</span> Done');
    expect(result).toContain(
      'aria-label="Not complete">☐</span> Pending with continuation',
    );
    expect(result).not.toMatch(/<(?:input|button)\b/);
  });

  it('renders accessible tables, preserving escaped and code pipes and extra cells', () => {
    const result = render(
      '| ID | Description |\n| --- | :---: |\n| A | one \\| two |\n| B | `x|y` | Extra |',
    );
    expect(result).toContain(
      'tabindex="0" role="region" aria-label="Scrollable source table"',
    );
    expect(result).toContain('<th scope="col">Description</th>');
    expect(result).toContain('<td>one | two</td>');
    expect(result).toContain('<td><code>x|y</code></td><td>Extra</td>');
  });

  it('escapes fenced code and keeps an unclosed fence instead of losing its text', () => {
    const result = render(
      '```html\n<script>bad()</script>\n```\n\n~~~\n"unfinished" & <still here>',
    );
    expect(result).toContain(
      '<pre><code>&lt;script&gt;bad()&lt;/script&gt;</code></pre>',
    );
    expect(result).toContain(
      '<pre><code>&quot;unfinished&quot; &amp; &lt;still here&gt;</code></pre>',
    );
    expect(result).not.toContain('<script>');
  });

  it('keeps multiline paragraphs, quotations and unsupported syntax as readable text', () => {
    const result = render(
      'First line\nsecond line.\n\n> Quoted\n> continuation\n\n1. First\n2. Second\n\n[unfinished\n{{template}}',
    );
    expect(result).toContain('<p>First line\nsecond line.</p>');
    expect(result).toContain(
      '<blockquote><p>Quoted\ncontinuation</p></blockquote>',
    );
    expect(result).toContain('<ol><li>First</li><li>Second</li></ol>');
    expect(result).toContain('<p>[unfinished\n{{template}}</p>');
  });
});
