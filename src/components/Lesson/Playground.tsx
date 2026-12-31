import { KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useDraft } from '../../lessons/drafts';
import { explainJsError, guardLoops, Observation, parseComparison } from '../../lessons/observe';
import { CodeEditor } from '../Code/CodeEditor';
import { Block } from './context';
import { CheckList, LabHead, PracticeHelp, ResetButton, usePractice } from './practice';

type Language = 'html' | 'css' | 'js';
type Code = Record<Language, string>;
interface LogLine {
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
  /** Line of the learner's script where an uncaught error happened. */
  line?: number;
  hint?: string;
}

const labels: Record<Language, string> = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
const reactLabels: Record<Language, string> = { html: 'HTML', css: 'CSS', js: 'React (JSX)' };

const escapeTag = (code: string, tag: string) =>
  code.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);
const toScript = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
const lineMark = '__LINHA_INICIAL__';
const maxLogs = 200;

function bridge(token: string, mode: 'preview' | 'check') {
  return `(function(){
var token=${toScript(token)},mode=${toScript(mode)};
function send(type,payload){var data={source:'trilha-playground',token:token,type:type};for(var k in payload)data[k]=payload[k];parent.postMessage(data,'*');}
window.__trilhaSend=send;
var turns=0,began=0,sent=0;
function nextTask(){setTimeout(function(){turns=0;began=0;sent=0;},0);}
window.__volta=function(){if(!turns++)nextTask();if(turns%1000)return;var now=Date.now();if(!began)began=now;if(turns>5000000||now-began>1500)throw new Error('Este laço não termina: foi interrompido depois de '+turns.toLocaleString('pt-BR')+' voltas. Confira a condição de parada.');};
function format(v){if(typeof v==='string')return v;if(v===null||v===undefined||typeof v==='number'||typeof v==='boolean'||typeof v==='function')return String(v);if(typeof Element!=='undefined'&&v instanceof Element)return '<'+v.tagName.toLowerCase()+'>';if(v instanceof Error)return v.name+': '+v.message;try{return JSON.stringify(v);}catch(e){return String(v);}}
window.__trilhaMostra=function(v){var t=typeof v==='string'?'"'+v+'"':String(format(v));return t.length>120?t.slice(0,117)+'…':t;};
window.__trilhaLogs=[];
if(mode==='check')window.addEventListener('error',function(){window.__trilhaFalhou=true;});
if(mode==='check'){['log','info','warn','error'].forEach(function(level){var original=console[level];console[level]=function(){window.__trilhaLogs.push(Array.prototype.slice.call(arguments).map(format).join(' '));original.apply(console,arguments);};});}
if(mode==='preview'){['log','info','warn','error'].forEach(function(level){var original=console[level];console[level]=function(){var args=Array.prototype.slice.call(arguments);if(!sent++)nextTask();if(sent<=${maxLogs})send('log',{level:level,text:args.map(format).join(' ')});else if(sent===${
    maxLogs + 1
  })send('log',{level:'warn',text:'Só as primeiras ${maxLogs} mensagens aparecem aqui.'});if(sent<=${maxLogs})original.apply(console,arguments);};});
window.addEventListener('error',function(e){send('log',{level:'error',failure:true,line:(e.lineno||0)-${lineMark},text:(e.message||'Erro no script').replace(/^Uncaught /,'')});});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;send('log',{level:'error',failure:true,text:'Promise rejeitada: '+format(r&&r.message?r.message:r)});});}
document.addEventListener('submit',function(e){e.preventDefault();if(mode==='preview')send('log',{level:'info',text:'Formulário enviado. Nesta prévia o envio é simulado.'});});
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a&&a.getAttribute('href').charAt(0)!=='#'){e.preventDefault();if(mode==='preview')send('log',{level:'info',text:'Link para '+a.getAttribute('href')+'. Nesta prévia a navegação fica bloqueada.'});}});
})();`;
}

export const reactScripts = [
  'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js',
  'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.development.js',
  'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js',
];

function checker(tests: string[], delay: number) {
  const pairs = tests.map((test) => parseComparison(test) || null);
  return `window.addEventListener('load',function(){setTimeout(function(){var tests=${toScript(
    tests,
  )},pairs=${toScript(pairs)};
function run(src){return new Function('return (async function(){'+src+'\\n})()')();}
Promise.all(tests.map(function(src){try{return Promise.resolve(run(src)).then(function(v){return !!v;},function(){return false;});}catch(e){return Promise.resolve(false);}})).then(function(results){
Promise.all(pairs.map(function(pair,i){if(results[i]||!pair||window.__trilhaFalhou)return null;try{return Promise.resolve(run('return ['+pair.got+','+pair.expected+'];')).then(function(v){return {got:window.__trilhaMostra(v[0]),expected:window.__trilhaMostra(v[1])};},function(){return null;});}catch(e){return null;}})).then(function(observed){window.__trilhaSend('checks',{results:results,observed:observed});});});},${delay});});`;
}

export function buildDocument(
  code: Code,
  token: string,
  mode: 'preview' | 'check',
  tests: string[] = [],
  framework?: 'react',
) {
  const react = framework === 'react';
  const libraries = react
    ? reactScripts.map((src) => `<script src="${src}"></script>`).join('')
    : '';
  const head = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><script>${bridge(
    token,
    mode,
  )}</script>${libraries}<style>${escapeTag(code.css, 'style')}</style></head><body>${code.html}${
    react ? '<script type="text/babel" data-presets="react">' : '<script>'
  }`;
  // Babel rewrites the lines, so only plain scripts report where the error is.
  const linesBefore = react ? 1e9 : head.split('\n').length - 1;
  const script = escapeTag(react ? code.js : guardLoops(code.js), 'script');
  return `${head.replace(lineMark, String(linesBefore))}${script}\n</script>${
    mode === 'check' ? `<script>${checker(tests, react ? 300 : 40)}</script>` : ''
  }</body></html>`;
}

function initialCode(block: Block<'playground'>): Code {
  return { html: block.html || '', css: block.css || '', js: block.js || '' };
}

export function Playground({
  block,
  activityId,
  variant,
}: {
  block: Block<'playground'>;
  activityId: string;
  variant?: string;
}) {
  const id = useId();
  const token = useMemo(() => `${id}-${Math.random().toString(36).slice(2)}`, [id]);
  const languages = (['html', 'css', 'js'] as Language[]).filter(
    (language) => block[language] !== undefined,
  );
  const starter = useMemo(() => JSON.stringify(initialCode(block)), [block]);
  const [active, setActive] = useState<Language>(languages[0] || 'html');
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [observed, setObserved] = useState<Array<Observation | null>>([]);
  const [width, setWidth] = useState(1024);
  const preview = useRef<HTMLIFrameElement>(null);
  const check = useRef<HTMLIFrameElement>(null);
  const checks = useMemo(() => block.checks || [], [block.checks]);
  const practice = usePractice(activityId, results, checks.length, variant);
  const draft = useDraft(practice.draftKey, starter);
  const code = useMemo<Code>(() => JSON.parse(draft.value), [draft.value]);
  const [rendered, setRendered] = useState(code);
  const { passed } = practice;
  const onlyScript = languages.length === 1 && languages[0] === 'js';
  const names = block.framework === 'react' ? reactLabels : labels;

  useEffect(() => {
    const timer = window.setTimeout(() => setRendered(code), 400);
    return () => window.clearTimeout(timer);
  }, [code]);

  useEffect(() => {
    setLogs([]);
  }, [rendered]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || data.source !== 'trilha-playground' || data.token !== token) return;
      if (data.type === 'log' && event.source === preview.current?.contentWindow)
        setLogs((previous) => [
          ...previous.slice(-maxLogs),
          {
            level: data.level,
            text: String(data.text),
            line: data.line > 0 ? data.line : undefined,
            hint: data.failure ? explainJsError(String(data.text)) : undefined,
          },
        ]);
      if (
        data.type === 'checks' &&
        event.source === check.current?.contentWindow &&
        Array.isArray(data.results)
      ) {
        setResults(data.results.map(Boolean));
        setObserved(Array.isArray(data.observed) ? data.observed : []);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [token]);

  const previewDoc = useMemo(
    () => buildDocument(rendered, token, 'preview', [], block.framework),
    [rendered, token, block.framework],
  );
  const checkDoc = useMemo(
    () =>
      checks.length
        ? buildDocument(
            rendered,
            token,
            'check',
            checks.map((item) => item.test),
            block.framework,
          )
        : '',
    [rendered, token, checks, block.framework],
  );

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = languages.indexOf(active) + step + languages.length;
    const next = languages[index % languages.length];
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <section
      className="lesson-playground"
      aria-labelledby={`${id}-title`}
      data-passed={passed || undefined}
    >
      <LabHead
        id={id}
        kind="Mão na massa"
        title={block.title}
        task={block.task}
        report={block.report}
        solvedBefore={practice.solvedBefore}
      />
      <div className="lesson-playground-grid" data-script-only={onlyScript || undefined}>
        <div className="lesson-editor">
          <div className="lesson-editor-tabs">
            <div role="tablist" aria-label="Arquivos">
              {languages.map((language) => (
                <button
                  key={language}
                  id={`${id}-tab-${language}`}
                  type="button"
                  role="tab"
                  aria-selected={active === language}
                  aria-controls={`${id}-panel`}
                  tabIndex={active === language ? 0 : -1}
                  onClick={() => setActive(language)}
                  onKeyDown={onTabKey}
                >
                  {names[language]}
                </button>
              ))}
            </div>
            <span className="lesson-editor-actions">
              <ResetButton
                undo={draft.undoReset}
                onReset={() => {
                  draft.reset();
                  setResults([]);
                  setObserved([]);
                }}
              />
            </span>
          </div>
          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
            <CodeEditor
              key={active}
              id={`${id}-editor`}
              label={`Código ${names[active]}`}
              language={active === 'js' ? 'jsx' : active}
              value={code[active]}
              onChange={(value) => draft.change(JSON.stringify({ ...code, [active]: value }))}
            />
          </div>
          <p className="lesson-editor-hint">
            {draft.restored && <strong>Recuperamos o que você tinha escrito. </strong>}
            {onlyScript ? 'O código roda' : 'A prévia atualiza'} enquanto você digita. Esc e depois
            Tab sai do editor.
            {block.framework === 'react' &&
              ' Na primeira vez, o React leva alguns segundos para carregar.'}
          </p>
        </div>
        <div className="lesson-preview">
          {!onlyScript && (
            <>
              <div className="lesson-preview-bar">
                <span aria-hidden="true" className="lesson-preview-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>Prévia</span>
                {block.resizable && <span className="lesson-preview-width">{width}px</span>}
              </div>
              {block.resizable && (
                <label className="lesson-preview-range">
                  <span className="sr-only">Largura da tela simulada</span>
                  <input
                    type="range"
                    min={320}
                    max={1024}
                    step={8}
                    value={width}
                    onChange={(event) => setWidth(Number(event.target.value))}
                  />
                </label>
              )}
              <div className="lesson-preview-frame">
                <iframe
                  ref={preview}
                  title={`Prévia: ${block.title}`}
                  sandbox="allow-scripts allow-forms"
                  srcDoc={previewDoc}
                  style={{ height: block.height || 260, width: block.resizable ? width : '100%' }}
                />
              </div>
            </>
          )}
          {onlyScript && (
            <iframe
              ref={preview}
              title={`Execução: ${block.title}`}
              sandbox="allow-scripts"
              srcDoc={previewDoc}
              hidden
            />
          )}
          <div className="lesson-console" data-tall={onlyScript || undefined}>
            <p className="lesson-console-title">Console</p>
            <ol aria-live="polite">
              {logs.length === 0 ? (
                <li className="lesson-console-empty">
                  {onlyScript
                    ? 'Use console.log() para ver valores aqui.'
                    : 'Mensagens do console aparecem aqui.'}
                </li>
              ) : (
                logs.map((line, index) => (
                  <li key={index} data-level={line.level}>
                    {line.line && <span className="lesson-console-line">Linha {line.line}: </span>}
                    {line.text}
                    {line.hint && <p className="lesson-console-hint">{line.hint}</p>}
                  </li>
                ))
              )}
            </ol>
          </div>
        </div>
      </div>
      {checks.length > 0 && (
        <>
          <CheckList
            checks={checks}
            results={results}
            observed={draft.touched ? observed : undefined}
            alone={practice.alone}
          />
          <iframe
            ref={check}
            className="lesson-check-frame"
            title="Verificação automática"
            sandbox="allow-scripts allow-forms"
            srcDoc={checkDoc}
            aria-hidden="true"
            tabIndex={-1}
          />
        </>
      )}
      <PracticeHelp
        hints={block.hints}
        solution={
          block.solution &&
          languages
            .filter((language) => block.solution?.[language] !== undefined)
            .map((language) => ({
              language: language === 'js' && block.framework === 'react' ? 'jsx' : language,
              code: block.solution?.[language] as string,
            }))
        }
        passed={passed}
        onSolution={practice.onSolution}
      />
    </section>
  );
}
