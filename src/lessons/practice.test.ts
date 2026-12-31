import { draftStoreKey, readDraft, saveDraft } from './drafts';
import { explainJsError, guardLoops, parseComparison } from './observe';
import { isSolved, readLessons, recordAnswer, recordSolved } from './progress';
import { predictionMatches, reviewResult } from './tools';

describe('Comparação de objetivos', () => {
  it('separa os dois lados só quando o objetivo é uma única igualdade', () => {
    expect(parseComparison('return total === 54;')).toEqual({ got: 'total', expected: '54' });
    expect(parseComparison('return f(1, a === b) === "x === y";')).toEqual({
      got: 'f(1, a === b)',
      expected: '"x === y"',
    });
    expect(parseComparison('return a === 1 && b === 2;')).toBeUndefined();
    expect(parseComparison('return [1].every((x) => x === 1);')).toBeUndefined();
    expect(parseComparison('return (x) => x === 1;')).toBeUndefined();
    expect(parseComparison('return pronto === true;')).toBeUndefined();
    expect(parseComparison('const a = 1; return a === 1;')).toBeUndefined();
    expect(parseComparison('return a !== 1;')).toBeUndefined();
  });

  it('explica em português os erros mais comuns', () => {
    expect(explainJsError('ReferenceError: total is not defined')).toContain('"total"');
    expect(
      explainJsError("TypeError: Cannot read properties of undefined (reading 'preco')"),
    ).toContain('".preco"');
    expect(explainJsError('algo inesperado')).toBe('');
  });
});

describe('Proteção contra laço infinito', () => {
  const turns = (code: string) => {
    let count = 0;
    const volta = () => {
      if (++count > 50) throw new Error('interrompido');
    };
    // eslint-disable-next-line no-new-func
    new Function('__volta', guardLoops(code))(volta);
    return count;
  };

  it('conta as voltas de for, while e do sem mudar o número de linhas', () => {
    const code = 'let i = 0;\nwhile (i < 3) {\n  i++;\n}\ndo { i--; } while (i > 0);';
    expect(guardLoops(code).split('\n').length).toBe(code.split('\n').length);
    expect(turns(code)).toBe(6);
    expect(turns('for (let a of [1, 2]) { a; }')).toBe(2);
    expect(() => turns('while (true) { }')).toThrow('interrompido');
  });

  it('não toca em textos, comentários nem em código que não reconhece', () => {
    const text = 'const s = "while (true) { }"; // for (;;) {';
    expect(guardLoops(text)).toBe(text);
    const broken = 'while (true) {';
    expect(guardLoops(broken)).toBe(broken);
  });
});

describe('Rascunhos', () => {
  beforeEach(() => localStorage.clear());

  it('recupera o código e descarta o rascunho quando o exercício muda', () => {
    saveDraft('aula/secao:1', 'inicial', 'meu código');
    expect(readDraft('aula/secao:1', 'inicial')).toBe('meu código');
    expect(readDraft('aula/secao:1', 'inicial novo')).toBeUndefined();
  });

  it('não guarda nada quando o código volta ao inicial', () => {
    saveDraft('a', 'inicial', 'mudou');
    saveDraft('a', 'inicial', 'inicial');
    expect(JSON.parse(localStorage.getItem(draftStoreKey) || '{}')).toEqual({});
  });

  it('continua funcionando com um registro ilegível', () => {
    localStorage.setItem(draftStoreKey, '{quebrado');
    expect(readDraft('a', 'inicial')).toBeUndefined();
    saveDraft('a', 'inicial', 'mudou');
    expect(readDraft('a', 'inicial')).toBe('mudou');
  });
});

describe('Registro honesto', () => {
  beforeEach(() => localStorage.clear());

  it('resolver sem ajuda conta de primeira; abrir a solução antes, não', () => {
    recordSolved('aula', 'a:0');
    recordAnswer('aula', 'a:1', false);
    recordSolved('aula', 'a:1');
    const record = readLessons().lessons.aula;
    expect(record.answers).toEqual({ 'a:0': true, 'a:1': false });
    expect(isSolved(record, 'a:0') && isSolved(record, 'a:1')).toBe(true);
    expect(isSolved(record, 'a:2')).toBe(false);
  });
});

describe('Previsão e revisão', () => {
  it('aceita aspas e espaços nas pontas, mas não outra resposta', () => {
    expect(predictionMatches(' "3"\n\n4 ', ['3\n4'])).toBe(true);
    expect(predictionMatches('4\n3', ['3\n4'])).toBe(false);
    expect(predictionMatches('undefined', ['null', 'undefined'])).toBe(true);
  });

  it('só aprova a revisão que marca todos os problemas e nada além', () => {
    const lines = [{}, { issue: 'x' }, {}, { issue: 'y' }];
    expect(reviewResult(lines, [1])).toEqual({ found: 1, extra: 0, right: false });
    expect(reviewResult(lines, [1, 3, 0])).toEqual({ found: 2, extra: 1, right: false });
    expect(reviewResult(lines, [3, 1]).right).toBe(true);
  });
});
