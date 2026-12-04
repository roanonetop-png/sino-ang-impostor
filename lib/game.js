import { wordPacks } from '../data/words';

function shuffleArray(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createGame({ names, category, impostorCount, impostorMode }) {
  const cleanNames = names.map((name) => name.trim()).filter(Boolean);
  if (cleanNames.length < 4 || cleanNames.length > 20) throw new Error('Players must be between 4 and 20.');
  if (!Number.isInteger(impostorCount) || impostorCount < 1 || impostorCount >= cleanNames.length) throw new Error('Invalid impostor count.');
  const pack = wordPacks[category];
  if (!pack?.words?.length) throw new Error('Choose a category with available words.');
  const selected = pack.words[Math.floor(Math.random() * pack.words.length)];
  const shuffledIndices = shuffleArray(cleanNames.map((_, index) => index));
  const impostors = new Set(shuffledIndices.slice(0, impostorCount));
  return {
    players: cleanNames.map((name, index) => ({ name, role: impostors.has(index) ? 'impostor' : 'crew' })),
    secretWord: selected,
    impostorMode,
    category,
  };
}

export function getPrivateCard(game, playerName, language = 'fil') {
  const player = game.players.find((player) => player.name === playerName);
  if (!player) throw new Error('Player not found.');
  if (player.role === 'crew') return { role: 'crew', word: game.secretWord[language] };
  if (game.impostorMode === 'category') return { role: 'impostor', clue: game.secretWord.clue[language] };
  if (game.impostorMode === 'decoy') return { role: 'impostor', word: game.secretWord.decoy[language] };
  return { role: 'impostor' };
}

export function resolveFinalGuess({ guess, secretWord, language = 'fil' }) {
  const normalize = (value) => value.trim().toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return normalize(guess) === normalize(secretWord[language]);
}
