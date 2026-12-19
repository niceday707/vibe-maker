const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// 저장소를 막아 둔 브라우저에서도 페이지는 동작하게
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// ---------- 프롬프트 ----------
const PROMPTS = {
  movie: [
    { t: '장면 표로 대본 쓰기', d: '나레이션과 대사를 나눈 표를 받습니다', a: `이 영상 대본과 영화 자막을 읽고 한국어 리뷰 대본을 엑셀 표로 만들어줘.
장면마다 나레이션으로 설명할지, 영화 대사를 들려줄지 나눠줘.
감정이 큰 장면은 대사로 남겨줘.`, b: `base_transcript.txt(리뷰 대본)와 movie.srt(영화 자막)를 읽고 master_plan.xlsx를 만들어줘.
- 한 행 = 한 장면. 구분은 KEEP(나레이션), CLIP(영화 대사), CUT(삭제)
- 나레이션 합계 약 5,000자. 6,000자를 넘으면 곁가지를 합쳐줘
- 대사는 완성본의 약 30%, 장면 평균 12초 이상
- 정보 전달 대사는 빼고 이별·갈등·희생 같은 감정 장면만 남겨줘
- 대사 앞 나레이션은 누가 누구에게 하는 말인지 알 수 있게 써줘
- 대사 시각은 자막 파일의 시각을 그대로 옮겨줘
끝나면 글자 수와 예상 길이를 보고하고, 녹음하기 전에 내 확인을 받아줘.` },
    { t: '싱크 프로그램 만들기', d: '음성을 넣으면 편집 프로젝트가 나옵니다', a: `한국어 나레이션 길이에 맞춰 영상 속도를 조절하고
CapCut 프로젝트로 만들어 주는 파이썬 프로그램을 만들어줘.`, b: `대본 표, 영상, 나레이션 음성과 자막을 받아 CapCut 프로젝트를 만드는 파이썬 프로그램을 만들어줘.
- 장면별 속도 = 영상 구간 길이 ÷ 나레이션 길이
- 0.8~1.2배 정상, 0.7~1.3배 경고, 그 밖은 실패로 표시
- 나레이션 음성은 자르거나 속도를 바꾸지 마
- 영상 원음은 끄고, 대사 장면만 영화 소리를 켜줘
- 장면 수와 나레이션 문장 수가 다르면 멈추고 어디가 다른지 알려줘
- 조각끼리 겹치지 않게 앞 조각이 끝난 자리에서 다음 조각을 시작해줘
- 계산에는 AI를 쓰지 마` }],
  rules: [{ t: 'CLAUDE.md 예시', d: '우리 학교 사정에 맞게 고쳐 쓰세요', a: `# ○○고 결·보강 관리 시스템

## 보강 우선순위 (반드시 이 순서)
1. 수업교체: 같은 반을 가르치는 교사와 시간을 맞바꾼다
2. 대강수업: 같은 교육팀 교사가 대신 수업한다
3. 자율학습: 다른 교육팀 교사가 감독한다

## 절대 어기면 안 되는 조건
- 그 시간에 수업이 있는 교사는 추천하지 않는다
- 선택과목은 교체하지 않는다`, b: `# ○○고 결·보강 관리 시스템

## 목적
결강 신청 → 대체교사 추천 → 배정 → 결보강일지 작성

## 보강 우선순위 (반드시 이 순서)
1. 수업교체: 같은 반을 가르치는 교사와 시간을 맞바꾼다
   - 선택과목은 학생 구성이 달라 교체할 수 없다
   - 보강계획란에 교체되는 월/일/요일/교시를 적는다
2. 대강수업: 교체가 안 되면 같은 교육팀 교사가 수업한다
3. 자율학습: 둘 다 안 되면 다른 교육팀 교사가 감독한다

## 절대 어기면 안 되는 조건
- 그 시간에 수업이 있거나 이미 배정된 교사는 추천하지 않는다
- 학교 예외 규칙: (예: 특정 과목만 대강 가능)

## 자료와 문서
- data 폴더의 엑셀이 정본이다. 원본은 수정하지 않는다
- 일지 서명란은 항상 비워 둔다

## 작업 방식
- 끝나면 progress.md와 decisions.md를 갱신한다
- 삭제나 운영 DB 변경은 먼저 나에게 확인받는다` }],
  media: [
    { t: '모션그래픽 만들기', d: '개념 하나를 1분 영상으로', a: `[로그가 태어난 이유]를 설명하는 1분 모션그래픽을 Remotion으로 만들어줘.
고등학생이 이해할 수 있게, 질문으로 시작해서 발상의 전환으로 끝나게.
한국어 자막을 넣어줘.`, b: `[로그가 태어난 이유]를 설명하는 1분 모션그래픽을 Remotion으로 만들어줘.
1) 코드보다 먼저 출처 장부를 만들어줘. 숫자와 연도마다 근거를 적고, 못 찾은 것은 [확인 필요]로 표시
2) 장면 표를 보여줘: 시간, 화면, 자막, 움직이는 것. 내가 확인하면 시작해
- 1920×1080, 30fps, 어두운 남색 배경, 강조색은 노랑
- 한 화면에 한 가지 생각만. 그림이 먼저 움직이고 글은 짧게
- 자막은 음성 시각에 맞추고 그림과 겹치지 않게
- 녹음용 대본은 숫자를 한글로 풀어 따로 줘
3) 전체를 만들기 전에 장면마다 정지 화면 한 장씩 보여줘` },
    { t: '발표 PPT 만들기', d: '초안을 받고 내가 고친 뒤 이어서 시킵니다', a: `첨부한 원고로 15분 발표 PPT를 만들어줘. 선생님들이 대상이야.
한 장에 한 가지 내용만, 글씨는 크게.
발표자 노트에 말할 내용도 넣어줘.`, b: `첨부한 원고로 15분 발표 PPT(pptx)를 만들어줘. 대상은 선생님들이야.
- 먼저 장별 제목과 시간 배분을 표로 보여주고 확인받아줘
- 제목은 결론 문장으로, 한 장에 한 가지 내용만
- 테마마다 질문 슬라이드를 넣고, 클릭하면 정답이 나오게
- 배경은 밝은 회색, 강조는 노랑 하나만
- 글자는 그림으로 만들지 말고 PowerPoint에서 고칠 수 있게
- 발표자 노트에 말할 내용과 누적 시간을 넣어줘
내가 파일을 고쳐서 다시 주면, 고친 부분은 그대로 두고 그 위에서 작업해줘.
결과는 항상 새 이름으로 저장하고 PDF도 함께 만들어줘.` }],
  deep2: [{ t: '대본·댓글 분석 맡기기', d: '받은 파일을 올리고 붙여넣으세요', a: `첨부한 영상 대본과 댓글을 분석해 줘.
1) 이 영상이 많은 공감을 얻은 이유 3가지
2) 댓글에서 반복되는 반응·질문 TOP 5
3) 영상 구성(도입–전개–반전–마무리)을 시간대별 표로
4) 고등학교 ○○ 교사의 관점에서 새로 덧붙일 이야기 3가지`, b: `첨부한 영상 대본(자막)과 인기 댓글을 분석해 줘. 나는 고등학교 ○○ 교사야.
1) 이 영상이 많은 공감을 얻은 이유 3가지. 근거가 된 대본 문장과 댓글을 함께 인용
2) 댓글에서 반복되는 반응·질문 TOP 5와 각각의 대략적인 비율
3) 영상 구성을 표로: 시간 | 구간(도입·전개·반전·마무리) | 화면 | 핵심 문장
4) 첫 3초에 시청자를 붙잡은 장치가 무엇인지
5) 내 교과의 관점에서 새로 덧붙일 이야기 3가지 (학생들이 실제로 궁금해할 것 위주)
대본에 없는 내용을 지어내지 말고, 확실하지 않으면 [확인 필요]로 표시해 줘.` }],
  deep3: [{ t: '60초 대본을 표로 받기', d: '분석한 대화창에서 이어서 붙여넣으세요', a: `분석한 영상의 구조를 80% 따르고, 내 관점 20%를 넣어 60초 숏폼 대본을 써 줘.
내 관점: ______
형식: 장면 번호 | 화면 자막 | 녹음 대본 | 화면에 보일 것 (표)
조건: 첫 3초는 질문, 녹음 대본 350자 안팎, 숫자는 읽는 소리로`, b: `분석한 영상의 구조를 80% 따르고, 내 관점 20%를 넣어 60초 숏폼 대본을 써 줘.
- 내 관점: ______
- 보는 사람: 고등학생 (교과 지식이 없어도 이해할 수 있게)
- 형식: 장면 번호 | 화면 자막(15자 이내) | 녹음 대본 | 화면에 보일 것 | 길이(초) 표
- 장면 6~8개, 첫 3초는 질문으로 시작, 마지막 장면은 한 줄 결론
- 녹음 대본은 합계 350자 안팎, 숫자·수식·영어는 읽는 소리대로 한글로
- 원본 영상의 문장을 그대로 베끼지 말고 구조만 빌려 줘
표 아래에 '원본에서 빌린 것'과 '내가 더한 것'을 한 줄씩 정리해 줘.` }],
  deep4: [{ t: '모션그래픽 화면 만들기', d: '대본 표와 레퍼런스 장면 이미지를 함께 넣으세요', a: `아래 대본 표로 60초 모션그래픽 화면을 HTML 한 파일로 만들어 줘.
- 16:9, 장면마다 '화면 자막'과 '화면에 보일 것'을 애니메이션으로
- 장면 길이는 표의 길이(초)대로 자동 전환
- 시작 버튼을 누르면 처음부터 재생, 전체 화면 버튼
- 스타일: 첨부한 레퍼런스 장면 이미지 느낌으로`, b: `아래 대본 표로 60초 모션그래픽 화면을 HTML 한 파일로 만들어 줘.
- 화면 비율 16:9, 어떤 창 크기에서도 글자가 화면 밖으로 나가지 않게
- 장면마다 '화면 자막'을 크게, '화면에 보일 것'은 도형·숫자·아이콘 애니메이션으로
- 한 장면에 한 가지 생각만. 그림이 먼저 움직이고 글은 짧게
- 장면 길이는 표의 길이(초)대로 자동 전환, 아래에 얇은 진행 막대
- 시작 버튼을 누르면 처음부터 재생, 전체 화면 버튼, 녹화할 때는 버튼이 사라지게
- 스타일: 첨부한 레퍼런스 장면 이미지의 색·글꼴 느낌·배치를 따라 해 줘
- 외부 파일 없이 이 HTML 하나로 동작하게
만든 뒤 장면마다 무엇이 움직이는지 표로 짧게 보고해 줘.` }],
  deep6: [{ t: '내 스타일 지시문(스킬) 만들기', d: 'Gem · ChatGPT 프로젝트 · Claude 프로젝트에 저장하세요', a: `오늘 영상 만든 과정을 다음에도 그대로 쓸 수 있게,
내 스타일·순서·체크리스트를 담은 지시문으로 정리해 줘.`, b: `오늘 이 대화에서 영상을 만든 과정을 다음에도 그대로 쓸 수 있게 지시문으로 정리해 줘.
- 나는 누구이고 누구를 위해 만드는지
- 작업 순서: 자료 분석 → 80/20 대본 표 → 모션그래픽 화면
- 내 스타일: 색, 글꼴 느낌, 장면 길이, 말투
- 매번 지킬 규칙과 끝나기 전에 확인할 체크리스트
- 다음에 내가 "이 링크로 한 편 만들어 줘"라고만 해도 이 순서대로 하라는 문장
다른 AI에 붙여넣어도 이해할 수 있게 써 줘.` }],
  site: [{ t: '내 자료로 안내 사이트 만들기', d: '이 페이지를 만들 때 쓴 요청을 정리했습니다', a: `[참고 사이트 주소] 같은 스타일로 발표용 사이트를 만들어줘.
[폴더 이름]에 있는 작업을 어떻게 만들었는지 설명하는 내용이야.
GitHub Pages에 올릴 수 있게 해줘.`, b: `[참고 사이트 주소] 같은 스타일로 발표용 사이트를 만들어줘.
- 내용: [폴더 이름]의 기록과 파일을 직접 읽고 실제 제작 과정만 써줘
- 구성: 전체 흐름 → 단계 → 직접 해 보는 예제 → 복사할 프롬프트 → 체크리스트
- 발표 모드: 화살표로 한 화면씩 넘어가고 글씨가 크게 보이게
- HTML, CSS, 자바스크립트만 사용. 서버와 로그인은 없이
- 실명, 학생 사진, 비밀번호, 내부 주소는 넣지 마
올리기 전에 공개되면 안 되는 내용이 있는지 점검해서 보고해줘.` }]
};
$$('[data-prompts]').forEach(box => {
  PROMPTS[box.dataset.prompts].forEach(p => {
    const el = document.createElement('div');
    el.className = 'pcard';
    el.innerHTML = `<h3>${p.t}</h3><p>${p.d}</p><div class="seg"><button type="button" aria-pressed="true">간단형</button><button type="button" aria-pressed="false">세밀형</button></div><div class="pbox"><button class="cp" type="button">복사</button><pre tabindex="0"></pre></div>`;
    const pre = $('pre', el), bs = $$('.seg button', el);
    const show = i => { pre.textContent = i ? p.b : p.a; pre.scrollTop = 0; bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); fit(); };
    bs.forEach((b, i) => b.onclick = () => show(i));
    pre.textContent = p.a;
    box.append(el);
  });
});
document.addEventListener('click', async e => {
  const b = e.target.closest('.cp');
  if (!b) return;
  const pre = $('pre', b.parentElement);
  let ok = true;
  try { await navigator.clipboard.writeText(pre.textContent); }
  catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); }
  b.textContent = ok ? '복사됨' : 'Ctrl+C로 복사'; b.classList.toggle('ok', ok);
  setTimeout(() => { b.textContent = '복사'; b.classList.remove('ok'); }, 1600);
});

// ---------- 1. 영화 계산기 ----------
function movieCalc() {
  const b = +$('#rB').value, n = +$('#rN').value, s = b / n, r = Math.round(s * 100) / 100;
  $('#oB').textContent = b + '초'; $('#oN').textContent = n + '초';
  $('#spd').textContent = s.toFixed(2) + '배';
  const [c, m] = r >= .8 && r <= 1.2 ? ['good', '자연스럽습니다'] : r >= .7 && r <= 1.3 ? ['mid', '경고: 대본 수정 권장'] : ['bad', s < 1 ? '실패: 나레이션을 줄이세요' : '실패: 나레이션이 너무 짧습니다'];
  $('#spdMsg').textContent = m; $('#spdMsg').className = c;
  const ch = +$('#rC').value, nar = ch / (7785 / (17 + 54 / 60)), all = nar / .7;
  $('#oC').textContent = ch.toLocaleString() + '자';
  $('#len').textContent = '약 ' + Math.round(all) + '분';
  $('#lenMsg').textContent = `나레이션 ${Math.round(nar)}분 + 대사 ${Math.round(all) - Math.round(nar)}분`;
}
['rB', 'rN', 'rC'].forEach(i => $('#' + i).oninput = movieCalc); movieCalc();

// ---------- 2. 결보강 체험 (가상 자료) ----------
const CLS = ['1반', '2반', '3반'], DAYS = ['월', '화', '수'], ELECT = '수4';
const TEACH = { 국A: '국어', 국B: '국어', 수A: '수학', 수B: '수학', 영A: '영어', 영B: '영어', 과A: '과학' };
const TT = {
  월1: ['국A', '수A', '영B'], 월2: ['수A', '국B', '과A'], 월3: ['영A', '과A', '국A'], 월4: ['과A', '영B', '수B'],
  화1: ['수A', '영B', '국A'], 화2: ['국A', '과A', '수B'], 화3: ['영A', '수A', '영B'], 화4: ['과A', '국B', '국A'],
  수1: ['국A', '영B', '과A'], 수2: ['수A', '과A', '영B'], 수3: ['영A', '국B', '수B'], 수4: ['과A', '국B', '수B']
};
const free = (t, s) => !TT[s].includes(t);
function recommend(slot, c) {
  const t = TT[slot][c], swaps = [];
  if (slot !== ELECT) for (const s of Object.keys(TT)) {
    const u = TT[s][c];
    if (s[0] !== slot[0] && s !== ELECT && u !== t && free(t, s) && free(u, slot)) swaps.push({ s, u });
  }
  const others = Object.keys(TEACH).filter(x => x !== t && free(x, slot));
  return { t, swaps, subs: others.filter(x => TEACH[x] === TEACH[t]), self: others.filter(x => TEACH[x] !== TEACH[t]) };
}
const nm = t => TEACH[t] + ' ' + t[1] + ' 교사', sl = s => s[0] + '요일 ' + s[1] + '교시';
let picked = { s: '월1', c: 1 };
function drawSim(focus) {
  const r = recommend(picked.s, picked.c);
  $('#tt').innerHTML = '<tr><th>교시</th>' + CLS.map(c => `<th>${c}</th>`).join('') + '</tr>' + Object.keys(TT).map(s =>
    `<tr class="${s[1] === '1' ? 'day' : ''}"><th>${s[0]} ${s[1]}</th>` + TT[s].map((t, c) => {
      const k = s === picked.s && c === picked.c ? 'abs' : c === picked.c && r.swaps.some(x => x.s === s) ? 'cand' : s === ELECT ? 'el' : '';
      return `<td><button type="button" class="${k}" data-s="${s}" data-c="${c}" aria-label="${sl(s)} ${CLS[c]} ${nm(t)}${k === 'abs' ? ' 결강' : k === 'cand' ? ' 교체 가능' : ''}">${TEACH[t]} ${t[1]}${s === ELECT ? '·선택' : ''}</button></td>`;
    }).join('') + '</tr>').join('');
  const head = `<p>${sl(picked.s)} ${CLS[picked.c]}, <b>${nm(r.t)}</b> 결강</p>`;
  let v, why, li;
  if (r.swaps.length) { v = '<span class="dotk sw"></span>수업교체'; why = `${CLS[picked.c]}을 가르치는 교사 중 서로 비는 시간이 맞는 수업이 ${r.swaps.length}개 있습니다. 표에 초록색으로 표시했습니다.`; li = r.swaps.slice(0, 4).map(x => `${sl(x.s)} <b>${nm(x.u)}</b> 수업과 맞바꾸기`); }
  else {
    const no = picked.s === ELECT ? '선택과목이라 교체할 수 없습니다. ' : '서로 비는 시간이 맞는 수업이 없습니다. ';
    if (r.subs.length) { v = '<span class="dotk sb"></span>대강수업'; why = no + `같은 ${TEACH[r.t]}과에서 그 시간에 비는 교사를 찾았습니다.`; li = r.subs.map(x => `<b>${nm(x)}</b>가 대신 수업`); }
    else { v = '<span class="dotk st"></span>자율학습'; why = no + `그 시간에 비는 ${TEACH[r.t]} 교사도 없습니다. 다른 교과 교사가 감독합니다.`; li = r.self.map(x => `<b>${nm(x)}</b> 감독 가능`); }
  }
  $('#simOut').innerHTML = head + `<span class="verdict">${v}</span><p>${why}</p><ul class="rec">${li.map(x => `<li>${x}</li>`).join('')}</ul>`;
  if (focus) $(`#tt [data-s="${picked.s}"][data-c="${picked.c}"]`).focus({ preventScroll: true });
}
$('#tt').onclick = e => { const b = e.target.closest('button'); if (b) { picked = { s: b.dataset.s, c: +b.dataset.c }; drawSim(true); } };
drawSim();

const STEPS = [
  ['자료 읽히기', `CLAUDE.md와 data 폴더의 엑셀을 모두 읽어줘. 아직 코드는 쓰지 마.
각 파일의 시트와 열이 무엇을 뜻하는지 설명하고,
애매하거나 서로 맞지 않는 부분은 나에게 질문해줘.
그다음 개발 순서를 단계별로 제안해줘.`, 'AI가 설명한 시간표 구조가 실제와 같은지 봅니다.'],
  ['DB로 옮기기', `시간표와 교사 명단을 읽어 DB에 넣는 프로그램을 만들어줘.
교사, 시간표, 교체 가능 조합, 결강 신청, 보강 배정 테이블로 나눠줘.
실행이 끝나면 교사 수, 수업 칸 수, 교사와 연결되지 않은 칸을 보고해줘.
이름의 띄어쓰기 차이도 찾아줘.`, '교사 3명을 골라 일주일 시간표를 원본과 한 칸씩 비교합니다. 여기서 틀리면 모든 추천이 틀립니다.'],
  ['시간표 화면', `교사별 시간표와 반별 주간시간표를 보는 웹 화면을 만들어줘.
서버와 화면을 내 컴퓨터에서 실행하고 접속 주소를 알려줘.`, '화면의 시간표가 엑셀과 같은지 봅니다.'],
  ['결강 신청', `결강 신청 화면을 만들어줘.
교사와 날짜를 고르면 그날 수업이 교시별로 나오고,
여러 교시를 선택해 사유와 함께 저장할 수 있어야 해.
신청 내역은 월간 달력에 표시하고 취소도 할 수 있게 해줘.`, '신청, 조회, 취소를 한 번씩 해 봅니다.'],
  ['대체교사 추천', `결강 한 건마다 CLAUDE.md의 우선순위대로 대체교사를 추천해줘.
수업교체는 다음을 모두 만족해야 해.
- 결강 교사 A와 교사 B가 같은 반을 가르친다.
- B는 A의 결강 시간에 비어 있고, A는 B의 수업 시간에 비어 있다.
- 두 수업 모두 선택과목이 아니다.
추천마다 이유를 표시하고, 최종 선택은 사람이 하게 해줘.
구현하기 전에 규칙을 예시 3개로 설명해서 내가 확인하게 해줘.`, '지난 일지 3건을 넣어 실제 배정과 비교합니다. 다르면 빠진 규칙을 CLAUDE.md에 추가합니다.'],
  ['한글 일지', `data의 결보강일지 양식(HWPX)에 배정 결과를 채워 내려받게 해줘.
원본 양식의 표와 글꼴은 그대로 두고, 건수만큼 행을 늘려줘.
수업교체일 때만 보강계획란에 월/일/요일/교시를 적고 서명란은 비워줘.
1건짜리와 5건짜리 예시 파일을 만들어줘.`, '한글 프로그램에서 열어 글자가 겹치거나 표가 깨지지 않는지 봅니다.'],
  ['로그인과 권한', `로그인을 추가해줘.
비밀번호 검사는 화면이 아니라 서버에서 하고, 모든 API에 적용해줘.
교사는 신청과 조회, 관리자는 배정·삭제·시간표 교체를 할 수 있게 나눠줘.
비밀번호와 키는 코드에 쓰지 말고 환경변수로 관리해줘.
로그인하지 않고 API를 직접 호출하면 거부되는지 테스트해줘.`, '로그아웃한 상태에서 조회와 삭제가 모두 막히는지 봅니다.'],
  ['휴대전화 화면', `휴대전화와 태블릿에서도 쓰기 편하게 화면을 조정해줘.
여러 날 결강을 한 번에 신청하는 기능도 추가해줘.
기존의 하루 신청 기능은 바뀌지 않아야 해.`, '실제 휴대전화로 신청부터 일지 내려받기까지 해 봅니다.']
];
$('#stepTabs').innerHTML = STEPS.map((s, i) => `<button type="button" role="tab" data-i="${i}">${i + 1} ${s[0]}</button>`).join('');
function showStep(i) {
  $$('#stepTabs button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
  $('#stepBody').innerHTML = `<div class="pcard"><h3>${i + 1}단계. ${STEPS[i][0]}</h3><div class="pbox"><button class="cp" type="button">복사</button><pre tabindex="0">${esc(STEPS[i][1])}</pre></div><p class="wow" style="color:inherit;font-size:inherit"><b>확인:</b> ${STEPS[i][2]}</p></div>`;
  fit();
}
$('#stepTabs').onclick = e => { const b = e.target.closest('button'); if (b) showStep(+b.dataset.i); };

// ---------- 3. 프레임 체험 ----------
const cv = $('#cv'), g = cv.getContext('2d'), FMAX = 180;
const ROWS = [1.1, 1.01, 1.0001].map((r, i) => ({ r, n: Math.floor(Math.log(2) / Math.log(r)), at: 10 + i * 50, col: ['#f2f5ff', '#58b4ff', '#3ddba0'][i] }));
function frame(f) {
  g.clearRect(0, 0, 1120, 400);
  const x0 = 190, x1 = 890;
  g.textBaseline = 'middle';
  ROWS.forEach((q, i) => {
    const y = 90 + i * 95, p = Math.min(1, Math.max(0, (f - q.at) / 40)), e = 1 - (1 - p) ** 3;
    g.globalAlpha = p ? 1 : .25;
    g.fillStyle = q.col; g.font = '700 30px Pretendard,"Malgun Gothic"'; g.textAlign = 'right'; g.fillText('×' + q.r, x0 - 24, y);
    g.strokeStyle = '#7d8db8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    const shown = Math.round(q.n * e);
    if (shown) {
      if (q.n > 700) g.fillRect(x0, y - 22, (x1 - x0) * shown / q.n, 44);   // 칸이 화소보다 촘촘해 띠로 보인다
      else { g.strokeStyle = q.col; g.lineWidth = q.n > 20 ? 3 : 4; g.beginPath(); for (let k = 1; k <= shown; k++) { const x = x0 + (x1 - x0) * Math.log(q.r ** k) / Math.log(2); g.moveTo(x, y - 22); g.lineTo(x, y + 22); } g.stroke(); }
    }
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); [x0, x1].forEach(x => { g.moveTo(x, y - 28); g.lineTo(x, y + 28); }); g.stroke();
    g.textAlign = 'left'; g.font = '700 36px Pretendard,"Malgun Gothic"'; g.fillText(shown.toLocaleString() + '칸', x1 + 24, y);
    g.globalAlpha = 1;
  });
  g.fillStyle = '#ffd21f'; g.font = '700 30px Pretendard,"Malgun Gothic"'; g.textAlign = 'center'; g.fillText('8', x0, 345); g.fillText('16', x1, 345);
  $('#fr').value = f; $('#fo').textContent = `${f}번째 프레임`;
}
let timer = 0;
const stopPlay = () => { cancelAnimationFrame(timer); timer = 0; $('#play').textContent = '재생'; };
$('#fr').oninput = e => { stopPlay(); frame(+e.target.value); };
$('#play').onclick = () => {
  if (timer) return stopPlay();
  const from = +$('#fr').value >= FMAX ? 0 : +$('#fr').value; let t0;
  $('#play').textContent = '멈춤';
  const tick = t => { t0 ??= t; const f = Math.min(FMAX, from + Math.floor((t - t0) * .03)); frame(f); if (f < FMAX) timer = requestAnimationFrame(tick); else stopPlay(); };
  timer = requestAnimationFrame(tick);
};
frame(FMAX); document.fonts?.ready.then(() => frame(+$('#fr').value));

// ---------- 4. 첫 프롬프트 ----------
function build() {
  const v = (i, d) => $('#f' + i).value.trim() || `[${d}]`;
  $('#built').textContent = `${v(1, '만들 것')}을(를) 만들고 싶어.

- 사용하는 사람: ${v(2, '누가, 어떤 기기에서')}
- 가지고 있는 자료: ${v(3, '파일 이름과 내용')}
- 꼭 지킬 규칙:
${v(4, '순서, 조건, 예외')}

아직 코드는 쓰지 마. 자료를 먼저 읽고 애매한 점을 질문해줘.
그다음 규칙을 CLAUDE.md로 정리하고, 만드는 순서를 단계로 나눠 보여줘.
내가 확인하면 1단계만 만들고, 직접 실행해서 확인한 결과를 알려줘.
개인정보와 비밀번호는 코드에 넣지 마.`;
}
[1, 2, 3, 4].forEach(i => $('#f' + i).oninput = build); build();

// ---------- 심화연수: 내 AI 사용 지도 ----------
function buildMap() {
  const v = (i, d) => $('#m' + i).value.trim() || d;
  $('#mapOut').textContent = `나는 고등학교 ${v(0, '○○')}과 교사야. 지금 AI에게 맡기는 일은
① ${v(1, '____')}
② ${v(2, '____')}
③ ${v(3, '____')}
이야.

각 일을 '10배' 크기로 키운다면 무엇을 통째로 맡길 수 있을지 제안해 줘.
예상 기간을 30으로 나눈다면 무엇이 걸리는지도 생각해 줘.

그리고 그걸 막는 것을 [진짜 걸림돌 / 옛 습관 / 없는 검사]로 나눠
표로 정리해 줘. 마지막에 오늘 바로 시작할 일 하나만 추천해 줘.`;
}
[0, 1, 2, 3].forEach(i => $('#m' + i).oninput = buildMap); buildMap();

// ---------- 심화연수: 도구 선택 ----------
const TOOLS = {
  gemini: { n: 'Gemini', how: '입력창 아래에서 Canvas를 켜고 대본 표와 레퍼런스 이미지를 넣기' },
  gpt: { n: 'ChatGPT', how: '도구에서 캔버스를 고르고 대본 표와 레퍼런스 이미지를 넣기' },
  claude: { n: 'Claude', how: '대본 표와 레퍼런스 이미지를 넣으면 오른쪽 아티팩트 창에 화면이 생김' }
};
function setTool(k) {
  if (!TOOLS[k]) k = 'gemini';
  $$('.tools button').forEach(b => b.setAttribute('aria-checked', b.dataset.tool === k));
  $('#toolHow').textContent = `${TOOLS[k].n}: ${TOOLS[k].how}`;
  $('#workForm [name=tool]').value = TOOLS[k].n;
  store.set('maker-tool', k);
}
$$('.tools button').forEach(b => b.onclick = () => setTool(b.dataset.tool));
setTool(store.get('maker-tool'));

// ---------- 심화연수: 제출과 갤러리 ----------
// 구글 시트 + Apps Script 웹 앱 주소(…/exec). 비어 있으면 이 브라우저에만 저장하는 연습 모드로 동작한다.
const GALLERY_URL = '';
const okUrl = u => /^https?:\/\/\S+$/i.test(u || '');
const ytId = u => (u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
function workCard(w) {
  const id = okUrl(w.url) && ytId(w.url);
  const thumb = id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">` : `<div class="ph">${esc(w.tool || 'AI')}</div>`;
  const link = okUrl(w.url) ? `<a href="${esc(w.url).replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">보기 →</a>` : '';
  return `<article class="work">${thumb}<div><span class="tag">${esc(w.tool || '')}</span><h4>${esc(w.title || '')}</h4><p class="by">${esc(w.nick || '')}${w.school ? ' · ' + esc(w.school) : ''}</p>${w.view ? `<p class="view">“${esc(w.view)}”</p>` : ''}${link}</div></article>`;
}
const localWorks = () => { try { return JSON.parse(store.get('maker-works')) || []; } catch { return []; } };
async function loadGallery() {
  const box = $('#gallery'), msg = $('#galMsg');
  if (!GALLERY_URL) {
    const l = localWorks();
    msg.textContent = '아직 공유 갤러리가 연결되지 않았습니다. 지금은 이 브라우저에만 저장되는 연습 모드입니다.';
    box.innerHTML = l.length ? l.map(workCard).join('') : '<p class="empty">제출한 작품이 여기에 보입니다.</p>';
    return;
  }
  msg.textContent = '불러오는 중…';
  try {
    const r = await (await fetch(GALLERY_URL)).json();
    const l = r.list || [];
    box.innerHTML = l.length ? l.map(workCard).join('') : '<p class="empty">아직 제출된 작품이 없습니다. 첫 작품을 올려 주세요.</p>';
    msg.textContent = `작품 ${l.length}편`;
  } catch { msg.textContent = '갤러리를 불러오지 못했습니다. 잠시 뒤 새로 불러오기를 눌러 주세요.'; }
}
$('#galLoad').onclick = loadGallery;
$('#workForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), msg = $('#formMsg'), btn = $('button', f);
  Object.keys(d).forEach(k => d[k] = d[k].trim());
  if (!okUrl(d.url)) { msg.textContent = 'https:// 로 시작하는 링크를 넣어 주세요.'; return; }
  if (!GALLERY_URL) {
    store.set('maker-works', JSON.stringify([{ ...d, code: undefined }, ...localWorks()].slice(0, 20)));
    msg.textContent = '연습 모드: 이 브라우저에만 저장했습니다.'; f.reset(); setTool(store.get('maker-tool')); loadGallery(); return;
  }
  btn.disabled = true; msg.textContent = '보내는 중…';
  try {
    const r = await (await fetch(GALLERY_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })).json();
    if (r.ok) { msg.textContent = '제출했습니다. 갤러리에 곧 보입니다.'; f.reset(); setTool(store.get('maker-tool')); loadGallery(); }
    else msg.textContent = r.error || '제출하지 못했습니다.';
  } catch { msg.textContent = '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; }
  btn.disabled = false;
};
loadGallery();

// ---------- 체크리스트 ----------
let done = {};
try { done = JSON.parse(store.get('maker-check')) || {}; } catch {}
$$('[data-check]').forEach(b => {
  b.innerHTML = (b.dataset.title ? `<h3>${b.dataset.title}</h3>` : '') + b.dataset.items.split('|').map((t, i) => `<label><input type="checkbox" data-k="${b.dataset.check}${i}"><span>${t}</span></label>`).join('');
});
const boxes = $$('.check input');
function prog() { const p = Math.round(boxes.filter(b => b.checked).length / boxes.length * 100); $('#bar').style.width = p + '%'; $('#pct').textContent = p + '%'; }
boxes.forEach(b => { b.checked = !!done[b.dataset.k]; b.onchange = () => { done[b.dataset.k] = b.checked; store.set('maker-check', JSON.stringify(done)); prog(); }; });
$('#reset').onclick = () => { done = {}; store.set('maker-check', '{}'); boxes.forEach(b => b.checked = false); prog(); };
prog();

// ---------- 메뉴 현재 위치 ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.links a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55%' });
$$('section[id],.hero').forEach(s => io.observe(s));

// ---------- 발표 모드 ----------
const stops = $$('.stop');
let cur = -1;
function fit() {
  if (cur < 0) return;
  const w = $('.wrap', stops[cur].closest('section,.hero'));
  const W = document.documentElement.clientWidth, H = innerHeight;
  let D, h, z;
  // 좁은 폭일수록 글씨가 크게 보인다. 높이가 넘치지 않는 가장 좁은 폭을 고른다
  for (D of [960, 1040, 1140, 1240]) {
    w.style.cssText = `zoom:1;width:${D}px`;
    h = stops[cur].offsetHeight; z = W / D;
    if (h * z <= H - 56) break;
  }
  // 그래도 넘치면 줄이되, 너무 작아지면 스크롤로 본다
  z = Math.max(z * .72, Math.min(z, (H - 48) / h));
  w.style.cssText = `zoom:${z};width:${D}px;margin-left:${Math.max(0, (W / z - D) / 2)}px;padding-top:${Math.max(20 / z, (H / z - h) / 2)}px;padding-bottom:0`;
}
function go(i) {
  i = Math.max(0, Math.min(stops.length - 1, i));
  $$('video').forEach(v => v.pause());
  stops.forEach((s, j) => s.classList.toggle('on', i === j));
  $$('section,.hero').forEach(s => { s.classList.toggle('cur', s.contains(stops[i])); $('.wrap', s).style.cssText = ''; });
  cur = i; $('#pno').textContent = `${i + 1} / ${stops.length}`; scrollTo({ top: 0, behavior: 'instant' }); fit();
}
function enter() {
  // 지금 보고 있던 자리에서 시작
  let i = stops.findIndex(s => s.getBoundingClientRect().bottom > 140); if (i < 0) i = stops.length - 1;
  document.body.classList.add('present'); $('#pbar').hidden = false; go(i);
  document.documentElement.requestFullscreen?.().catch(() => {});
}
function leave() {
  if (cur < 0) return;
  const s = stops[cur]; cur = -1;
  document.body.classList.remove('present'); $('#pbar').hidden = true;
  $$('.wrap').forEach(w => w.style.cssText = '');
  if (document.fullscreenElement) document.exitFullscreen();
  scrollTo({ top: s.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' });
}
$('#presentBtn').onclick = enter; $('#exit').onclick = leave; $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
addEventListener('resize', fit);
addEventListener('load', fit);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(); });
document.addEventListener('keydown', e => {
  if (cur < 0) return;
  if (e.key === 'Escape') return leave();
  if (e.target.matches('input,textarea,video')) return;   // 슬라이더·입력칸·영상 조작과 겹치지 않게
  if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
});
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && cur >= 0) { e.preventDefault(); go(stops.findIndex(s => s.closest(a.hash))); } });
showStep(0);
