import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-light';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import diff from 'react-syntax-highlighter/dist/esm/languages/prism/diff';
import docker from 'react-syntax-highlighter/dist/esm/languages/prism/docker';
import hcl from 'react-syntax-highlighter/dist/esm/languages/prism/hcl';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import { HighlightLanguage } from './languages';

const grammars: Record<HighlightLanguage, unknown> = {
  bash,
  css,
  diff,
  docker,
  hcl,
  json,
  markdown,
  markup,
  python,
  sql,
  tsx,
  yaml,
};
Object.entries(grammars).forEach(([name, grammar]) =>
  SyntaxHighlighter.registerLanguage(name, grammar),
);

/** Loaded on demand: the page shows plain code until this chunk arrives. */
export default function Highlighter({
  code,
  language,
}: {
  code: string;
  language: HighlightLanguage;
}) {
  return (
    <SyntaxHighlighter
      language={language}
      useInlineStyles={false}
      PreTag="span"
      CodeTag="span"
      className="code-tokens"
    >
      {code}
    </SyntaxHighlighter>
  );
}
