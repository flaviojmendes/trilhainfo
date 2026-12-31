import { isActivity, isLab, LessonBlock, LessonContent } from './types';

/** Code, feedback and hints are left out: they are read in part or inside the exercise time. */
const notRead = new Set(
  `type html css js setup solution checks code template query hints command output id tone language
  model options memory javascript`.split(/\s+/),
);

function words(value: unknown): number {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + words(item), 0);
  if (value && typeof value === 'object')
    return Object.entries(value).reduce(
      (sum, [key, item]) => (notRead.has(key) ? sum : sum + words(item)),
      0,
    );
  return 0;
}

function practiceMinutes(block: LessonBlock): number {
  if (isLab(block)) return 4;
  if (block.type === 'explain') return 3;
  if (block.type === 'review') return 2;
  return isActivity(block) ? 1 : 0;
}

/**
 * An honest promise for someone meeting the subject for the first time: 180 words a minute plus
 * the time to try each exercise, rounded to five minutes. It is an estimate, not a measurement.
 */
export function estimateMinutes(content: LessonContent): number {
  const reading = words([content.hook, content.sections, content.recap]) / 180;
  const practice = content.sections
    .flatMap((section) => section.blocks)
    .reduce((sum, block) => sum + practiceMinutes(block), 0);
  return Math.max(10, Math.round((reading + practice) / 5) * 5);
}
