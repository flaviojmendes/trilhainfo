import { Edit, indent, newLine, outdent } from './editing';

const apply = (value: string, edit: Edit) =>
  value.slice(0, edit.from) + edit.text + value.slice(edit.to);

describe('Edição de código', () => {
  it('recua no cursor ou em todas as linhas selecionadas, sem sujar linhas vazias', () => {
    expect(apply('ab', indent('ab', 1, 1, '  '))).toBe('a  b');
    const value = 'um\n\ndois';
    expect(apply(value, indent(value, 0, value.length, '  '))).toBe('  um\n\n  dois');
  });

  it('desfaz o recuo sem apagar texto', () => {
    expect(apply('    x = 1', outdent('    x = 1', 9, 9, '    '))).toBe('x = 1');
    expect(apply('    x', outdent('    x', 0, 0, '  '))).toBe('  x');
    expect(apply(' x', outdent(' x', 2, 2, '    '))).toBe('x');
    const value = '  a\nb\n    c';
    expect(apply(value, outdent(value, 0, value.length, '  '))).toBe('a\nb\n  c');
  });

  it('mantém o recuo ao quebrar a linha e abre um nível depois de um bloco', () => {
    const python = 'if x:';
    const edit = newLine(python, 5, 5, 'python');
    expect(apply(python, edit)).toBe('if x:\n    ');
    expect(edit.start).toBe(10);
    const js = '  if (x) {}';
    expect(apply(js, newLine(js, 10, 10, 'jsx'))).toBe('  if (x) {\n    \n  }');
    expect(apply('  a', newLine('  a', 3, 3, 'jsx'))).toBe('  a\n  ');
  });
});
