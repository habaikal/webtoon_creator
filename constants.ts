import { StyleOption, GenreOption } from './types';

export const STYLES: StyleOption[] = [
  { key: 'korean', name: '한국 웹툰', emoji: '🇰🇷', prompt: 'modern Korean webtoon' },
  { key: 'comic', name: '아메리칸 코믹스', emoji: '💥', prompt: 'dynamic American comics' },
  { key: 'manga', name: '명랑 만화', emoji: '😊', prompt: 'cute and cheerful manga' },
  { key: 'vintage', name: '복고풍', emoji: '📜', prompt: 'classic retro European comic' },
  { key: 'fantasy', name: '판타지', emoji: '🏰', prompt: 'high fantasy magical world illustration' },
  { key: 'noir', name: '누아르', emoji: '🕵️', prompt: 'dark and gritty noir comic' }
];

export const GENRES: GenreOption[] = [
  { key: 'comedy', name: '일상 공감' },
  { key: 'satire', name: '시사 풍자' },
  { key: 'selfdev', name: '자기계발' },
  { key: 'drama', name: '드라마' },
  { key: 'romance', name: '로맨스' },
  { key: 'thriller', name: '스릴러' }
];

export const IDEAS: string[] = [
  '배달비가 음식값보다 비싼 현실',
  '재택근무의 함정',
  '헬스장 등록 vs 출석',
  '월요병 극복기',
  '커피 중독 직장인'
];