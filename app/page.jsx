'use client';

import { useState } from 'react';
import { createGame, getPrivateCard, resolveFinalGuess } from '../lib/game';
import { wordPacks } from '../data/words';

export default function Home() {
  const [language, setLanguage] = useState('fil');
  const [names, setNames] = useState('Player 1, Player 2, Player 3, Player 4');
  const [category, setCategory] = useState('pagkain');
  const [impostorCount, setImpostorCount] = useState(1);
  const [impostorMode, setImpostorMode] = useState('none');
  const [game, setGame] = useState(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [guess, setGuess] = useState('');
  const [guessResult, setGuessResult] = useState(null);
  const t = language === 'fil'
    ? { title: 'SINO ANG IMPOSTOR?', tagline: 'HULAAN. MAGKUNWARI. MANALO.', names: 'Mga pangalan ng players', category: 'Kategorya', count: 'Bilang ng impostors', mode: 'Imp​​ostor information', none: 'Walang clue', clue: 'Category clue', decoy: 'Decoy word', start: 'Simulan ang laro', pass: 'Itago at ipasa ang cellphone', show: 'Ipakita ang role ko', crew: 'CREWMATE KA', impostor: 'IMPOSTOR KA!', next: 'Susunod na player', discuss: 'Magsimula na ang discussion', final: 'Final Guess', submit: 'Hulaan', restart: 'Bagong laro' }
    : { title: 'WHO IS THE IMPOSTOR?', tagline: 'GUESS. BLUFF. WIN.', names: 'Player names', category: 'Category', count: 'Number of impostors', mode: 'Impostor information', none: 'No clue', clue: 'Category clue', decoy: 'Decoy word', start: 'Start game', pass: 'Hide and pass the phone', show: 'Reveal my role', crew: 'YOU ARE CREWMATE', impostor: 'YOU ARE THE IMPOSTOR!', next: 'Next player', discuss: 'Start discussion', final: 'Final Guess', submit: 'Submit guess', restart: 'New game' };
  const players = game?.players ?? [];
  const current = players[index];
  const card = game && current ? getPrivateCard(game, current.name, language) : null;

  function start() {
    try {
      const nextGame = createGame({ names: names.split(','), category, impostorCount, impostorMode });
      setGame(nextGame); setIndex(0); setRevealed(false); setGuess(''); setGuessResult(null);
    } catch (error) { alert(error.message); }
  }

  return <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
    <header className="mb-8 text-center">
      <div className="mb-3 text-xs font-bold tracking-[.35em] text-amber-300">FILIPINO PARTY GAME</div>
      <h1 className="text-4xl font-black tracking-tight text-amber-200">{t.title}</h1>
      <p className="mt-2 text-sm text-emerald-100/70">{t.tagline}</p>
      <button className="mt-4 rounded-full border border-amber-200/30 px-4 py-2 text-xs" onClick={() => setLanguage(language === 'fil' ? 'en' : 'fil')}>{language === 'fil' ? 'English' : 'Tagalog'}</button>
    </header>

    {!game ? <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-5">
      <label className="block text-sm font-semibold">{t.names}<textarea className="mt-2 min-h-24 w-full rounded-xl border border-white/10 bg-black/20 p-3" value={names} onChange={(e) => setNames(e.target.value)} /></label>
      <label className="block text-sm font-semibold">{t.category}<select className="mt-2 w-full rounded-xl bg-slate-800 p-3" value={category} onChange={(e) => setCategory(e.target.value)}>{Object.entries(wordPacks).map(([key, pack]) => <option key={key} value={key}>{pack.label[language]}</option>)}</select></label>
      <label className="block text-sm font-semibold">{t.count}<input className="mt-2 w-full rounded-xl bg-slate-800 p-3" type="number" min="1" max="19" value={impostorCount} onChange={(e) => setImpostorCount(Number(e.target.value))} /></label>
      <fieldset><legend className="mb-2 text-sm font-semibold">{t.mode}</legend><div className="grid gap-2">{[['none', t.none], ['category', t.clue], ['decoy', t.decoy]].map(([value, label]) => <label key={value} className="flex items-center gap-3 rounded-xl border border-white/10 p-3"><input type="radio" name="mode" checked={impostorMode === value} onChange={() => setImpostorMode(value)} />{label}</label>)}</div></fieldset>
      <button onClick={start} className="w-full rounded-xl bg-amber-300 px-4 py-4 font-black text-emerald-950">{t.start}</button>
      <p className="text-center text-xs text-white/50">4–20 players · One device · Pass-and-play</p>
    </section> : <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-5">
      {guessResult === null ? <>
        <div className="text-center"><p className="text-xs tracking-widest text-amber-200">PLAYER {index + 1} OF {players.length}</p><h2 className="mt-2 text-3xl font-bold">{current.name}</h2></div>
        {!revealed ? <button className="w-full rounded-xl bg-amber-300 p-4 font-bold text-emerald-950" onClick={() => setRevealed(true)}>{t.show}</button> : <div className="rounded-2xl bg-emerald-950 p-6 text-center">
          <h3 className="text-2xl font-black text-amber-200">{card.role === 'crew' ? t.crew : t.impostor}</h3>
          {card.word && <p className="mt-4 text-3xl font-black">{card.word}</p>}
          {card.clue && <p className="mt-4 text-xl">{card.clue}</p>}
          <button className="mt-6 w-full rounded-xl bg-white/10 p-3" onClick={() => { setRevealed(false); if (index + 1 < players.length) setIndex(index + 1); else setGuessResult('discussion'); }}>{index + 1 < players.length ? t.pass : t.discuss}</button>
        </div>}</> : guessResult === 'discussion' ? <>
        <h2 className="text-center text-2xl font-bold">Discussion time!</h2><p className="text-center text-white/70">Players, share clues and discuss who seems suspicious. Then reveal the voting result in your group.</p>
        <h3 className="font-bold">Impostor final guess</h3><p className="text-sm text-white/70">After the group identifies an impostor, let that player enter one guess. For this prototype, the host selects the player below.</p>
        <select id="guess-player" className="w-full rounded-xl bg-slate-800 p-3">{players.filter(p => p.role === 'impostor').map(p => <option key={p.name}>{p.name}</option>)}</select>
        <input className="w-full rounded-xl bg-slate-800 p-3" placeholder={t.final} value={guess} onChange={(e) => setGuess(e.target.value)} />
        <button className="w-full rounded-xl bg-amber-300 p-4 font-bold text-emerald-950" onClick={() => setGuessResult(resolveFinalGuess({ guess, secretWord: game.secretWord, language }) ? 'impostor-win' : 'crew-win')}>{t.submit}</button>
      </> : <div className="text-center"><h2 className="text-3xl font-black">{guessResult === 'impostor-win' ? 'IMPOSTOR WINS!' : 'CREWMATES WIN!'}</h2><p className="mt-3">Secret word: <strong>{game.secretWord[language]}</strong></p><button className="mt-6 w-full rounded-xl bg-amber-300 p-4 font-bold text-emerald-950" onClick={() => setGame(null)}>{t.restart}</button></div>}
    </section>}
    <footer className="mt-auto pt-8 text-center text-xs text-white/40">SINO ANG IMPOSTOR? · VERSION 1.0 · Prototype</footer>
  </main>;
}
