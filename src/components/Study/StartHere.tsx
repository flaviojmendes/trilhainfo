import { PiArrowRight } from 'react-icons/pi';
import { Link } from 'react-router-dom';
import { courseLessons, findCourse, lessonUrl } from '../../lessons';
import { entryCourseId } from './TodaySession';
import './study.css';

/** Four honest answers instead of eight equal trails. Each one opens the right activity. */
export function StartHere() {
  const course = findCourse(entryCourseId);
  if (!course) return null;
  const ids = courseLessons(course).map((lesson) => lesson.id);
  const at = (...candidates: string[]) =>
    lessonUrl(candidates.find((id) => ids.includes(id)) || ids[0], course.id);
  const options = [
    {
      title: 'Nunca programei',
      text: 'Comece pela primeira aula. Não precisa instalar nem saber nada antes.',
      to: at(ids[0]),
      action: 'Começar do zero',
    },
    {
      title: 'Já fiz HTML, CSS e um pouco de JavaScript',
      text: 'Pule para ler e consertar código. Se travar, a base está logo atrás.',
      to: at('ler-codigo-de-outra-pessoa', 'testes-de-interface'),
      action: 'Ir para ler e consertar',
    },
    {
      title: 'Já construo projetos e quero me candidatar',
      text: 'Revise código, prepare o currículo e treine entrevista com e sem IA.',
      to: at('revisar-codigo-gerado', 'curriculo-vaga-e-apresentacao'),
      action: 'Ir para a candidatura',
    },
    {
      title: 'Quero uma área específica',
      text: 'Frontend, backend, dados, testes ou DevOps, cada uma com a própria trilha.',
      to: '/#trilhas',
      action: 'Ver as especializações',
    },
  ];
  return (
    <section id="comecar" className="home-section study-start" aria-labelledby="start-title">
      <header className="home-section-head">
        <h2 id="start-title">Onde você está hoje?</h2>
        <p>
          Escolha a frase que mais parece com você. Dá para mudar depois: nada fica bloqueado e o
          progresso é seu.
        </p>
      </header>
      <ul>
        {options.map((option) => (
          <li key={option.title}>
            <Link to={option.to}>
              <strong>{option.title}</strong>
              <span>{option.text}</span>
              <span className="study-start-action">
                {option.action} <PiArrowRight aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
