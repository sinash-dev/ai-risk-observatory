import { loadRegister } from '../../lib/register';

export type StepState = 'done' | 'next' | 'open';

/**
 * Which of the five main steps show a tick. Only what the register can prove: step 1 is done once one system is
 * listed, step 2 once one system has its questions answered. The other steps cannot be known and stay open.
 */
export function doneSteps(systems: readonly { assessed: boolean }[], count = 5): boolean[] {
  const flags = [systems.length > 0, systems.some((s) => s.assessed)];
  return Array.from({ length: count }, (_, i) => flags[i] ?? false);
}

/** done / next (the first step not done) / open, per step */
export function stepStates(done: readonly boolean[]): StepState[] {
  const next = done.indexOf(false);
  return done.map((d, i) => (d ? 'done' : i === next ? 'next' : 'open'));
}

/** The states for this browser. Storage that is blocked or broken counts as an empty register: nothing breaks. */
export function readStepStates(count = 5): StepState[] {
  let systems: { assessed: boolean }[] = [];
  try { systems = loadRegister().systems; } catch { /* blocked storage */ }
  return stepStates(doneSteps(systems, count));
}
