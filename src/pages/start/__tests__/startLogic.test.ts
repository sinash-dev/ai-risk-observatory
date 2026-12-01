import { afterEach, describe, expect, it, vi } from 'vitest';
import { doneSteps, readStepStates, stepStates } from '../startLogic';

describe('start steps from the register', () => {
  it('marks nothing done for an empty register, step 1 is next', () => {
    expect(stepStates(doneSteps([]))).toEqual(['next', 'open', 'open', 'open', 'open']);
  });
  it('step 1 done with a listed system, step 2 is next', () => {
    expect(stepStates(doneSteps([{ assessed: false }]))).toEqual(['done', 'next', 'open', 'open', 'open']);
  });
  it('with one assessed system the first two steps are done and step 3 is next', () => {
    expect(stepStates(doneSteps([{ assessed: true }]))).toEqual(['done', 'done', 'next', 'open', 'open']);
  });
});

describe('storage blocked', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('does not throw and falls back to the empty register', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
    expect(readStepStates()).toEqual(['next', 'open', 'open', 'open', 'open']);
  });
  it('does not throw when localStorage is missing', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(readStepStates()).toEqual(['next', 'open', 'open', 'open', 'open']);
  });
});
