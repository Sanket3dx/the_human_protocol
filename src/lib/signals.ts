import rawSignals from '../data/signals.json';
import { sourceById } from './catalog';

export type SignalGradeTone = 'documented' | 'interpretation' | 'open';
export type Signal = {
  id: string;
  title: string;
  claim: string;
  grade: string;
  gradeTone: SignalGradeTone;
  question: string;
  sourceIds: string[];
};

export const signals = rawSignals as Signal[];

export function signalSources(signal: Signal) {
  return signal.sourceIds.map(sourceById);
}
