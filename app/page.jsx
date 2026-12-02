'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { wordPacks } from '../data/words';

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];
const TIMER_OPTIONS = [10, 15, 20, 30, 45, 60, 120, 180, 300];
const HARD_WORDS = new Set(['Tarsier', 'Buwaya', 'Bayanihan', 'Arnis', 'Paliparan', 'Sinigang', 'Kalabaw', 'KBL', 'Pochero', 'Dugong', 'Pangolin', 'Talampas', 'Tangway', 'Entomologo', 'Kartograpo', 'Almires', 'Kudkuran', 'Pahiyas', 'Harana', 'Sepak Takraw', 'Sikaran']);
const translations = {
  fil: { title: 'SINO ANG IMPOSTOR?', tagline: 'HULAAN. MAGKUNWARI. MANALO.', categories: 'Pumili ng mga kategorya', players: 'Mga Player', add: '+ ADD PLAYER', save: 'SAVE PLAYERS', load: 'Saved Players', groupName: 'Pangalan ng grupo', start: 'SIMULAN ANG LARO', impostors: 'Bilang ng Impostors', info: 'Imp​​ostor information', none: 'Walang clue', clue: 'Category clue', decoy: 'Decoy word', timers: 'Mga Timer', per: 'Timer bawat player', round: 'Timer ng buong clue round', seconds: 'segundo', minutes: 'minuto', noTimer: 'Walang timer', sound: 'Sound effects', autoSkip: 'Auto-skip kapag naubos ang oras', tap: 'PINDUTIN PARA I-REVEAL', hide: 'ITAGO AT IPASA', next: 'SUSUNOD NA PLAYER', discussion: 'CLUE ROUND', first: 'Unang magbibigay ng clue', begin: 'SIMULAN ANG CLUE ROUND', done: 'TAPOS NA ANG TURN', timeUp: 'TIME IS UP!', voting: 'TAPOS NA ANG CLUE ROUND', restart: 'BAGONG LARO', crew: 'CREWMATE KA', impostor: 'IMPOSTOR KA!', secret: 'SECRET WORD', final: 'FINAL GUESS', saveOk: 'Na-save ang player group!' },
  en: { title: 'WHO IS THE IMPOSTOR?', tagline: 'GUESS. BLUFF. WIN.', categories: 'Choose categories', players: 'Players', add: '+ ADD PLAYER', save: 'SAVE PLAYERS', load: 'Saved Players', groupName: 'Group name', start: 'START GAME', impostors: 'Number of impostors', info: 'Impostor information', none: 'No clue', clue: 'Category clue', decoy: 'Decoy word', timers: 'Timers', per: 'Per-player timer', round: 'Overall clue round timer', seconds: 'seconds', minutes: 'minutes', noTimer: 'No timer', sound: 'Sound effects', autoSkip: 'Auto-skip when time expires', tap: 'TAP TO REVEAL', hide: 'HIDE AND PASS', next: 'NEXT PLAYER', discussion: 'CLUE ROUND', first: 'First player to give a clue', begin: 'START CLUE ROUND', done: 'END MY TURN', timeUp: 'TIME IS UP!', voting: 'CLUE ROUND FINISHED', restart: 'NEW GAME', crew: 'YOU ARE A CREWMATE', impostor: 'YOU ARE THE IMPOSTOR!', secret: 'SECRET WORD', final: 'FINAL GUESS', saveOk: 'Player group saved!' }
};

function DetectiveMark({ className = '' }) {
  return <img src="/joker-detective.png" alt="Masked Joker detective" className={`h-full w-full object-contain ${className}`} />;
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
  const [birthDate, setBirthDate] = useState('');
  const [isAdult, setIsAdult] = useState(null);
  const t = translations[language];
  const categoryKeys = Object.keys(wordPacks);
  const [selectedCategories, setSelectedCategories] = useState(['pagkain', 'hayop', 'lugar']);
  const [randomCategory, setRandomCategory] = useState(false);
  const [wordDifficulty, setWordDifficulty] = useState('random');
  const [names, setNames] = useState(DEFAULT_NAMES);
  const [groupName, setGroupName] = useState('Barkada');
  const [savedGroups, setSavedGroups] = useState([]);
  const [impostorCount, setImpostorCount] = useState(1);
  const [impostorMode, setImpostorMode] = useState('none');
  const [impostorAwareness, setImpostorAwareness] = useState('aware');
  const [impostorAlliance, setImpostorAlliance] = useState('team');
  const [eliminationMode, setEliminationMode] = useState(true);
  const [randomWordsOn, setRandomWordsOn] = useState(false);
  const [perTimerOn, setPerTimerOn] = useState(true);
  const [roundTimerOn, setRoundTimerOn] = useState(true);
  const [perSeconds, setPerSeconds] = useState(30);
  const [roundSeconds, setRoundSeconds] = useState(180);
  const [soundOn, setSoundOn] = useState(true);
  const [autoSkip, setAutoSkip] = useState(true);
  const [game, setGame] = useState(null);
  const [stage, setStage] = useState('age-gate');
  const [setupPanel, setSetupPanel] = useState('main');
  const [index, setIndex] = useState(0);
  const [distributionOrder, setDistributionOrder] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [revealAnimating, setRevealAnimating] = useState(false);
  const [revealAutoClosed, setRevealAutoClosed] = useState(false);
  const [revealClosing, setRevealClosing] = useState(false);
  const [firstPlayer, setFirstPlayer] = useState(0);
  const [turnOrder, setTurnOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [perRemaining, setPerRemaining] = useState(30);
  const [roundRemaining, setRoundRemaining] = useState(180);
  const [timeoutNotice, setTimeoutNotice] = useState(false);
  const [finalGuess, setFinalGuess] = useState('');
  const [finalResult, setFinalResult] = useState(null);
  const timerLock = useRef(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const [eliminated, setEliminated] = useState([]);
  const [voterOrder, setVoterOrder] = useState([]);
  const [voterIndex, setVoterIndex] = useState(0);
  const [ballots, setBallots] = useState([]);
  const [voteTally, setVoteTally] = useState([]);
  const [voteChoice, setVoteChoice] = useState('');
  const [voteRemaining, setVoteRemaining] = useState(30);
  const [accusedIndex, setAccusedIndex] = useState(null);
  const [voteOutcome, setVoteOutcome] = useState(null);
  const [voteTimerOn, setVoteTimerOn] = useState(true);
  const [voteSeconds, setVoteSeconds] = useState(20);
  const [partyMode, setPartyMode] = useState(false);
  const [partyIntensity, setPartyIntensity] = useState('light');
  const [partyRoll, setPartyRoll] = useState(null);
  const [partyPrompt, setPartyPrompt] = useState(null);
  const [partyReturnStage, setPartyReturnStage] = useState('setup');
  const [drawQueue, setDrawQueue] = useState([]);
  const [drawIndex, setDrawIndex] = useState(0);
  const [drawCard, setDrawCard] = useState(null);
  const [drawRevealed, setDrawRevealed] = useState(false);
  const [drawChoice, setDrawChoice] = useState(false);
  const [drawCountForPlayer, setDrawCountForPlayer] = useState(0);
  const [usedPrompts, setUsedPrompts] = useState([]);
  const [dareTimerOn, setDareTimerOn] = useState(true);
  const [dareSeconds, setDareSeconds] = useState(30);
  const [dareRemaining, setDareRemaining] = useState(30);
  const [dareTimeUp, setDareTimeUp] = useState(false);


  useEffect(() => {
    try {
      setSavedGroups(JSON.parse(localStorage.getItem('sia-player-groups') || '[]'));
      const ageStatus = localStorage.getItem('sia-age-status');
      if (ageStatus === 'adult' || ageStatus === 'minor') {
        setIsAdult(ageStatus === 'adult');
        setStage('home');
      }
    } catch { setSavedGroups([]); }
  }, []);

  function submitBirthDate() {
    if (!birthDate) { alert(language === 'fil' ? 'Ilagay muna ang iyong birth date.' : 'Please enter your date of birth.'); return; }
    const today = new Date();
    const dob = new Date(`${birthDate}T00:00:00`);
    if (Number.isNaN(dob.getTime()) || dob > today) { alert(language === 'fil' ? 'Hindi valid ang birth date.' : 'Please enter a valid birth date.'); return; }
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
    const adult = age >= 18;
    setIsAdult(adult);
    setBirthDate('');
    try { localStorage.setItem('sia-age-status', adult ? 'adult' : 'minor'); } catch {}
    setStage('home');
  }

  useEffect(() => {
    if (!partyPrompt || partyPrompt.kind !== 'dare' || !dareTimerOn || dareTimeUp) return;
    if (dareRemaining <= 0) {
      setDareTimeUp(true);
      if (soundOn) playTone('alarm');
      return;
    }
    if (dareRemaining <= 5 && soundOn) playTone('tick');
    const id = window.setTimeout(() => setDareRemaining(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [partyPrompt, dareTimerOn, dareRemaining, dareTimeUp, soundOn]);
  const players = game?.players || [];
  const currentPlayerIndex = distributionOrder[index] ?? index;
  const currentPlayer = players[currentPlayerIndex];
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

  const partyDrawDeck = [
    { type: 'truth', icon: '💬', title: 'TRUTH', detail: 'May tanong kang kailangang sagutin nang tapat.' },
    { type: 'dare', icon: '🎭', title: 'DARE', detail: 'May challenge kang kailangang gawin.' },
    { type: 'choose', icon: '🎯', title: 'IKAW ANG PIPILI', detail: 'Pumili ng TRUTH o DARE. Walang PASS sa pagpipiliang ito.' },
    ...(isAdult ? [
      { type: 'sip1', icon: '🥤', title: 'SIP 1', detail: 'Adult-only card. Walang obligasyong uminom; puwedeng non-alcoholic alternative.' },
      { type: 'sip2', icon: '🥤', title: 'SIP 2', detail: 'Adult-only card. Walang obligasyong uminom; puwedeng non-alcoholic alternative.' }
    ] : []),
    { type: 'pass', icon: '🃏', title: 'PASS – MA MUNA!', detail: 'Special card! Sa pagkakataong ito, wala kang kailangang gawin.' }
  ];
  const truthPrompts = [
    'Ano ang pinaka-nakakahiya mong ginawa sa harap ng crush mo?',
    'Sino sa barkada ang pinaka-maaasahan kapag may problema?',
    'Ano ang pinakakatawang palusot na ginamit mo para hindi sumama?',
    'Anong sikreto mong talent ang hindi alam ng karamihan?',
    'Sino rito ang pinaka-malamang maligaw kahit may Google Maps?',
    'Ano ang pinaka-OA mong reaction sa isang simpleng bagay?',
    'Ano ang huling bagay na sinearch mo na medyo nakakahiya?',
    'Sino sa barkada ang pinakamaingay kapag gutom?',
    'Ano ang pinaka-weird mong food combination na gusto mo?',
    'Anong kanta ang kabisado mo pero ikinahihiya mong aminin?',
    'Kung may isang player kang makakasama sa zombie apocalypse, sino at bakit?',
    'Ano ang pinakamatagal mong paghahanda bago umalis?',
    'Sino ang pinakamagaling magtago ng tawa sa seryosong usapan?',
    'Ano ang pinaka-funny mong childhood memory?',
    'Kung magiging artista ka, anong role ang bagay sa iyo?',
    'Ano ang pinakamalaking budol purchase mo?',
    'Sino rito ang pinaka-likely maging milyonaryo at bakit?',
    'Ano ang pinakamasamang haircut na naranasan mo?',
    'Anong nickname ang ayaw mong itawag sa iyo?',
    'Ano ang pinaka-kalokohang ginawa mo dahil bored ka?',
    'Sino sa barkada ang laging may baong kwento?',
    'Ano ang pinaka-weird na panaginip na natatandaan mo?',
    'Kung may time machine ka, anong moment ang babalikan mo?',
    'Ano ang pinaka-nakakatawang misunderstanding na naranasan mo?',
    'Sino ang pinaka-malamang makatulog sa gitna ng movie?',
    'Anong simpleng bagay ang mabilis makasira ng mood mo?',
    'Ano ang pinaka-awkward mong first impression sa isang tao?',
    'Kung may sariling reality show ka, ano ang title nito?',
    'Sino ang pinaka-malamang magdala ng maling gamit sa outing?',
    'Anong pagkain ang kaya mong kainin nang ilang araw sunod-sunod?',
    'Ano ang pinaka-recent na bagay na ipinagpaliban mo kahit alam mong kailangan mo nang gawin?',
    'Anong ugali mo sa bahay ang madalas mapansin o mapuna ng pamilya mo?',
    'Sino sa pamilya mo ang pinakamadalas mong hingan ng payo, at bakit?',
    'Anong simpleng gawaing bahay ang lagi mong iniiwasan?',
    'Ano ang pinakahuling pagkakataong napatawa ka nang sobra sa bahay o sa labas?',
    'Anong pagkain sa inyong bahay ang hinahanap-hanap mo kapag wala ka roon?',
    'May kapitbahay ka bang may nakakatawang habit? Ikuwento nang hindi pinapangalanan.',
    'Ano ang pinaka-awkward mong nangyari sa tindahan, palengke, o convenience store?',
    'Anong bagay sa kwarto mo ang matagal mo nang dapat ayusin?',
    'Kapag may bisita sa bahay, ano ang unang bagay na gusto mong itago?',
    'Anong maliit na kasinungalingan ang nasabi mo para makaiwas sa gawaing bahay?',
    'Sino ang una mong tinatawagan kapag may magandang balita?',
    'Ano ang pinakanakakatawang nangyari sa isang family outing o lakad?',
    'Anong habit mo kapag kinakabahan na hindi napapansin ng iba?',
    "Anong bagay ang gusto mong matutunan pero lagi mong sinasabing 'sa susunod na lang'?",
    'Ano ang pinaka-memorable mong sablay sa school, trabaho, o group activity?',
    'Anong kanta ang nagpapaalala sa isang tao o panahon sa buhay mo?',
    'Kung may isang araw kang walang responsibilidad, paano mo ito gugugulin?',
    'Ano ang pinakahuling bagay na ipinagpasalamat mo sa isang tao pero hindi mo nasabi?',
    'Anong simpleng bagay sa inyong lugar ang gusto mong baguhin o pagandahin?'
  ];
  const darePrompts = [
    'Magbigay ng dramatic na speech na parang kontrabida sa pelikula.',
    'Kumanta ng chorus ng paborito mong kanta.',
    'Gayahin ang isang cartoon character sa loob ng 15 segundo.',
    'Magbigay ng tatlong sincere na papuri sa player na nasa kanan mo.',
    'Maglakad na parang runway model habang may imaginary camera.',
    'Magpanggap na news anchor at i-report ang nangyayari sa kwarto.',
    'Mag-deliver ng hugot line na parang nasa teleserye finale.',
    'Mag-announce ng boxing match at ipakilala ang dalawang player.',
    'Sumayaw nang 10 segundo na walang music.',
    'Magpanggap na robot na bagong natutong magsalita.',
    'I-spell ang pangalan mo gamit ang katawan o kamay.',
    'Magbenta ng ordinaryong kutsara na parang luxury item.',
    'Gumawa ng sariling superhero pose at pangalan.',
    'Mag-voice acting ng kontrabida, hero, at narrator sa iisang eksena.',
    'Mag-rap ng pangalan ng tatlong player.',
    'Magpanggap na cooking show host at magturo gumawa ng hangin.',
    'Magbigay ng acceptance speech para sa award na ikaw lang ang nanalo.',
    'Gayahin ang slow-motion entrance ng action star.',
    'Magpanggap na tour guide at i-describe ang pinakamalapit na upuan.',
    'Magsalita na parang royal announcer hanggang sa susunod mong turn.',
    'Gumawa ng 5-second commercial para sa tsinelas.',
    'Magpanggap na may invisible pet at ipakilala ito sa lahat.',
    'Magbigay ng weather report gamit ang sobrang dramatic na boses.',
    'Gumawa ng dance move at pangalanan ito.',
    'Magpanggap na ikaw ang principal at magbigay ng funny school announcement.',
    'I-reenact ang eksena ng taong nakakita ng ipis.',
    'Magbigay ng motivational speech tungkol sa kanin.',
    'Magpanggap na influencer at mag-review ng isang bagay na nasa harap mo.',
    'Mag-pose na parang cover model ng magazine at gumawa ng headline.',
    'Magsabi ng tongue twister nang tatlong beses nang mabilis.',
    'Magbigay ng 15-second weather report tungkol sa lagay ng panahon sa loob ng bahay.',
    'Magpanggap na nagbebenta ng walis bilang pinakamahal na gadget sa teleshopping.',
    'Maglakad papunta sa pinto na parang slow-motion entrance ng superhero.',
    'Magbigay ng 20-second speech kung bakit dapat ikaw ang maging mayor ng inyong sala.',
    'Gayahin ang tunog ng tatlong bagay na makikita sa paligid; hulaan ng barkada.',
    'Mag-interview ng unan o upuan na parang sikat na celebrity.',
    'Magpanggap na customer na nagrereklamo dahil masyadong masarap ang ulam.',
    'Magbigay ng dramatic apology sa isang bagay na nasa mesa.',
    "Mag-announce ng 'breaking news' tungkol sa nawawalang tsinelas.",
    'Magpanggap na tour guide at ipasyal ang barkada sa pinakamalapit na sulok.',
    'Mag-pose ng tatlong beses na parang passport photo, graduation photo, at action poster.',
    'Mag-voice acting ng taong nakakita ng ipis pero ayaw magpakita ng takot.',
    'Magbenta ng isang basong tubig gamit ang 15-second commercial pitch.',
    'Magpanggap na alarm clock at gisingin ang barkada sa pinaka-OA na paraan.',
    'Gumawa ng 10-second dance na inspired ng pag-aabang sa food delivery.',
    'Magbigay ng motivational speech sa isang kutsara na pagod na pagod na.',
    'Magkunwaring sports commentator habang may player na simpleng umiinom ng tubig.',
    'Magpanggap na nagla-live selling ng isang bagay na hawak mo ngayon.',
    'Magbigay ng 3-line rap tungkol sa lugar na kinaroroonan ninyo.',
    'Mag-reenact ng taong nagmamadali pero nakalimutan kung saan siya pupunta.'
  ];
  const wildTruthPrompts = [
    'Ano ang pinaka-OA mong ginawa para mapansin ng crush mo?',
    'Sino rito ang pinaka-posibleng maging meme at bakit?',
    'Ano ang pinaka-kalokohang dahilan kung bakit ka nahuli?',
    'Kung may award ang barkada sa pagiging late, sino ang champion?',
    'Ikuwento ang pinaka-funny mong sablay sa isang lakad.',
    'Sino ang pinaka-malamang mag-chat ng “OTW” kahit hindi pa naliligo?',
    'Ano ang pinaka-cringe mong post noong high school?',
    'Sino ang pinaka-malamang maging artista sa isang barangay teleserye?',
    'Ano ang pinakamasakit na hugot na kunwari ay joke lang?',
    'Sino ang may pinaka-confident na maling sagot sa barkada?',
    'Ano ang pinaka-funny mong excuse sa pagiging late?',
    'Sino ang pinaka-malamang makipag-away sa self-checkout machine?',
    'Ano ang pinaka-weird na bagay na ginawa mo habang akala mo walang nakatingin?',
    'Kung may roast battle, sino ang ayaw mong makalaban?',
    'Sino ang pinaka-malamang magdala ng ulam pero walang kanin?',
    'Ano ang pinaka-kalokohang dare na nagawa mo na?',
    'Sino ang may pinakamalakas na “main character energy”?',
    'Anong bagay ang ipinagyayabang mo kahit hindi naman kailangan?',
    'Sino ang pinaka-malamang magkamali ng group chat?',
    'Ano ang pinaka-dramatic mong reaction sa maliit na problema?',
    'Sino ang pinaka-malamang maging viral dahil sa accidental video?',
    'Kung lahat kayo ay nasa reality show, sino ang unang matatanggal?',
    'Ano ang pinaka-funny mong sablay sa pagpapacute?',
    'Sino ang pinaka-malamang makipag-usap sa sarili sa public?',
    'Anong harmless na kalokohan ang gusto mong ulitin?',
    'Sino ang pinaka-malamang magdala ng karaoke sa camping?',
    'Ano ang pinakamasayang kasinungalingang sinabi mo para sa surprise party?',
    'Sino ang pinaka-malamang mag-order ng pagkain para sa buong table?',
    'Kung may barkada Olympics, anong event ang siguradong panalo ka?',
    'Sino ang pinaka-malamang magtago ng snacks sa bag?',
    'Ano ang pinaka-funny mong dahilan kung bakit hindi ka agad umuwi?',
    'Sino sa barkada ang pinaka-malamang magkunwaring busy kapag may hugasin?',
    'Anong chat message ang ilang beses mong in-edit bago mo ipinadala?',
    'Ano ang pinaka-OA mong reaction nang may biglang dumating na bisita?',
    'Sino ang pinaka-malamang magtago ng pagkain para may midnight snack?',
    'Ano ang pinakanakakahiya mong maling tawag sa isang tao?',
    'Anong household chore ang kaya mong gawing dahilan para magpahinga?',
    'Sino sa barkada ang pinaka-malamang maging chismis reporter ng barangay?',
    'Ano ang pinaka-funny mong experience sa public transport o pila?',
    'Anong simpleng bagay ang ginagawa mo kapag akala mong walang nakatingin?',
    'Sino ang pinaka-malamang makalimot kung bakit siya pumasok sa isang kwarto?',
    'Ano ang pinakahuling bagay na nawala mo kahit nasa harap mo lang pala?',
    'Kung may CCTV sa bahay, anong eksena mo ang siguradong magiging viral?',
    'Sino ang pinaka-malamang magdala ng maraming gamit para sa isang oras na lakad?',
    'Ano ang pinaka-funny mong excuse kapag hindi mo narinig ang unang tawag sa iyo?',
    'Sino rito ang pinaka-malamang maging dramatic kapag gutom na?',
    'Ano ang kakaibang habit mo habang naghihintay ng reply?',
    'Anong bagay sa paligid ninyo ang may pinaka-strong personality kung tao ito?',
    'Sino ang pinaka-malamang magkamali ng bahay kapag gabi at pagod?',
    'Ano ang pinaka-kalokohang plano mong naisip kasama ang barkada pero hindi natuloy?'
  ];
  const wildDarePrompts = [
    'Mag-deliver ng 10-second teleserye breakup scene na sobrang dramatic.',
    'Mag-rap ng pangalan ng lahat ng players na parang battle intro.',
    'Mag-pose na parang action-movie poster at bigyan ito ng title.',
    'Gayahin ang announcer ng boxing match habang ipinapakilala ang player sa kanan.',
    'Magbigay ng fake campaign speech para maging President ng Barkada.',
    'Mag-perform ng 15-second concert finale kahit walang kanta.',
    'Magpanggap na customer service agent na tinatawagan ng alien.',
    'I-present ang tsinelas na parang bagong flagship smartphone.',
    'Maglakad na parang kontrabida na papasok sa final boss battle.',
    'Gumawa ng 3 poses: model, superhero, at taong nakakita ng ipis.',
    'Magbigay ng weather forecast na parang may world-ending storm.',
    'Mag-acting ng isang buong breakup gamit ang tatlong facial expressions lang.',
    'Magpanggap na vlogger at gumawa ng 20-second room tour.',
    'Magbigay ng dramatic voice-over sa player na kumukuha ng tubig.',
    'Mag-rap battle laban sa isang unan o upuan.',
    'Gumawa ng sariling national anthem ng barkada sa loob ng 10 segundo.',
    'Magpanggap na game show host at magtanong ng sobrang dali pero dramatic.',
    'I-reenact ang isang taong nagmamadaling maghanap ng cellphone na hawak pala niya.',
    'Magpanggap na superhero na ang power ay maghugas ng pinggan.',
    'Magbigay ng acceptance speech para sa “Pinaka-Makulit ng Gabi”.',
    'Gumawa ng fake perfume commercial gamit ang pangalan mo.',
    'Magpanggap na sports commentator habang may player na simpleng tumatayo.',
    'Mag-deliver ng hugot line na parang final line sa pelikula.',
    'Gayahin ang isang alarm clock na ayaw patayin.',
    'Magpanggap na tour guide sa isang lugar na isang metro lang ang laki.',
    'Gumawa ng dance challenge na tatlong galaw at turuan ang barkada.',
    'Magpanggap na chef at i-review ang tubig na parang fine dining.',
    'Magbigay ng 10-second villain laugh na may tatlong variation.',
    'Mag-recruit ng player sa imaginary superhero team gamit ang sales pitch.',
    'Magpanggap na reporter na nag-iinterview ng isang sapatos.',
    'Magbigay ng 20-second campaign speech para mahalal na Barangay Captain ng inyong sala.',
    'Mag-live selling ng pinakamalapit na tsinelas na parang limited-edition luxury item.',
    'Magpanggap na traffic enforcer at ayusin ang daloy ng mga taong nakaupo.',
    'Gumawa ng 15-second teleserye scene tungkol sa nawawalang kanin.',
    'Mag-rap battle laban sa isang electric fan o bentilador.',
    'Magpanggap na vlogger na nagre-review ng kisame at bigyan ito ng rating.',
    'Magbigay ng dramatic confession sa isang basong tubig.',
    'Mag-acting na celebrity na nahuli ng paparazzi habang kumukuha ng pagkain.',
    'Mag-announce ng boxing match sa pagitan ng kutsara at tinidor.',
    "Gumawa ng sariling dance move na pinamagatang 'Walang Pamasahe Pauwi'.",
    'Magpanggap na principal at magbigay ng announcement tungkol sa nawawalang baon.',
    'Magbigay ng 20-second horror narration tungkol sa tunog ng refrigerator.',
    'Magpanggap na flight attendant at i-demo ang safety instructions gamit ang unan.',
    'Magbigay ng weather forecast na may bagyo sa kusina at maaraw sa sala.',
    'Mag-reenact ng taong nagtatago ng snacks nang may biglang pumasok.',
    'Magpanggap na talent judge at bigyan ng score ang isang ordinaryong bagay sa paligid.',
    'Magbigay ng 15-second rap tungkol sa pangalan ng inyong lugar.',
    'Magpanggap na may cooking show at turuan ang barkada gumawa ng imaginary adobo.',
    'Mag-acting ng isang taong nagising at napagtantong Monday na naman.',
    'Mag-perform ng 3 magkakaibang laugh: kontrabida, cartoon, at taong nahuling kumain ng huling piraso.'
  ];
  function openPartyTools() {
    setPartyReturnStage(stage);
    setPartyRoll(null);
    setPartyPrompt(null);
    setStage('party-tools');
  }
  function pickPartyPrompt(kind) {
    const bank = kind === 'truth'
      ? (partyIntensity === 'wild' ? wildTruthPrompts : truthPrompts)
      : (partyIntensity === 'wild' ? wildDarePrompts : darePrompts);
    const key = `${partyIntensity}:${kind}`;
    const used = usedPrompts.filter(x => x.startsWith(`${key}:`)).map(x => x.slice(key.length + 1));
    let remaining = bank.filter(x => !used.includes(x));
    if (!remaining.length) {
      setUsedPrompts(old => old.filter(x => !x.startsWith(`${key}:`)));
      remaining = bank;
    }
    const text = remaining[Math.floor(Math.random() * remaining.length)];
    setUsedPrompts(old => [...old, `${key}:${text}`]);
    setPartyPrompt({ kind, text });
    if (kind === 'dare') {
      setDareRemaining(dareSeconds);
      setDareTimeUp(false);
    } else {
      setDareRemaining(dareSeconds);
      setDareTimeUp(false);
    }
  }
  function rollPartyCard() {
    const result = partyDrawDeck[Math.floor(Math.random() * partyDrawDeck.length)];
    setPartyRoll(result);
    if (result.type === 'truth' || result.type === 'dare') pickPartyPrompt(result.type);
    else setPartyPrompt(null);
  }
  function rollTruthOrDare(kind) { pickPartyPrompt(kind); }
  function startLoserDraw() {
    const losingRole = finalResult === 'crew' ? 'impostor' : 'crew';
    const queue = players.map((player, playerIndex) => ({ player, playerIndex }))
      .filter(item => item.player.role === losingRole);
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    setDrawQueue(queue);
    setDrawIndex(0);
    setDrawCard(null);
    setDrawRevealed(false);
    setDrawChoice(false);
    setDrawCountForPlayer(0);
    setPartyPrompt(null);
    setStage('party-draw');
  }
  function drawForCurrentPlayer() {
    const available = partyDrawDeck.filter(card => card.type !== drawCard?.type);
    const card = available[Math.floor(Math.random() * available.length)];
    setDrawCard(card);
    setDrawRevealed(true);
    setDrawChoice(card.type === 'choose');
    setDrawCountForPlayer(count => count + 1);
    if (card.type === 'truth' || card.type === 'dare') pickPartyPrompt(card.type);
    else setPartyPrompt(null);
  }
  function redrawForCurrentPlayer() {
    setDrawCard(null);
    setDrawRevealed(false);
    setDrawChoice(false);
    setPartyPrompt(null);
  }
  function chooseDrawPrompt(kind) {
    setDrawChoice(false);
    pickPartyPrompt(kind);
  }
  function nextDrawPlayer() {
    if (drawIndex + 1 < drawQueue.length) {
      setDrawIndex(v => v + 1);
      setDrawCard(null);
      setDrawRevealed(false);
      setDrawChoice(false);
      setDrawCountForPlayer(0);
      setPartyPrompt(null);
    } else {
      setPartyRoll(null);
      setPartyPrompt(null);
      setStage('party-rematch');
    }
  }
  function startGame() {
    const clean = names.map(n => n.trim()).filter(Boolean);
    if (clean.length < 4 || clean.length > 20) return alert('Kailangan ng 4–20 players.');
    if (!randomCategory && !selectedCategories.length) return alert('Pumili muna ng kahit isang category.');
    if (impostorCount < 1 || impostorCount >= clean.length) return alert('Invalid na bilang ng impostors.');
    const categoryPool = randomCategory ? categoryKeys : selectedCategories;
    let pool = categoryPool.flatMap(k => (wordPacks[k]?.words || []).map(w => ({ ...w, category: wordPacks[k].label[language][0].toUpperCase() + wordPacks[k].label[language].slice(1), difficulty: w.difficulty || (HARD_WORDS.has(w.fil) ? 'hard' : 'easy') })));
    if (wordDifficulty !== 'random') pool = pool.filter(w => w.difficulty === wordDifficulty);
    if (!pool.length) return alert('Walang salita sa napiling difficulty. Piliin ang Random o ibang category.');
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const ids = clean.map((_, i) => i).sort(() => Math.random() - 0.5);
    const impostors = new Set(ids.slice(0, impostorCount));
    const playersData = clean.map((name, i) => ({ name, role: impostors.has(i) ? 'impostor' : 'crew' }));
    setGame({
      players: playersData,
      secretWord: chosen,
      impostorMode,
      impostors: [...impostors],
      selectedCategories: [...categoryPool],
      wordDifficulty,
      impostorAwareness: clean.length > 0 && impostorCount >= 2 ? impostorAwareness : 'aware',
      impostorAlliance: clean.length > 0 && impostorCount >= 2 && impostorAwareness === 'aware' ? impostorAlliance : 'lone',
      eliminationMode
    });
    setDistributionOrder(clean.map((_, i) => i)); setIndex(0); setRevealed(false); setRevealAutoClosed(false); setRevealClosing(false); setStage('cards'); setFinalResult(null); setFinalGuess(''); setRoundNumber(1); setEliminated([]); setBallots([]); setVoteOutcome(null); setAccusedIndex(null);
  }
  function finishDistribution() {
    const alive = players.map((p, i) => ({ p, i })).filter(x => !eliminated.includes(x.i)).map(x => x.i);
    const first = alive[Math.floor(Math.random() * alive.length)];
    setFirstPlayer(first);
    const startAt = alive.indexOf(first);
    setTurnOrder([...alive.slice(startAt), ...alive.slice(0, startAt)]);
    setTurnIndex(0); setPerRemaining(perSeconds); setRoundRemaining(roundSeconds); setStage('round-ready');
  }
  function beginRound() { setStage('clues'); setPerRemaining(perSeconds); setRoundRemaining(roundSeconds); timerLock.current = false; }
  function nextTurn(timeout = false) {
    timerLock.current = false; setTimeoutNotice(false);
    if (turnIndex + 1 >= turnOrder.length) { prepareVotingRoom(); return; }
    setTurnIndex(v => v + 1); setPerRemaining(perSeconds);
  }
  useEffect(() => {
    if (!revealClosing) return;
    const id = setTimeout(() => {
      setRevealed(false);
      setRevealClosing(false);
      setRevealAnimating(false);
      setRevealAutoClosed(true);
    }, 560);
    return () => clearTimeout(id);
  }, [revealClosing]);

  useEffect(() => {
    if (stage !== 'clues' || (!perTimerOn && !roundTimerOn)) return;
    const id = setInterval(() => {
      if (roundTimerOn) setRoundRemaining(v => Math.max(0, v - 1));
      if (perTimerOn) setPerRemaining(v => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, perTimerOn, roundTimerOn]);
  useEffect(() => {
    if (stage !== 'clues') return;
    if (perTimerOn && perRemaining > 0 && perRemaining <= 5 && soundOn) playTone('tick');
    if (roundTimerOn && roundRemaining === 0) {
      if (soundOn) playTone('alarm'); prepareVotingRoom(); return;
    }
    if (perTimerOn && perRemaining === 0 && !timerLock.current) {
      timerLock.current = true;
      if (soundOn) playTone('alarm');
      if (autoSkip) { setTimeoutNotice(true); setTimeout(() => nextTurn(true), 850); }
      else setStage('timeout');
    }
  }, [perRemaining, roundRemaining, stage, perTimerOn, roundTimerOn, soundOn, autoSkip]);
  useEffect(() => {
    if (stage !== 'voting' || !voteTimerOn) return;
    const id = setInterval(() => setVoteRemaining(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [stage, voteTimerOn, voterIndex]);
  useEffect(() => {
    if (stage !== 'voting' || !voteTimerOn) return;
    if (voteRemaining > 0 && voteRemaining <= 5 && soundOn) playTone('tick');
    if (voteRemaining === 0 && !timerLock.current) {
      timerLock.current = true;
      if (soundOn) playTone('alarm');
      submitVote(null);
    }
  }, [voteRemaining, stage, voteTimerOn, soundOn]);
  const activePlayerIndex = turnOrder[turnIndex] ?? firstPlayer;
  const activePlayer = players[activePlayerIndex];
  function prepareVotingRoom() {
    const alive = players.map((p, i) => ({ p, i })).filter(x => !eliminated.includes(x.i)).map(x => x.i);
    setVoterOrder([...alive].sort(() => Math.random() - 0.5)); setVoteTally([]); setStage('round-end');
  }
  function openVoting() {
    setVoterIndex(0); setBallots([]); setVoteChoice(''); setVoteRemaining(voteSeconds); setStage('voting'); timerLock.current = false;
  }
  function submitVote(choice) {
    const next = [...ballots, choice]; setBallots(next); setVoteChoice(''); timerLock.current = false;
    if (voterIndex + 1 >= voterOrder.length) {
      const counts = new Map(); next.filter(v => v !== null).forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
      const ranked = [...counts.entries()].sort((a,b) => b[1] - a[1]);
      setVoteTally(ranked);
      const hasTie = ranked.length > 1 && ranked[0][1] === ranked[1][1];
      const winner = ranked.length && ranked[0][1] >= 2 && !hasTie ? ranked[0][0] : null;
      setAccusedIndex(winner); setVoteOutcome(winner === null ? 'no-majority' : 'majority'); setStage('vote-suspense');
    } else { setVoterIndex(v => v + 1); setVoteRemaining(voteSeconds); timerLock.current = false; }
  }
  function nextClueRound(eliminatedIndices = eliminated) {
    setRoundNumber(v => v + 1); setFinalGuess(''); setFinalResult(null);
    if (randomWordsOn && game) {
      // Keep the exact same player roles and impostor identities; only rotate the secret word.
      const keys = game.selectedCategories || selectedCategories;
      let pool = keys.flatMap(k => (wordPacks[k]?.words || []).map(w => ({ ...w, category: wordPacks[k].label[language][0].toUpperCase() + wordPacks[k].label[language].slice(1), difficulty: w.difficulty || (HARD_WORDS.has(w.fil) ? 'hard' : 'easy') })));
      if (game.wordDifficulty && game.wordDifficulty !== 'random') pool = pool.filter(w => w.difficulty === game.wordDifficulty);
      const previousWord = game.secretWord?.[language];
      const freshPool = pool.filter(w => w[language] !== previousWord);
      const choices = freshPool.length ? freshPool : pool;
      const nextWord = choices[Math.floor(Math.random() * choices.length)];
      setGame(old => ({ ...old, secretWord: nextWord }));
      const activeIndices = players.map((_, i) => i).filter(i => !eliminatedIndices.includes(i));
      setDistributionOrder(activeIndices); setIndex(0); setRevealed(false); setRevealAnimating(false); setRevealAutoClosed(false); setRevealClosing(false);
      setStage('cards');
      return;
    }
    finishDistribution();
  }
  function resolveAccusation(correctGuess) {
    if (accusedIndex === null) return;
    const accusedIsImpostor = players[accusedIndex].role === 'impostor';

    // A correct Impostor final guess wins immediately. A wrong final guess eliminates
    // that Impostor in either mode. A wrongly accused Crewmate only gets eliminated
    // when Elimination Mode is enabled; otherwise the Impostors win immediately.
    if (accusedIsImpostor && correctGuess) {
      setFinalResult('impostor');
      setStage('game-over');
      return;
    }
    if (!accusedIsImpostor && !eliminationMode) {
      setFinalResult('impostor');
      setStage('game-over');
      return;
    }

    const nextEliminated = [...eliminated, accusedIndex];
    setEliminated(nextEliminated);
    if (accusedIsImpostor && !correctGuess) {
      const remainingImpostors = players.filter((p,i) => p.role === 'impostor' && !nextEliminated.includes(i)).length;
      if (remainingImpostors === 0) { setFinalResult('crew'); setStage('game-over'); return; }
    }
    const alive = players.filter((p,i) => !nextEliminated.includes(i));
    const impostorsAlive = alive.filter(p => p.role === 'impostor').length;
    const crewAlive = alive.length - impostorsAlive;
    if (impostorsAlive === 0) { setFinalResult('crew'); setStage('game-over'); return; }
    if (impostorsAlive >= crewAlive) { setFinalResult('impostor'); setStage('game-over'); return; }
    nextClueRound(nextEliminated);
  }
  function reset() { setGame(null); setStage('home'); setDistributionOrder([]); setRevealed(false); setRevealAutoClosed(false); setIndex(0); setTimeoutNotice(false); setRoundNumber(1); setEliminated([]); setBallots([]); setVoteOutcome(null); setAccusedIndex(null); }

  return <main className="min-h-screen px-4 py-5 sm:px-6">
    <div className="mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-xl flex-col">
      {stage !== 'home' && <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3"><div className="app-brand-mark"><img src="/app-icon.png" alt="Sino ang Impostor app icon"/></div><div><div className="text-lg font-extrabold tracking-tight">SINO ANG IMPOSTOR?</div><div className="text-[10px] tracking-[.22em] text-amber-200">HULAAN · MAGKUNWARI · MANALO</div></div></div>
        <div className="flex items-center gap-2">{partyMode && <button className="rounded-full border border-amber-300/50 px-3 py-2 text-xs font-bold text-amber-200" onClick={openPartyTools}>🎲 PARTY</button>}<button className="rounded-full border border-white/20 px-3 py-2 text-xs font-bold" onClick={() => setLanguage(language === 'fil' ? 'en' : 'fil')}>{language === 'fil' ? 'EN' : 'TL'}</button></div>
      </header>}

      {stage === 'age-gate' && <section className="panel my-auto space-y-5 text-center">
        <img src="/app-icon.png" alt="SINO ANG IMPOSTOR? logo" className="mx-auto h-24 w-24 rounded-2xl"/>
        <div className="comic-burst-label">AGE CHECK · JANG FAMILY</div>
        <h1 className="section-title">{language === 'fil' ? 'ILANG TAON KA NA?' : 'HOW OLD ARE YOU?'}</h1>
        <p className="muted">{language === 'fil' ? 'Ilagay ang iyong birth date para maitakda ang angkop na Party Tools. Hindi ise-save o ipapadala ang mismong birth date.' : 'Enter your date of birth to show the appropriate Party Tools. Your full birth date will not be stored or sent.'}</p>
        <label className="block text-left text-sm font-bold">{language === 'fil' ? 'Birth Date' : 'Date of birth'}</label>
        <input className="field w-full" type="date" value={birthDate} max={new Date().toISOString().slice(0,10)} onChange={event => setBirthDate(event.target.value)} />
        <button className="primary-btn w-full" onClick={submitBirthDate}>{language === 'fil' ? 'MAGPATULOY →' : 'CONTINUE →'}</button>
        <button className="secondary-btn w-full" onClick={() => setLanguage(language === 'fil' ? 'en' : 'fil')}>{language === 'fil' ? 'ENGLISH' : 'FILIPINO'}</button>
        <p className="muted text-xs">{language === 'fil' ? 'Ang 18 pababa ay hindi makakakita ng alcohol-related cards o inuman prompts. Ang age check ay self-declared at hindi ID verification.' : 'Players under 18 will not see alcohol-related cards or drinking prompts. This is a self-declared age check, not identity verification.'}</p>
      </section>}

      {stage === 'home' && <section className="home-screen comic-home">
        <div className="impostor-wall" aria-hidden="true">{Array.from({length: 8}, (_, i) => <span key={i}>IMPOSTOR&nbsp; IMPOSTOR&nbsp; IMPOSTOR</span>)}</div>
        <div className="comic-bubble bubble-one">SINO ANG<br/>NAGLILIHIM? <b>?!</b></div>
        <div className="comic-bubble bubble-two">HUWAG<br/>MAGPAHALATA! <b>💬</b></div>
        <div className="comic-bubble bubble-three">CLUE LANG...<br/>WALANG REVEAL! <b>👀</b></div>
        <div className="comic-bubble comic-bubble-back bubble-four">HULI KA! <b>💥</b></div>
        <div className="comic-bubble comic-bubble-back bubble-five">SINO ANG SINUNGALING? <b>?!</b></div>
        <div className="comic-bubble comic-bubble-back bubble-six">BLUFF MODE: ON! <b>😈</b></div>
        <div className="comic-bubble comic-bubble-back bubble-seven">HUWAG KANG KURAP! <b>👁️</b></div>
        <div className="comic-bubble comic-bubble-back bubble-eight">GOOD LUCK, CREW! <b>⚡</b></div>
        <div className="home-hero-copy"><div className="home-kicker">A SOCIAL DEDUCTION PARTY GAME</div><h1>SINO ANG<br/><span>IMPOSTOR?</span></h1><p>HULAAN · MAGKUNWARI · MANALO</p></div>
        <div className="home-art-wrap">
          <div className="eye-glow" aria-hidden="true"></div>
          <img src="/joker-detective.png" alt="Masked Impostor detective" className="home-art"/>
          <div className="home-laugh-text" aria-label="HAHAHAHA">HAHAHAHA!</div>
        </div>
        <div className="home-actions">
          <button className="home-start-btn" onClick={() => { setSetupPanel('main'); setStage('setup'); }}><span>SIMULAN NA</span><span className="home-start-arrow" aria-hidden="true">➜</span></button>
          <button className="home-how-btn" onClick={() => setStage('how-to-play')}>❔ PAANO LARUIN?</button>
          <div className="online-coming"><span>🌐</span> ONLINE MODE <b>COMING SOON</b></div>
        </div>
      </section>}

      {stage === 'how-to-play' && <section className="panel how-to-panel space-y-4">
        <div className="flex items-center justify-between"><div><div className="comic-burst-label">PLAYER GUIDE</div><h1 className="section-title">{language === 'fil' ? 'PAANO LARUIN?' : 'HOW TO PLAY'}</h1></div><button className="secondary-btn" onClick={() => setStage('home')}>← HOME</button></div>
        <p className="muted">{language === 'fil' ? 'Basahin muna ang gabay. Ipasa ang cellphone nang palihim sa bawat player. 4–20 players ang puwedeng maglaro sa iisang device.' : 'Read this guide before starting. Secretly pass the phone to each player. 4–20 players can play on one device.'}</p>
        <div className="how-step"><span className="how-icon">🎂</span><div><b>{language === 'fil' ? '0. BIRTH DATE AT AGE CHECK' : '0. BIRTH DATE AND AGE CHECK'}</b><p>{language === 'fil' ? 'Bago pumasok sa Home, ilagay ang birth date. Kung 18 pababa, awtomatikong nakatago ang SIP at lahat ng alcohol-related cards. Hindi ise-save ang mismong birth date; age group lang ang itatala sa browser. Self-declared check ito.' : 'Before entering Home, enter your date of birth. If under 18, SIP and all alcohol-related cards are hidden automatically. The full birth date is not saved; only the age band is kept in the browser. This is a self-declared check.'}</p></div></div>

        <div className="how-step"><span className="how-icon">👥</span><div><b>{language === 'fil' ? '1. IHANDA ANG MGA PLAYER' : '1. SET UP THE PLAYERS'}</b><p>{language === 'fil' ? 'Maglagay ng 4–20 pangalan o pumili ng naka-save na player group. Pumili ng isa o higit pang category, o RANDOM CATEGORY. Piliin din kung RANDOM, MADALI o MAHIRAP ang salita.' : 'Enter 4–20 names or load a saved player group. Choose one or more categories, or RANDOM CATEGORY. Select RANDOM, EASY, or HARD word difficulty.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🃏</span><div><b>{language === 'fil' ? '2. SILIPIN ANG SECRET CARD' : '2. REVEAL YOUR SECRET CARD'}</b><p>{language === 'fil' ? 'Kapag pangalan mo na ang lumabas, ikaw lang ang hahawak sa card para makita ang role at secret word, clue o decoy. Bitawan para kusang maitago ang card. Huwag ipakita o sabihin ang laman sa iba.' : 'When your name appears, only you should hold the card to see your role and secret word, clue, or decoy. Release to hide it again. Do not show or say what is on your card.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🗣️</span><div><b>{language === 'fil' ? '3. CLUE ROUND' : '3. CLUE ROUND'}</b><p>{language === 'fil' ? 'Random ang unang magbibigay ng clue. Salitan ang lahat sa pagbibigay ng pahiwatig tungkol sa secret word. Huwag banggitin ang mismong salita. Makinig kung may clue na malabo, huli, o ginagaya lang ang sinabi ng iba.' : 'A random player starts. Take turns giving a hint about the secret word without saying the word itself. Listen for clues that are vague, late, or copied from someone else.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🗳️</span><div><b>{language === 'fil' ? '4. VOTING ROOM' : '4. VOTING ROOM'}</b><p>{language === 'fil' ? 'Pagkatapos ng clue round, boboto nang palihim ang bawat natitirang player. Kailangan ng hindi bababa sa 2 boto at dapat walang tabla sa pinakamataas na boto para magkaroon ng majority. Puwedeng mag-SKIP. Kapag tabla o walang majority, walang matatanggal at susunod ang bagong round.' : 'After the clue round, each active player votes privately. A unique leader with at least 2 votes is needed for a majority. Players may SKIP. A tie or no majority means nobody is eliminated and another round begins.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🎯</span><div><b>{language === 'fil' ? '5. FINAL GUESS AT PANALO' : '5. FINAL GUESS AND WIN'}</b><p>{language === 'fil' ? 'Kapag Impostor ang naboto, bibigyan siya ng pagkakataong hulaan ang secret word. Kapag tama, mananalo ang Impostor team. Kapag mali, matatanggal ang Impostor. Kapag Crewmate ang maling naboto sa Classic Mode, panalo agad ang Impostors.' : 'If an Impostor is voted out, they get one chance to guess the secret word. A correct guess wins the game for the Impostors; a wrong guess eliminates that Impostor. In Classic Mode, wrongly voting out a Crewmate gives the Impostors the win immediately.'}</p></div></div>

        <div className="comic-burst-label mt-5">{language === 'fil' ? 'MGA GAME MODE' : 'AVAILABLE GAME MODES'}</div>
        <h2 className="section-title">{language === 'fil' ? 'PUMILI NG PARAAN NG PAGLALARO' : 'CHOOSE HOW TO PLAY'}</h2>
        <div className="how-step"><span className="how-icon">🎭</span><div><b>{language === 'fil' ? 'CLASSIC / STANDARD MODE' : 'CLASSIC / STANDARD MODE'}</b><p>{language === 'fil' ? 'Naka-OFF ang Elimination Mode. Kapag Crewmate ang natanggal sa majority vote, game over at panalo ang Impostors. Kung Impostor ang naboto, may Final Guess siya para nakawin ang panalo.' : 'Elimination Mode is OFF. If a Crewmate is wrongly voted out by majority, the game ends and the Impostors win. A voted-out Impostor gets a Final Guess to steal the win.'}</p></div></div>
        <div className="how-step"><span className="how-icon">☠️</span><div><b>{language === 'fil' ? 'ELIMINATION MODE' : 'ELIMINATION MODE'}</b><p>{language === 'fil' ? 'Kapag naka-ON, ang player na may unique majority vote ay matatanggal kahit Crewmate o Impostor. Hindi na siya makakapagbigay ng clue o makakaboto sa mga susunod na round. Magpapatuloy ang laro hangga’t may natitirang laban.' : 'When ON, the player with a unique majority vote is eliminated whether they are a Crewmate or Impostor. Eliminated players cannot give clues or vote in later rounds. Play continues while the game remains undecided.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🎲</span><div><b>{language === 'fil' ? 'RANDOM WORDS MODE' : 'RANDOM WORDS MODE'}</b><p>{language === 'fil' ? 'Kapag naka-ON at walang majority vote, papalitan ang secret word sa susunod na round. Pareho pa rin ang mga nakatalagang Impostor; bagong word lang ang ibibigay sa mga active player.' : 'When ON and a vote has no majority, the next round gets a new secret word. The same players remain Impostors; only the word changes for active players.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🕵️</span><div><b>{language === 'fil' ? 'MULTI-IMPOSTOR MODE' : 'MULTI-IMPOSTOR MODE'}</b><p>{language === 'fil' ? 'Pumili ng 2 o higit pang Impostors. Sa AWARE, alam nilang Impostor sila; sa UNAWARE, hindi ipinapaalam sa kanila ang role. Kapag AWARE, puwedeng TEAM IMPOSTOR para makilala ang kakampi o LONE WOLF para hindi malaman ang ibang Impostors.' : 'Choose 2 or more Impostors. AWARE tells them their role; UNAWARE does not reveal it. When AWARE, choose TEAM IMPOSTOR so they know their allies, or LONE WOLF so they do not know the other Impostors.'}</p></div></div>
        <div className="how-step"><span className="how-icon">💡</span><div><b>{language === 'fil' ? 'IMPOSTOR CLUE OPTIONS' : 'IMPOSTOR CLUE OPTIONS'}</b><p>{language === 'fil' ? 'Sa setup, piliin kung walang clue, CATEGORY CLUE (category lang ang makikita ng Impostor), o DECOY WORD (ibang salitang kaugnay ang makikita niya).' : 'In setup, choose No Clue, CATEGORY CLUE (the Impostor sees only the category), or DECOY WORD (they see a related decoy word).'}</p></div></div>
        <div className="how-step"><span className="how-icon">⏱️</span><div><b>{language === 'fil' ? 'TIMER AT SOUND OPTIONS' : 'TIMERS AND SOUND OPTIONS'}</b><p>{language === 'fil' ? 'Puwedeng i-on o i-off ang timer bawat player, buong clue round, at voting timer. May sound effects at auto-skip kapag naubos ang oras. Kung naka-off ang timer, walang countdown.' : 'Turn the per-player timer, full clue-round timer, and voting timer on or off independently. Sound effects and auto-skip are also optional. When a timer is off, there is no countdown.'}</p></div></div>
        <div className="how-step"><span className="how-icon">🍻</span><div><b>{language === 'fil' ? 'BARKADA / PARTY MODE' : 'BARKADA / PARTY MODE'}</b><p>{language === 'fil' ? 'Optional ito. Pagkatapos ng game, bubunot ang natalong team ng comic-style party cards gaya ng Truth, Dare, Ikaw ang Pipili, o Sip 1 / Sip 2. May LIGHT / CHILL at BARKADA / MAS MAKULIT. May selectable countdown timer ang Dare. Kung under 18, hindi lalabas ang SIP o anumang alcohol-related card. Walang dapat piliting uminom o gumawa ng dare.' : 'This is optional. After the game, the losing team draws comic-style party cards such as Truth, Dare, Choose Truth or Dare, or Sip 1 / Sip 2. Choose LIGHT / CHILL or BARKADA / WILDER. Dares can use a selectable countdown. Players under 18 will not see SIP or alcohol-related cards. Nobody should be pressured to drink or perform a dare.'}</p></div></div>

        <div className="how-step"><span className="how-icon">⏳</span><div><b>{language === 'fil' ? 'DARE COUNTDOWN' : 'DARE COUNTDOWN'}</b><p>{language === 'fil' ? 'Sa Party Tools, puwedeng i-ON o i-OFF ang Dare Timer at pumili ng 10, 15, 20, 30, 45, 60 o 90 segundo. Awtomatikong magsisimula ang countdown kapag lumabas ang Dare; may ticking sa huling 5 segundo at alarm kapag ubos na ang oras.' : 'In Party Tools, turn the Dare Timer on or off and choose 10, 15, 20, 30, 45, 60, or 90 seconds. The countdown starts when a Dare appears, ticks during the final 5 seconds, and sounds an alarm when time is up.'}</p></div></div>

        <div className="comic-burst-label mt-5">QUICK FAQ</div>
        <h2 className="section-title">{language === 'fil' ? 'MGA MADALAS ITANONG' : 'FREQUENTLY ASKED QUESTIONS'}</h2>
        <div className="how-faq"><b>{language === 'fil' ? 'Paano mahuhuli ang Impostor?' : 'How do you find the Impostor?'}</b><p>{language === 'fil' ? 'Pakinggan ang mga clue na malabo, huli, o kinopya sa iba. Magtanong ng follow-up, ikumpara ang mga clue, saka bumoto. Tandaan: may Final Guess ang Impostor kapag siya ang naboto.' : 'Listen for clues that are vague, late, or copied from someone else. Ask a follow-up question, compare clues, then vote. Remember: a voted-out Impostor gets a Final Guess.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Sino ang Impostor?' : 'Who is the Impostor?'}</b><p>{language === 'fil' ? 'Random na pinipili ang isa o higit pang Impostors sa bawat bagong laro depende sa setup. Ang Crewmates ay makakakita ng secret word; ang Impostor ay makakakita ng role notice at clue/decoy kung pinagana sa settings.' : 'One or more Impostors are assigned randomly at the start of each new game, depending on setup. Crewmates see the secret word; Impostors see their role notice and a clue or decoy if enabled in settings.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Libre ba at kailangan ba ng internet?' : 'Is the game free and does it need internet?'}</b><p>{language === 'fil' ? 'Ang kasalukuyang version ay local pass-and-play sa iisang device. Hindi kailangan ng account o online room para maglaro. Maaaring kailanganin ang internet sa unang pag-load ng hosted website.' : 'The current version is local pass-and-play on one device. No account or online room is needed to play. Internet may be needed to initially load the hosted website.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Ilang player ang puwede?' : 'How many players can play?'}</b><p>{language === 'fil' ? '4 hanggang 20 players sa iisang cellphone o device.' : '4 to 20 players on one phone or device.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Ano ang epekto ng Random Words?' : 'What does Random Words do?'}</b><p>{language === 'fil' ? 'Kapag naka-ON at walang majority vote, bagong secret word ang ipapamahagi sa susunod na round. Hindi nagbabago ang nakatalagang Impostor.' : 'When enabled and there is no majority vote, a new secret word is distributed in the next round. The assigned Impostor does not change.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Puwede bang higit sa isa ang Impostor?' : 'Can there be more than one Impostor?'}</b><p>{language === 'fil' ? 'Oo. Pumili ng 2 o higit pa sa setup kung sapat ang dami ng players. Puwedeng AWARE o UNAWARE, at TEAM IMPOSTOR o LONE WOLF kapag naaangkop.' : 'Yes. Select 2 or more in setup when the group is large enough. Choose AWARE or UNAWARE, and TEAM IMPOSTOR or LONE WOLF when available.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Paano gumagana ang clue at decoy?' : 'How do clue and decoy options work?'}</b><p>{language === 'fil' ? 'NO CLUE: role notice lang. CATEGORY CLUE: category lang ang makikita ng Impostor. DECOY WORD: makakakita siya ng ibang kaugnay na salita.' : 'NO CLUE: role notice only. CATEGORY CLUE: the Impostor sees only the category. DECOY WORD: they see a different but related word.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'May timer ba sa Dare?' : 'Are Dares timed?'}</b><p>{language === 'fil' ? 'Oo. Puwedeng i-off o pumili ng 10 hanggang 90 segundo. Makikita ang countdown habang ginagawa ang challenge.' : 'Yes. Turn it off or choose 10 to 90 seconds. The countdown stays visible while the challenge is being performed.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'Bakit walang SIP card sa akin?' : 'Why can’t I see SIP cards?'}</b><p>{language === 'fil' ? 'Ang alcohol-related cards ay nakatago kapag ang age check ay under 18. Truth at Dare at iba pang kid-safe party tools ay maaari pa ring gamitin.' : 'Alcohol-related cards are hidden when the age check is under 18. Truth, Dare, and other kid-safe party tools remain available.'}</p></div>
        <div className="how-faq"><b>{language === 'fil' ? 'May online multiplayer na ba?' : 'Is online multiplayer available?'}</b><p>{language === 'fil' ? 'COMING SOON pa ang Online Mode. Ang kasalukuyang laro ay pass-and-play sa iisang device.' : 'Online Mode is still COMING SOON. The current game is pass-and-play on one device.'}</p></div>
        <button className="primary-btn w-full" onClick={() => { setSetupPanel('main'); setStage('setup'); }}>{language === 'fil' ? 'NAINTINDIHAN KO — SIMULAN NA →' : 'GOT IT — START GAME →'}</button>
      </section>}

      {stage === 'setup' && <div className="setup-shell">
        {setupPanel === 'main' ? <>
          <div className="setup-topline"><div><div className="comic-burst-label">GAME CONFIGURATION</div><h1 className="section-title">GAME SETUP</h1></div><span className="setup-version">JANG FAMILY</span></div>
          <div className="setup-mode-choice">
            <div className="setup-mode-card active"><span>📱</span><div><b>PASS THE PHONE</b><small>Everyone uses one screen</small></div><span className="mode-check">✓</span></div>
            <div className="setup-mode-card disabled"><span>📶</span><div><b>PLAY ONLINE</b><small>Coming soon</small></div></div>
          </div>
          <p className="setup-intro">Ipasa ang phone. Bawat player ay lihim na titingin sa kaniyang role.</p>
          <div className="setup-menu-list">
            <button className="setup-menu-row" onClick={() => setSetupPanel('players')}><span className="setup-menu-icon">👆</span><span className="setup-menu-copy"><b>Players</b><small>{names.length} players · {savedGroups.length} saved groups</small></span><strong>{names.length}</strong><span className="setup-chevron">›</span></button>
            <button className="setup-menu-row" onClick={() => setSetupPanel('impostors')}><span className="setup-menu-icon">👻</span><span className="setup-menu-copy"><b>Impostors & Clues</b><small>{impostorCount} impostor{impostorCount > 1 ? 's' : ''} · {impostorMode === 'none' ? 'No clue' : impostorMode === 'category' ? 'Category clue' : 'Decoy word'}</small></span><strong>{impostorCount}</strong><span className="setup-chevron">›</span></button>
            <button className="setup-menu-row" onClick={() => setSetupPanel('categories')}><span className="setup-menu-icon">👀</span><span className="setup-menu-copy"><b>Categories & Words</b><small>{randomCategory ? 'Random category' : `${selectedCategories.length} categories`} · {wordDifficulty.toUpperCase()}</small></span><span className="setup-menu-value">{randomCategory ? 'RANDOM' : `${selectedCategories.length} selected`}</span><span className="setup-chevron">›</span></button>
            <button className="setup-menu-row" onClick={() => setSetupPanel('modes')}><span className="setup-menu-icon">🎮</span><span className="setup-menu-copy"><b>Game Modes</b><small>{[randomWordsOn && 'Random Words', eliminationMode && 'Elimination', partyMode && 'Party Tools'].filter(Boolean).join(' · ') || 'Standard game'}</small></span><span className="setup-menu-value">EDIT</span><span className="setup-chevron">›</span></button>
            <button className="setup-menu-row" onClick={() => setSetupPanel('timers')}><span className="setup-menu-icon">⏱️</span><span className="setup-menu-copy"><b>Time Limit</b><small>{roundTimerOn ? 'Round timer ON' : 'No round timer'} · {perTimerOn ? 'Player timer ON' : 'Player timer OFF'}</small></span><span className={`setup-mini-toggle ${roundTimerOn ? 'on' : ''}`} onClick={e => { e.stopPropagation(); setRoundTimerOn(v => !v); }}><i/></span><span className="setup-chevron">›</span></button>
            <button className="setup-menu-row" onClick={() => setSetupPanel('timers')}><span className="setup-menu-icon">🕒</span><span className="setup-menu-copy"><b>Duration</b><small>Clue round duration</small></span><span className="setup-menu-value">{roundTimerOn ? (roundSeconds < 60 ? `${roundSeconds} sec` : `${roundSeconds / 60} min`) : 'OFF'}</span><span className="setup-chevron">›</span></button>
          </div>
          <button className="primary-btn setup-start-btn" onClick={startGame}>{t.start} →</button>
        </> : <>
          <div className="setup-panel-header"><button className="setup-back-btn" onClick={() => setSetupPanel('main')}>‹ <span>BACK</span></button><div><div className="comic-burst-label">GAME SETUP</div><h1 className="section-title">{({players:'PLAYERS',impostors:'IMPOSTORS & CLUES',categories:'CATEGORIES & WORDS',modes:'GAME MODES',timers:'TIME SETTINGS'})[setupPanel]}</h1></div></div>
          <div className="setup-panel-content">
            {setupPanel === 'players' && <section className="panel space-y-4"><div className="flex items-center justify-between"><h2 className="section-title">{t.players} ({names.length})</h2><span className="muted text-xs">4–20 players</span></div>
              {names.map((name, i) => <div className="flex items-center gap-2" key={i}><span className="w-7 text-xs font-bold text-amber-200">{i + 1}.</span><input className="field" value={name} onChange={e => setNames(old => old.map((n, j) => j === i ? e.target.value : n))} placeholder={`Player ${i + 1}`}/><button aria-label="Remove player" disabled={names.length <= 4} onClick={() => setNames(old => old.filter((_, j) => j !== i))} className="remove-btn">×</button></div>)}
              <button disabled={names.length >= 20} onClick={() => setNames(old => [...old, `Player ${old.length + 1}`])} className="add-btn">{t.add}</button>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]"><input className="field" value={groupName} onChange={e => setGroupName(e.target.value)} placeholder={t.groupName}/><button className="secondary-btn" onClick={savePlayers}>{t.save}</button></div>
              {savedGroups.length > 0 && <div className="space-y-2"><label className="muted text-xs">{t.load}</label><div className="flex flex-wrap gap-2">{savedGroups.map(g => <button key={g.name} className="saved-chip" onClick={() => loadGroup(g.name)}>{g.name} · {g.players.length}</button>)}</div></div>}
            </section>}
            {setupPanel === 'impostors' && <><section className="panel space-y-4"><label className="block text-sm font-semibold">{t.impostors}<select className="field mt-2" value={impostorCount} onChange={e => setImpostorCount(Number(e.target.value))}>{Array.from({ length: Math.max(1, names.length - 1) }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}</select></label><fieldset><legend className="mb-2 text-sm font-semibold">IMPOSTOR CLUE</legend><div className="grid gap-2">{[['none', t.none], ['category', t.clue], ['decoy', t.decoy]].map(([v, label]) => <label className="option-row" key={v}><input type="radio" checked={impostorMode === v} onChange={() => setImpostorMode(v)} name="impostor-mode"/>{label}</label>)}</div></fieldset></section>
              {impostorCount >= 2 && <section className="panel space-y-4 comic-feature-panel"><div className="comic-burst-label">MULTI-IMPOSTOR RULES</div><h2 className="section-title">🎭 IMPOSTOR MODE</h2><fieldset className="space-y-2"><legend className="font-extrabold">IMPOSTOR AWARENESS</legend><label className="option-row"><input type="radio" name="awareness" checked={impostorAwareness === 'aware'} onChange={() => setImpostorAwareness('aware')}/><span><strong>AWARE</strong><small className="block muted">Alam ng Impostor na siya ay Impostor.</small></span></label><label className="option-row"><input type="radio" name="awareness" checked={impostorAwareness === 'unaware'} onChange={() => setImpostorAwareness('unaware')}/><span><strong>UNAWARE</strong><small className="block muted">Hindi ipapakita ang tunay niyang role.</small></span></label></fieldset><fieldset className="space-y-2"><legend className="font-extrabold">IMPOSTOR ALLIANCE</legend><label className={`option-row ${impostorAwareness === 'unaware' ? 'opacity-50' : ''}`}><input type="radio" name="alliance" disabled={impostorAwareness === 'unaware'} checked={impostorAlliance === 'team'} onChange={() => setImpostorAlliance('team')}/><span><strong>TEAM IMPOSTOR</strong><small className="block muted">Alam nila kung sino ang magkakampi.</small></span></label><label className={`option-row ${impostorAwareness === 'unaware' ? 'opacity-50' : ''}`}><input type="radio" name="alliance" disabled={impostorAwareness === 'unaware'} checked={impostorAlliance === 'lone'} onChange={() => setImpostorAlliance('lone')}/><span><strong>LONE WOLF</strong><small className="block muted">Hindi nila kilala ang ibang Impostors.</small></span></label></fieldset></section>}</>}
            {setupPanel === 'categories' && <section className="panel space-y-4"><div><h2 className="section-title">{t.categories}</h2><p className="muted">Puwedeng pumili ng higit sa isang category.</p></div><label className={`check-card random-category-card ${randomCategory ? 'check-card-active' : ''}`}><input type="checkbox" checked={randomCategory} onChange={e => setRandomCategory(e.target.checked)}/><span>🎲 RANDOM CATEGORY <small className="block muted">Pumili mula sa lahat ng category</small></span></label><div className={`grid grid-cols-2 gap-2 ${randomCategory ? 'opacity-50' : ''}`}>{categoryKeys.map(key => <label key={key} className={`check-card category-check-card ${selectedCategories.includes(key) ? 'check-card-active' : ''}`}><input type="checkbox" checked={selectedCategories.includes(key)} disabled={randomCategory} onChange={() => toggleCategory(key)}/><span className="category-icon" aria-hidden="true">{wordPacks[key].icon || '🎯'}</span><span className="category-name">{wordPacks[key].label[language]}</span><span className="category-checkmark" aria-hidden="true">{selectedCategories.includes(key) ? '✓' : '+'}</span></label>)}</div><div className="difficulty-picker"><div className="comic-burst-label">WORD DIFFICULTY</div><div className="grid grid-cols-3 gap-2">{[['random','🎲 RANDOM'],['easy','🟢 MADALI'],['hard','🔥 MAHIRAP']].map(([value,label]) => <button type="button" key={value} onClick={() => setWordDifficulty(value)} className={`difficulty-chip ${wordDifficulty === value ? 'difficulty-chip-active' : ''}`}>{label}</button>)}</div><p className="muted text-xs">Ang difficulty ay tumutukoy sa hirap hulaan o bigyan ng clue ang salita.</p></div><button className="text-left text-xs font-bold text-amber-200 underline" onClick={() => setSelectedCategories(selectedCategories.length === categoryKeys.length ? [] : categoryKeys)}>{selectedCategories.length === categoryKeys.length ? 'Clear all' : 'Select all categories'}</button></section>}
            {setupPanel === 'modes' && <><section className="panel comic-feature-panel space-y-3"><div className="comic-burst-label">NEW GAME MODE</div><h2 className="section-title">🎲 RANDOM WORDS</h2><label className="option-row justify-between"><span><strong>Random Words bawat Round</strong><small className="block muted mt-1">Kapag walang majority vote, bagong secret word sa susunod na round. Pareho pa rin ang Impostors.</small></span><input type="checkbox" checked={randomWordsOn} onChange={e => setRandomWordsOn(e.target.checked)}/></label></section><section className="panel space-y-3"><div className="comic-burst-label">SURVIVAL RULES</div><h2 className="section-title">☠️ ELIMINATION MODE</h2><label className="option-row justify-between"><span><strong>Enable Elimination Mode</strong><small className="block muted mt-1">Kapag may unique majority vote, matatanggal ang napiling player kahit Crewmate.</small></span><input type="checkbox" checked={eliminationMode} onChange={e => setEliminationMode(e.target.checked)}/></label><p className="muted text-xs">{eliminationMode ? 'ON: Unti-unting mababawasan ang players.' : 'OFF: Kapag maling naboto ang Crewmate, panalo ang Impostors.'}</p></section><section className="panel space-y-3"><div className="comic-burst-label">BARKADA SPECIAL</div><h2 className="section-title">🍻 PARTY TOOLS</h2><label className="option-row justify-between"><span><strong>I-enable ang Party Mode</strong><small className="block muted mt-1">Truth, Dare at iba pang party cards pagkatapos ng game.</small></span><input type="checkbox" checked={partyMode} onChange={e => setPartyMode(e.target.checked)}/></label>{partyMode && <><label className="block text-sm font-semibold">Party vibe<select className="field mt-2" value={partyIntensity} onChange={e => setPartyIntensity(e.target.value)}><option value="light">Light / Chill</option><option value="wild">Barkada / Mas Makulit</option></select></label><p className="muted text-xs">Under 18: walang SIP o alcohol-related cards. Walang pamimilit sa pag-inom o dare.</p><button type="button" className="secondary-btn w-full" onClick={openPartyTools}>🃏 BUKSAN ANG PARTY TOOLS</button></>}</section></>}
            {setupPanel === 'timers' && <section className="panel space-y-4"><h2 className="section-title">{t.timers}</h2><div className="option-row justify-between"><span>{t.per}</span><input type="checkbox" checked={perTimerOn} onChange={e => setPerTimerOn(e.target.checked)}/></div>{perTimerOn && <select className="field" value={perSeconds} onChange={e => setPerSeconds(Number(e.target.value))}>{TIMER_OPTIONS.map(n => <option value={n} key={n}>{n < 60 ? `${n} ${t.seconds}` : `${n / 60} ${t.minutes}`}</option>)}</select>}<div className="option-row justify-between"><span>{t.round}</span><input type="checkbox" checked={roundTimerOn} onChange={e => setRoundTimerOn(e.target.checked)}/></div>{roundTimerOn && <select className="field" value={roundSeconds} onChange={e => setRoundSeconds(Number(e.target.value))}>{[60,120,180,300,600,900].map(n => <option value={n} key={n}>{n < 60 ? `${n} sec` : `${n / 60} ${t.minutes}`}</option>)}</select>}<div className="option-row justify-between"><span>Voting timer</span><input type="checkbox" checked={voteTimerOn} onChange={e => setVoteTimerOn(e.target.checked)}/></div>{voteTimerOn && <select className="field" value={voteSeconds} onChange={e => setVoteSeconds(Math.max(10, Number(e.target.value)))}>{[10,15,20,30,45,60,90,120].map(n => <option value={n} key={n}>{n} seconds</option>)}</select>}<div className="option-row justify-between"><span>{t.sound}</span><input type="checkbox" checked={soundOn} onChange={e => setSoundOn(e.target.checked)}/></div><div className="option-row justify-between"><span>{t.autoSkip}</span><input type="checkbox" checked={autoSkip} onChange={e => setAutoSkip(e.target.checked)}/></div></section>}
          </div>
          <button className="secondary-btn setup-done-btn" onClick={() => setSetupPanel('main')}>DONE ✓</button>
          <button className="primary-btn setup-start-btn" onClick={startGame}>{t.start} →</button>
        </>}
      </div>}

      {stage === 'privacy' && <section className="panel my-auto space-y-4">
        <div className="flex items-center justify-between"><h1 className="section-title">PRIVACY POLICY</h1><button className="secondary-btn" onClick={() => setStage('home')}>← HOME</button></div>
        <p className="muted text-sm">Last updated: December 2026</p>
        <h2 className="font-extrabold">Information stored on your device</h2>
        <p className="muted text-sm">The current local party-game version does not require an account. Saved player groups are stored in your browser's local storage on the device you use. Game roles and words are used during the current session.</p>
        <h2 className="font-extrabold">Online services and hosting</h2>
        <p className="muted text-sm">The app is hosted online. The hosting provider may process standard technical information such as request logs to deliver and secure the website. This version does not provide online multiplayer, user profiles, or a public leaderboard.</p>
        <h2 className="font-extrabold">Age check and date of birth</h2>
        <p className="muted text-sm">The app asks for a birth date to classify the session as under 18 or 18+. The full date of birth is used only in the browser to calculate the age and is not saved or sent to the app server. Only the resulting age band (adult/minor) is saved in this browser so the appropriate Party Tools can be shown. This is a self-declared age check, not identity or government-ID verification. Clear this site's browser storage to reset the age selection.</p>
        <h2 className="font-extrabold">Children and responsible use</h2>
        <p className="muted text-sm">Players under 18 will not see alcohol-related cards or drinking prompts. Party Mode is optional and must not pressure anyone to consume alcohol or perform a dare. Do not use the game while driving or operating equipment.</p>
        <h2 className="font-extrabold">Your choices</h2>
        <p className="muted text-sm">You can clear saved player groups by clearing this site's browser storage. This policy must be reviewed and updated before adding analytics, accounts, online play, payments, or other data collection.</p>
        <button className="secondary-btn w-full" onClick={() => { try { localStorage.removeItem('sia-age-status'); } catch {} setBirthDate(''); setIsAdult(null); setStage('age-gate'); }}>UPDATE AGE CHECK</button>
        <p className="muted text-xs">Publisher: JANG FAMILY · Contact details will be added before public app-store release.</p>
      </section>}
      {stage === 'terms' && <section className="panel my-auto space-y-4">
        <div className="flex items-center justify-between"><h1 className="section-title">TERMS OF USE</h1><button className="secondary-btn" onClick={() => setStage('home')}>← HOME</button></div>
        <p className="muted text-sm">Last updated: December 2026</p>
        <h2 className="font-extrabold">Use of the game</h2><p className="muted text-sm">SINO ANG IMPOSTOR? is provided as a casual entertainment game. Players are responsible for using it respectfully and following applicable laws.</p>
        <h2 className="font-extrabold">Party Mode and safety</h2><p className="muted text-sm">Party Mode prompts are optional entertainment only. No player must drink alcohol or perform a dare. Anyone may pass, stop, or choose a non-alcoholic alternative without penalty. Never drink and drive. Do not use alcohol if under the legal drinking age, pregnant, taking incompatible medication, or advised not to drink.</p>
        <h2 className="font-extrabold">Availability and purchases</h2><p className="muted text-sm">Features may change as the app develops. Online multiplayer, ratings, in-app purchases, and restore-purchase functions are not currently available. No purchase is offered by this version.</p>
        <h2 className="font-extrabold">Disclaimer</h2><p className="muted text-sm">The game is provided for entertainment. The publisher does not guarantee uninterrupted availability. These draft terms should receive legal review before commercial distribution.</p>
        <p className="muted text-xs">Publisher: JANG FAMILY</p>
      </section>}
      {stage === 'party-tools' && <section className="panel my-auto space-y-5 text-center">
        <div className="flex items-center justify-between"><div className="comic-burst-label">TROPANG MGA LASENGGERO 😂</div><button className="secondary-btn" onClick={() => setStage(partyReturnStage)}>← BALIK</button></div>
        <img src="/chaos-barkada.png" alt="CHAOS and BARKADA comic burst artwork" className="party-comic-logo"/>
        <h1 className="section-title">🃏 BARKADA PARTY TOOLS</h1>
        <p className="muted text-sm">Pumili ng Truth o Dare, o bumunot ng random card. Sa IKAW ANG PIPILI, Truth o Dare lang ang pagpipilian—walang Pass button.</p>
        <div className="party-draw-mini">
          <div className={`party-mini-card ${partyRoll ? 'party-mini-revealed' : ''}`}>
            <div className="party-mini-card-inner">
              <div className="party-mini-front"><div className="text-5xl">🃏</div><b>BARKADA DECK</b><small>BUNOT KA NG CARD!</small></div>
              <div className="party-mini-back"><div className="text-5xl">{partyRoll?.icon || '🃏'}</div><b>{partyRoll?.title || 'BARKADA CARD'}</b><small>{partyRoll?.detail || 'Random party card'}</small></div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-amber-300/30 bg-black/20 p-3 text-left space-y-3">
          <div className="flex items-center justify-between gap-3"><b>⏱️ DARE CHALLENGE TIMER</b><input aria-label="Enable dare timer" type="checkbox" checked={dareTimerOn} onChange={event => setDareTimerOn(event.target.checked)}/></div>
          {dareTimerOn && <label className="block text-sm">Oras para sa Dare
            <select className="field mt-1 w-full" value={dareSeconds} onChange={event => setDareSeconds(Number(event.target.value))}>{[10,15,20,30,45,60,90].map(seconds => <option key={seconds} value={seconds}>{seconds} seconds</option>)}</select>
          </label>}
          <p className="muted text-xs">Awtomatikong magsisimula ang countdown kapag lumabas ang Dare. May ticking sound sa huling 5 segundo at alarm kapag time's up.</p>
        </div>
        <button className="primary-btn w-full" onClick={rollPartyCard}>🃏 BUNOT NG RANDOM CARD</button>
        {partyRoll?.type !== 'choose' && <div className="grid grid-cols-2 gap-3">
          <button className="secondary-btn py-4" onClick={() => rollTruthOrDare('truth')}>💬 TRUTH</button>
          <button className="secondary-btn py-4" onClick={() => rollTruthOrDare('dare')}>🎭 DARE</button>
        </div>}
        {partyRoll?.type === 'choose' && !partyPrompt && <div className="grid grid-cols-2 gap-3"><button className="secondary-btn py-4" onClick={() => rollTruthOrDare('truth')}>💬 TRUTH</button><button className="secondary-btn py-4" onClick={() => rollTruthOrDare('dare')}>🎭 DARE</button></div>}
        {partyPrompt && <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-5"><div className="comic-burst-label">{partyPrompt.kind.toUpperCase()}</div><p className="mt-2 text-lg font-bold">{partyPrompt.text}</p>{partyPrompt.kind === 'dare' && <div className="mt-4 rounded-xl bg-black/30 p-3"><div className="text-xs font-black tracking-widest text-amber-200">DARE COUNTDOWN</div><div className="text-4xl font-black tabular-nums">{dareTimerOn ? formatTime(dareRemaining) : 'NO TIMER'}</div>{dareTimeUp && <div className="mt-1 font-black text-rose-300">TIME'S UP! 💥</div>}</div>}<button className="secondary-btn mt-4 w-full" onClick={() => setPartyPrompt(null)}>TAPOS NA / NEXT</button></div>}
        <div className="rounded-xl bg-white/5 p-3 text-left text-xs text-white/70">{isAdult ? '🔞 ALCOHOL IS FOR ADULTS ONLY. Walang obligasyong uminom; puwedeng pumili ng ligtas na non-alcoholic alternative.' : '🧒 KID-SAFE PARTY TOOLS: naka-hide ang lahat ng alcohol-related cards at drinking prompts.'} Walang dapat piliting gumawa ng dare; igalang ang boundaries ng bawat player.</div>
      </section>}

      {stage === 'party-draw' && <section className="panel my-auto space-y-5 text-center">
        <div className="flex items-center justify-between gap-2"><div className="comic-burst-label">LOSING TEAM DRAW</div><div className="text-xs font-black text-amber-200">{drawIndex + 1} / {drawQueue.length}</div></div>
        <div className="eyebrow">RANDOM DRAW ORDER · {finalResult === 'crew' ? 'IMPOSTOR TEAM' : 'CREW TEAM'} · BUNOT #{drawCountForPlayer}</div>
        <h1 className="section-title">{drawQueue[drawIndex]?.player?.name || 'PLAYER'}</h1>
        <p className="muted text-sm">Ikaw ang susunod na bubunot. Pindutin ang card para i-flip at makita ang consequence.</p>
        <div className="rounded-xl border border-amber-300/30 bg-black/20 p-3 text-left space-y-2">
          <div className="flex items-center justify-between"><b>⏱️ DARE TIMER</b><input aria-label="Enable dare timer" type="checkbox" checked={dareTimerOn} onChange={event => setDareTimerOn(event.target.checked)}/></div>
          {dareTimerOn && <select className="field w-full" value={dareSeconds} onChange={event => setDareSeconds(Number(event.target.value))}>{[10,15,20,30,45,60,90].map(seconds => <option key={seconds} value={seconds}>{seconds} seconds</option>)}</select>}
        </div>

        <div className="party-draw-scene">
          <div className={`party-draw-card ${drawRevealed ? 'party-draw-card-revealed' : ''}`}>
            <div className="party-draw-card-inner">
              <div className="party-draw-face party-draw-front"><div className="party-card-suit">JANG FAMILY</div><div className="party-card-logo">🃏</div><div className="party-card-word">BARKADA<br/>SPECIAL</div><div className="party-card-footer">DRAW YOUR FATE!</div></div>
              <div className="party-draw-face party-draw-back"><div className="party-card-suit">{drawCard?.icon || '🃏'} · PARTY CARD</div><div className="party-card-logo">{drawCard?.icon || '❔'}</div><div className="party-card-word">{drawCard?.title || 'YOUR CARD'}</div><div className="party-card-footer">{drawCard?.detail || 'BUNOT MUNA!'}</div></div>
            </div>
          </div>
        </div>
        {!drawRevealed && <button className="primary-btn w-full" onClick={drawForCurrentPlayer}>🃏 BUNOT NG CARD</button>}
        {drawRevealed && drawCard?.type === 'choose' && drawChoice && <div className="space-y-3"><p className="font-bold text-amber-200">IKAW ANG PIPILI — pumili at gawin ang napili!</p><div className="grid grid-cols-2 gap-3"><button className="secondary-btn py-4" onClick={() => chooseDrawPrompt('truth')}>💬 TRUTH</button><button className="secondary-btn py-4" onClick={() => chooseDrawPrompt('dare')}>🎭 DARE</button></div></div>}
        {drawRevealed && drawCard?.type === 'choose' && partyPrompt && <div className="rounded-2xl border border-amber-300/40 bg-black/25 p-4"><div className="comic-burst-label">{partyPrompt.kind.toUpperCase()}</div><p className="mt-2 text-lg font-bold">{partyPrompt.text}</p></div>}
        {drawRevealed && drawCard && drawCard.type !== 'choose' && <div className="rounded-2xl border border-amber-300/40 bg-black/25 p-4"><div className="text-xl font-black text-amber-200">{drawCard.title}</div>{partyPrompt && <><div className="comic-burst-label mt-3">{partyPrompt.kind.toUpperCase()}</div><p className="mt-2 text-lg font-bold">{partyPrompt.text}</p>{partyPrompt.kind === 'dare' && <div className="mt-3 rounded-xl bg-black/30 p-3"><div className="text-xs font-black tracking-widest text-amber-200">DARE COUNTDOWN</div><div className="text-4xl font-black tabular-nums">{dareTimerOn ? formatTime(dareRemaining) : 'NO TIMER'}</div>{dareTimeUp && <div className="font-black text-rose-300">TIME'S UP! 💥</div>}</div>}</>}{(drawCard.type === 'sip1' || drawCard.type === 'sip2') && <p className="mt-2 text-sm">🔞 Adults only. Kids must not participate in alcohol-related prompts. Walang kailangang uminom ng alak.</p>}{drawCard.type === 'pass' && <p className="mt-2 text-lg font-black">PASS – MA MUNA! 😎</p>}</div>}
        {drawRevealed && (!drawChoice || partyPrompt) && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button className="secondary-btn w-full" onClick={redrawForCurrentPlayer}>🃏 BUNOT ULIT · FLIP AGAIN</button>
          <button className="primary-btn w-full" onClick={nextDrawPlayer}>{drawIndex + 1 < drawQueue.length ? 'TAPOS NA — NEXT PLAYER →' : 'TAPOS NA ANG BUNUTAN →'}</button>
        </div>}
        <p className="muted text-xs">Bawat bagong bunot ay panibagong 3D card flip. Random ang player order; bawat player ay maaaring bumunot muli bago ipasa ang turn.</p>
        <p className="rounded-xl bg-amber-300/10 p-3 text-left text-xs text-amber-100">{isAdult ? '🔞 ALCOHOL IS FOR ADULTS ONLY. Walang obligasyong uminom; puwedeng non-alcoholic alternative.' : '🧒 Kid-safe mode: hindi kasama sa bunutan ang alcohol-related cards.'} Walang dapat piliting uminom o gumawa ng dare.</p>
      </section>}

      {stage === 'party-rematch' && <section className="panel my-auto space-y-5 text-center">
        <div className="comic-burst-label">MISSION COMPLETE!</div>
        <div className="text-6xl">💥🃏💥</div>
        <h1 className="section-title">TARA LARO PA!</h1>
        <p className="muted">Tapos na ang bunutan ng lahat ng players. Handa na ba kayong bumawi sa susunod na laro?</p>
        <button className="primary-btn w-full" onClick={() => { setPartyMode(true); setSetupPanel('main'); setStage('setup'); setGame(null); setFinalResult(null); setDrawQueue([]); setDrawIndex(0); setDrawCard(null); setDrawRevealed(false); setDrawCountForPlayer(0); }}>🔥 TARA LARO PA!</button>
        <button className="secondary-btn w-full" onClick={() => setStage('home')}>🏠 HOME</button>
      </section>}

      {stage === 'cards' && currentPlayer && <div className="flex flex-1 flex-col items-center justify-center gap-5 pb-8">
        <div className="text-center"><div className="eyebrow">SECRET ROLE DISTRIBUTION · {index + 1}/{players.length}</div><h2 className="mt-2 text-2xl font-extrabold">{currentPlayer.name}</h2><p className="muted mt-1">Iabot ang cellphone sa player na ito. Siguraduhing walang ibang nakakakita.</p></div>
        <div
          className="playing-card card-stage"
          role="group"
          aria-label="Private role card"
          onPointerDown={(event) => {
            if (stage !== 'cards' || revealed || revealClosing) return;
            event.preventDefault();
            try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
            setRevealAutoClosed(false);
            setRevealAnimating(false);
            setRevealed(true);
          }}
          onPointerUp={() => { if (revealed && !revealClosing) setRevealClosing(true); }}
          onPointerCancel={() => { if (revealed && !revealClosing) setRevealClosing(true); }}
          onContextMenu={(event) => event.preventDefault()}
        >
          <div className={`card-flipper ${revealed && !revealClosing ? 'is-flipped' : ''}`}>
            <div className="card-face card-front-face">
              <div className="card-corner">♠</div>
              <div className="card-front-hitarea" aria-label="Hold to reveal secret role">
                <div className="card-mark"><DetectiveMark/></div>
                <div className="card-name">{currentPlayer.name}</div>
                <div className="card-hint">HOLD TO REVEAL</div>
              </div>
              <div className="card-corner bottom">♠</div>
            </div>
            <div className="card-face card-back-face">
              <div className="card-corner">♠</div>
              <div className="card-secret-face">
                <div className="reveal-card-face"><DetectiveMark/></div>
                <div className="eyebrow">PRIVATE · {currentPlayer.name}</div>
                {privateRole.role === 'impostor' && game.impostorAwareness !== 'unaware' ? <>
                  <div className="role-title text-rose-300">IMPOSTOR KA!</div>
                  {game.impostorMode === 'category' && <><div className="secret-label">YOUR CLUE</div><div className="secret-word">{game.secretWord.clue?.[language] || game.secretWord.category}</div></>}
                  {game.impostorMode === 'decoy' && <><div className="secret-label">DECOY WORD</div><div className="secret-word">{game.secretWord.decoy[language]}</div></>}
                  {game.impostorMode === 'none' && <p className="muted mt-3">Wala kang clue. Makinig nang mabuti!</p>}
                  {game.impostorAlliance === 'team' && game.impostors.length > 1 && <div className="ally-list"><div className="secret-label">YOUR TEAM</div><div className="mt-2 flex flex-wrap justify-center gap-2">{game.impostors.filter(i => i !== currentPlayerIndex).map(i => <span className="ally-chip" key={i}>{players[i]?.name}</span>)}</div></div>}
                </> : <>
                  <div className="role-title text-amber-200">{t.crew}</div>
                  <div className="secret-label">{game.impostorAwareness === 'unaware' && privateRole.role === 'impostor' ? 'YOUR SECRET WORD' : t.secret}</div>
                  <div className="secret-word">{game.secretWord[language]}</div>
                  {game.impostorAwareness === 'unaware' && privateRole.role === 'impostor' && <p className="muted mt-3 text-xs">Magbigay ng clue gaya ng normal na player. Hindi ipinapakita ang iyong hidden role.</p>}
                </>}
                <p className="muted mt-4 text-xs">Huwag ipakita ang screen sa ibang players.</p>
                <button className="secondary-btn mt-4 w-full" onClick={() => setRevealClosing(true)}>ITAGO ANG CARD</button>
              </div>
              <div className="card-corner bottom">♠</div>
            </div>
          </div>
        </div>
        {!revealed && !revealAutoClosed && <p className="muted text-xs">Pindutin at HAWAKAN ang card para makita ang role at word. Bitawan para awtomatikong bumalik.</p>}
        {!revealed && revealAutoClosed && <div className="w-full max-w-[375px] space-y-3 text-center">
          <p className="muted text-xs">Nakatago na ulit ang secret card. Iabot ang device sa susunod na player.</p>
          <button className="primary-btn w-full" onClick={() => { setRevealAutoClosed(false); if (index + 1 < distributionOrder.length) setIndex(index + 1); else finishDistribution(); }}>{index + 1 < distributionOrder.length ? 'SUSUNOD NA PLAYER →' : t.begin}</button>
        </div>}
      </div>}

      {stage === 'round-ready' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ALL PLAYERS HAVE SEEN THEIR ROLE · {randomWordsOn ? 'RANDOM WORDS ON' : 'CLASSIC WORD'}</div><h2 className="section-title">{t.discussion}</h2><div className="rounded-2xl bg-rose-600 p-5 text-white"><div className="text-sm opacity-80">{t.first}</div><div className="mt-2 text-3xl font-black">{players[firstPlayer]?.name}</div><div className="mt-1 text-xs">Randomly selected</div></div><div className="grid grid-cols-2 gap-3 text-left"><div className="stat-card"><div className="muted text-xs">Per player</div><strong>{perTimerOn ? formatTime(perSeconds) : t.noTimer}</strong></div><div className="stat-card"><div className="muted text-xs">Whole round</div><strong>{roundTimerOn ? formatTime(roundSeconds) : t.noTimer}</strong></div></div><button className="primary-btn w-full" onClick={beginRound}>{t.begin}</button></div>}

      {stage === 'clues' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">{t.discussion} · PLAYER {turnIndex + 1}/{turnOrder.length}</div><div className="rounded-2xl bg-rose-600 p-6 text-white"><div className="text-xs tracking-widest opacity-80">CURRENT PLAYER</div><h2 className="mt-2 text-3xl font-black">{activePlayer?.name}</h2><p className="mt-2 text-sm">Ikaw na ang magbigay ng clue!</p></div><div className="grid grid-cols-2 gap-3"><div className="stat-card"><div className="muted text-xs">Per-player timer</div><div className={`timer-value ${perRemaining <= 5 && perTimerOn ? 'text-rose-300' : ''}`}>{perTimerOn ? formatTime(perRemaining) : '—'}</div></div><div className="stat-card"><div className="muted text-xs">Round timer</div><div className={`timer-value ${roundRemaining <= 10 && roundTimerOn ? 'text-rose-300' : ''}`}>{roundTimerOn ? formatTime(roundRemaining) : '—'}</div></div></div>{timeoutNotice && <div className="font-bold text-rose-300">{t.timeUp}</div>}<button className="primary-btn w-full" onClick={() => nextTurn(false)}>{t.done} →</button><p className="muted text-xs">Kapag nag-zero ang timer, mag-a-alarm. {autoSkip ? 'Automatic na mag-skip.' : 'Hintayin ang manual next.'}</p></div>}
      {stage === 'timeout' && <div className="panel my-auto space-y-4 text-center"><div className="text-5xl">⏰</div><h2 className="text-2xl font-black text-rose-300">{t.timeUp}</h2><p className="muted">{activePlayer?.name}, tapos na ang oras mo.</p><button className="primary-btn w-full" onClick={() => nextTurn(true)}>{t.next}</button></div>}
      {stage === 'round-end' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · {players.length - eliminated.length} PLAYERS REMAINING</div><h2 className="section-title">VOTING ROOM</h2><p className="muted">Clue timer is paused. Bawat natitirang player ay boboto nang palihim. Random ang unang boboto.</p><div className="rounded-2xl bg-rose-600 p-5 text-white"><div className="text-xs tracking-widest">UNANG BOBOTO</div><div className="mt-2 text-3xl font-black">{players[voterOrder[0]]?.name || 'Random Player'}</div></div><button className="primary-btn w-full" onClick={openVoting}>PUMASOK SA VOTING ROOM →</button></div>}
      {stage === 'voting' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · VOTING ROOM</div><h2 className="section-title">{players[voterOrder[voterIndex]]?.name}, IKAW ANG BOBOTO</h2><div className="stat-card"><div className="muted text-xs">ORAS NG PAGBOBOTO</div><div className={`timer-value ${voteRemaining <= 5 ? 'text-rose-300' : ''}`}>{voteTimerOn ? formatTime(voteRemaining) : 'WALANG TIMER'}</div><div className="muted text-xs">{voteTimerOn && voteRemaining <= 5 ? 'TIK... TIK... TIK...' : 'Pumili ng isang player o mag-skip.'}</div></div><div className="grid grid-cols-1 gap-2">{players.map((p,i) => !eliminated.includes(i) && i !== voterOrder[voterIndex] && <button key={i} className={`option-row justify-center ${voteChoice === i ? 'border-amber-300 bg-amber-300/10' : ''}`} onClick={() => setVoteChoice(i)}>{p.name}</button>)}</div><button className="primary-btn w-full" disabled={voteChoice === ''} onClick={() => submitVote(voteChoice)}>ISUMITE ANG BOTO</button><button className="secondary-btn w-full" onClick={() => submitVote(null)}>SKIP / WALANG BOTO</button><div className="muted text-xs">Voter {voterIndex + 1} of {voterOrder.length}. Hindi ipinapakita ang kasalukuyang tally.</div></div>}
      {stage === 'vote-suspense' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · VOTING RESULT</div><div className="text-5xl">🃏</div><h2 className="text-3xl font-black tracking-wide">SINO KAYA SIYA?</h2><p className="muted">Tapos na ang botohan. Handa ka na bang malaman ang resulta?</p><button className="primary-btn w-full" onClick={() => setStage(voteOutcome === 'majority' ? 'accused' : 'no-majority')}>IPAKITA ANG RESULTA</button></div>}
      {stage === 'no-majority' && <div className="panel my-auto space-y-5 text-center"><div className="text-5xl">⚖️</div><div className="eyebrow">ROUND {roundNumber} RESULT</div><h2 className="text-2xl font-black">WALANG MAYORYANG BOTO</h2><p className="muted">Kailangan ng hindi bababa sa 2 boto at dapat walang tabla sa pinakamataas na boto. Walang matatanggal. Magpapatuloy ang laro sa susunod na round.</p><div className="space-y-2 text-left">{voteTally.map(([i,n]) => <div className="stat-card flex justify-between" key={i}><span>{players[i]?.name}</span><strong>{n} vote{n===1?'':'s'}</strong></div>)}</div><button className="primary-btn w-full" onClick={nextClueRound}>SIMULAN ANG ROUND {roundNumber + 1} →</button></div>}
      {stage === 'accused' && <div className="panel my-auto space-y-5 text-center"><div className="eyebrow">ROUND {roundNumber} · PINAKAMARAMING BOTO</div><div className="text-5xl">🎭</div><h2 className="text-3xl font-black">{players[accusedIndex]?.name}</h2><p className="muted">Siya ang may pinakamaraming boto ({voteTally.find(([i]) => i === accusedIndex)?.[1] || 0} votes). Siya ba ang impostor?</p>{players[accusedIndex]?.role === 'impostor' ? <><div className="rounded-2xl border border-rose-400/40 bg-rose-950/40 p-4"><div className="text-2xl font-black text-rose-200">IMPOSTOR!</div><p className="muted mt-2">May huling pagkakataon siyang hulaan ang secret word.</p></div><input className="field" placeholder={t.final} value={finalGuess} onChange={e => setFinalGuess(e.target.value)}/><button className="primary-btn w-full" onClick={() => resolveAccusation(finalGuess.trim().toLocaleLowerCase() === game.secretWord[language].toLocaleLowerCase())}>SUBMIT FINAL GUESS</button><button className="secondary-btn w-full" onClick={() => resolveAccusation(false)}>SKIP FINAL GUESS</button></> : <><div className="rounded-2xl bg-slate-800 p-4"><div className="text-xl font-black">HINDI SIYA IMPOSTOR</div><p className="muted mt-1">Crewmate ang natanggal.</p></div><button className="primary-btn w-full" onClick={() => resolveAccusation(false)}>CONTINUE TO NEXT ROUND</button></>}</div>}
      {stage === 'game-over' && <div className="panel my-auto space-y-5 text-center"><div className="text-5xl">🏆</div><div className="eyebrow">GAME OVER · ROUND {roundNumber}</div><h2 className="text-3xl font-black">{finalResult === 'impostor' ? 'IMPOSTORS WIN!' : 'CREWMATES WIN!'}</h2><p className="muted">Secret word: <strong className="text-white">{game.secretWord[language]}</strong></p><div className="space-y-2 text-left">{players.map((p,i) => <div key={i} className="stat-card flex justify-between"><span>{p.name}</span><strong>{eliminated.includes(i) ? 'ELIMINATED' : p.role.toUpperCase()}</strong></div>)}</div>{partyMode && <><div className="rounded-xl border border-amber-300/30 bg-amber-300/5 p-3 text-sm">🃏 Bubunot ang <strong>{finalResult === 'crew' ? 'Impostor team' : 'Crew team'}</strong> — {players.filter(p => p.role === (finalResult === 'crew' ? 'impostor' : 'crew')).length} player(s), random ang unang bubunot.</div><button className="primary-btn w-full" onClick={startLoserDraw}>🃏 SIMULAN ANG BUNUTAN</button><button className="secondary-btn w-full" onClick={openPartyTools}>💬 OPEN TRUTH OR DARE TOOLS</button></>}<button className="primary-btn w-full" onClick={reset}>{t.restart}</button></div>}
      <footer className="mt-auto space-y-3 pt-8 pb-3 text-center">
        <div className="text-[11px] font-extrabold tracking-[.18em] text-amber-200">DEVELOPED BY JANG FAMILY</div>
        <div className="text-[10px] text-white/45">Tropang mga Lasenggero 😂</div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[10px] text-white/55">
          <button onClick={() => setStage('privacy')} className="underline">Privacy Policy</button>
          <button onClick={() => setStage('terms')} className="underline">Terms of Use</button>
          <button onClick={() => alert('Rate App will be available after app-store release.')} className="underline">Rate App · Soon</button>
          <button onClick={() => alert('Restore Purchases is not available because this version has no in-app purchases.')} className="underline">Restore Purchases · Soon</button>
        </div>
        <div className="text-[10px] tracking-widest text-white/30">SINO ANG IMPOSTOR? · VERSION 2.8.0</div>
      </footer>
    </div>
  </main>;
}
