export type HighlightLanguage =
  | 'bash'
  | 'css'
  | 'diff'
  | 'docker'
  | 'hcl'
  | 'json'
  | 'markdown'
  | 'markup'
  | 'python'
  | 'sql'
  | 'tsx'
  | 'yaml';

// The TSX grammar also reads plain JavaScript, JSX and TypeScript.
const aliases: Record<string, HighlightLanguage> = {
  js: 'tsx',
  javascript: 'tsx',
  jsx: 'tsx',
  ts: 'tsx',
  typescript: 'tsx',
  tsx: 'tsx',
  html: 'markup',
  vue: 'markup',
  css: 'css',
  python: 'python',
  sql: 'sql',
  bash: 'bash',
  shell: 'bash',
  json: 'json',
  yaml: 'yaml',
  hcl: 'hcl',
  dockerfile: 'docker',
  diff: 'diff',
  markdown: 'markdown',
};

/** `undefined` for prose, logs and formats without a grammar, which stay in one color. */
export function highlightLanguage(language: string): HighlightLanguage | undefined {
  return aliases[language.toLowerCase()];
}
