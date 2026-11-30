'use client';

import { useEffect, useMemo, useState } from 'react';
import { createGame, getPrivateCard, resolveFinalGuess } from '../lib/game';
import { wordPacks } from '../data/words';

const ALL = '__all__';
const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

export default function Home() {
  const [language, setLanguage] = useState('fil');
  const [names, setNames] = useState(DEFAULT_NAMES);
  const [selectedCategories, setSelectedCategories] = useState(['pagkain']);
  const [impostorCount, setImpostorCount] = useState(1);
  const [impostorMode, setImpostorMode] = useState('none');
  const [timerMode, setTimerMode] = useState('off');
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [savedGroups, setSavedGroups] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [game, setGame] = useState(null);
  const [revealed, setRevealed] = useState([]);
  const [activeCard, setActiveCard] = useState(null);
  const [firstCluePlayer, setFirstCluePlayer] = useState(null);
  const [phase, setPhase] = useState('setup');
  const [remaining, setRemaining] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [guessPlayer, setGuessPlayer] = useState('');
  const [guess, setGuess] = useState('');
  const [result, setResult] = useState(null);

  const t = language === 'fil' ? {
    title:'SINO ANG IMPOSTOR?', tagline:'HULAAN. MAGKUNWARI. MANALO.', players:'Mga Player', add:'ADD PLAYER', save:'SAVE PLAYERS', group:'Pangalan ng player group', load:'Saved Player Groups', categories:'Pumili ng mga category', all:'Lahat ng category', impostors:'Bilang ng impostors', mode:'Imp​​ostor information', none:'Walang clue', clue:'May category clue', decoy:'May decoy word', timer:'Oras sa pagbibigay ng clue', noTimer:'Walang timer', seconds:'Segundo', start:'SIMULAN ANG LARO', reveal:'Pindutin para makita ang role', hide:'ITAGO AT IPASA', ready:'PLAYER CARDS', first:'Unang magbibigay ng clue', discussion:'CLUE ROUND', startTimer:'Simulan ang timer', pause:'I-pause', reset:'I-reset', final:'FINAL GUESS', submit:'ISUMITE ANG HULA', newGame:'BAGONG LARO', crew:'CREWMATE KA', imp:'IMPOSTOR KA!', secret:'SECRET WORD', clueLabel:'IYONG CLUE', decoyLabel:'IYONG DECOY WORD'
  } : {
    title:'WHO IS THE IMPOSTOR?', tagline:'GUESS. BLUFF. WIN.', players:'Players', add:'ADD PLAYER', save:'SAVE PLAYERS', group:'Player group name', load:'Saved Player Groups', categories:'Choose categories', all:'All categories', impostors:'Number of impostors', mode:'Impostor information', none:'No clue', clue:'Category clue', decoy:'Decoy word', timer:'Clue-giving timer', noTimer:'No timer', seconds:'Seconds', start:'START GAME', reveal:'Tap to reveal your role', hide:'HIDE AND PASS', ready:'PLAYER CARDS', first:'First player to give a clue', discussion:'CLUE ROUND', startTimer:'Start timer', pause:'Pause', reset:'Reset', final:'FINAL GUESS', submit:'SUBMIT GUESS', newGame:'NEW GAME', crew:'YOU ARE A CREWMATE', imp:'YOU ARE THE IMPOSTOR!', secret:'SECRET WORD', clueLabel:'YOUR CLUE', decoyLabel:'YOUR DECOY WORD'
  };

  useEffect(() => {
    try { setSavedGroups(JSON.parse(localStorage.getItem('sia-saved-player-groups') || '[]')); } catch { setSavedGroups([]); }
  }, []);

  useEffect(() => {
    if (!timerRunning || timerMode === 'off') return;
    if (remaining <= 0) { setTimerRunning(false); return; }
    const id = setInterval(() => setRemaining((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning, remaining, timerMode]);

  const categoryOptions = Object.entries(wordPacks);
  const allSelected = selectedCategories.length === categoryOptions.length;
  const playerCount = names.filter((n) => n.trim()).length;

  function updateName(index, value) { setNames((old) => old.map((n, i) => i === index ? value : n)); }
  function toggleCategory(key) {
    if (key === ALL) { setSelectedCategories(allSelected ? [] : categoryOptions.map(([k]) => k)); return; }
    setSelectedCategories((old) => old.includes(key) ? old.filter((x) => x !== key) : [...old, key]);
  }
  function savePlayers() {
    const clean = names.map((n) => n.trim()).filter(Boolean);
    if (clean.length < 4) return alert('Maglagay ng hindi bababa sa 4 na pangalan.');
    const label = groupName.trim() || `Player Group ${savedGroups.length + 1}`;
    const next = [...savedGroups.filter((g) => g.label !== label), { label, names: clean }];
    setSavedGroups(next); localStorage.setItem('sia-saved-player-groups', JSON.stringify(next)); setGroupName('');
  }
  function loadGroup(group) { setNames(group.names); }
  function deleteGroup(label) {
    const next = savedGroups.filter((g) => g.label !== label); setSavedGroups(next); localStorage.setItem('sia-saved-player-groups', JSON.stringify(next));
  }
  function startGame() {
    const clean = names.map((n) => n.trim()).filter(Boolean);
    if (clean.length < 4 || clean.length > 20) return alert('Kailangan ng 4 hanggang 20 players.');
    if (new Set(clean.map((n) => n.toLowerCase())).size !== clean.length) return alert('Dapat magkakaiba ang pangalan ng bawat player.');
    if (!selectedCategories.length) return alert('Pumili muna ng kahit isang category.');
    if (impostorCount < 1 || impostorCount >= clean.length) return alert('Hindi valid ang bilang ng impostors.');
    const next = createGame({ names: clean, categories: selectedCategories, category: selectedCategories[0], impostorCount, impostorMode });
    const shuffled = [...next.players].sort(() => Math.random() - 0.5);
    next.players = shuffled;
    setGame(next); setRevealed([]); setActiveCard(null); setFirstCluePlayer(shuffled[Math.floor(Math.random() * shuffled.length)].name);
    setRemaining(timerSeconds); setTimerRunning(false); setPhase('cards'); setGuess(''); setGuessPlayer(''); setResult(null);
  }
  function revealCard(player) { setActiveCard(player.name); setRevealed((old) => old.includes(player.name) ? old : [...old, player.name]); }
  function closeCard() { setActiveCard(null); if (revealed.length === game.players.length) setPhase('clue-order'); }
  function startClueRound() { setPhase('discussion'); setRemaining(timerSeconds); setTimerRunning(timerMode !== 'off'); }
  function submitGuess() {
    const valid = resolveFinalGuess({ guess, secretWord: game.secretWord, language });
    setResult(valid ? 'impostor-win' : 'crew-win'); setPhase('result'); setTimerRunning(false);
  }
  const activePlayer = game?.players.find((p) => p.name === activeCard);
  const privateCard = game && activePlayer ? getPrivateCard(game, activePlayer.name, language) : null;
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  return <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-7 sm:px-6">
    <header className="mb-7 text-center">
      <div className="mb-2 text-xs font-bold tracking-[.35em] text-amber-300">FILIPINO PARTY GAME</div>
      <h1 className="text-3xl font-black tracking-tight text-amber-200 sm:text-4xl">{t.title}</h1>
      <p className="mt-2 text-sm text-emerald-100/70">{t.tagline}</p>
      <button className="mt-4 rounded-full border border-amber-200/30 px-4 py-2 text-xs" onClick={() => setLanguage(language === 'fil' ? 'en' : 'fil')}>{language === 'fil' ? 'English' : 'Tagalog'}</button>
    </header>

    {phase === 'setup' && <section className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-4 sm:p-6">
      <div>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t.players} <span className="text-sm font-normal text-white/50">({playerCount}/20)</span></h2><span className="text-xs text-white/50">Minimum 4</span></div>
        <div className="space-y-2">{names.map((name, i) => <div key={i} className="flex items-center gap-2"><span className="w-7 shrink-0 text-center text-xs text-amber-200">{i + 1}</span><input aria-label={`Player ${i + 1} name`} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 p-3" value={name} onChange={(e) => updateName(i, e.target.value)} placeholder={`Player ${i + 1}`} /><button className="rounded-lg border border-white/10 px-3 py-3 text-white/60 disabled:opacity-30" disabled={names.length <= 4} onClick={() => setNames((old) => old.filter((_, j) => j !== i))} aria-label="Remove player">×</button></div>)}</div>
        <button className="mt-3 w-full rounded-xl border border-dashed border-amber-200/40 p-3 font-bold text-amber-200 disabled:opacity-30" disabled={names.length >= 20} onClick={() => setNames((old) => [...old, `Player ${old.length + 1}`])}>＋ {t.add}</button>
      </div>
      <div className="rounded-2xl border border-white/10 bg-black/15 p-3">
        <h3 className="mb-2 font-bold">{t.save}</h3><input className="mb-2 w-full rounded-xl bg-slate-800 p-3" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder={t.group} />
        <button className="w-full rounded-xl bg-white/10 p-3 text-sm font-semibold" onClick={savePlayers}>Save current players</button>
        {savedGroups.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/50">{t.load}</p><div className="space-y-2">{savedGroups.map((g) => <div key={g.label} className="flex items-center gap-2 rounded-xl border border-white/10 p-2"><div className="min-w-0 flex-1"><p className="truncate font-semibold">{g.label}</p><p className="text-xs text-white/50">{g.names.length} players</p></div><button className="rounded-lg bg-emerald-900 px-3 py-2 text-xs" onClick={() => loadGroup(g)}>Load</button><button className="px-2 text-white/50" onClick={() => deleteGroup(g.label)} aria-label="Delete group">×</button></div>)}</div></div>}
      </div>
      <div><h3 className="mb-3 font-bold">{t.categories}</h3><div className="grid grid-cols-2 gap-2">{categoryOptions.map(([key, pack]) => <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-black/15 p-3 text-sm"><input type="checkbox" checked={selectedCategories.includes(key)} onChange={() => toggleCategory(key)} className="accent-amber-300" />{pack.label[language]}</label>)}</div><label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200/30 p-3 text-sm font-bold text-amber-200"><input type="checkbox" checked={allSelected} onChange={() => toggleCategory(ALL)} className="accent-amber-300" />{t.all}</label></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">{t.impostors}<select className="mt-2 w-full rounded-xl bg-slate-800 p-3" value={impostorCount} onChange={(e) => setImpostorCount(Number(e.target.value))}>{Array.from({ length: Math.max(1, playerCount - 1) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}</select></label><fieldset><legend className="mb-2 text-sm font-semibold">{t.mode}</legend><div className="space-y-2">{[['none',t.none],['category',t.clue],['decoy',t.decoy]].map(([v,label]) => <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="mode" checked={impostorMode === v} onChange={() => setImpostorMode(v)} className="accent-amber-300" />{label}</label>)}</div></fieldset></div>
      <div className="rounded-2xl border border-white/10 p-3"><h3 className="mb-3 font-bold">{t.timer}</h3><div className="flex flex-wrap gap-3"><label className="flex items-center gap-2 text-sm"><input type="radio" name="timer" checked={timerMode === 'off'} onChange={() => setTimerMode('off')} className="accent-amber-300" />{t.noTimer}</label><label className="flex items-center gap-2 text-sm"><input type="radio" name="timer" checked={timerMode === 'on'} onChange={() => setTimerMode('on')} className="accent-amber-300" />With timer</label></div>{timerMode === 'on' && <label className="mt-3 block text-sm">{t.seconds}<select className="mt-2 w-full rounded-xl bg-slate-800 p-3" value={timerSeconds} onChange={(e) => setTimerSeconds(Number(e.target.value))}>{[30,45,60,90,120,180,300].map((n) => <option key={n} value={n}>{n >= 60 ? `${n / 60} min${n > 60 ? 's' : ''}` : `${n} seconds`}</option>)}</select></label>}</div>
      <button onClick={startGame} disabled={playerCount < 4 || playerCount > 20 || selectedCategories.length === 0 || impostorCount >= playerCount} className="w-full rounded-xl bg-amber-300 px-4 py-4 font-black text-emerald-950 disabled:opacity-40">{t.start}</button>
      <p className="text-center text-xs text-white/40">4–20 players · One device · Pass-and-play</p>
    </section>}

    {phase === 'cards' && game && <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-4 sm:p-6"><div className="text-center"><p className="text-xs tracking-widest text-amber-200">{t.ready}</p><h2 className="mt-2 text-2xl font-bold">Tap your own card</h2><p className="mt-1 text-sm text-white/60">Siguraduhing walang ibang nakakakita habang binubuksan ang card.</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{game.players.map((p, i) => <button key={p.name} onClick={() => revealCard(p)} disabled={revealed.includes(p.name)} className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition ${revealed.includes(p.name) ? 'border-emerald-400/30 bg-emerald-950/50 opacity-50' : 'border-amber-200/30 bg-gradient-to-br from-emerald-900 to-slate-900 hover:border-amber-200'}`}><span className="text-2xl">{revealed.includes(p.name) ? '✓' : '♙'}</span><span className="font-bold">{p.name}</span><span className="text-xs text-white/50">{revealed.includes(p.name) ? 'Viewed' : 'Tap to reveal'}</span></button>)}</div><p className="text-center text-xs text-white/50">{revealed.length} of {game.players.length} cards viewed</p><button className="w-full rounded-xl border border-white/10 p-3 text-sm" onClick={() => {setPhase('setup');setGame(null);}}>Cancel game</button></section>}

    {activeCard && activePlayer && privateCard && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-5"><div className="w-full max-w-md rounded-3xl border border-amber-200/30 bg-gradient-to-b from-emerald-950 to-slate-950 p-6 text-center shadow-2xl"><p className="text-xs tracking-[.3em] text-amber-200">PRIVATE PLAYER CARD</p><h2 className="mt-3 text-2xl font-black">{activePlayer.name}</h2><div className={`my-7 rounded-2xl p-7 ${privateCard.role === 'impostor' ? 'bg-red-950/70' : 'bg-emerald-900/70'}`}><div className="text-4xl">{privateCard.role === 'impostor' ? '🕵️' : '🛡️'}</div><h3 className="mt-3 text-2xl font-black text-amber-200">{privateCard.role === 'impostor' ? t.imp : t.crew}</h3>{privateCard.word && <><p className="mt-5 text-xs tracking-widest text-white/60">{privateCard.role === 'impostor' ? t.decoyLabel : t.secret}</p><p className="mt-1 text-3xl font-black">{privateCard.word}</p></>}{privateCard.clue && <><p className="mt-5 text-xs tracking-widest text-white/60">{t.clueLabel}</p><p className="mt-1 text-2xl font-bold">{privateCard.clue}</p></>}</div><p className="mb-5 text-sm text-white/60">Tandaan ang iyong role. Itago ang card bago ipasa ang cellphone.</p><button onClick={closeCard} className="w-full rounded-xl bg-amber-300 p-4 font-black text-emerald-950">{t.hide}</button></div></div>}

    {phase === 'clue-order' && <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-center"><div className="text-4xl">🎲</div><p className="text-xs tracking-widest text-amber-200">RANDOM CLUE STARTER</p><h2 className="text-3xl font-black">{firstCluePlayer}</h2><p className="text-white/70">Siya ang unang magbibigay ng clue. Susunod ang iba ayon sa napagkasunduang pagkakasunod-sunod.</p><div className="rounded-2xl bg-black/20 p-4 text-sm text-white/60">Lahat ng player ay dapat magbigay ng clue nang hindi sinasabi ang mismong secret word.</div><button onClick={startClueRound} className="w-full rounded-xl bg-amber-300 p-4 font-black text-emerald-950">{t.discussion}</button></section>}

    {phase === 'discussion' && <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-center"><p className="text-xs tracking-widest text-amber-200">{t.discussion}</p><h2 className="text-2xl font-black">Clue time!</h2><p className="text-white/70">Unang magsasalita: <strong className="text-amber-200">{firstCluePlayer}</strong></p>{timerMode === 'on' ? <><div className="rounded-2xl bg-black/25 p-6"><div className="font-mono text-5xl font-black tabular-nums text-amber-200">{mins}:{secs}</div><p className="mt-2 text-xs text-white/50">{remaining === 0 ? 'TIME IS UP' : 'TIME REMAINING'}</p></div><div className="grid grid-cols-2 gap-2"><button onClick={() => setTimerRunning((v) => !v)} disabled={remaining === 0} className="rounded-xl bg-amber-300 p-3 font-bold text-emerald-950">{timerRunning ? t.pause : t.startTimer}</button><button onClick={() => {setRemaining(timerSeconds);setTimerRunning(false);}} className="rounded-xl border border-white/20 p-3">{t.reset}</button></div></> : <p className="rounded-xl bg-black/20 p-5 text-white/70">Timer is off. Maglaro sa sariling pacing.</p>}<button onClick={() => {setTimerRunning(false);setPhase('final-guess');}} className="w-full rounded-xl bg-white/10 p-4 font-bold">Proceed to voting / final guess</button><p className="text-xs text-white/40">Ang voting ay gagawin muna nang verbal sa grupo sa prototype na ito.</p></section>}

    {phase === 'final-guess' && <section className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6"><h2 className="text-center text-2xl font-black">{t.final}</h2><p className="text-center text-sm text-white/60">Pagkatapos matukoy ng grupo ang isang impostor, piliin kung sino ang magbibigay ng final guess.</p><label className="block text-sm">Impostor na huhula<select className="mt-2 w-full rounded-xl bg-slate-800 p-3" value={guessPlayer} onChange={(e) => setGuessPlayer(e.target.value)}><option value="">Select player</option>{game.players.filter((p) => p.role === 'impostor').map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}</select></label><label className="block text-sm">Secret word guess<input className="mt-2 w-full rounded-xl bg-slate-800 p-3" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Enter your guess" /></label><button disabled={!guessPlayer || !guess.trim()} onClick={submitGuess} className="w-full rounded-xl bg-amber-300 p-4 font-black text-emerald-950 disabled:opacity-40">{t.submit}</button><button onClick={() => {setResult('crew-win');setPhase('result');}} className="w-full rounded-xl border border-white/15 p-3 text-sm">Impostors eliminated – Crewmates win</button></section>}

    {phase === 'result' && <section className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-center"><div className="text-5xl">🏆</div><h2 className="text-3xl font-black text-amber-200">{result === 'impostor-win' ? 'IMPOSTORS WIN!' : 'CREWMATES WIN!'}</h2><p className="text-white/70">{result === 'impostor-win' ? 'Tamang nahulaan ang secret word!' : 'Hindi nahulaan ng impostor ang secret word o natukoy ang lahat ng impostors.'}</p><div className="rounded-2xl bg-black/20 p-4"><p className="text-xs text-white/50">SECRET WORD</p><p className="mt-1 text-2xl font-black">{game.secretWord[language]}</p><p className="mt-4 text-xs text-white/50">IMPOSTORS</p><p className="mt-1 font-bold">{game.players.filter((p) => p.role === 'impostor').map((p) => p.name).join(', ')}</p></div><button onClick={() => {setGame(null);setPhase('setup');setResult(null);}} className="w-full rounded-xl bg-amber-300 p-4 font-black text-emerald-950">{t.newGame}</button></section>}

    <footer className="mt-auto pt-8 text-center text-xs text-white/40">SINO ANG IMPOSTOR? · VERSION 1.1 · DEVELOPMENT BUILD</footer>
  </main>;
}
