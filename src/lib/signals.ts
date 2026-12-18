import rawSignals from '../data/signals.json';
import type { RecordEntry } from './catalog';

export type SignalGradeTone = 'documented' | 'interpretation' | 'open';
export type Signal = {
  id: string;
  title: string;
  claim: string;
  grade: string;
  gradeTone: SignalGradeTone;
  question: string;
  recordIds: string[];
};

export const signals = rawSignals as Signal[];

export function signalEvidence(signal: Signal, records: RecordEntry[]) {
  const recordMap = new Map(records.map(record => [record.data.recordId, record]));
  return signal.recordIds.map(id => {
    const record = recordMap.get(id);
    if (!record) throw new Error(`Unknown signal record ${id} for ${signal.id}`);
    return record;
  });
}
