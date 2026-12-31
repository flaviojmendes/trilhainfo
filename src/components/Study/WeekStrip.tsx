import { PiCheckBold } from 'react-icons/pi';
import { useRhythmStore } from '../../lessons/progress';
import { currentWeek } from '../../study/rhythm';
import './study.css';

const names = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

/** One dot per day of the week. Empty days are neutral: rest is part of the plan. */
export function WeekStrip() {
  const week = currentWeek(useRhythmStore());
  const left = week.goal - week.active;
  return (
    <div className="study-week" data-met={week.met || undefined}>
      <ol aria-label="Dias de estudo desta semana">
        {week.days.map((day, index) => (
          <li
            key={day.day}
            data-studied={day.studied || undefined}
            data-today={day.today || undefined}
          >
            <span aria-hidden="true">{day.studied ? <PiCheckBold /> : names[index][0]}</span>
            <span className="sr-only">
              {names[index]}
              {day.today ? ' (hoje)' : ''}: {day.studied ? 'estudou' : 'sem estudo'}
            </span>
          </li>
        ))}
      </ol>
      <p>
        {week.met
          ? `Meta da semana cumprida: ${week.active} ${week.active === 1 ? 'dia' : 'dias'}.`
          : `${week.active} de ${week.goal} dias. ${
              left === 1 ? 'Falta 1 para' : `Faltam ${left} para`
            } a sua meta da semana.`}
      </p>
    </div>
  );
}
