/* =========================================================
   MediNoti AI · Interactive Presentation Script
   ========================================================= */

// ---------- Scroll progress bar ----------
const progressBar = document.querySelector('.nav-progress .bar');
const onScroll = () => {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  if (progressBar) progressBar.style.width = `${Math.min(100, scrolled * 100)}%`;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Reveal on scroll ----------
const revealEls = [
  ...document.querySelectorAll(
    '.section-head, .problem-card, .demo-card, .feature, .arch-wrap, .compare-card, .vs, .pillar, .oneliner, .cg-card, .thanks'
  ),
];
revealEls.forEach((el) => el.classList.add('reveal'));

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach((el) => io.observe(el));

// ---------- Demo: mic playback ----------
const micBtn = document.getElementById('micBtn');
const speechText = document.getElementById('speechText');
const resultCard = document.getElementById('resultCard');

const demoScenarios = [
  {
    raw: '"302호 홍길동 환자 혈압 높아서 약 바꿈"',
    room: '302호',
    name: '홍XX (마스킹)',
    cat: '투약 변경',
    priority: '높음',
    pClass: 'high',
    summary: '고혈압으로 인한 처방 약물 교체',
  },
  {
    raw: '"507호 김영희 환자 식사 후 어지럽다고 호소함"',
    room: '507호',
    name: '김XX (마스킹)',
    cat: '환자 호소',
    priority: '중간',
    pClass: 'mid',
    summary: '식후 어지럼증 호소 · 활력징후 확인 필요',
  },
  {
    raw: '"201호 박철수 환자 채혈 완료, 결과 대기중"',
    room: '201호',
    name: '박XX (마스킹)',
    cat: '검사',
    priority: '낮음',
    pClass: 'low',
    summary: '채혈 완료 · 검사 결과 대기',
  },
];

let demoIdx = 0;
const playDemo = () => {
  const sc = demoScenarios[demoIdx % demoScenarios.length];

  // mic animation
  micBtn.classList.add('live');
  speechText.textContent = '듣는 중...';
  resultCard.style.opacity = '0.4';

  // type the speech
  setTimeout(() => {
    speechText.textContent = sc.raw;
  }, 700);

  // update result
  setTimeout(() => {
    micBtn.classList.remove('live');
    document.getElementById('rRoom').textContent = sc.room;
    document.getElementById('rName').textContent = sc.name;
    document.getElementById('rCat').textContent = sc.cat;
    const pEl = document.getElementById('rPriority');
    pEl.textContent = sc.priority;
    pEl.className = 'v badge ' + sc.pClass;
    document.getElementById('rSummary').textContent = sc.summary;
    resultCard.style.opacity = '1';
    resultCard.animate(
      [
        { transform: 'translateY(8px)', opacity: 0.4 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 450, easing: 'cubic-bezier(.2,.7,.3,1)' }
    );
    demoIdx++;
  }, 1800);
};
if (micBtn) micBtn.addEventListener('click', playDemo);

// ---------- Architecture step interaction ----------
const stepBtns = document.querySelectorAll('.step-btn');
const archDesc = document.getElementById('archDesc');
const nodes = document.querySelectorAll('.node');

const stepData = {
  1: {
    title: '1. 말하기 (음성 입력)',
    desc: '간호사가 모바일 앱에 환자 상태를 말합니다. STT가 텍스트로 실시간 변환합니다.',
    activate: ['.node-nurse'],
  },
  2: {
    title: '2. 이름 지우기 (비식별화)',
    desc: 'AWS Lambda가 데이터를 받아 환자명·등록번호 등 PHI/PII를 자동으로 마스킹합니다. 민감 정보가 LLM에 도달하기 전에 처리됩니다.',
    activate: ['.node-mask'],
  },
  3: {
    title: '3. 비밀 터널로 이동 (PrivateLink)',
    desc: 'VPC Endpoint(PrivateLink)를 통해 인터넷 게이트웨이를 거치지 않고 Bedrock으로 전송됩니다. 외부에서 패킷을 가로채는 것이 물리적으로 불가능합니다.',
    activate: ['.node-endpoint', '.node-bedrock'],
  },
  4: {
    title: '4. 요약 및 저장',
    desc: 'Bedrock(Claude)이 카테고리·중요도별로 요약하고, 결과는 DynamoDB에 KMS 키로 암호화되어 저장됩니다. AWS도 원문을 볼 수 없습니다.',
    activate: ['.node-db', '.node-bedrock'],
  },
};

const setStep = (n) => {
  stepBtns.forEach((b) => b.classList.toggle('active', b.dataset.step == n));
  const data = stepData[n];
  archDesc.innerHTML = `<h4>${data.title}</h4><p>${data.desc}</p>`;
  nodes.forEach((node) => node.classList.remove('active'));
  data.activate.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => el.classList.add('active'));
  });
};

stepBtns.forEach((btn) => {
  btn.addEventListener('click', () => setStep(btn.dataset.step));
});

// auto-cycle steps when architecture section is visible
let cycleTimer = null;
const archSection = document.getElementById('architecture');
const archIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        let s = 1;
        setStep(s);
        if (cycleTimer) clearInterval(cycleTimer);
        cycleTimer = setInterval(() => {
          s = s >= 4 ? 1 : s + 1;
          setStep(s);
        }, 3500);
      } else {
        if (cycleTimer) {
          clearInterval(cycleTimer);
          cycleTimer = null;
        }
      }
    });
  },
  { threshold: 0.4 }
);
if (archSection) archIO.observe(archSection);

// stop auto-cycle on user interaction
stepBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
  });
});

// ---------- Smooth nav active link ----------
const navLinks = document.querySelectorAll('.nav-links a');
const sections = ['problem', 'solution', 'architecture', 'security', 'demo']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const sectionIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${e.target.id}`));
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach((s) => sectionIO.observe(s));
