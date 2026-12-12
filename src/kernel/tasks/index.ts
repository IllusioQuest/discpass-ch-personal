/**
 * Registry of exam-style task generators. Ordered by exam relevance within
 * each chapter.
 */
import { createRng } from '../core';
import { factorTask, fieldTask, structureTask, unitGroupTask } from './algebra';
import { calculusTask, normalFormTask, prenexTask, resolutionTask } from './logic';
import type { GeneratedTask, Level, TaskGenerator } from './model';
import { crtTask, numberComputationTask, rsaTask } from './number';
import { posetTask, relationTask } from './relations';

export type { Block, ChainLine, GeneratedTask, Level, TaskGenerator, TaskPart } from './model';
export { LEVELS, isLevel, levelsOf } from './model';

export const TASK_GENERATORS: readonly TaskGenerator[] = [
  relationTask,
  posetTask,
  numberComputationTask,
  crtTask,
  rsaTask,
  unitGroupTask,
  fieldTask,
  factorTask,
  structureTask,
  resolutionTask,
  calculusTask,
  prenexTask,
  normalFormTask,
];

export const TASK_GENERATOR_BY_ID: ReadonlyMap<string, TaskGenerator> = new Map(
  TASK_GENERATORS.map((g) => [g.id, g]),
);

export function makeTask(id: string, seed: number, level: Level = 'medium'): GeneratedTask {
  const g = TASK_GENERATOR_BY_ID.get(id);
  if (!g) throw new Error(`Unknown task generator ${id}`);
  if (g.levels && !g.levels.includes(level)) level = 'medium';
  // Mix the level into the seed so that levels give unrelated instances.
  const salt = { 'very-easy': 0x9e37, easy: 0x85eb, medium: 0, hard: 0xc2b2 }[level];
  return { ...g.generate(createRng((seed ^ (salt * 0x10001)) >>> 0), seed, level), level };
}
