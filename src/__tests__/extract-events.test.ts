import { describe, expect, it } from 'vitest';

import { EVENTS } from '../../contract/source/events';
import { extractEvents } from '../extract-events';

describe('extractEvents', () => {
  const events = extractEvents();
  const names = events.map(e => e.name);

  it('captures known base events by their exact string key', () => {
    expect(names).toContain('play');
    expect(names).toContain('pause');
    expect(names).toContain('time');
  });

  it('captures a namespaced event key verbatim', () => {
    expect(names).toContain('stream:error');
  });

  it('captures video-map and music-map events distinctly', () => {
    expect(events.some(e => e.map === 'video')).toBe(true);
    expect(events.some(e => e.map === 'music')).toBe(true);
  });

  it('carries a non-empty payload type text for every event', () => {
    expect(events.every(e => e.payload.length > 0)).toBe(true);
  });

  it('reads from the web maps exactly the events the contract lists', () => {
    const listed: string[] = EVENTS.map(entry => `${entry.map} ${entry.id}`).sort();

    expect(events.map(e => `${e.map} ${e.name}`).sort()).toEqual(listed);
  });

  it('says why when a native player lacks an event', () => {
    const unexplained = EVENTS.filter(entry => !entry.native && !entry.missing?.native);

    expect(unexplained).toEqual([]);
  });
});
