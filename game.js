// ============================================
// 🕵️ 수수께끼 노트 - DAY 8 게임 엔진
// ============================================

// === 시나리오 데이터 ===
let SCENARIO = null;
let BRANCHES = null;

// === 게임 상태 ===
let currentBranch = null;
let currentIndex = 0;
let totalNodes = 0;
let visitedNodes = 0;
let isProcessing = false;
let autoMode = false;
let autoTimer = null;
let currentTypingTimer = null;
let waitingForClick = false;
let playerName = '';

// === 단어 데이터 (DAY 8 의사소통) - 4지선다 보기용 ===
const VOCAB_DATA = [
  ["greet", "인사하다, 맞이하다"],
  ["communicate", "의사소통하다"],
  ["introduce", "소개하다, 도입하다"],
  ["speech", "연설, 말"],
  ["avoid", "피하다, 막다"],
  ["react", "반응하다"],
  ["language", "언어, 말"],
  ["discuss", "논의하다, 토론하다"],
  ["mention", "언급하다, 말하다"],
  ["advise", "충고하다, 조언하다"],
  ["conversation", "대화"],
  ["chat", "수다를 떨다, 잡담"],
  ["reply", "대답하다, 대답"],
  ["nod", "고개를 끄덕이다"],
  ["bow", "고개 숙여 인사하다, 절"],
  ["accept", "받아들이다"],
  ["disagree", "동의하지 않다"],
  ["mind", "마음, 정신"],
  ["negative", "부정적인"],
  ["gesture", "몸짓, 제스처"],
  ["object", "반대하다, 물건"],
  ["trust", "신뢰하다, 믿다"],
  ["respond", "대답하다, 반응하다"],
  ["suggest", "제안하다"],
  ["encourage", "용기를 북돋우다"],
  ["repeat", "반복하다, 반복"],
  ["whisper", "속삭이다"],
  ["praise", "칭찬하다"],
  ["beg", "간청하다, 구걸하다"],
  ["pretend", "~인 체하다"]
];

// === 별 배경 ===
function makeStars() {
  const c = document.getElementById('stars-bg');
  if(!c) return;
  for(let i=0;i<50;i++){
    const s = document.createElement('div');
    s.className = 'star-tw';
    const sz = Math.random()*2+1;
    s.style.width = sz+'px';
    s.style.height = sz+'px';
    s.style.left = Math.random()*100+'%';
    s.style.top = Math.random()*100+'%';
    s.style.animationDelay = Math.random()*3+'s';
    c.appendChild(s);
  }
}
makeStars();

// === 토글 함수들 ===
function toggleAuto() {
  autoMode = !autoMode;
  document.getElementById('auto-btn').textContent = autoMode ? '⏸' : '▶';
  document.getElementById('auto-btn').style.background = autoMode ? 'rgba(255,77,141,0.4)' : 'rgba(0,0,0,0.6)';
  if(autoMode && waitingForClick) advanceDialog();
}

function confirmExit() {
  if(confirm('정말 게임을 종료할까요?\n진행 상황은 저장되지 않습니다.')) {
    location.reload();
  }
}

// === 게임 시작 ===
async function startGame() {
  const nameInput = document.getElementById('player-name');
  playerName = (nameInput.value.trim() || '탐정');
  
  if(!SCENARIO) {
    try {
      const res = await fetch('scenario_day8.json');
      const data = await res.json();
      SCENARIO = data.scenario;
      BRANCHES = data.branches;
      
      let total = SCENARIO.length;
      for(const k in BRANCHES) total += BRANCHES[k].length;
      totalNodes = total;
    } catch(e) {
      alert('시나리오 파일을 불러오지 못했습니다.\n' + e.message);
      return;
    }
  }
  
  document.getElementById('start-screen').classList.add('hide');
  
  currentBranch = null;
  currentIndex = 0;
  visitedNodes = 0;
  
  setTimeout(() => playNode(), 500);
}

function exitGame() { location.reload(); }
function restart() { location.reload(); }

// === 시나리오 진행 ===
function getCurrentList() {
  return currentBranch ? BRANCHES[currentBranch] : SCENARIO;
}

function playNode() {
  if(isProcessing) return;
  
  const list = getCurrentList();
  if(!list || currentIndex >= list.length) {
    if(!currentBranch) {
      showEndScreen({type_id: 'good', title: 'DAY 8 - 완료', subtitle: '사라진 첫인사', message: '수고했어요!'});
      return;
    }
    return;
  }
  
  const node = list[currentIndex];
  visitedNodes++;
  updateProgress();
  
  switch(node.type) {
    case 'fade': handleFade(node); break;
    case 'narration': handleNarration(node); break;
    case 'title_card': handleTitleCard(node); break;
    case 'bg': handleBg(node); break;
    case 'sfx': skipNode(); break; // 사운드 무시
    case 'dialog': handleDialog(node); break;
    case 'choice': handleChoice(node); break;
    case 'memo': handleMemo(node); break;
    case 'vocab': handleVocab(node); break;
    case 'shake': handleShake(node); break;
    case 'goto': handleGoto(node); break;
    case 'branch_start': skipNode(); break;
    case 'end': handleEnd(node); break;
    default: skipNode();
  }
}

function skipNode() {
  currentIndex++;
  playNode();
}

function updateProgress() {
  const pct = Math.min(100, (visitedNodes / totalNodes) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
}

// === 페이드 ===
function handleFade(node) {
  isProcessing = true;
  const overlay = document.getElementById('fade-overlay');
  overlay.classList.add('show');
  setTimeout(() => {
    overlay.classList.remove('show');
    isProcessing = false;
    currentIndex++;
    playNode();
  }, node.duration || 1500);
}

// === 내레이션 ===
function handleNarration(node) {
  const dialog = document.getElementById('dialog-box');
  const nameEl = document.getElementById('dialog-name');
  const textEl = document.getElementById('dialog-text');
  
  hideAllCharacters();
  
  if(node.bg === 'black') {
    document.getElementById('bg-layer').style.opacity = '0.2';
  } else if(node.bg_overlay) {
    document.getElementById('bg-layer').classList.add('dark');
  } else {
    document.getElementById('bg-layer').classList.remove('dark');
  }
  
  dialog.classList.add('show', 'narration');
  nameEl.style.display = 'none';
  
  typeText(textEl, node.text);
}

// === 타이틀 카드 ===
function handleTitleCard(node) {
  isProcessing = true;
  const card = document.getElementById('title-card');
  document.getElementById('tc-mark').textContent = node.text;
  document.getElementById('tc-sub').textContent = node.subtitle || '';
  card.classList.add('show');
  
  setTimeout(() => {
    card.classList.remove('show');
    isProcessing = false;
    currentIndex++;
    playNode();
  }, node.duration || 2500);
}

// === 배경 ===
function handleBg(node) {
  const bg = document.getElementById('bg-layer');
  bg.classList.remove('dark', 'tense');
  
  if(node.image) {
    // X 캐릭터를 배경으로 쓰는 경우 (X 등장 장면)
    if(node.image === 'villain_x') {
      // 사실 캐릭터로 써야 하는데 이건 X의 출현을 강조하는 풀스크린 효과로 사용
      if(node.fade) {
        bg.style.opacity = '0';
        setTimeout(() => {
          bg.style.backgroundImage = `url(villain_x.jpg)`;
          bg.classList.add('tense');
          bg.style.opacity = '1';
        }, 400);
      } else {
        bg.style.backgroundImage = `url(villain_x.jpg)`;
        bg.classList.add('tense');
      }
    } else {
      if(node.fade) {
        bg.style.opacity = '0';
        setTimeout(() => {
          bg.style.backgroundImage = `url(${node.image}.jpg)`;
          bg.style.opacity = '1';
        }, 400);
      } else {
        bg.style.backgroundImage = `url(${node.image}.jpg)`;
        bg.style.opacity = '1';
      }
    }
  }
  currentIndex++;
  setTimeout(() => playNode(), 600);
}

// === 대화 ===
function handleDialog(node) {
  const dialog = document.getElementById('dialog-box');
  const nameEl = document.getElementById('dialog-name');
  const textEl = document.getElementById('dialog-text');
  
  dialog.classList.remove('narration');
  dialog.classList.add('show');
  
  // 캐릭터 표시 (X는 배경으로 처리되므로 캐릭터 영역엔 안 보임)
  if(node.char === 'x') {
    hideAllCharacters();
  } else if(node.char === 'client') {
    // 의뢰인은 실루엣 처리 - 캐릭터 안 보이고 이름만
    hideAllCharacters();
  } else {
    showCharacter(node.char, node.expr);
  }
  
  nameEl.style.display = 'inline-block';
  nameEl.className = 'name ' + (node.char || '');
  let displayName = node.name || '???';
  if(node.char === 'protagonist') displayName = playerName;
  nameEl.textContent = displayName;
  
  typeText(textEl, node.text);
}

// === 타이핑 효과 ===
function typeText(el, text) {
  if(currentTypingTimer) {
    clearInterval(currentTypingTimer);
  }
  
  el.textContent = '';
  waitingForClick = false;
  
  let i = 0;
  const speed = 30;
  
  currentTypingTimer = setInterval(() => {
    if(i < text.length) {
      el.textContent += text[i];
      i++;
    } else {
      clearInterval(currentTypingTimer);
      currentTypingTimer = null;
      waitingForClick = true;
      
      if(autoMode) {
        autoTimer = setTimeout(() => advanceDialog(), 1800);
      }
    }
  }, speed);
}

// 대화 넘기기 (클릭, 자동모드)
function advanceDialog() {
  // 타이핑 중이면 즉시 완성
  if(currentTypingTimer) {
    clearInterval(currentTypingTimer);
    currentTypingTimer = null;
    const list = getCurrentList();
    const node = list[currentIndex];
    if(node && (node.type === 'dialog' || node.type === 'narration')) {
      document.getElementById('dialog-text').textContent = node.text;
      waitingForClick = true;
      if(autoMode) {
        autoTimer = setTimeout(() => advanceDialog(), 1500);
      }
    }
    return;
  }
  
  if(!waitingForClick) return;
  if(autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  
  waitingForClick = false;
  currentIndex++;
  playNode();
}

// === 캐릭터 ===
function hideAllCharacters() {
  document.querySelectorAll('.character').forEach(c => {
    c.classList.remove('show', 'shock', 'warning', 'alert', 'thinking', 'determined');
  });
}

function showCharacter(charName, expr) {
  if(!charName) { hideAllCharacters(); return; }
  
  hideAllCharacters();
  
  const el = document.getElementById('char-' + charName);
  if(!el) return;
  
  // src 처음 한 번만 설정
  if(!el.src || el.src === window.location.href) {
    el.src = charName + '.jpg';
  }
  
  el.classList.add('show');
  if(expr && expr !== 'default') {
    el.classList.add(expr);
  }
}

// === 메모 ===
function handleMemo(node) {
  isProcessing = true;
  const memo = document.getElementById('memo-box');
  
  // 빈칸이 있는 경우 ____ 자리에 빈 칸 표시
  let displayText = node.text;
  // 메모는 일단 보여주기만 (단서 텍스트 표시)
  memo.textContent = displayText;
  memo.classList.add('show');
  
  // 대화창 임시 숨김
  document.getElementById('dialog-box').classList.remove('show');
  
  // 4초 후 다음으로 (탭하면 즉시)
  let advanced = false;
  function advance() {
    if(advanced) return;
    advanced = true;
    memo.classList.remove('show');
    document.body.removeEventListener('click', advance);
    setTimeout(() => {
      isProcessing = false;
      currentIndex++;
      playNode();
    }, 500);
  }
  
  setTimeout(() => {
    document.body.addEventListener('click', advance);
  }, 100);
  
  // 자동 진행
  setTimeout(() => advance(), 4500);
}

// === 단어 퀴즈 ===
function handleVocab(node) {
  isProcessing = true;
  const box = document.getElementById('vocab-box');
  const ctxEl = document.getElementById('vocab-ctx');
  const meaningEl = document.getElementById('vocab-meaning');
  const choicesEl = document.getElementById('vocab-choices');
  const feedbackEl = document.getElementById('vocab-feedback');
  
  ctxEl.textContent = '🔍 ' + (node.context || '단서');
  meaningEl.textContent = node.korean;
  feedbackEl.innerHTML = '';
  
  // 4지선다 보기 만들기
  const correct = node.answer;
  const others = VOCAB_DATA.filter(w => w[0] !== correct);
  // 셔플
  for(let i=others.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const wrongs = others.slice(0,3).map(w => w[0]);
  let choices = [correct, ...wrongs];
  for(let i=choices.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  
  choicesEl.innerHTML = '';
  let answered = false;
  
  choices.forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.textContent = ch;
    btn.onclick = () => {
      if(answered) return;
      answered = true;
      
      const isCorrect = ch === correct;
      
      // 모든 버튼 비활성화
      choicesEl.querySelectorAll('button').forEach(b => b.style.pointerEvents = 'none');
      
      if(isCorrect) {
        btn.classList.add('correct');
        feedbackEl.innerHTML = `<span style="color:#fde047;">✓ 정답! 단서를 발견했다!</span>`;
        setTimeout(() => closeVocab(), 1300);
      } else {
        btn.classList.add('wrong');
        // 정답 표시
        choicesEl.querySelectorAll('button').forEach(b => {
          if(b.textContent === correct) b.classList.add('correct');
        });
        feedbackEl.innerHTML = `<span style="color:#fff;">아쉬워요. 정답은 <b style="color:#fde047;">${correct}</b></span>`;
        setTimeout(() => closeVocab(), 2200);
      }
    };
    choicesEl.appendChild(btn);
  });
  
  box.classList.add('show');
}

function closeVocab() {
  document.getElementById('vocab-box').classList.remove('show');
  setTimeout(() => {
    isProcessing = false;
    currentIndex++;
    playNode();
  }, 400);
}

// === 선택지 ===
function handleChoice(node) {
  isProcessing = true;
  const box = document.getElementById('choice-box');
  const promptEl = document.getElementById('choice-prompt');
  const optsEl = document.getElementById('choice-options');
  
  promptEl.textContent = node.prompt || '선택하세요';
  optsEl.innerHTML = '';
  
  node.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.textContent = opt.text;
    btn.onclick = () => {
      box.classList.remove('show');
      setTimeout(() => {
        isProcessing = false;
        // 분기 시작
        currentBranch = opt.next;
        currentIndex = 0;
        playNode();
      }, 300);
    };
    optsEl.appendChild(btn);
  });
  
  box.classList.add('show');
}

// === 흔들림 ===
function handleShake(node) {
  document.getElementById('game').classList.add('shake');
  setTimeout(() => {
    document.getElementById('game').classList.remove('shake');
    currentIndex++;
    playNode();
  }, 500);
}

// === goto (분기 점프) ===
function handleGoto(node) {
  currentBranch = node.branch;
  currentIndex = 0;
  playNode();
}

// === 종료 ===
function handleEnd(node) {
  showEndScreen(node);
}

function showEndScreen(node) {
  const screen = document.getElementById('end-screen');
  
  let trophy = '🏆';
  if(node.type_id === 'bad') trophy = '💀';
  else if(node.type_id === 'good') trophy = '🏆';
  
  document.getElementById('end-trophy').textContent = trophy;
  document.getElementById('end-title').textContent = node.title || '완료';
  document.getElementById('end-subtitle').textContent = node.subtitle || '';
  document.getElementById('end-message').textContent = node.message || '';
  
  // 대화창, 메모, 캐릭터 등 모두 숨김
  document.getElementById('dialog-box').classList.remove('show');
  document.getElementById('memo-box').classList.remove('show');
  hideAllCharacters();
  
  screen.classList.add('show');
  
  // 진행바 100%
  document.getElementById('progress-fill').style.width = '100%';
}

// === 키보드/터치 입력 ===
document.addEventListener('keydown', (e) => {
  if(e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
    e.preventDefault();
    advanceDialog();
  }
});

// 대화창 외 영역 클릭으로도 진행 가능
document.getElementById('game').addEventListener('click', (e) => {
  // 버튼이나 인터랙티브 요소는 제외
  if(e.target.closest('button, input, .option, .choice, #vocab-box, #choice-box, #memo-box, #top-controls')) return;
  if(e.target.closest('#start-screen, #end-screen')) return;
  
  if(waitingForClick) advanceDialog();
});

// 시작 화면 input 엔터로 시작
document.getElementById('player-name').addEventListener('keydown', (e) => {
  if(e.key === 'Enter') {
    e.preventDefault();
    startGame();
  }
});
