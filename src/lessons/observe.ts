/**
 * Exercise checks written as one comparison (`return total === 11;`) can show both sides, so a
 * failed goal says what the code produced instead of only "not yet".
 */
export interface Comparison {
  got: string;
  expected: string;
}

/** Splits at the operator only when it is outside strings, brackets and other conditions. */
export function parseComparison(test: string): Comparison | undefined {
  const match = /^\s*return\s+([\s\S]+?);?\s*$/.exec(test);
  if (!match) return undefined;
  const source = match[1];
  let depth = 0;
  let quote = '';
  let at = -1;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (char === '\\') index++;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'" || char === '`') quote = char;
    else if ('([{'.includes(char)) depth++;
    else if (')]}'.includes(char)) depth--;
    else if (depth === 0) {
      if (char === ';' || char === '?') return undefined;
      if (source.startsWith('&&', index) || source.startsWith('||', index)) return undefined;
      if (source.startsWith('=>', index)) return undefined;
      if (source.startsWith('===', index)) {
        if (at >= 0) return undefined;
        at = index;
        index += 2;
      } else if (source.startsWith('!==', index)) return undefined;
    }
  }
  if (at < 0 || quote || depth) return undefined;
  const got = source.slice(0, at).trim();
  const expected = source.slice(at + 3).trim();
  // A yes/no comparison explains nothing that the goal does not already say.
  if (!got || !expected || /^(true|false)$/.test(expected)) return undefined;
  return { got, expected };
}

export interface Observation {
  got: string;
  expected: string;
}

export function describe(value: unknown): string {
  let text: string;
  if (typeof value === 'string') text = `"${value}"`;
  else if (typeof value === 'object' && value !== null) {
    try {
      text = JSON.stringify(value);
    } catch {
      text = String(value);
    }
  } else text = String(value);
  return text.length > 120 ? `${text.slice(0, 117)}…` : text;
}

const jsHints: Array<[RegExp, string]> = [
  [
    /(\S+) is not defined/,
    'O JavaScript não conhece o nome "$1". Ele foi criado antes desta linha? Está escrito igual, com as mesmas maiúsculas?',
  ],
  [
    /Cannot read propert(?:y|ies) of (undefined|null) \(reading '([^']+)'\)/,
    'Você pediu ".$2" de um valor que é $1. Descubra por que ele chegou vazio: imprima-o com console.log na linha de cima.',
  ],
  [
    /Assignment to constant variable/,
    'Uma variável criada com const não recebe outro valor. Se ela precisa mudar, crie com let.',
  ],
  [
    /(\S+) is not a function/,
    '"$1" existe, mas não é uma função. Confira o nome e o tipo do valor antes dos parênteses.',
  ],
  [
    /(\S+) is not iterable/,
    '"$1" não é uma lista. for...of e ... precisam de algo com vários itens.',
  ],
  [
    /has already been declared/,
    'Esse nome já foi criado antes. Remova o segundo let ou const, ou escolha outro nome.',
  ],
  [
    /missing \) after argument list/,
    'Falta fechar um parêntese ou separar os valores com vírgula na chamada de uma função.',
  ],
  [
    /Unexpected end of input/,
    'O código terminou antes da hora. Falta fechar uma chave }, um parêntese ) ou uma aspa.',
  ],
  [
    /Unexpected (?:token|identifier|string|number)/,
    'O JavaScript encontrou algo fora do lugar. Olhe esta linha e a de cima: vírgula, chave, parêntese ou aspa sobrando ou faltando.',
  ],
  [/await is only valid/, 'await só funciona dentro de uma função marcada com async.'],
  [
    /Maximum call stack size exceeded/,
    'Uma função ficou chamando a si mesma sem parar. Toda recursão precisa de uma condição de parada.',
  ],
];

/** Adds one sentence in Portuguese to the errors beginners meet most. */
export function explainJsError(message: string): string {
  for (const [pattern, text] of jsHints) {
    const match = message.match(pattern);
    if (match) return text.replace(/\$(\d)/g, (_, group) => match[group] || '');
  }
  return '';
}

/**
 * Calls `__volta()` on every turn of a loop. The preview defines it to interrupt loops that never
 * end, which would freeze the page. Works on plain JavaScript; when the guarded code does not
 * parse, the original runs unchanged. Lines keep their numbers.
 */
export function guardLoops(code: string): string {
  let result = '';
  let index = 0;
  let count = 0;
  let quote = '';
  const skipSpace = (from: number) => {
    let position = from;
    while (/\s/.test(code[position] || '')) position++;
    return position;
  };
  while (index < code.length) {
    const char = code[index];
    if (quote) {
      result += char;
      if (char === '\\') result += code[++index] ?? '';
      else if (char === quote) quote = '';
      index++;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      result += char;
      index++;
      continue;
    }
    if (code.startsWith('//', index)) {
      const end = code.indexOf('\n', index);
      const stop = end < 0 ? code.length : end;
      result += code.slice(index, stop);
      index = stop;
      continue;
    }
    if (code.startsWith('/*', index)) {
      const end = code.indexOf('*/', index);
      const stop = end < 0 ? code.length : end + 2;
      result += code.slice(index, stop);
      index = stop;
      continue;
    }
    const keyword = /^(?:for|while|do)\b/.exec(code.slice(index, index + 6));
    if (keyword && !/[\w$.]/.test(code[index - 1] || '')) {
      let position = skipSpace(index + keyword[0].length);
      if (keyword[0] !== 'do' && code[position] === '(') {
        let depth = 0;
        let inner = '';
        for (; position < code.length; position++) {
          const current = code[position];
          if (inner) {
            if (current === '\\') position++;
            else if (current === inner) inner = '';
          } else if (current === '"' || current === "'" || current === '`') inner = current;
          else if (current === '(') depth++;
          else if (current === ')' && --depth === 0) break;
        }
        position = skipSpace(position + 1);
      }
      if (code[position] === '{') {
        count++;
        result += `${code.slice(index, position + 1)}__volta();`;
        index = position + 1;
        continue;
      }
    }
    result += char;
    index++;
  }
  if (!count) return code;
  try {
    // Only parses; learner code runs inside the sandboxed frame.
    // eslint-disable-next-line no-new, no-new-func
    new Function(`return (async function(){${result}\n})`);
    return result;
  } catch {
    return code;
  }
}
