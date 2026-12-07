import type { AbstimmungUndFragebogen } from './app';

export type EnrichedAbstimmungUndFragebogen = AbstimmungUndFragebogen & {
  erster_favoritName: string;
  zweiter_favoritName: string;
};
