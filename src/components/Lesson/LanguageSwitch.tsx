import { ReactNode, useId } from 'react';
import { CodeLanguage } from '../../lessons/progress';
import { useCodeLanguage } from './context';

const options: Array<[CodeLanguage, string]> = [
  ['javascript', 'JavaScript'],
  ['python', 'Python'],
];

/** The same content in two languages. The choice is remembered for every lesson. */
export function LanguageSwitch({
  legend,
  python,
  javascript,
}: {
  legend: string;
  python: ReactNode;
  javascript: ReactNode;
}) {
  const id = useId();
  const [language, choose] = useCodeLanguage();
  return (
    <div className="lesson-language">
      <fieldset>
        <legend>{legend}</legend>
        {options.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name={id}
              value={value}
              checked={language === value}
              onChange={() => choose(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {language === 'python' ? python : javascript}
    </div>
  );
}
