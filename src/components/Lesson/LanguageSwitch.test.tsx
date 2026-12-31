import { fireEvent, render, screen } from '@testing-library/react';
import { courses, trailLanguage } from '../../lessons';
import { rhythmStoreKey } from '../../lessons/progress';
import { LessonBlock } from '../../lessons/types';
import { LessonContext } from './context';
import { LessonBlockView } from './LessonBlock';

const lab: LessonBlock = {
  type: 'python',
  title: 'Dobre o valor',
  task: 'Use `def`.',
  code: 'def dobro(n):\n    return n',
  javascript: {
    task: 'Use `function`.',
    code: 'function dobro(n) { return n; }',
    solution: 'function dobro(n) { return n * 2; }',
    checks: [{ label: 'dobra', test: 'return dobro(2) === 4;' }],
  },
};

const show = (block: LessonBlock, language?: 'python' | 'javascript') =>
  render(
    <LessonContext.Provider value={{ lessonId: 'teste', language }}>
      <LessonBlockView block={block} activityId="secao:0" lessonId="teste" />
    </LessonContext.Provider>,
  );

describe('Exercício em duas linguagens', () => {
  beforeEach(() => localStorage.clear());

  it('abre na linguagem da trilha e lembra a escolha', () => {
    const { unmount } = show(lab, 'javascript');
    expect(screen.getByRole('radio', { name: 'JavaScript' })).toBeChecked();
    expect(screen.getByRole('textbox', { name: 'Código JavaScript' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Python' }));
    expect(screen.getByRole('textbox', { name: 'Código Python' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(rhythmStoreKey) || '{}').language).toBe('python');

    unmount();
    show(lab, 'javascript');
    expect(screen.getByRole('radio', { name: 'Python' })).toBeChecked();
  });

  it('guarda um rascunho por linguagem', () => {
    show(lab, 'javascript');
    fireEvent.change(screen.getByRole('textbox', { name: 'Código JavaScript' }), {
      target: { value: 'function dobro(n) { return n + n; }' },
    });
    fireEvent.click(screen.getByRole('radio', { name: 'Python' }));
    expect(screen.getByRole('textbox', { name: 'Código Python' })).toHaveValue(lab.code);
    fireEvent.click(screen.getByRole('radio', { name: 'JavaScript' }));
    expect(screen.getByRole('textbox', { name: 'Código JavaScript' })).toHaveValue(
      'function dobro(n) { return n + n; }',
    );
  });

  it('não oferece a escolha quando só existe Python', () => {
    show({ ...lab, javascript: undefined });
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('usa Python só depois que a trilha ensinou', () => {
    const trail = (id: string) => courses.find((course) => course.id === id) as (typeof courses)[0];
    expect(trailLanguage(trail('backend'), 'autenticacao-e-autorizacao')).toBe('python');
    expect(trailLanguage(trail('test'), 'api-rest-e-contratos')).toBe('javascript');
    expect(trailLanguage(trail('entrevistas'), 'arrays-mapas-e-complexidade')).toBe('javascript');
  });
});
