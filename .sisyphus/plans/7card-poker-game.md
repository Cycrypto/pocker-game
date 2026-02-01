# 7-Card Poker Game (House Rules)

## TL;DR

> **Quick Summary**: AI와 1:1 대결하는 7카드 포커 게임. 한 번에 7장 배분(5장 오픈, 2장 히든), 빠른 베팅 라운드, 족보 판정 후 쇼다운. Vanilla JS + Vite + Tailwind로 모바일 우선 구현.
> 
> **Deliverables**:
> - 완전한 게임 플레이 가능한 웹앱
> - 코인 시스템 (localStorage 저장)
> - AI 베팅 로직 (rule-based)
> - 모든 포커 족보 판정
> - 모바일 우선 반응형 UI
> 
> **Estimated Effort**: Large
> **Parallel Execution**: YES - 4 waves
> **Critical Path**: Task 1 → Task 2 → Task 3/4 → Task 5/6 → Task 7 → Task 8 → Task 9

---

## Context

### Original Request
빠르고 단순한 7카드 포커 게임. 기존의 한 장씩 드로우 방식 대신 7장 한 번에 받는 하우스 룰. 팝업 스타일 UI로 체류시간 짧게, 방문 빈도 높게.

### Interview Summary
**Key Discussions**:
- **프로젝트 위치**: pocker-game 폴더에 신규 standalone 프로젝트
- **기술 스택**: Vanilla JS + Vite + Tailwind (React 없음)
- **테스트 전략**: 테스트 코드 없음, Playwright로 E2E 검증
- **데이터 저장**: localStorage (코인, 타이머, 상태)
- **디바이스**: 모바일 우선 (데스크톱 지원)
- **레이즈 금액**: 고정 10코인
- **UI 테마**: 미니멀 다크

**Research Findings**:
- pocker-game 폴더 비어있음 (신규 세팅 필요)
- 근처 proto-krocs-v2에 React+Vite+Tailwind 패턴 참고 가능

### Metis Review
**Identified Gaps** (addressed):

| Gap | Resolution |
|-----|------------|
| 코인이 100 초과 가능? | YES - 승리로 100 초과 가능. 리필만 100 한도 적용. |
| 카드 가시성 모델 | 각 플레이어별 7장 (5 오픈 + 2 히든). 공유 커뮤니티 카드 아님. |
| 코인 부족시 베팅 | All-in 방식 - 남은 코인 전부 베팅, 팟도 그에 맞게 조정 |
| 팝업 닫기시 처리 | localStorage에 `inHand` 플래그 저장. 다음 접속시 베팅분 차감. |
| 테스트 결정론 | 테스트용 시드 셔플 지원. 리필 타이머 시뮬레이션 가능. |

---

## Work Objectives

### Core Objective
AI와 1:1 대결하는 7카드 포커 게임 구현. 빠른 플레이 (7장 즉시 배분), 간단한 베팅, 모든 족보 지원.

### Concrete Deliverables
- `index.html` - 앱 진입점
- `src/main.js` - 앱 초기화
- `src/game/deck.js` - 카드 덱 및 셔플
- `src/game/hand.js` - 족보 판정
- `src/game/ai.js` - AI 베팅 로직
- `src/game/state.js` - 게임 상태 관리
- `src/coins/manager.js` - 코인 관리 (리필, 저장)
- `src/ui/render.js` - UI 렌더링
- `src/ui/actions.js` - 사용자 액션 처리
- `tests/e2e/game.spec.js` - Playwright E2E 테스트

### Definition of Done
- [ ] `npm run dev` 실행 시 로컬 서버 구동
- [ ] 첫 접속시 100코인 지급 확인
- [ ] 게임 시작 → 7장 배분 → 베팅 → 쇼다운 전체 플로우 동작
- [ ] AI가 합리적으로 베팅 (강하면 레이즈, 약하면 폴드)
- [ ] 모든 족보 정확히 판정 (로열 플러시 ~ 하이카드)
- [ ] 3코인 미만시 시작 버튼 비활성화
- [ ] 모바일에서 터치로 플레이 가능

### Must Have
- 7장 즉시 배분 (5 오픈 + 2 히든)
- 모든 포커 핸드 랭킹 (로열 플러시, 스트레이트 플러시, 포카드, 풀하우스, 플러시, 스트레이트, 트리플, 투페어, 원페어, 하이카드)
- 앤티 3코인
- 베팅: 체크/콜/폴드/레이즈(10)
- 레이즈 캡 3회
- 동점시 환불
- 3분마다 10코인 리필 (최대 100까지)
- localStorage 저장

### Must NOT Have (Guardrails)
- 멀티플레이어 기능
- 서버/DB 연동
- 사용자 계정/로그인
- 사운드 효과
- 복잡한 애니메이션 (기본 CSS transition만)
- 튜토리얼/도움말 화면
- 추가 베팅 라운드 (턴/리버 스타일)
- 사이드 팟
- 상점/업적/스트릭 시스템

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: NO (신규 프로젝트)
- **User wants tests**: Manual-only (Playwright E2E)
- **Framework**: Playwright

### Automated Verification Only (NO User Intervention)

> **CRITICAL PRINCIPLE: ZERO USER INTERVENTION**
>
> 모든 검증은 에이전트가 자동으로 실행 가능해야 함.
> "사용자가 확인", "수동으로 테스트" 같은 항목 금지.

**검증 방법:**

| Deliverable Type | Verification Tool | Procedure |
|-----------------|-------------------|-----------|
| 프로젝트 빌드 | Bash | `npm run build` → exit code 0 |
| 개발 서버 | Bash | `npm run dev` → 서버 구동 확인 |
| UI 상호작용 | Playwright | 클릭, 입력, 상태 확인 |
| localStorage | Playwright | JS 실행으로 값 확인 |
| 게임 로직 | Playwright + seed | 결정론적 덱으로 결과 검증 |

**테스트 결정론 지원:**
- `window.__TEST_SEED__` 설정 시 고정 덱 사용
- `window.__TEST_TIME_OFFSET__` 설정 시 시간 시뮬레이션

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately):
├── Task 1: 프로젝트 초기 설정 (Vite + Tailwind)

Wave 2 (After Wave 1):
├── Task 2: 카드 덱 & 셔플 로직
├── Task 3: 족보 판정 로직
├── Task 4: 코인 시스템

Wave 3 (After Wave 2):
├── Task 5: 게임 상태 관리
├── Task 6: AI 베팅 로직

Wave 4 (After Wave 3):
├── Task 7: UI 렌더링 (카드, 칩, 버튼)
├── Task 8: 사용자 액션 처리

Wave 5 (After Wave 4):
└── Task 9: E2E 테스트 & 최종 검증

Critical Path: 1 → 2 → 5 → 7 → 9
Parallel Speedup: ~50% faster than sequential
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|---------------------|
| 1 | None | 2,3,4 | None |
| 2 | 1 | 5 | 3,4 |
| 3 | 1 | 5,6 | 2,4 |
| 4 | 1 | 5,7 | 2,3 |
| 5 | 2,3,4 | 7,8 | 6 |
| 6 | 3 | 8 | 5 |
| 7 | 4,5 | 9 | 8 |
| 8 | 5,6,7 | 9 | None |
| 9 | 7,8 | None | None |

### Agent Dispatch Summary

| Wave | Tasks | Recommended Agents |
|------|-------|-------------------|
| 1 | 1 | `category="quick"` |
| 2 | 2,3,4 | `category="unspecified-low"` (parallel) |
| 3 | 5,6 | `category="unspecified-high"` (parallel) |
| 4 | 7,8 | `category="visual-engineering"` + `category="unspecified-low"` |
| 5 | 9 | `category="quick"` with playwright skill |

---

## TODOs

- [ ] 1. 프로젝트 초기 설정 (Vite + Tailwind)

  **What to do**:
  - Vite 프로젝트 초기화 (vanilla template)
  - Tailwind CSS 설치 및 설정
  - 기본 폴더 구조 생성 (`src/game/`, `src/coins/`, `src/ui/`, `tests/e2e/`)
  - `index.html` 기본 구조 (모바일 viewport 설정)
  - `src/main.js` 진입점 생성
  - 미니멀 다크 테마 CSS 변수 설정
  - Playwright 설치 및 설정

  **Must NOT do**:
  - React 또는 다른 프레임워크 설치
  - 복잡한 빌드 설정

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 표준 Vite+Tailwind 설정, 명확한 단계
  - **Skills**: [`playwright`]
    - `playwright`: E2E 테스트 설정 필요

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (단독)
  - **Blocks**: 2, 3, 4
  - **Blocked By**: None

  **References**:
  - Vite 공식 문서: https://vitejs.dev/guide/
  - Tailwind CSS v3 설치: https://tailwindcss.com/docs/installation/using-postcss

  **Acceptance Criteria**:

  ```bash
  # Agent runs:
  cd /Users/cycrpto/Desktop/pocker-game
  npm install
  npm run dev &
  sleep 3
  curl -s http://localhost:5173 | grep -q "<!DOCTYPE html>"
  echo "Dev server running: $?"
  # Assert: Output is "Dev server running: 0"
  
  npm run build
  echo "Build exit code: $?"
  # Assert: Output is "Build exit code: 0"
  
  ls src/game src/coins src/ui tests/e2e
  # Assert: All directories exist
  ```

  **Evidence to Capture:**
  - [ ] npm install 성공 로그
  - [ ] npm run dev 서버 구동 확인
  - [ ] npm run build 성공 (exit code 0)

  **Commit**: YES
  - Message: `feat: initialize Vite + Tailwind project with folder structure`
  - Files: `package.json, vite.config.js, tailwind.config.js, postcss.config.js, index.html, src/main.js, src/index.css`

---

- [ ] 2. 카드 덱 & 셔플 로직

  **What to do**:
  - 52장 카드 덱 생성 함수
  - Fisher-Yates 셔플 알고리즘
  - 테스트용 시드 셔플 지원 (`window.__TEST_SEED__`)
  - 카드 객체: `{ suit: 'hearts'|'diamonds'|'clubs'|'spades', rank: 2-14 }`
  - 14장 딜 함수 (플레이어 7장 + AI 7장)
  - 카드 디스플레이용 변환 (rank → 'A', 'K', 'Q', 'J', '10'-'2')

  **Must NOT do**:
  - UI 렌더링 (다른 태스크)
  - 족보 판정 (다른 태스크)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
    - Reason: 순수 로직, 복잡하지 않음
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 3, 4)
  - **Blocks**: 5
  - **Blocked By**: 1

  **References**:
  - Fisher-Yates 셔플: https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle
  - 시드 랜덤: mulberry32 알고리즘 권장

  **Acceptance Criteria**:

  ```bash
  # Agent runs via node:
  node -e "
    const { createDeck, shuffle, deal } = require('./src/game/deck.js');
    const deck = createDeck();
    console.log('Deck size:', deck.length);
    console.log('First card:', JSON.stringify(deck[0]));
    
    const shuffled = shuffle(deck);
    console.log('Shuffled size:', shuffled.length);
    
    const { player, ai } = deal(shuffled);
    console.log('Player cards:', player.length);
    console.log('AI cards:', ai.length);
  "
  # Assert: Deck size: 52
  # Assert: Player cards: 7
  # Assert: AI cards: 7
  
  # Seeded shuffle determinism test:
  node -e "
    globalThis.__TEST_SEED__ = 12345;
    const { createDeck, shuffle } = require('./src/game/deck.js');
    const deck1 = shuffle(createDeck());
    const deck2 = shuffle(createDeck());
    console.log('Same seed produces same order:', JSON.stringify(deck1[0]) === JSON.stringify(deck2[0]));
  "
  # Assert: Same seed produces same order: true
  ```

  **Evidence to Capture:**
  - [ ] 52장 덱 생성 확인
  - [ ] 7+7 카드 딜 확인
  - [ ] 시드 셔플 결정론 확인

  **Commit**: YES
  - Message: `feat(game): add deck creation, shuffle, and deal logic`
  - Files: `src/game/deck.js`

---

- [ ] 3. 족보 판정 로직

  **What to do**:
  - 7장에서 가능한 모든 5장 조합 (7C5 = 21개) 생성
  - 각 5장 조합의 핸드 랭킹 계산
  - 최고 5장 조합 반환 (best hand)
  - 핸드 랭킹 (높은 순): 로열 플러시(10) → 스트레이트 플러시(9) → 포카드(8) → 풀하우스(7) → 플러시(6) → 스트레이트(5) → 트리플(4) → 투페어(3) → 원페어(2) → 하이카드(1)
  - 동일 랭킹 비교용 타이브레이커 점수
  - 두 핸드 비교 함수 (1: 첫 번째 승, -1: 두 번째 승, 0: 동점)

  **Must NOT do**:
  - UI 렌더링
  - 베팅 로직

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 포커 족보 판정은 복잡한 로직. 엣지 케이스 많음.
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 2, 4)
  - **Blocks**: 5, 6
  - **Blocked By**: 1

  **References**:
  - 포커 핸드 랭킹: https://en.wikipedia.org/wiki/List_of_poker_hands
  - 조합 생성: k-combinations 알고리즘

  **Acceptance Criteria**:

  ```bash
  # Agent runs:
  node -e "
    const { evaluateHand, getBestHand, compareHands, HAND_NAMES } = require('./src/game/hand.js');
    
    // Test Royal Flush
    const royalFlush = [
      {suit:'spades',rank:14}, {suit:'spades',rank:13}, {suit:'spades',rank:12},
      {suit:'spades',rank:11}, {suit:'spades',rank:10}, {suit:'hearts',rank:2}, {suit:'clubs',rank:3}
    ];
    const best = getBestHand(royalFlush);
    console.log('Royal Flush rank:', best.rank);
    console.log('Royal Flush name:', HAND_NAMES[best.rank]);
    
    // Test Pair vs High Card
    const pair = [{suit:'hearts',rank:10},{suit:'diamonds',rank:10},{suit:'clubs',rank:5},{suit:'spades',rank:3},{suit:'hearts',rank:2},{suit:'diamonds',rank:7},{suit:'clubs',rank:8}];
    const highCard = [{suit:'hearts',rank:14},{suit:'diamonds',rank:9},{suit:'clubs',rank:5},{suit:'spades',rank:3},{suit:'hearts',rank:2},{suit:'diamonds',rank:7},{suit:'clubs',rank:6}];
    
    const pairBest = getBestHand(pair);
    const highBest = getBestHand(highCard);
    console.log('Pair beats High Card:', compareHands(pairBest, highBest));
  "
  # Assert: Royal Flush rank: 10
  # Assert: Royal Flush name: Royal Flush
  # Assert: Pair beats High Card: 1
  
  # Full hand ranking test:
  node -e "
    const { evaluateHand, HAND_NAMES } = require('./src/game/hand.js');
    
    const testCases = [
      { name: 'Straight Flush', cards: [{suit:'hearts',rank:9},{suit:'hearts',rank:8},{suit:'hearts',rank:7},{suit:'hearts',rank:6},{suit:'hearts',rank:5}], expected: 9 },
      { name: 'Four of a Kind', cards: [{suit:'hearts',rank:7},{suit:'diamonds',rank:7},{suit:'clubs',rank:7},{suit:'spades',rank:7},{suit:'hearts',rank:2}], expected: 8 },
      { name: 'Full House', cards: [{suit:'hearts',rank:10},{suit:'diamonds',rank:10},{suit:'clubs',rank:10},{suit:'spades',rank:4},{suit:'hearts',rank:4}], expected: 7 },
      { name: 'Flush', cards: [{suit:'diamonds',rank:14},{suit:'diamonds',rank:9},{suit:'diamonds',rank:7},{suit:'diamonds',rank:5},{suit:'diamonds',rank:2}], expected: 6 },
      { name: 'Straight', cards: [{suit:'hearts',rank:10},{suit:'diamonds',rank:9},{suit:'clubs',rank:8},{suit:'spades',rank:7},{suit:'hearts',rank:6}], expected: 5 },
    ];
    
    testCases.forEach(tc => {
      const result = evaluateHand(tc.cards);
      console.log(tc.name + ':', result.rank === tc.expected ? 'PASS' : 'FAIL');
    });
  "
  # Assert: All tests show PASS
  ```

  **Evidence to Capture:**
  - [ ] 모든 10가지 핸드 랭킹 판정 정확
  - [ ] 타이브레이커 비교 동작
  - [ ] 7장 → best 5장 선택 동작

  **Commit**: YES
  - Message: `feat(game): add hand evaluation and comparison logic`
  - Files: `src/game/hand.js`

---

- [ ] 4. 코인 시스템

  **What to do**:
  - localStorage 키: `poker_coins`, `poker_last_refill`, `poker_first_visit`, `poker_in_hand`, `poker_committed`
  - 첫 접속시 100코인 지급 (`poker_first_visit` 체크)
  - 3분(180초)마다 10코인 리필 (현재 100 미만일 때만)
  - 리필 로직: 경과 시간 기반 계산 (즉시 적용, 타이머 불필요)
  - 코인 증감 함수: `addCoins(amount)`, `removeCoins(amount)`
  - 현재 코인 조회: `getCoins()`
  - 게임 진행 중 상태 저장: `setInHand(committed)`
  - 다음 접속시 `poker_in_hand` true면 committed 금액 차감
  - 테스트용 시간 오프셋: `window.__TEST_TIME_OFFSET__`

  **Must NOT do**:
  - 서버 연동
  - 복잡한 상점 시스템

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
    - Reason: localStorage CRUD, 간단한 시간 계산
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 2, 3)
  - **Blocks**: 5, 7
  - **Blocked By**: 1

  **References**:
  - localStorage API: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage

  **Acceptance Criteria**:

  ```javascript
  // Playwright test script (tests/e2e/coins.spec.js):
  // Agent runs via: npx playwright test tests/e2e/coins.spec.js
  
  test('first visit gives 100 coins', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins)).toBe(100);
  });
  
  test('refill adds coins up to 100', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.evaluate(() => {
      localStorage.setItem('poker_coins', '50');
      localStorage.setItem('poker_last_refill', (Date.now() - 600000).toString()); // 10 min ago
    });
    await page.reload();
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins)).toBe(80); // 50 + 30 (3 refills)
  });
  
  test('in_hand penalty on next load', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.evaluate(() => {
      localStorage.setItem('poker_coins', '100');
      localStorage.setItem('poker_in_hand', 'true');
      localStorage.setItem('poker_committed', '13'); // ante 3 + bet 10
    });
    await page.reload();
    const coins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    expect(parseInt(coins)).toBe(87); // 100 - 13
    const inHand = await page.evaluate(() => localStorage.getItem('poker_in_hand'));
    expect(inHand).toBe('false');
  });
  ```

  **Evidence to Capture:**
  - [ ] 첫 방문 100코인 지급 확인
  - [ ] 리필 로직 동작 확인
  - [ ] 게임 중 이탈 페널티 확인

  **Commit**: YES
  - Message: `feat(coins): add coin management with localStorage persistence`
  - Files: `src/coins/manager.js`

---

- [ ] 5. 게임 상태 관리

  **What to do**:
  - 게임 상태 객체:
    ```javascript
    {
      phase: 'idle' | 'betting' | 'showdown' | 'result',
      pot: number,
      playerHand: Card[7],  // 5 open + 2 hidden
      aiHand: Card[7],
      currentBet: number,
      playerBet: number,
      aiBet: number,
      raiseCount: number,  // max 3
      lastAction: 'player' | 'ai',
      winner: 'player' | 'ai' | 'tie' | null
    }
    ```
  - 게임 시작: `startGame()` - 앤티 징수(3), 덱 셔플, 14장 배분
  - 플레이어 액션: `playerAction(action)` - check/call/fold/raise
  - AI 턴 트리거: 플레이어 액션 후 자동 호출
  - 쇼다운 로직: 족보 비교, 승자 결정, 팟 분배
  - 동점시: 앤티 + 베팅 환불
  - 게임 리셋: `resetGame()`
  - 진행 중 상태 저장 (코인 시스템 연동)

  **Must NOT do**:
  - AI 로직 구현 (다른 태스크)
  - UI 렌더링 (다른 태스크)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 상태 머신 설계, 여러 컴포넌트 통합
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 6)
  - **Blocks**: 7, 8
  - **Blocked By**: 2, 3, 4

  **References**:
  - Task 2 (deck.js): 덱/셔플/딜 함수
  - Task 3 (hand.js): 족보 판정, 핸드 비교 함수
  - Task 4 (manager.js): 코인 관리 함수

  **Acceptance Criteria**:

  ```bash
  node -e "
    globalThis.__TEST_SEED__ = 12345;
    const state = require('./src/game/state.js');
    
    // Mock coin system
    let coins = 100;
    globalThis.coinManager = {
      getCoins: () => coins,
      removeCoins: (n) => { coins -= n; },
      addCoins: (n) => { coins += n; },
      setInHand: () => {}
    };
    
    state.startGame();
    console.log('Phase after start:', state.getState().phase);
    console.log('Pot after ante:', state.getState().pot);
    console.log('Player cards:', state.getState().playerHand.length);
    console.log('AI cards:', state.getState().aiHand.length);
    console.log('Coins after ante:', coins);
  "
  # Assert: Phase after start: betting
  # Assert: Pot after ante: 6 (3+3)
  # Assert: Player cards: 7
  # Assert: AI cards: 7
  # Assert: Coins after ante: 97
  ```

  **Evidence to Capture:**
  - [ ] 게임 시작 → betting 상태 전환
  - [ ] 앤티 6코인 (3+3) 팟에 추가
  - [ ] 플레이어/AI 각 7장 배분

  **Commit**: YES
  - Message: `feat(game): add game state management and flow control`
  - Files: `src/game/state.js`

---

- [ ] 6. AI 베팅 로직

  **What to do**:
  - AI의 best 5 핸드 강도 계산 (족보 + 타이브레이커 → 점수)
  - 플레이어 오픈 5장 분석 → 예상 강도 범위 추정
  - 점수 기반 액션 결정:
    - 4플러시 가능성: +400점
    - 4스트레이트 가능성: +300점
    - 페어 이상: +80점
    - 스트레이트/플러시 완성: +500점
  - 액션 확률:
    - 크게 우세: Bet/Raise 70%, Call 20%, Check 10%
    - 비슷: Call 40%, Check 40%, Fold 20%
    - 열세: Fold 50%, Check 30%, Call 20%
  - 블러핑: 14% 확률로 체크 상황에서 베팅
  - 블러핑 캐치: 플레이어 오픈이 약한데 레이즈시 → 45% 콜, 25% 리레이즈
  - `getAIAction(gameState)` 함수 export

  **Must NOT do**:
  - API 호출 (rule-based만)
  - 학습/적응 로직

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 포커 전략 로직, 확률 계산
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Task 5)
  - **Blocks**: 8
  - **Blocked By**: 3

  **References**:
  - Task 3 (hand.js): 핸드 평가 함수

  **Acceptance Criteria**:

  ```bash
  node -e "
    const ai = require('./src/game/ai.js');
    
    // Strong AI hand (flush) vs weak player open (high card)
    const aiHand = [
      {suit:'hearts',rank:14},{suit:'hearts',rank:10},{suit:'hearts',rank:8},
      {suit:'hearts',rank:5},{suit:'hearts',rank:3},{suit:'clubs',rank:2},{suit:'diamonds',rank:7}
    ];
    const playerOpen = [
      {suit:'spades',rank:9},{suit:'clubs',rank:5},{suit:'diamonds',rank:3},
      {suit:'hearts',rank:2},{suit:'clubs',rank:7}
    ];
    
    // Run 100 times to check probabilities
    let raises = 0, calls = 0, checks = 0, folds = 0;
    for (let i = 0; i < 100; i++) {
      const action = ai.getAIAction({ aiHand, playerOpen, currentBet: 0, raiseCount: 0 });
      if (action.type === 'raise') raises++;
      else if (action.type === 'call') calls++;
      else if (action.type === 'check') checks++;
      else folds++;
    }
    console.log('Strong AI raises often:', raises > 50);
    console.log('Actions distribution:', { raises, calls, checks, folds });
  "
  # Assert: Strong AI raises often: true
  
  node -e "
    const ai = require('./src/game/ai.js');
    
    // Weak AI hand vs strong player open (pair visible)
    const aiHand = [
      {suit:'hearts',rank:9},{suit:'clubs',rank:5},{suit:'diamonds',rank:3},
      {suit:'spades',rank:2},{suit:'hearts',rank:7},{suit:'clubs',rank:8},{suit:'diamonds',rank:4}
    ];
    const playerOpen = [
      {suit:'spades',rank:14},{suit:'clubs',rank:14},{suit:'diamonds',rank:10},
      {suit:'hearts',rank:9},{suit:'clubs',rank:7}
    ];
    
    let folds = 0;
    for (let i = 0; i < 100; i++) {
      const action = ai.getAIAction({ aiHand, playerOpen, currentBet: 10, raiseCount: 0 });
      if (action.type === 'fold') folds++;
    }
    console.log('Weak AI folds often:', folds > 30);
  "
  # Assert: Weak AI folds often: true
  ```

  **Evidence to Capture:**
  - [ ] 강한 핸드 → 레이즈 경향
  - [ ] 약한 핸드 → 폴드 경향
  - [ ] 블러핑 동작 확인

  **Commit**: YES
  - Message: `feat(game): add rule-based AI betting logic`
  - Files: `src/game/ai.js`

---

- [ ] 7. UI 렌더링 (카드, 칩, 버튼)

  **What to do**:
  - 미니멀 다크 테마: 
    - 배경: `#0f172a` (slate-900)
    - 카드: 흰색 배경 + 그림자
    - 텍스트: `#f8fafc` (slate-50)
    - 액센트: `#22c55e` (green-500)
  - 카드 렌더링:
    - 오픈 카드: 숫자/무늬 표시 (♠♥♦♣)
    - 히든 카드: `??` 표시 (카드 뒷면)
    - 레드(♥♦): `text-red-500`, 블랙(♠♣): `text-slate-900`
  - 레이아웃 (모바일 우선):
    ```
    ┌─────────────────────────────┐
    │ Pot: 20        My Chips: XX │ ← 상단 정보
    ├─────────────────────────────┤
    │ [AI Hand]                   │
    │ Open: [J♦][9♠][5♥][8♣][4♦] │
    │ Hidden: [??][??]            │
    ├─────────────────────────────┤
    │ [My Hand]                   │
    │ Open: [7♣][K♥][10♦][A♠][2♣]│
    │ Hidden: [Q♠][3♥]           │ ← 본인 히든은 보임
    ├─────────────────────────────┤
    │ [Check][Call][Fold][Raise]  │ ← 액션 버튼
    └─────────────────────────────┘
    ```
  - 결과 화면: 승자, 족보 이름, best 5 하이라이트
  - 버튼 상태: 가능한 액션만 활성화
  - `data-testid` 속성 추가 (Playwright 테스트용)
  - `render(state)` 함수 export

  **Must NOT do**:
  - 복잡한 애니메이션 (기본 transition만)
  - 사운드 효과

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI/UX 구현, 반응형 레이아웃
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 모바일 우선 UI 디자인

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Task 8)
  - **Blocks**: 9
  - **Blocked By**: 4, 5

  **References**:
  - Task 5 (state.js): 게임 상태 객체 구조
  - Tailwind 색상: https://tailwindcss.com/docs/customizing-colors

  **Acceptance Criteria**:

  ```javascript
  // Playwright test (tests/e2e/ui.spec.js):
  // Agent runs via: npx playwright test tests/e2e/ui.spec.js
  
  test('UI shows correct layout', async ({ page }) => {
    await page.goto('http://localhost:5173');
    
    // Start a game
    await page.click('[data-testid="start-button"]');
    
    // Check elements exist
    await expect(page.locator('[data-testid="pot-display"]')).toBeVisible();
    await expect(page.locator('[data-testid="coin-display"]')).toBeVisible();
    await expect(page.locator('[data-testid="ai-open-cards"]')).toBeVisible();
    await expect(page.locator('[data-testid="ai-hidden-cards"]')).toBeVisible();
    await expect(page.locator('[data-testid="player-open-cards"]')).toBeVisible();
    await expect(page.locator('[data-testid="player-hidden-cards"]')).toBeVisible();
    
    // AI hidden should show ??
    const aiHidden = await page.locator('[data-testid="ai-hidden-cards"]').textContent();
    expect(aiHidden).toContain('??');
    
    // Player hidden should show actual cards
    const playerHidden = await page.locator('[data-testid="player-hidden-cards"]').textContent();
    expect(playerHidden).not.toContain('??');
  });
  
  test('action buttons respond correctly', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('[data-testid="start-button"]');
    
    // Check button exists
    await expect(page.locator('[data-testid="check-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="fold-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="raise-button"]')).toBeVisible();
  });
  
  test('start button disabled when coins < 3', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.evaluate(() => localStorage.setItem('poker_coins', '2'));
    await page.reload();
    
    await expect(page.locator('[data-testid="start-button"]')).toBeDisabled();
  });
  ```

  **Evidence to Capture:**
  - [ ] 카드 렌더링 스크린샷
  - [ ] 모바일 레이아웃 스크린샷
  - [ ] 버튼 활성화/비활성화 동작

  **Commit**: YES
  - Message: `feat(ui): add game UI rendering with dark theme`
  - Files: `src/ui/render.js, index.html (update)`

---

- [ ] 8. 사용자 액션 처리

  **What to do**:
  - 버튼 클릭 이벤트 바인딩
  - 액션별 처리:
    - **Check**: 현재 베팅 없을 때만 가능
    - **Call**: 현재 베팅에 맞춤 (코인 차감)
    - **Fold**: 즉시 패배, 팟 상대에게
    - **Raise**: 10코인 추가 베팅 (레이즈 카운트 체크)
  - All-in 처리: 코인 부족시 남은 전액 베팅
  - 게임 시작 버튼: 코인 체크 후 게임 시작
  - AI 턴 자동 트리거 (딜레이 없이 즉시)
  - 쇼다운 트리거: 양쪽 체크 또는 콜 후
  - 결과 확인 후 리셋 버튼
  - 상태 변경마다 UI 재렌더링

  **Must NOT do**:
  - 복잡한 애니메이션 딜레이
  - 키보드 단축키 (모바일 우선)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
    - Reason: 이벤트 핸들링, 상태 연결
  - **Skills**: []
    - 특별한 스킬 불필요

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 4 (after Task 7)
  - **Blocks**: 9
  - **Blocked By**: 5, 6, 7

  **References**:
  - Task 5 (state.js): 게임 상태 및 액션 함수
  - Task 6 (ai.js): AI 액션 함수
  - Task 7 (render.js): UI 렌더링 함수

  **Acceptance Criteria**:

  ```javascript
  // Playwright test (tests/e2e/actions.spec.js):
  // Agent runs via: npx playwright test tests/e2e/actions.spec.js
  
  test('full game flow - player wins', async ({ page }) => {
    await page.goto('http://localhost:5173');
    
    // Set seed for deterministic game
    await page.evaluate(() => { globalThis.__TEST_SEED__ = 99999; });
    
    // Start game
    await page.click('[data-testid="start-button"]');
    const initialCoins = await page.evaluate(() => localStorage.getItem('poker_coins'));
    
    // Player checks
    await page.click('[data-testid="check-button"]');
    
    // Wait for AI action and showdown
    await page.waitForSelector('[data-testid="result-display"]');
    
    // Verify result is shown
    await expect(page.locator('[data-testid="result-display"]')).toBeVisible();
  });
  
  test('fold gives pot to opponent', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('[data-testid="start-button"]');
    
    const coinsBeforeFold = await page.evaluate(() => 
      parseInt(localStorage.getItem('poker_coins'))
    );
    
    await page.click('[data-testid="fold-button"]');
    
    // Result should show AI wins
    await expect(page.locator('[data-testid="result-display"]')).toContainText('AI');
    
    // Coins should be reduced by ante (3)
    const coinsAfterFold = await page.evaluate(() =>
      parseInt(localStorage.getItem('poker_coins'))
    );
    expect(coinsAfterFold).toBe(coinsBeforeFold); // No change after fold (ante already taken)
  });
  
  test('raise increases pot', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('[data-testid="start-button"]');
    
    const potBefore = await page.locator('[data-testid="pot-display"]').textContent();
    
    await page.click('[data-testid="raise-button"]');
    
    const potAfter = await page.locator('[data-testid="pot-display"]').textContent();
    
    // Pot should increase by 10
    expect(parseInt(potAfter.match(/\d+/)[0])).toBeGreaterThan(parseInt(potBefore.match(/\d+/)[0]));
  });
  ```

  **Evidence to Capture:**
  - [ ] 체크 → AI 턴 → 쇼다운 플로우
  - [ ] 폴드 → AI 승리 처리
  - [ ] 레이즈 → 팟 증가 확인

  **Commit**: YES
  - Message: `feat(ui): add user action handling and game flow integration`
  - Files: `src/ui/actions.js, src/main.js (update)`

---

- [ ] 9. E2E 테스트 & 최종 검증

  **What to do**:
  - Playwright 테스트 통합 실행
  - 결정론적 시나리오 테스트:
    - 플레이어 승리 케이스
    - AI 승리 케이스
    - 동점 케이스
    - 플레이어 폴드
    - AI 폴드 (약한 핸드 + 블러핑 미발동)
  - 코인 시스템 테스트:
    - 첫 방문 100코인
    - 리필 로직 (시간 시뮬레이션)
    - 게임 중 이탈 페널티
    - 3코인 미만 시작 비활성화
  - 모바일 뷰포트 테스트 (390x844)
  - 전체 빌드 및 프리뷰 테스트

  **Must NOT do**:
  - 수동 QA 단계
  - 실제 3분 대기

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 테스트 실행 및 결과 확인
  - **Skills**: [`playwright`]
    - `playwright`: 브라우저 자동화 테스트

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5 (final)
  - **Blocks**: None
  - **Blocked By**: 7, 8

  **References**:
  - 모든 이전 태스크의 테스트 코드

  **Acceptance Criteria**:

  ```bash
  # Agent runs:
  cd /Users/cycrpto/Desktop/pocker-game
  
  # Install and build
  npm ci
  npm run build
  echo "Build: $?"
  # Assert: Build: 0
  
  # Start dev server in background
  npm run dev &
  DEV_PID=$!
  sleep 5
  
  # Run all E2E tests
  npx playwright test --reporter=list
  TEST_EXIT=$?
  
  # Cleanup
  kill $DEV_PID 2>/dev/null
  
  echo "Tests: $TEST_EXIT"
  # Assert: Tests: 0
  
  # Mobile viewport test
  npx playwright test --project=mobile
  echo "Mobile: $?"
  # Assert: Mobile: 0
  ```

  **Evidence to Capture:**
  - [ ] 모든 E2E 테스트 통과
  - [ ] 빌드 성공
  - [ ] 모바일 뷰포트 테스트 통과

  **Commit**: YES
  - Message: `test: add comprehensive E2E tests for poker game`
  - Files: `tests/e2e/*.spec.js, playwright.config.js`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `feat: initialize Vite + Tailwind project` | package.json, configs, src structure | npm run dev |
| 2 | `feat(game): add deck creation and shuffle` | src/game/deck.js | node test |
| 3 | `feat(game): add hand evaluation` | src/game/hand.js | node test |
| 4 | `feat(coins): add coin management` | src/coins/manager.js | playwright test |
| 5 | `feat(game): add state management` | src/game/state.js | node test |
| 6 | `feat(game): add AI betting logic` | src/game/ai.js | node test |
| 7 | `feat(ui): add game UI rendering` | src/ui/render.js, index.html | visual check |
| 8 | `feat(ui): add action handling` | src/ui/actions.js, main.js | playwright test |
| 9 | `test: add E2E tests` | tests/e2e/*.spec.js | npx playwright test |

---

## Success Criteria

### Verification Commands
```bash
cd /Users/cycrpto/Desktop/pocker-game
npm ci && npm run build  # Expected: exit 0
npm run dev &  # Expected: server on :5173
npx playwright test  # Expected: all pass
```

### Final Checklist
- [ ] 첫 접속시 100코인 지급
- [ ] 3분마다 10코인 리필 (최대 100)
- [ ] 게임 시작 → 7장 배분 → 베팅 → 쇼다운 전체 플로우
- [ ] AI가 합리적으로 베팅
- [ ] 모든 10가지 족보 정확히 판정
- [ ] 동점시 환불
- [ ] 3코인 미만시 시작 버튼 비활성화
- [ ] 팝업 종료시 베팅분 차감 (다음 접속시)
- [ ] 모바일에서 터치로 플레이 가능
