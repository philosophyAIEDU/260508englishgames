// 게임 데이터
const wordData = [
  { en: 'apple', ko: '사과' },
  { en: 'book', ko: '책' },
  { en: 'cat', ko: '고양이' },
  { en: 'dog', ko: '개' },
  { en: 'sun', ko: '태양' },
  { en: 'water', ko: '물' },
  { en: 'happy', ko: '행복한' },
  { en: 'friend', ko: '친구' },
  { en: 'school', ko: '학교' },
  { en: 'music', ko: '음악' },
  { en: 'flower', ko: '꽃' },
  { en: 'time', ko: '시간' },
];

const blankData = [
  { sentence: 'I ___ to the park every morning.', answer: 'go', options: ['go', 'goes', 'going', 'gone'] },
  { sentence: 'She is ___ a book now.', answer: 'reading', options: ['read', 'reads', 'reading', 'to read'] },
  { sentence: 'They ___ basketball yesterday.', answer: 'played', options: ['play', 'plays', 'played', 'playing'] },
  { sentence: 'I will ___ you tomorrow.', answer: 'call', options: ['called', 'call', 'calling', 'calls'] },
  { sentence: 'He ___ breakfast at 8 AM.', answer: 'eats', options: ['eat', 'eats', 'eating', 'ate'] },
  { sentence: 'We ___ to music every day.', answer: 'listen', options: ['listen', 'listens', 'listened', 'listening'] },
  { sentence: 'She has a cute ___ cat.', answer: 'little', options: ['little', 'few', 'many', 'much'] },
  { sentence: 'I am ___ than my brother.', answer: 'taller', options: ['tall', 'taller', 'tallest', 'more tall'] },
  { sentence: 'Can you ___ me your pen?', answer: 'lend', options: ['borrow', 'lend', 'rent', 'buy'] },
  { sentence: 'The weather is very ___ today.', answer: 'nice', options: ['nice', 'nicely', 'nicer', 'nicest'] },
];

// 상태
let totalScore = 0;
let memoryMoves = 0;
let memoryMatched = 0;
let memoryFlipped = [];
let memoryLock = false;

// DOM 요소
const totalScoreEl = document.getElementById('total-score');
const menuBtns = document.querySelectorAll('.menu-btn');
const gameSections = document.querySelectorAll('.game-section');

// 메뉴 전환
menuBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    menuBtns.forEach(b => b.classList.remove('active'));
    gameSections.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    const gameId = btn.dataset.game;
    document.getElementById(gameId).classList.add('active');
    if (gameId === 'quiz') loadQuiz();
    if (gameId === 'fillblank') loadBlank();
    if (gameId === 'memory') initMemory();
  });
});

// 점수 업데이트
function addScore(points) {
  totalScore += points;
  totalScoreEl.textContent = totalScore;
  totalScoreEl.classList.add('score-pop');
  setTimeout(() => totalScoreEl.classList.remove('score-pop'), 350);
}

// ===== 단어 퀴즈 =====
function loadQuiz() {
  const feedback = document.getElementById('quiz-feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  const correct = wordData[Math.floor(Math.random() * wordData.length)];
  document.getElementById('quiz-korean').textContent = correct.ko;

  const options = [correct];
  while (options.length < 4) {
    const random = wordData[Math.floor(Math.random() * wordData.length)];
    if (!options.find(o => o.en === random.en)) options.push(random);
  }
  shuffle(options);

  const optionsEl = document.getElementById('quiz-options');
  optionsEl.innerHTML = '';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt.en;
    btn.onclick = () => checkQuiz(btn, opt.en === correct.en, correct.en);
    optionsEl.appendChild(btn);
  });
}

function checkQuiz(btn, isCorrect, answer) {
  const feedback = document.getElementById('quiz-feedback');
  const allBtns = document.querySelectorAll('#quiz-options .option-btn');
  allBtns.forEach(b => b.disabled = true);

  if (isCorrect) {
    btn.classList.add('correct');
    feedback.textContent = '정답입니다! +10점';
    feedback.className = 'feedback correct';
    addScore(10);
  } else {
    btn.classList.add('wrong');
    feedback.textContent = `오답입니다. 정답은 "${answer}"입니다.`;
    feedback.className = 'feedback wrong';
    allBtns.forEach(b => {
      if (b.textContent === answer) b.classList.add('correct');
    });
  }

  setTimeout(loadQuiz, 1800);
}

// ===== 빈칸 채우기 =====
function loadBlank() {
  const feedback = document.getElementById('blank-feedback');
  feedback.textContent = '';
  feedback.className = 'feedback';

  const q = blankData[Math.floor(Math.random() * blankData.length)];
  const sentenceEl = document.getElementById('blank-sentence');
  sentenceEl.innerHTML = q.sentence.replace('___', '<span class="blank">___</span>');

  const options = [...q.options];
  shuffle(options);

  const optionsEl = document.getElementById('blank-options');
  optionsEl.innerHTML = '';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.onclick = () => checkBlank(btn, opt === q.answer, q.answer, sentenceEl, q.sentence, q.answer);
    optionsEl.appendChild(btn);
  });
}

function checkBlank(btn, isCorrect, answer, sentenceEl, original, answerWord) {
  const feedback = document.getElementById('blank-feedback');
  const allBtns = document.querySelectorAll('#blank-options .option-btn');
  allBtns.forEach(b => b.disabled = true);

  sentenceEl.innerHTML = original.replace('___', `<span class="blank">${answerWord}</span>`);

  if (isCorrect) {
    btn.classList.add('correct');
    feedback.textContent = '정답입니다! +15점';
    feedback.className = 'feedback correct';
    addScore(15);
  } else {
    btn.classList.add('wrong');
    feedback.textContent = `오답입니다. 정답은 "${answer}"입니다.`;
    feedback.className = 'feedback wrong';
    allBtns.forEach(b => {
      if (b.textContent === answer) b.classList.add('correct');
    });
  }

  setTimeout(loadBlank, 2000);
}

// ===== 단어 짝 맞추기 =====
function initMemory() {
  memoryMoves = 0;
  memoryMatched = 0;
  memoryFlipped = [];
  memoryLock = false;
  document.getElementById('memory-moves').textContent = '0';
  document.getElementById('memory-pairs').textContent = '6';
  document.getElementById('memory-feedback').textContent = '';

  const selected = shuffle([...wordData]).slice(0, 6);
  const cards = [];
  selected.forEach(w => {
    cards.push({ type: 'en', text: w.en, pair: w.ko });
    cards.push({ type: 'ko', text: w.ko, pair: w.en });
  });
  shuffle(cards);

  const grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  cards.forEach((card, i) => {
    const div = document.createElement('div');
    div.className = 'memory-card';
    div.dataset.index = i;
    div.dataset.text = card.text;
    div.dataset.pair = card.pair;
    div.innerHTML = `
      <div class="card-face card-back">?</div>
      <div class="card-face card-front">${card.text}</div>
    `;
    div.onclick = () => flipCard(div);
    grid.appendChild(div);
  });
}

function flipCard(card) {
  if (memoryLock || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  memoryFlipped.push(card);

  if (memoryFlipped.length === 2) {
    memoryMoves++;
    document.getElementById('memory-moves').textContent = memoryMoves;
    checkMatch();
  }
}

function checkMatch() {
  memoryLock = true;
  const [a, b] = memoryFlipped;
  const isMatch = a.dataset.pair === b.dataset.text && b.dataset.pair === a.dataset.text;

  if (isMatch) {
    setTimeout(() => {
      a.classList.add('matched');
      b.classList.add('matched');
      a.classList.remove('flipped');
      b.classList.remove('flipped');
      memoryMatched++;
      document.getElementById('memory-pairs').textContent = 6 - memoryMatched;
      addScore(20);
      document.getElementById('memory-feedback').textContent = '짝을 찾았습니다! +20점';
      document.getElementById('memory-feedback').className = 'feedback correct';

      if (memoryMatched === 6) {
        setTimeout(() => {
          document.getElementById('memory-feedback').textContent = `축하합니다! ${memoryMoves}번 만에 모든 짝을 찾았습니다!`;
        }, 500);
      }

      memoryFlipped = [];
      memoryLock = false;
    }, 400);
  } else {
    document.getElementById('memory-feedback').textContent = '틀렸습니다. 다시 시도하세요.';
    document.getElementById('memory-feedback').className = 'feedback wrong';
    setTimeout(() => {
      a.classList.remove('flipped');
      b.classList.remove('flipped');
      memoryFlipped = [];
      memoryLock = false;
    }, 1000);
  }
}

// 유틸리티
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// 초기 로드
loadQuiz();
