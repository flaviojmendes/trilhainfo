import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { draftStoreKey } from '../../lessons/drafts';
import { lessonStoreKey } from '../../lessons/progress';
import { LessonBlock } from '../../lessons/types';
import { LessonContext } from './context';
import { LessonBlockView } from './LessonBlock';

const show = (block: LessonBlock) =>
  render(
    <LessonContext.Provider value={{ lessonId: 'teste' }}>
      <LessonBlockView block={block} activityId="secao:0" lessonId="teste" />
    </LessonContext.Provider>,
  );
const record = () => JSON.parse(localStorage.getItem(lessonStoreKey) || '{}').lessons?.teste;

const lab: LessonBlock = {
  type: 'playground',
  title: 'Some os itens',
  js: 'const total = 1;',
  hints: ['Olhe a primeira linha.', 'Some os dois.'],
  solution: { js: 'const total = 3;' },
  report: { expected: '3', observed: '1' },
  checks: [{ label: 'total vale 3', test: 'return total === 3;' }],
};

/** jsdom does not run the sandboxed frame, so the test speaks for it. */
function answer(results: boolean[], observed: unknown[] = []) {
  const frame = screen.getByTitle('Verificação automática') as HTMLIFrameElement;
  const token = /token="([^"]+)"/.exec(frame.srcdoc)?.[1];
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', {
        source: frame.contentWindow,
        data: { source: 'trilha-playground', token, type: 'checks', results, observed },
      }),
    );
  });
}

describe('Ajuda gradual', () => {
  beforeEach(() => localStorage.clear());

  it('mostra as dicas antes da solução e nunca troca o código do aluno', () => {
    show(lab);
    const editor = screen.getByRole('textbox', { name: 'Código JavaScript' });
    fireEvent.change(editor, { target: { value: 'const total = 2;' } });
    expect(screen.queryByRole('button', { name: /solução/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Travei, quero uma dica/ }));
    expect(screen.getByText('Olhe a primeira linha.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mais uma dica/ }));
    fireEvent.click(screen.getByRole('button', { name: /Ver uma solução/ }));
    expect(editor).toHaveValue('const total = 2;');
    expect(record().answers).toEqual({ 'secao:0': false });
  });

  it('registra quem resolveu sozinho e mostra o que o código produziu', () => {
    show(lab);
    expect(screen.getByText('Conserte o código')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Código JavaScript' }), {
      target: { value: 'const total = 2;' },
    });
    answer([false], [{ got: '2', expected: '3' }]);
    expect(screen.getByText(/Seu código deu/)).toHaveTextContent('Seu código deu 2');
    answer([true]);
    expect(screen.getByRole('status')).toHaveTextContent(/Você resolveu sem ver a solução/);
    expect(record().answers).toEqual({ 'secao:0': true });
    expect(record().solved['secao:0']).toMatch(/^\d{4}-\d\d-\d\d$/);
  });

  it('guarda o rascunho, recupera ao voltar e permite desfazer o recomeço', async () => {
    const first = show(lab);
    fireEvent.change(screen.getByRole('textbox', { name: 'Código JavaScript' }), {
      target: { value: 'const total = 9;' },
    });
    first.unmount();
    expect(localStorage.getItem(draftStoreKey)).toContain('total = 9');

    show(lab);
    const editor = screen.getByRole('textbox', { name: 'Código JavaScript' });
    expect(editor).toHaveValue('const total = 9;');
    expect(screen.getByText(/Recuperamos o que você tinha escrito/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Recomeçar' }));
    expect(editor).toHaveValue('const total = 1;');
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao meu código' }));
    await waitFor(() => expect(editor).toHaveValue('const total = 9;'));
  });
});

/** The copy button of the code block has its own status, before this one. */
const feedback = () => screen.getAllByRole('status').pop();

describe('Ler código', () => {
  beforeEach(() => localStorage.clear());

  it('só mostra a saída depois que a pessoa arrisca uma previsão', () => {
    show({
      type: 'predict',
      language: 'js',
      code: 'console.log(1 + "1");',
      answer: '11',
      explanation: 'Texto e número se juntam.',
    });
    expect(screen.getByRole('button', { name: 'Conferir previsão' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Conferir previsão' }));
    expect(feedback()).toHaveTextContent('11');
    expect(feedback()).toHaveTextContent('Texto e número se juntam.');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '"11"' } });
    fireEvent.click(screen.getByRole('button', { name: 'Conferir previsão' }));
    expect(record().answers).toEqual({ 'secao:0': false });
    expect(record().solved).toHaveProperty(['secao:0']);
  });

  it('comenta cada linha marcada na revisão', () => {
    show({
      type: 'review',
      title: 'Desconto no carrinho',
      context: 'Aplica 10% acima de R$ 100.',
      file: 'carrinho.js',
      language: 'js',
      lines: [
        { kind: 'del', text: 'return total;' },
        { kind: 'add', text: 'if (total > 100) {', fine: 'O pedido diz acima de 100.' },
        { kind: 'add', text: 'return total * 0.1;', issue: 'Devolve o desconto, não o total.' },
        { kind: 'add', text: '}' },
      ],
      explanation: 'Teste com 200.',
    });
    fireEvent.click(screen.getByRole('button', { name: /if \(total > 100\)/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar revisão' }));
    expect(screen.getByText(/O pedido diz acima de 100/)).toBeInTheDocument();
    expect(feedback()).toHaveTextContent('Você achou 0 de 1');
    expect(screen.queryByText(/Devolve o desconto/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /if \(total > 100\)/ }));
    fireEvent.click(screen.getByRole('button', { name: /total \* 0\.1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar revisão' }));
    expect(feedback()).toHaveTextContent('Teste com 200.');
    expect(record().answers).toEqual({ 'secao:0': false });
  });

  it('pede uma explicação antes de mostrar o exemplo', () => {
    show({
      type: 'explain',
      prompt: 'O que é uma API?',
      points: ['Diz que é um contrato', 'Cita pedido e resposta'],
      model: 'É o combinado entre dois programas.',
    });
    expect(screen.getByRole('button', { name: 'Comparar com um exemplo' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'um dois três quatro cinco seis sete oito nove dez onze doze' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comparar com um exemplo' }));
    const points = within(screen.getByRole('group')).getAllByRole('checkbox');
    points.forEach((point) => fireEvent.click(point));
    fireEvent.click(screen.getByRole('button', { name: 'Fechar comparação' }));
    expect(record().answers).toEqual({ 'secao:0': true });
  });
});
