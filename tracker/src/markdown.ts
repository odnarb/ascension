interface MarkdownSource {
  id: string;
  path: string;
}

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!,
  );

function normalizePath(value: string): string | null {
  const segments: string[] = [];
  for (const segment of value.replace(/\\/g, '/').split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      if (!segments.length) return null;
      segments.pop();
    } else {
      segments.push(segment);
    }
  }
  return segments.join('/');
}

/** Only catalogued repository documents can become links. */
function sourceLink(
  destination: string,
  sourcePath: string,
  sources: MarkdownSource[],
): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(destination.trim());
  } catch {
    return null;
  }
  if (
    [...decoded].some((character) => character.charCodeAt(0) <= 32) ||
    decoded.includes(':') ||
    decoded.startsWith('/') ||
    decoded.startsWith('\\')
  )
    return null;
  const documentPath = decoded.split(/[?#]/, 1)[0];
  const currentPath = normalizePath(sourcePath);
  if (!currentPath) return null;
  const directory = currentPath.slice(0, currentPath.lastIndexOf('/') + 1);
  const resolved = documentPath
    ? normalizePath(directory + documentPath)
    : currentPath;
  const source = sources.find(
    (candidate) => normalizePath(candidate.path) === resolved,
  );
  return source ? `#source/${encodeURIComponent(source.id)}` : null;
}

function inline(
  text: string,
  sourcePath: string,
  sources: MarkdownSource[],
  depth = 0,
): string {
  // A depth limit also makes deeply nested, user-written Markdown inexpensive.
  if (depth > 8) return escapeHtml(text);
  let output = '';
  let index = 0;
  while (index < text.length) {
    const rest = text.slice(index);
    if (
      rest[0] === '\\' &&
      rest.length > 1 &&
      /[\\`*_[\]{}()#+.!|>-]/.test(rest[1])
    ) {
      output += escapeHtml(rest[1]);
      index += 2;
      continue;
    }
    const code = rest.match(/^(`+)([\s\S]*?)\1(?!`)/);
    if (code) {
      output += `<code>${escapeHtml(code[2])}</code>`;
      index += code[0].length;
      continue;
    }
    const link = rest.match(/^(!?)\[([^\]\n]+)\]\(([^)\n]*)\)/);
    if (link) {
      const label = inline(link[2], sourcePath, sources, depth + 1);
      const href = link[1] ? null : sourceLink(link[3], sourcePath, sources);
      // Images and external links stay text: reading a source never contacts a server.
      output += href
        ? `<a href="${escapeHtml(href)}">${label}</a>`
        : `${label} (${escapeHtml(link[3])})`;
      index += link[0].length;
      continue;
    }
    const emphasis =
      rest.match(/^(\*\*|__)(?=\S)([\s\S]*?\S)\1/) ??
      rest.match(/^(\*|_)(?=\S)([^\n]*?\S)\1/);
    if (emphasis) {
      const tag = emphasis[1].length === 2 ? 'strong' : 'em';
      output += `<${tag}>${inline(emphasis[2], sourcePath, sources, depth + 1)}</${tag}>`;
      index += emphasis[0].length;
      continue;
    }
    output += escapeHtml(text[index]);
    index += 1;
  }
  return output;
}

function cells(line: string): string[] {
  const trimmed = line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '');
  const result: string[] = [];
  let current = '';
  let codeFence = '';
  for (let index = 0; index < trimmed.length; index += 1) {
    const character = trimmed[index];
    if (character === '\\' && index + 1 < trimmed.length) {
      current += character + trimmed[++index];
    } else if (character === '`') {
      let run = '`';
      while (trimmed[index + 1] === '`') run += trimmed[++index];
      if (!codeFence) codeFence = run;
      else if (codeFence === run) codeFence = '';
      current += run;
    } else if (character === '|' && !codeFence) {
      result.push(current.trim());
      current = '';
    } else current += character;
  }
  result.push(current.trim());
  return result;
}

const isTableRule = (line: string): boolean =>
  line.includes('|') && cells(line).every((cell) => /^:?-{3,}:?$/.test(cell));
const listItem = (line: string): RegExpMatchArray | null =>
  line.match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/);

/** A deliberately small Markdown subset, rendered without trusting embedded HTML. */
export function renderMarkdown(
  content: string,
  sourcePath: string,
  sources: Array<{ id: string; path: string }>,
): string {
  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  const renderInline = (value: string) => inline(value, sourcePath, sources);
  const output: string[] = [];
  let index = 0;
  const startsBlock = (at: number) =>
    /^(?:\s*$|#{1,6}\s|\s*```|\s*~~~|\s*>|\s*(?:-{3,}|\*{3,}|_{3,})\s*$)/.test(
      lines[at],
    ) ||
    Boolean(listItem(lines[at])) ||
    (at + 1 < lines.length && isTableRule(lines[at + 1]));

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      const code: string[] = [];
      index += 1;
      const closing = new RegExp(
        `^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`,
      );
      while (index < lines.length && !closing.test(lines[index]))
        code.push(lines[index++]);
      if (index < lines.length) index += 1;
      output.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+?)(?:\s+#+\s*)?$/);
    if (heading) {
      const level = Math.min(6, heading[1].length + 1);
      output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      output.push('<hr>');
      index += 1;
      continue;
    }
    if (index + 1 < lines.length && isTableRule(lines[index + 1])) {
      const header = cells(line);
      const rows: string[][] = [];
      index += 2;
      while (
        index < lines.length &&
        lines[index].trim() &&
        lines[index].includes('|')
      ) {
        rows.push(cells(lines[index++]));
      }
      const columnCount = Math.max(
        header.length,
        ...rows.map((row) => row.length),
      );
      const columns = Array.from(
        { length: columnCount },
        (_, column) => column,
      );
      output.push(
        '<div class="markdown-table" tabindex="0" role="region" aria-label="Scrollable source table"><table>' +
          '<thead><tr>' +
          columns
            .map(
              (column) =>
                `<th scope="col">${renderInline(header[column] ?? '')}</th>`,
            )
            .join('') +
          '</tr></thead>' +
          '<tbody>' +
          rows
            .map(
              (row) =>
                '<tr>' +
                columns
                  .map(
                    (column) => `<td>${renderInline(row[column] ?? '')}</td>`,
                  )
                  .join('') +
                '</tr>',
            )
            .join('') +
          '</tbody>' +
          '</table></div>',
      );
      continue;
    }
    const firstItem = listItem(line);
    if (firstItem) {
      const ordered = Boolean(firstItem[2]);
      const tag = ordered ? 'ol' : 'ul';
      const items: string[] = [];
      while (index < lines.length) {
        const item = listItem(lines[index]);
        if (!item || Boolean(item[2]) !== ordered) break;
        let body = item[3];
        index += 1;
        while (
          index < lines.length &&
          /^\s+\S/.test(lines[index]) &&
          !startsBlock(index)
        ) {
          body += ' ' + lines[index++].trim();
        }
        const task = body.match(/^\[([ xX])\]\s*(.*)$/);
        const itemContent = task
          ? `<span class="markdown-check" aria-label="${task[1] === ' ' ? 'Not complete' : 'Complete'}">${task[1] === ' ' ? '☐' : '☑'}</span> ${renderInline(task[2])}`
          : renderInline(body);
        items.push(`<li>${itemContent}</li>`);
      }
      // Nested markers remain readable as list items; no acceptance box is interactive.
      output.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index]))
        quote.push(lines[index++].replace(/^\s*>\s?/, ''));
      output.push(
        `<blockquote><p>${renderInline(quote.join('\n'))}</p></blockquote>`,
      );
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && !startsBlock(index))
      paragraph.push(lines[index++]);
    output.push(`<p>${renderInline(paragraph.join('\n'))}</p>`);
  }
  return output.join('\n');
}
