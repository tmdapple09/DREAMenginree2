export { parseCode } from '@/engins/codeengin-ui/core/parser';


export interface ParseError {
  line: number;
  col: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface ParsedSymbol {
  kind: 'function' | 'class' | 'variable' | 'import' | 'export' | 'type';
  name: string;
  line: number;
}

export interface ParseResult {
  
  ast: null;
  errors: ParseError[];
  warnings: ParseError[];
  symbols: ParsedSymbol[];
  
  language: string;
  
  lineCount: number;
  
  structurallyValid: boolean;
}

const LANG_ALIASES: Record<string, string> = {
  ts: 'typescript', tsx: 'typescript',
  js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
  py: 'python', python3: 'python',
  rs: 'rust',
  go: 'go', golang: 'go',
  rb: 'ruby',
  java: 'java',
  cs: 'csharp', 'c#': 'csharp',
  cpp: 'cpp', 'c++': 'cpp', cc: 'cpp',
  c: 'c',
  sh: 'bash', bash: 'bash', zsh: 'bash',
  sql: 'sql',
  json: 'json',
  md: 'markdown', markdown: 'markdown',
  html: 'html',
  css: 'css',
  scss: 'scss',
  yaml: 'yaml', yml: 'yaml',
  toml: 'toml',
};

function normaliseLanguage(raw: string): string {
  const lower = raw.toLowerCase().trim();
  return LANG_ALIASES[lower] ?? lower;
}





function checkBracketBalance(content: string, lang: string): ParseError[] {
  if (!['typescript','javascript','json','rust','go','cpp','c','java','csharp'].includes(lang)) {
    return [];
  }

  const errors: ParseError[] = [];
  const stack: Array<{ ch: string; line: number; col: number }> = [];
  const PAIRS: Record<string, string> = { '{': '}', '(': ')', '[': ']' };
  const CLOSE = new Set(['}', ')', ']']);
  let line = 1, col = 1;
  let inLineComment = false;
  let inBlockComment = false;
  let inStr: null | '"' | "'" | '`' = null;

  for (let i = 0; i < content.length; i++) {
    const ch  = content[i];
    const nxt = content[i + 1] ?? '';

    if (ch === '\n') { line++; col = 1; inLineComment = false; continue; }
    if (inLineComment)  { col++; continue; }
    if (inBlockComment) {
      if (ch === '*' && nxt === '/') { i++; col += 2; inBlockComment = false; continue; }
      col++; continue;
    }
    if (inStr) {
      if (ch === '\\') { i++; col += 2; continue; }
      if (ch === inStr) inStr = null;
      col++; continue;
    }

    if (ch === '/' && nxt === '/') { inLineComment  = true;  col += 2; i++; continue; }
    if (ch === '/' && nxt === '*') { inBlockComment = true;  col += 2; i++; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch as '"' | "'" | '`'; col++; continue; }

    if (ch in PAIRS) {
      stack.push({ ch, line, col });
    } else if (CLOSE.has(ch)) {
      const top = stack[stack.length - 1];
      if (!top) {
        errors.push({ line, col, message: `Unexpected '${ch}'`, severity: 'error' });
      } else if (PAIRS[top.ch] !== ch) {
        errors.push({ line, col, message: `Expected '${PAIRS[top.ch]}' but found '${ch}'`, severity: 'error' });
        stack.pop();
      } else {
        stack.pop();
      }
    }
    col++;
  }

  for (const { ch, line: l, col: c } of stack) {
    errors.push({ line: l, col: c, message: `Unclosed '${ch}'`, severity: 'error' });
  }

  return errors;
}

function checkJSON(content: string): ParseError[] {
  try {
    JSON.parse(content);
    return [];
  } catch (e: unknown) {
    const msg: string = e instanceof Error ? e.message : 'Invalid JSON';
    const posMatch = msg.match(/line (\d+) column (\d+)/);
    if (posMatch) {
      return [{ line: Number(posMatch[1]), col: Number(posMatch[2]), message: msg, severity: 'error' }];
    }
    return [{ line: 1, col: 1, message: msg, severity: 'error' }];
  }
}


