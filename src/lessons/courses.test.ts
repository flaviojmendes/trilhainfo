// @vitest-environment node
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { roadmapCatalogs } from '../../scripts/catalogPlugin';
import { courses } from './courses';
import { deriveCourses } from './deriveCourses';
import { lessons } from '.';

const file = resolve(__dirname, 'courses.ts');

it('cada trilha tem um curso que segue a ordem da própria trilha', () => {
  const derived = deriveCourses(roadmapCatalogs(), lessons);
  if (process.env.UPDATE_COURSES) {
    const source = readFileSync(file, 'utf8');
    const head = source.slice(0, source.indexOf('export const courses'));
    writeFileSync(
      file,
      `${head}export const courses: Course[] = ${JSON.stringify(derived, null, 2)};\n`,
    );
    return;
  }
  expect(courses).toEqual(derived);
});

it('“aula anterior” e “próxima aula” valem em todas as trilhas que têm a aula', async () => {
  const orders = courses.map((course) => course.modules.flatMap((module) => module.lessonIds));
  const neighbours = (id: string, step: number) => [
    ...new Set(
      orders
        .filter((ids) => ids.includes(id))
        .map((ids) => ids[ids.indexOf(id) + step] || 'nenhuma aula'),
    ),
  ];
  const issues: string[] = [];
  for (const lesson of lessons) {
    const text = JSON.stringify((await lesson.load()).content);
    const check = (reference: RegExp, step: number) => {
      const found = neighbours(lesson.id, step);
      if (reference.test(text) && (found.length > 1 || found[0] === 'nenhuma aula'))
        issues.push(`${lesson.id}: “${reference.exec(text)?.[0]}” pode ser ${found.join(' ou ')}`);
    };
    check(/aula (anterior|passada)/i, -1);
    check(/(próxima|seguinte) aula|aula seguinte/i, 1);
  }
  expect(issues).toEqual([]);
});
