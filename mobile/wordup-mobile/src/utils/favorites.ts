import type { FavoriteEntry } from '../types/responses';

export function isVocabularyFavorited(
  favorites: FavoriteEntry[],
  vocabularyId: string | null | undefined,
): boolean {
  if (!vocabularyId) {
    return false;
  }

  return favorites.some((favorite) => favorite.vocabularyId === vocabularyId);
}

export function matchesFavoriteSearch(favorite: FavoriteEntry, searchQuery: string): boolean {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  return [
    favorite.vocabulary.word,
    favorite.vocabulary.vietnameseMeaning,
    favorite.note ?? '',
    favorite.collectionName ?? '',
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

export function isAlreadyFavoriteMessage(message: string | null | undefined): boolean {
  if (!message) {
    return false;
  }

  const normalizedMessage = message.toLowerCase();

  return (
    normalizedMessage.includes('already in favorites') ||
    normalizedMessage.includes('already favorite') ||
    normalizedMessage.includes('already saved')
  );
}
