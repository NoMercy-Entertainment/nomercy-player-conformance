import type { EventEntry } from './model';

export const CHAPTER_EVENTS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'chapter',
    meaning: 'The player went to a chapter.',
    web: '{ index: number; title: string }',
    native: { key: 'Chapter', type: 'ChapterPayload', payload: ['val index: Double', 'val title: String'] },
  },
  {
    map: 'base',
    id: 'chapters',
    meaning: 'The chapter list of the item was read.',
    web: '{ chapters: ReadonlyArray<Chapter> }',
    native: { key: 'Chapters', type: 'ChaptersPayload', payload: ['val chapters: List<Any?>'] },
  },
];
