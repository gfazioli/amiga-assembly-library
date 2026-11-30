import { createContext, useContext } from 'react';

export interface SlideState {
  /** This slide is the one the showcase shows (or is changing to) */
  active: boolean;
  /** It is active and the change to it has finished: its stage may play its first showing */
  settled: boolean;
}

/**
 * What a slide's own stage may ask of the showcase around it. A slide that keeps state resets
 * itself to its finished picture when it stops being `active` (as GuruStage does), so no live
 * content is left in a hidden slide.
 *
 * Alone, a slide is always shown.
 */
export const SlideContext = createContext<SlideState>({ active: true, settled: true });

export function useSlide() {
  return useContext(SlideContext);
}
