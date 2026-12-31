import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { findCourse, findLesson } from '../../lessons';
import {
  enrollCards,
  finishLesson,
  localDay,
  readRhythm,
  updateRhythm,
} from '../../lessons/progress';
import HomePage from '../../pages/HomePage';
import ProgressPage from '../../pages/ProgressPage';
import { TodaySession } from './TodaySession';

const show = (element: JSX.Element) => render(<MemoryRouter>{element}</MemoryRouter>);
const entry = findCourse('primeira-vaga');
const firstId = entry?.modules[0].lessonIds[0] as string;

describe('Ritmo de estudo', () => {
  beforeEach(() => localStorage.clear());

  it('pergunta a quem chega onde está, e cada resposta abre uma atividade', async () => {
    show(<HomePage />);
    const start = screen
      .getByRole('heading', { name: 'Onde você está hoje?' })
      .closest('section') as HTMLElement;
    const links = within(start).getAllByRole('link');
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveAttribute('href', `/aula/${firstId}?trilha=primeira-vaga`);
    links.slice(0, 3).forEach((link) => {
      const id = link.getAttribute('href')?.split('/')[2].split('?')[0];
      expect(findLesson(id)).toBeTruthy();
    });
    expect(new Set(links.map((link) => link.getAttribute('href'))).size).toBe(4);
  });

  it('mostra a quem volta a sessão de hoje, com um só botão principal', () => {
    finishLesson(firstId, 1);
    show(<HomePage />);
    expect(screen.queryByText('Onde você está hoje?')).not.toBeInTheDocument();
    const today = screen.getByRole('heading', { level: 1 }).closest('section') as HTMLElement;
    const links = within(today).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent('Abrir a próxima aula');
    expect(links[0].getAttribute('href')).not.toContain(firstId);
  });

  it('põe a revisão antes da aula nova quando há cartões no dia', () => {
    enrollCards(['como-a-web-funciona:dns'], '2020-01-01');
    show(<TodaySession />);
    expect(screen.getByRole('link', { name: /Revisar 1 cartão/ })).toHaveAttribute(
      'href',
      '/aulas#revisao',
    );
  });

  it('segue a trilha que a pessoa está estudando', () => {
    updateRhythm((store) => ({
      ...store,
      current: { courseId: 'backend', lessonId: 'inexistente' },
    }));
    show(<TodaySession />);
    expect(screen.getByRole('link').getAttribute('href')).toMatch(/trilha=backend$/);
  });

  it('mostra as habilidades com a prova ao lado e deixa mudar a meta', () => {
    finishLesson('como-a-web-funciona', 1);
    show(<ProgressPage />);
    const lesson = findLesson('como-a-web-funciona');
    expect(screen.getAllByText(lesson?.objectives[0] as string).length).toBeGreaterThan(0);
    expect(screen.getByText('Saiu do lugar')).toBeInTheDocument();
    expect(screen.getByText(/1 de 3 dias/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: '5 dias' }));
    expect(readRhythm().goal).toBe(5);
    expect(screen.getByText(/1 de 5 dias/)).toBeInTheDocument();
    expect(readRhythm().days[localDay()]).toEqual({ lessons: 1 });
  });

  it('não muda nada quando o arquivo trazido não é da Trilha Info', async () => {
    finishLesson('como-a-web-funciona', 1);
    show(<ProgressPage />);
    const file = new File(['{}'], 'x.json', { type: 'application/json' });
    Object.defineProperty(file, 'text', { value: async () => '{}' });
    fireEvent.change(screen.getByLabelText('Arquivo de progresso'), { target: { files: [file] } });
    expect(await screen.findByText(/Nada foi alterado/)).toBeInTheDocument();
  });
});
