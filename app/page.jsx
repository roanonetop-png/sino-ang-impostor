'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { wordPacks } from '../data/words';

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];
const TIMER_OPTIONS = [10, 15, 20, 30, 45, 60, 120, 180, 300];
const translations = {
  fil: { title: 'SINO ANG IMPOSTOR?', tagline: 'HULAAN. MAGKUNWARI. MANALO.', categories: 'Pumili ng mga kategorya', players: 'Mga Player', add: '+ ADD PLAYER', save: 'SAVE PLAYERS', load: 'Saved Players', groupName: 'Pangalan ng grupo', start: 'SIMULAN ANG LARO', impostors: 'Bilang ng Impostors', info: 'Imp​​ostor information', none: 'Walang clue', clue: 'Category clue', decoy: 'Decoy word', timers: 'Mga Timer', per: 'Timer bawat player', round: 'Timer ng buong clue round', seconds: 'segundo', minutes: 'minuto', noTimer: 'Walang timer', sound: 'Sound effects', autoSkip: 'Auto-skip kapag naubos ang oras', tap: 'PINDUTIN PARA I-REVEAL', hide: 'ITAGO AT IPASA', next: 'SUSUNOD NA PLAYER', discussion: 'CLUE ROUND', first: 'Unang magbibigay ng clue', begin: 'SIMULAN ANG CLUE ROUND', done: 'TAPOS NA ANG TURN', timeUp: 'TIME IS UP!', voting: 'TAPOS NA ANG CLUE ROUND', restart: 'BAGONG LARO', crew: 'CREWMATE KA', impostor: 'IMPOSTOR KA!', secret: 'SECRET WORD', final: 'FINAL GUESS', saveOk: 'Na-save ang player group!' },
  en: { title: 'WHO IS THE IMPOSTER?', tagline: 'GUESS. BLUFF. WIN.', categories: 'Choose categories', players: 'Players', add: '+ ADD PLAYER', save: 'SAVE PLAYERS', load: 'Saved Players', groupName: 'Group name', start: 'START GAME', impostors: 'Number of impostors', info: 'Impostor information', none: 'No clue', clue: 'Category clue', decoy: 'Decoy word', timers: 'Timers', per: 'Per-player timer', round: 'Overall clue round timer', seconds: 'seconds', minutes: 'minutes', noTimer: 'No timer', sound: 'Sound effects', autoSkip: 'Auto-skip when time expires', tap: 'TAP TO REVEAL', hide: 'HIDE AND PASS', next: 'NEXT PLAYER', discussion: 'CLUE ROUND', first: 'First player to give a clue', begin: 'START CLUE ROUND', done: 'END MY TURN', timeUp: 'TIME IS UP!', voting: 'CLUE ROUND FINISHED', restart: 'NEW GAME', crew: 'YOU ARE A CREWMATE', impostor: 'YOU ARE THE IMPOSTOR!', secret: 'SECRET WORD', final: 'FINAL GUESS', saveOk: 'Player group saved!' }
};

function DetectiveMark() {
  return <svg viewBox="0 0 180 190" aria-hidden="true" className="h-36 w-36">
    <path d="M24 174c4-32 19-46 49-51l7-15h20l7 15c30 5 45 19 49 51-31 17-101 17-132 0Z" fill="#070809"/>
    <path d="M42 81 24 23l47 21 19-34 19 34 47-21-18 58c-4 40-24 63-48 63S46 121 42 81Z" fill="#111"/>
    <path d="M40 39 24 23l37 12M140 39l16-16-37 12" fill="none" stroke="#5ecb68" strokeWidth="13" strokeLinecap="round"/>
    <path d="M50 69c7-19 19-26 40-24 21-2 33 5 40 24l-8 40c-7 20-18 30-32 30s-25-10-32-30Z" fill="#f4f0e7"/>
    <path d="M54 80c10-8 21-8 32 0M94 80c11-8 22-8 32 0" fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round"/>
    <path d="M82 101c6 5 10 5 16 0" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round"/>
    <path d="M57 111c12 4 22 4 33-1 11 5 21 5 33 1-5 23-18 35-33 35s-28-12-33-35Z" fill="#b8e2b3" stroke="#111" strokeWidth="4"/>
    <path d="M61 119c18 17 40 17 58 0" fill="none" stroke="#d9233d" strokeWidth="8" strokeLinecap="round"/>
    <path d="M76 154c-10 8-22 10-34 8M104 154c10 8 22 10 34 8" fill="none" stroke="#5ecb68" strokeWidth="7" strokeLinecap="round"/>
  </svg>;
}
function playTone(kind = 'tick') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = kind === 'alarm' ? 'sawtooth' : 'sine';
    osc.frequency.value = kind === 'alarm' ? 880 : 680;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(kind === 'alarm' ? 0.22 : 0.09, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (kind === 'alarm' ? 0.75 : 0.12));
    osc.start(); osc.stop(ctx.currentTime + (kind === 'alarm' ? 0.8 : 0.14));
    osc.onended = () => ctx.close();
  } catch { /* Audio is optional; browser may block it until interaction. */ }
}
const formatTime = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export default function Home() {
  const [language, setLanguage] = useState('fil');
  const t = translations[language];
  const categoryKeys = Object.keys(wordPacks);
  const [selectedCategories, setSelectedCategories] = useState(['pagkain', 'hayop', 'lugar']);
  const [names, setNames] = useState(DEFAULT_NAMES);
  const [groupName, setGroupName] = useState('Barkada');
  const [savedGroups, setSavedGroups] = useState([]);
  const [impostorCount, setImpostorCount] = useState(1);
  const [impostorMode, setImpostorMode] = useState('none');
  const [perTimerOn, setPerTimerOn] = useState(true);
  const [roundTimerOn, setRoundTimerOn] = useState(true);
  const [perSeconds, setPerSeconds] = useState(30);
  const [roundSeconds, setRoundSeconds] = useState(180);
  const [soundOn, setSoundOn] = useState(true);
  const [autoSkip, setAutoSkip] = useState(true);
  const [game, setGame] = useState(null);
  const [stage, setStage] = useState('setup');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [firstPlayer, setFirstPlayer] = useState(0);
  const [turnOrder, setTurnOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [perRemaining, setPerRemaining] = useState(30);
  const [roundRemaining, setRoundRemaining] = useState(180);
  const [timeoutNotice, setTimeoutNotice] = useState(false);
  const [finalGuess, setFinalGuess] = useState('');
  const [finalResult, setFinalResult] = useState(null);
  const timerLock = useRef(false);
  const voteTimerLock = useRef(false);
  const [votingTimerOn, setVotingTimerOn] = useState(true);
  const [votingSeconds, setVotingSeconds] = useState(20);
  const [voteRemaining, setVoteRemaining] = useState(20);
  const [roundNumber, setRoundNumber] = useState(1);
  const [eliminated, setEliminated] = useState([]);
  const [voteOrder, setVoteOrder] = useState([]);
  const [voteIndex, setVoteIndex] = useState(0);
  const [voteChoice, setVoteChoice] = useState('');
  const [votes, setVotes] = useState([]);
  const [accusedIndex, setAccusedIndex] = useState(null);
  const [voteOutcome, setVoteOutcome] = useState(null);
  const [revealIdentity, setRevealIdentity] = useState(false);

  useEffect(() => {
    try { setSavedGroups(JSON.parse(localStorage.getItem('sia-player-groups') || '[]')); } catch { setSavedGroups([]); }
  }, []);
  const players = game?.players || [];
  const currentPlayer = players[index];
  const privateRole = currentPlayer;
  const categoryLabel = useMemo(() => selectedCategories.map(k => wordPacks[k]?.label?.[language] || k).join(', '), [selectedCategories, language]);

  function toggleCategory(key) { setSelectedCategories(old => old.includes(key) ? old.filter(x => x !== key) : [...old, key]); }
  function savePlayers() {
    const clean = names.map(n => n.trim()).filter(Boolean);
    if (clean.length < 4 || clean.length > 20) return alert('Kailangan ng 4–20 players.');
    const updated = [...savedGroups.filter(g => g.name !== groupName.trim()), { name: groupName.trim() || 'My Players', players: clean }];
    setSavedGroups(updated); localStorage.setItem('sia-player-groups', JSON.stringify(updated)); alert(t.saveOk);
  }
  function loadGroup(name) { const group = savedGroups.find(g => g.name === name); if (group) setNames(group.players); }
  function startGame() {
    const clean = names.map(n => n.trim()).filter(Boolean);
    if (clean.length < 4 || clean.length > 20) return alert('Kailangan ng 4–20 players.');
    if (!selectedCategories.length) return alert('Pumili muna ng kahit isang category.');
    if (impostorCount < 1 || impostorCount >= clean.length) return alert('Invalid na bilang ng impostors.');
    const pool = selectedCategories.flatMap(k => (wordPacks[k]?.words || []).map(w => ({ ...w, category: wordPacks[k].label[language][0].toUpperCase() + wordPacks[k].label[language].slice(1) })));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const ids = clean.map((_, i) => i).sort(() => Math.random() - 0.5);
    const impostors = new Set(ids.slice(0, impostorCount));
    const playersData = clean.map((name, i) => ({ name, role: impostors.has(i) ? 'impostor' : 'crew' }));
    setGame({ players: playersData, secretWord: chosen, impostors: [...impostors] });
    setIndex(0); setRevealed(false); setStage('cards'); setFinalResult(null); setFinalGuess('');
    setRoundNumber(1); setEliminated([]); setVotes([]); setAccusedIndex(null); setVoteOutcome(null); setRevealIdentity(false);
  }
  function finishDistribution() {
    const first = Math.floor(Math.random() * players.length);
    setFirstPlayer(first);
    setTurnOrder(players.map((_, i) => (first + i) % players.length));
    setTurnIndex(0); setPerRemaining(perSeconds); setRoundRemaining(roundSeconds); setStage('round-ready');
  }
  function beginRound() { setStage('clues'); setPerRemaining(perSeconds); setRoundRemaining(roundSeconds); timerLock.current = false; }
  function nextTurn(timeout = false) {
    timerLock.current = false; setTimeoutNotice(false);
    if (turnIndex + 1 >= turnOrder.length) { setStage('round-end'); return; }
    setTurnIndex(v => v + 1); setPerRemaining(perSeconds);
  }
  function startVoting() {
    const active = players.map((p, i) => i).filter(i => !eliminated.includes(i));
    if (active.length < 2) { setStage('round-end'); return; }
    const firstAt = Math.floor(Math.random() * active.length);
    const ordered = [...active.slice(firstAt), ...active.slice(0, firstAt)];
    setVoteOrder(ordered); setVoteIndex(0); setVotes([]); setVoteChoice('');
    setVoteRemaining(votingSeconds); setAccusedIndex(null); setVoteOutcome(null); setRevealIdentity(false);
    voteTimerLock.current = false;
    setStage('voting-room');
  }
  function advanceVoter(choice = null) {
    voteTimerLock.current = true;
    const voter = voteOrder[voteIndex];
    const nextVotes = [...votes, { voter, target: choice === '' ? null : (choice === null ? null : Number(choice)) }];
    setVotes(nextVotes); setVoteChoice('');
    if (voteIndex + 1 >= voteOrder.length) {
      setStage('vote-tally');
      window.setTimeout(() => tallyVotes(nextVotes), 350);
    } else {
      setVoteIndex(v => v + 1); setVoteRemaining(votingSeconds); voteTimerLock.current = false;
    }
  }
  function tallyVotes(ballots) {
    const valid = ballots.filter(v => v.target !== null);
    if (!valid.length) { setVoteOutcome('no-majority'); setStage('vote-result'); return; }
    const counts = new Map();
    valid.forEach(v => counts.set(v.target, (counts.get(v.target) || 0) + 1));
    const max = Math.max(...counts.values());
    const leaders = [...counts.entries()].filter(([, count]) => count === max);
    const majority = max > ballots.length / 2;
    if (!majority || leaders.length !== 1) {
      setVoteOutcome('no-majority'); setAccusedIndex(null); setStage('vote-result'); return;
    }
    setAccusedIndex(leaders[0][0]); setVoteOutcome('majority'); setStage('vote-result');
  }
  function continueNextRound(excluded = eliminated) {
    const active = players.map((p, i) => i).filter(i => !excluded.includes(i));
    if (active.length <= 2) { setFinalResult('impostor'); setStage('game-over'); return; }
    setRoundNumber(n => n + 1);
    const first = active[Math.floor(Math.random() * active.length)];
    setFirstPlayer(first);
    const start = active.indexOf(first);
    setTurnOrder([...active.slice(start), ...active.slice(0, start)]);
    setTurnIndex(0); setPerRemaining(perSeconds); setRoundRemaining(roundSeconds);
    setStage('round-ready');
  }
  function resolveAccused() {
    if (accusedIndex === null) return;
    const target = players[accusedIndex];
    if (target.role === 'impostor') setStage('final-guess');
    else {
      const updated = [...eliminated, accusedIndex]; setEliminated(updated);
      const remainingImpostors = players.some((p, i) => p.role === 'impostor' && !updated.includes(i));
      if (!remainingImpostors) { setFinalResult('crew'); setStage('game-over'); }
      else continueNextRound(updated);
    }
  }
  function submitAccusedGuess() {
    const correct = finalGuess.trim().toLocaleLowerCase() === game.secretWord[language].toLocaleLowerCase();
    if (correct) { setFinalResult('impostor'); setStage('game-over'); return; }
    const updated = [...eliminated, accusedIndex]; setEliminated(updated);
    const remainingImpostors = players.some((p, i) => p.role === 'impostor' && !updated.includes(i));
    if (!remainingImpostors) { setFinalResult('crew'); setStage('game-over'); }
    else continueNextRound(updated);
  }
  useEffect(() => {
    if (stage === 'voting-room' && votingTimerOn) {
      const id = setInterval(() => setVoteRemaining(v => Math.max(0, v - 1)), 1000);
      return () => clearInterval(id);
    }
    if (stage !== 'clues' || (!perTimerOn && !roundTimerOn)) return;
    const id = setInterval(() => {
      if (roundTimerOn) setRoundRemaining(v => Math.max(0, v - 1));
      if (perTimerOn) setPerRemaining(v => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, perTimerOn, roundTimerOn, votingTimerOn]);
  useEffect(() => {
    if (stage !== 'clues') return;
    if (perTimerOn && perRemaining > 0 && perRemaining <= 5 && soundOn) playTone('tick');
    if (roundTimerOn && roundRemaining === 0) {
      if (soundOn) playTone('alarm'); setStage('round-end'); return;
    }
    if (perTimerOn && perRemaining === 0 && !timerLock.current) {
      timerLock.current = true;
      if (soundOn) playTone('alarm');
      if (autoSkip) { setTimeoutNotice(true); setTimeout(() => nextTurn(true), 850); }
      else setStage('timeout');
    }
  }, [perRemaining, roundRemaining, stage, perTimerOn, roundTimerOn, soundOn, autoSkip]);
  useEffect(() => {
    if (stage !== 'voting-room' || !votingTimerOn) return;
    if (voteRemaining > 0 && voteRemaining <= 5 && soundOn) playTone('tick');
    if (voteRemaining === 0 && !voteTimerLock.current) {
      voteTimerLock.current = true;
      if (soundOn) playTone('alarm');
      advanceVoter(null);
    }
  }, [voteRemaining, stage, votingTimerOn, soundOn]);
  const activePlayerIndex = turnOrder[turnIndex] ?? firstPlayer;
  const activePlayer = players[activePlayerIndex];
  function reset() { setGame(null); setStage('setup'); setRevealed(false); setIndex(0); setTimeoutNotice(false); setRoundNumber(1); setEliminated([]); setVotes([]); setVoteChoice(''); setFinalResult(null); }

  return <main className="min-h-screen px-4 py-5 sm:px-6">
    <div className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-xl flex-col">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600"><span className="text-xl">🎭</span></div><div><div className="text-lg font-extrabold tracking-tight">SINO ANG IMPOSTOR?</div><div className="text-[10px] tracking-[.22em] text-amber-200">HULAAN · MAGKUNWARI · MANALO</div></div></div>
        <button className="rounded-full border border-white/20 px-3 py-2 text-xs font-bold" onClick={() => setLanguage(language === 'fil' ? 'en' : 'fil')}>{language === 'fil' ? 'EN' : 'TL'}</button>
      </header>

      {stage === 'setup' && <div className="space-y-5 pb-8">
        <section className="panel space-y-4"><div><h1 className="section-title">{t.categories}</h1><p className="muted">Puwedeng pumili ng higit sa isang category.</p></div>
          <div className="grid grid-cols-2 gap-2">{categoryKeys.map(key => <label key={key} className={`check-card ${selectedCategories.includes(key) ? 'check-card-active' : ''}`}><input type="checkbox" checked={selectedCategories.includes(key)} onChange={() => toggleCategory(key)}/><span>{wordPacks[key].label[language]}</span></label>)}</div>
          <button className="text-left text-xs font-bold text-amber-200 underline" onClick={() => setSelectedCategories(selectedCategories.length === categoryKeys.length ? [] : categoryKeys)}> {selectedCategories.length === categoryKeys.length ? 'Clear all' : 'Select all categories'} </button>
        </section>
        <section className="panel space-y-4"><div className="flex items-center justify-between"><h2 className="section-title">{t.players} ({names.length})</h2><span className="muted text-xs">4–20 players</span></div>
          {names.map((name, i) => <div className="flex items-center gap-2" key={i}><span className="w-7 text-xs font-bold text-amber-200">{i + 1}.</span><input className="field" value={name} onChange={e => setNames(old => old.map((n, j) => j === i ? e.target.value : n))} placeholder={`Player ${i + 1}`}/><button aria-label="Remove player" disabled={names.length <= 4} onClick={() => setNames(old => old.filter((_, j) => j !== i))} className="remove-btn">×</button></div>)}
          <button disabled={names.length >= 20} onClick={() => setNames(old => [...old, `Player ${old.length + 1}`])} className="add-btn">{t.add}</button>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]"><input className="field" value={groupName} onChange={e => setGroupName(e.target.value)} placeholder={t.groupName}/><button className="secondary-btn" onClick={savePlayers}>{t.save}</button></div>
          {savedGroups.length > 0 && <div className="space-y-2"><label className="muted text-xs">{t.load}</label><div className="flex flex-wrap gap-2">{savedGroups.map(g => <button key={g.name} className="saved-chip" onClick={() => loadGroup(g.name)}>{g.name} · {g.players.length}</button>)}</div></div>}
        </section>
        <section className="panel space-y-4"><h2 className="section-title">Game Rules</h2>
          <label className="block text-sm font-semibold">{t.impostors}<select className="field mt-2" value={impostorCount} onChange={e => setImpostorCount(Number(e.target.value))}>{Array.from({ length: Math.max(1, names.length - 1) }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          <fieldset><legend className="mb-2 text-sm font-semibold">{t.info}</legend><div className="grid gap-2">{[['none', t.none], ['category', t.clue], ['decoy', t.decoy]].map(([v, label]) => <label className="option-row" key={v}><input type="radio" checked={impostorMode === v} onChange={() => setImpostorMode(v)} name="impostor-mode"/>{label}</label>)}</div></fieldset>
        </section>
        <section className="panel space-y-4"><h2 className="section-title">{t.timers}</h2>
          <div className="option-row justify-between"><span>{t.per}</span><input type="checkbox" checked={perTimerOn} onChange={e => setPerTimerOn(e.target.checked)}/></div>
          {perTimerOn && <select className="field" value={perSeconds} onChange={e => setPerSeconds(Number(e.target.value))}>{TIMER_OPTIONS.map(n => <option value={n} key={n}>{n < 60 ? `${n} ${t.seconds}` : `${n / 60} ${t.minutes}`}</option>)}</select>}
          <div className="option-row justify-between"><span>{t.round}</span><input type="checkbox" checked={roundTimerOn} onChange={e => setRoundTimerOn(e.target.checked)}/></div>
          {roundTimerOn && <select className="field" value={roundSeconds} onChange={e => setRoundSeconds(Number(e.target.value))}>{[60, 120, 180, 300, 600, 900].map(n => <option value={n} key={n}>{n / 60} {t.minutes}</option>)}</select>}
          <div className="option-row justify-between"><span>Voting timer</span><input type="checkbox" checked={votingTimerOn} onChange={e => setVotingTimerOn(e.target.checked)}/></div>
          {votingTimerOn && <select className="field" value={votingSeconds} onChange={e => setVotingSeconds(Number(e.target.value))}>{TIMER_OPTIONS.map(n => <option value={n} key={n}>{n < 60 ? `${n} ${t.seconds}` : `${n / 60} ${t.minutes}`}</option>)}</select>}
          <div className="option-row justify-between"><span>{t.sound}</span><input type="checkbox" checked={soundOn} onChange={e => setSoundOn(e.target.checked)}/></div>
          <div className="option-row justify-between"><span>{t.autoSkip}</span><input type="checkbox" checked={autoSkip} onChange={e => setAutoSkip(e.target.checked)}/></div>
        </section>
        <button className="primary-btn w-full" onClick={startGame}>{t.start} →</button>
      </div>}

      {stage === 'cards' && currentPlayer && <div className="flex flex-1 flex-col items-center justify-center gap-5 pb-8">
        <div className="text-center"><div className="eyebrow">SECRET ROLE DISTRIBUTION · {index + 1}/{players.length}</div><h2 className="mt-2 text-2xl font-extrabold">{currentPlayer.name}</h2><p className="muted mt-1">Iabot ang cellphone sa player na ito.</p></div>
        {!revealed ? <button className="playing-card" onClick={() => setRevealed(true)}><div className="card-corner">♠</div><div className="card-mark"><DetectiveMark/></div><div className="card-name">{currentPlayer.name}</div><div className="card-hint">{t.tap}</div><div className="card-corner bottom">♠</div></button> : <div key={index} className="reveal-panel"><div className="eyebrow">PRIVATE · {currentPlayer.name}</div><div className={`role-title ${privateRole.role === 'impostor' ? 'text-rose-300' : 'text-amber-200'}`}>{privateRole.role === 'impostor' ? t.impostor : t.crew}</div>{privateRole.role === 'crew' ? <><div className="secret-label">{t.secret}</div><div className="secret-word">{game.secretWord[language]}</div></> : <>{impostorMode === 'category' && <div className="secret-word">{game.secretWord.category}</div>}{impostorMode === 'decoy' && <div className="secret-word">{game.secretWord.decoy[language]}</div>}{impostorMode === 'none' && <p className="muted mt-3">Wala kang clue. Makinig nang mabuti!</p>}</>}<p className="muted mt-4 text-xs">Huwag ipakita ang screen sa ibang players.</p><button className="primary-btn mt-5 w-full" onClick={() => { setRevealed(false); if (index + 1 < players.length) setIndex(index + 1); else finishDistribution(); }}>{index + 1 < players.length ? t.hide : t.begin}</button></div>}
      </div>}

      {stage === 'round-ready' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · {players.length - eliminated.length} PLAYERS LEFT</div><h2 className="section-title">{t.discussion}</h2><div className="rounded-2xl bg-rose-600 p-5 text-white"><div className="text-sm opacity-80">{t.first}</div><div className="mt-2 text-3xl font-black">{players[firstPlayer]?.name}</div><div className="mt-1 text-xs">Randomly selected</div></div><div className="grid grid-cols-2 gap-3 text-left"><div className="stat-card"><div className="muted text-xs">Per player</div><strong>{perTimerOn ? formatTime(perSeconds) : t.noTimer}</strong></div><div className="stat-card"><div className="muted text-xs">Whole round</div><strong>{roundTimerOn ? formatTime(roundSeconds) : t.noTimer}</strong></div></div><button className="primary-btn w-full" onClick={beginRound}>{t.begin}</button></div>}

      {stage === 'clues' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · {t.discussion} · PLAYER {turnIndex + 1}/{turnOrder.length}</div><div className="rounded-2xl bg-rose-600 p-6 text-white"><div className="text-xs tracking-widest opacity-80">CURRENT PLAYER</div><h2 className="mt-2 text-3xl font-black">{activePlayer?.name}</h2><p className="mt-2 text-sm">Ikaw na ang magbigay ng clue!</p></div><div className="grid grid-cols-2 gap-3"><div className="stat-card"><div className="muted text-xs">Per-player timer</div><div className={`timer-value ${perRemaining <= 5 && perTimerOn ? 'text-rose-300' : ''}`}>{perTimerOn ? formatTime(perRemaining) : '—'}</div></div><div className="stat-card"><div className="muted text-xs">Round timer</div><div className={`timer-value ${roundRemaining <= 10 && roundTimerOn ? 'text-rose-300' : ''}`}>{roundTimerOn ? formatTime(roundRemaining) : '—'}</div></div></div>{timeoutNotice && <div className="font-bold text-rose-300">{t.timeUp}</div>}<button className="primary-btn w-full" onClick={() => nextTurn(false)}>{t.done} →</button><p className="muted text-xs">Kapag nag-zero ang timer, mag-a-alarm. {autoSkip ? 'Automatic na mag-skip.' : 'Hintayin ang manual next.'}</p></div>}
      {stage === 'timeout' && <div className="panel my-auto space-y-4 text-center"><div className="text-5xl">⏰</div><h2 className="text-2xl font-black text-rose-300">{t.timeUp}</h2><p className="muted">{activePlayer?.name}, tapos na ang oras mo.</p><button className="primary-btn w-full" onClick={() => nextTurn(true)}>{t.next}</button></div>}
      {stage === 'round-end' && <div className="panel my-auto space-y-5 text-center"><div className="text-5xl">🗳️</div><div className="eyebrow">ROUND {roundNumber} COMPLETE</div><h2 className="section-title">Papasok na sa Voting Room</h2><p className="muted">Ang clue timer ay naka-pause habang nagboboto. Random ang unang boboto. Bawat player ay puwedeng bumoto o mag-skip.</p><div className="stat-card"><div className="muted text-xs">Voting time per player</div><div className="timer-value">{votingTimerOn ? formatTime(votingSeconds) : 'Walang timer'}</div></div><button className="primary-btn w-full" onClick={startVoting}>ENTER VOTING ROOM →</button></div>}
      {stage === 'voting-room' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · VOTING ROOM · {players.length - eliminated.length} PLAYERS LEFT</div><h2 className="section-title">Sino ang pinaghihinalaan mo?</h2><div className="rounded-2xl bg-rose-600 p-5 text-white"><div className="text-xs tracking-widest opacity-80">UNANG BOBOTO / CURRENT VOTER</div><div className="mt-2 text-3xl font-black">{players[voteOrder[voteIndex]]?.name}</div><div className="mt-1 text-xs">Player {voteIndex + 1} of {voteOrder.length}</div></div><div className={`timer-value ${voteRemaining <= 5 && votingTimerOn ? 'text-rose-300' : ''}`}>{votingTimerOn ? formatTime(voteRemaining) : 'NO TIMER'}</div><div className="text-left space-y-2"><label className="text-sm font-semibold">Piliin ang iboboto</label><select className="field" value={voteChoice} onChange={e => setVoteChoice(e.target.value)}><option value="">Pumili ng player...</option>{players.map((p, i) => i !== voteOrder[voteIndex] && !eliminated.includes(i) ? <option value={i} key={i}>{p.name}</option> : null)}</select></div><div className="grid grid-cols-2 gap-3"><button className="secondary-btn" onClick={() => advanceVoter('')}>SKIP</button><button className="primary-btn" disabled={!voteChoice} onClick={() => advanceVoter(voteChoice)}>SUBMIT VOTE</button></div><p className="muted text-xs">Secret ang boto. Hindi ipapakita ang individual votes sa ibang players.</p></div>}
      {stage === 'vote-tally' && <div className="panel my-auto space-y-4 text-center"><div className="text-5xl">⌛</div><h2 className="section-title">Binibilang ang mga boto...</h2><p className="muted">Sandali lang. Inaalam kung may majority vote.</p></div>}
      {stage === 'vote-result' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · VOTE RESULT</div>{voteOutcome === 'no-majority' ? <><div className="text-5xl">🤷</div><h2 className="section-title">WALANG MAJORITY VOTE</h2><div className="space-y-2 text-left">{players.map((p, i) => <div className="stat-card flex items-center justify-between" key={i}><span>{p.name}</span><strong>{votes.filter(v => v.target === i).length} votes</strong></div>)}</div><p className="muted">Walang player ang nakakuha ng higit sa kalahati ng kabuuang boto. Walang matatanggal at walang role na ire-reveal.</p><button className="primary-btn w-full" onClick={continueNextRound}>CONTINUE TO ROUND {roundNumber + 1} →</button></> : <><div className="text-5xl">🃏</div><h2 className="section-title">SINO KAYA SIYA?</h2><div className="space-y-2 text-left">{players.map((p, i) => <div className="stat-card flex items-center justify-between" key={i}><span>{p.name}</span><strong>{votes.filter(v => v.target === i).length} votes</strong></div>)}</div><p className="muted">May majority vote. Handa ka na bang malaman kung sino ang napili?</p><button className="primary-btn w-full" onClick={() => setRevealIdentity(true)}>IPAKITA KUNG SINO</button>{revealIdentity && <div className="reveal-panel mx-auto"><div className="eyebrow">ROUND {roundNumber} · REVEALED PLAYER</div><div className="role-title text-rose-300">{players[accusedIndex]?.name}</div><div className="mt-3 text-2xl font-black">{players[accusedIndex]?.role === 'impostor' ? 'IMPOSTOR!' : 'CREWMATE'}</div><button className="primary-btn mt-5 w-full" onClick={resolveAccused}>{players[accusedIndex]?.role === 'impostor' ? 'CONTINUE TO FINAL GUESS' : 'ELIMINATE & CONTINUE'}</button></div>}</>}</div>}
      {stage === 'final-guess' && <div className="panel my-auto space-y-5 text-center"><div className="text-5xl">🃏</div><div className="eyebrow">FINAL GUESS · ROUND {roundNumber}</div><h2 className="section-title">Hulaan ang secret word!</h2><p className="muted">{players[accusedIndex]?.name}, isang huling pagkakataon para manalo ang impostor team.</p><input className="field" placeholder={t.final} value={finalGuess} onChange={e => setFinalGuess(e.target.value)}/><button className="primary-btn w-full" onClick={submitAccusedGuess} disabled={!finalGuess.trim()}>SUBMIT FINAL GUESS</button></div>}
      {stage === 'game-over' && <div className="panel my-auto space-y-5 text-center"><div className="text-5xl">🏆</div><div className="eyebrow">GAME OVER · ROUND {roundNumber}</div><h2 className="section-title">{finalResult === 'impostor' ? 'IMPOSTORS WIN!' : 'CREWMATES WIN!'}</h2><p className="muted">Secret word: <strong>{game.secretWord[language]}</strong></p><div className="space-y-2 text-left">{players.map((p, i) => <div className="stat-card flex items-center justify-between" key={i}><span>{p.name}</span><strong>{p.role === 'impostor' ? 'IMPOSTOR' : 'CREWMATE'} {eliminated.includes(i) ? '· ELIMINATED' : ''}</strong></div>)}</div><button className="primary-btn w-full" onClick={reset}>{t.restart}</button></div>}
            <footer className="mt-auto pt-8 text-center text-[10px] tracking-widest text-white/35">SINO ANG IMPOSTOR? · VERSION 1.3.0</footer>
    </div>
  </main>;
}
