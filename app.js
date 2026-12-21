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
  deep1a: [
    { t: 'Genspark · 원문 찾기', d: 'genspark.ai에서. 영상 링크를 붙여 넣으세요', a: `이 유튜브 영상의 내용이 어디서 나왔는지 원본 출처를 찾아 줘: (영상 링크)
1) 영상이 말하는 핵심 주장 3가지
2) 각 주장의 원본 기사 · 논문 · 자료 (링크 포함)
3) 영상과 원문이 다른 부분`, b: `이 유튜브 영상의 내용이 어디서 나왔는지 원본 출처를 끝까지 추적해 줘: (영상 링크)
1) 영상이 말하는 핵심 주장 · 숫자를 목록으로
2) 주장마다 원본 기사 · 논문 · 공식 자료를 찾아 링크와 함께 표로: 주장 | 원문 | 원문이 실제로 한 말 | 일치 여부
3) 영상이 과장하거나 빠뜨린 부분
4) 내가 같은 주제로 대본을 쓸 때 꼭 읽어야 할 원문 3개
찾지 못한 것은 지어내지 말고 [못 찾음]으로 적어 줘.` },
    { t: 'Claude · 구조 벤치마킹', d: '대본 파일(여러 개) + 원문을 첨부하고 보내세요. 대화로 계속 다듬습니다', a: `이 채널 영상 대본 10개를 분석해 줘.
1) 글의 구조와 스타일
2) 바이럴이 되는 이유
3) 이 구조와 스타일을 벤치마킹해서 내가 올린 대본도 같은 구조로 다시 써 줘
영상(장면 구성)도 같은 방식으로 분석해 줘.`, b: `첨부한 같은 채널 영상 대본 10개와 원문 자료를 분석해 줘.
1) 공통 구조: 도입 · 전개 · 반전 · 마무리가 각각 몇 %인지 표로
2) 문체: 문장 길이, 말 거는 방식, 질문 · 반전을 넣는 위치
3) 바이럴이 되는 이유 3가지 (대본 문장 인용)
4) 장면 구성: 장면이 바뀌는 간격과 화면에 보이는 것
5) 위 구조를 그대로 따라 내가 올린 대본을 다시 써 줘. 사실은 원문 자료에 있는 것만 쓰고, 원본 문장은 베끼지 말 것
다 쓰면 '빌린 구조'와 '내가 더한 관점'을 한 줄씩 정리해 줘.` },
    { t: 'Claude in Chrome · 채널 정리', d: '유튜브 채널의 동영상 탭(인기순)을 연 채로 확장 창에 보내세요', a: `지금 열린 유튜브 채널을 정리해 줘.
1) 조회수 상위 영상 10개를 표로 (제목 · 조회수 · 길이)
2) 제목 패턴 3가지
3) 대본을 받아 학습할 영상 3~5편 추천`, b: `지금 열린 유튜브 채널을 정리해 줘. 나는 이 채널 구조를 빌려 내 관심 분야 숏츠를 만들 거야.
1) 조회수 상위 영상 10개를 표로: 제목 | 조회수 | 길이 | 올린 날짜
2) 잘된 영상들의 제목 패턴 3가지 (예시 포함)
3) 쇼츠와 롱폼 중 어느 쪽 반응이 더 큰지
4) 대본을 받아 학습시킬 영상 3~5편 추천과 이유
화면에 보이지 않는 숫자는 지어내지 말고 [확인 필요]로 적어 줘.` }
  ],
  deep1: [
    { t: '대본 학습 → 내 스타일 가이드', d: '수집기로 받은 대본(3~5편)과 댓글 파일을 모두 첨부하고 붙여 넣으세요', a: `첨부한 영상 대본 ○편을 학습해 줘. 나는 고등학교 ○○ 교사야.
1) 공통 구조(도입–전개–반전–마무리)를 시간대별 표로
2) 공감을 얻은 이유 3가지 (댓글 근거)
3) 말투 · 끼어들기 · 반전처럼 따라 할 글쓰기 규칙 5가지
4) 위 내용을 '내 스타일 가이드' 한 장으로 정리`, b: `첨부한 같은 분야 영상 대본 ○편과 인기 댓글을 학습해 줘. 나는 고등학교 ○○ 교사이고, 이 결로 60초 숏츠를 만들 거야.
1) 여러 편에 공통으로 보이는 구조를 표로: 구간(도입·전개·반전·마무리) | 차지하는 비율 | 하는 일 | 예문
2) 첫 3초에 시청자를 붙잡는 장치 3가지
3) 공감을 얻은 이유 3가지. 근거가 된 대본 문장과 댓글을 함께 인용
4) 말투 · 끼어들기 · 반전처럼 따라 할 글쓰기 규칙 5가지 (각각 예문 하나씩)
5) 내 교과 · 관심의 관점에서 새로 덧붙일 이야기 3가지
6) 1~4를 '내 스타일 가이드' 한 장(A4 반 장 분량)으로 정리. 다음에 다른 대화에 첨부해도 바로 쓸 수 있게
대본에 없는 내용은 지어내지 말고, 확실하지 않으면 [확인 필요]로 표시해 줘.` },
    { t: '링크로 분석 (수집기 없이)', d: '수집기를 못 쓸 때. 유튜브 주소를 붙여 넣으세요 (Gemini가 가장 잘 읽습니다)', a: `이 유튜브 영상을 보고 분석해 줘: (영상 링크 붙여 넣기)
1) 많은 공감을 얻은 이유 3가지
2) 영상 구성(도입–전개–반전–마무리)을 시간대별 표로
3) 말투 · 끼어들기 · 반전처럼 따라 할 글쓰기 규칙 5가지`, b: `이 유튜브 영상을 보고 분석해 줘: (영상 링크 붙여 넣기)
나는 고등학교 ○○ 교사이고, 이 영상의 구조를 빌려 60초 영상을 만들 거야.
1) 영상이 실제로 열리고 내용을 읽었는지 먼저 한 줄로 알려 줘. 못 읽었으면 지어내지 말고 그렇다고 말해 줘
2) 많은 공감을 얻은 이유 3가지
3) 영상 구성을 표로: 시간 | 구간 | 화면 | 핵심 문장
4) 첫 3초에 시청자를 붙잡은 장치
5) 따라 할 글쓰기 규칙 5가지 (각각 예문 하나씩)` },
    { t: '영상 찾기 도우미', d: '무엇을 고를지 모를 때 먼저 물어보세요', a: `나는 고등학교 ○○ 교사야. 학생들에게 보여 줄 60초 영상을 만들고 싶어.
유튜브에서 참고할 만한 영상을 찾으려면 어떤 검색어를 쓰면 좋을지 10개 추천해 줘.
조회수가 높고 댓글 반응이 많은 영상을 고르는 기준도 3가지 알려 줘.`, b: `나는 고등학교 ○○ 교사야. 학생들에게 보여 줄 60초 영상을 만들고 싶어.
1) 유튜브 · 쇼츠에서 내 교과와 연결할 수 있는 인기 영상 유형 5가지 (교양, 실험, 브이로그 등)
2) 각 유형마다 검색어 2개씩 (한국어 · 영어)
3) 레퍼런스로 고르기 좋은 영상의 기준 3가지 (조회수, 댓글, 구조가 보이는지)
분야가 달라도 구조를 빌리기 좋은 채널이면 함께 추천해 줘.` }
  ],
  deep2: [
    { t: '① 댓글에서 내 관점 찾기', d: '새 대화 → 영상 A의 대본과 인기 댓글 20개쯤을 아래 칸에 붙여 넣으세요 (수집기 파일이면 첨부)', a: `아래는 유튜브 영상 A의 대본과 인기 댓글이야. 나는 고등학교 ○○ 교사야.
댓글에서 시청자가 더 궁금해한 것, 반박한 것, 자기 경험을 말한 것을 찾아서
내가 60초 영상에서 새로 다룰 만한 관점 3개를 추천해 줘. 관점마다 근거 댓글을 한 줄씩 붙여 줘.
마지막에 이 관점과 이어지는 다른 영상을 찾을 검색어 3개도 알려 줘.

[대본]
(붙여 넣기)

[댓글]
(붙여 넣기)`, b: `아래는 유튜브 영상 A의 대본과 인기 댓글이야. 나는 고등학교 ○○ 교사이고, 이 영상을 출발점으로 내 관점이 들어간 60초 숏츠를 만들 거야.
1) 댓글을 네 종류로 나눠 표로: 종류(질문 · 반박 · 경험담 · 덧붙인 정보) | 대표 댓글 요약 | 비슷한 댓글 수
2) 원본 영상이 답하지 않은 시청자의 궁금증 3가지
3) 내가 새로 다룰 만한 관점 3개를 표로: 한 줄 관점 | 근거 댓글 | 교사인 내가 덧붙일 수 있는 것
4) 3개 중 60초에 가장 잘 맞는 하나를 골라 이유와 함께 추천
5) 그 관점을 받쳐 줄 '다른 영상'을 찾을 검색어 5개 (한국어 3 · 영어 2)
댓글 작성자 이름은 쓰지 말고, 대본 · 댓글에 없는 내용은 지어내지 마.
내 경험(있으면 한두 줄, 없으면 지우기): 예) 수업에서 학생이 똑같은 질문을 했다

[대본]
(붙여 넣기)

[댓글]
(붙여 넣기)` },
    { t: '② 비슷한 결 영상 B 찾기', d: '새 탭 → genspark.ai 또는 Gemini. 영상 A 링크와 ①에서 별표한 관점을 넣으세요', a: `이 유튜브 영상과 같은 주제를 다른 각도에서 다룬 영상을 5개 찾아 줘: (영상 A 링크)
내가 고른 관점: (①에서 별표한 관점 한 줄)
제목 · 링크 · 조회수 · A와 다른 점을 표로 정리해 줘. 실제로 있는 영상만 적어 줘.`, b: `이 유튜브 영상과 결이 비슷하지만 다른 각도에서 다룬 영상을 찾아 줘: (영상 A 링크)
내가 고른 관점: (①에서 별표한 관점 한 줄)
참고 검색어: (①에서 받은 검색어)
1) 후보 5개를 표로: 제목 | 링크 | 조회수 | 길이 | A와 이어지는 방식
   이어지는 방식은 넷 중 하나로: 질문→답 / 주장→반론 / 사례→원리 / 그때→지금
2) 내 관점을 가장 잘 받쳐 주는 영상 하나를 추천하고 이유를 두 줄로
3) 링크가 실제로 열리는 영상만 적어 줘. 못 찾으면 지어내지 말고 검색어를 더 추천해 줘
쇼츠 · 롱폼 모두 괜찮고, 한국어 영상이 부족하면 영어 영상도 좋아.` },
    { t: '③ 두 대본 + 내 관점 → 60초 초안', d: '①을 한 대화창으로 돌아와서. 맨 아래에 영상 B의 대본을 붙여 넣으세요', a: `앞의 영상 A 대본에 아래 영상 B 대본을 이어서 60초(350자 안팎) 초안을 써 줘.
중심은 내가 고른 관점: (①에서 별표한 관점 한 줄)
A는 출발점, B는 그 관점을 받쳐 주는 근거로 쓰고, 원본 문장은 그대로 쓰지 마.

[영상 B 대본]
(붙여 넣기)`, b: `앞의 영상 A 대본과 아래 영상 B 대본을 이어서 60초 숏츠 초안을 써 줘.
- 중심 관점: (①에서 별표한 관점 한 줄)
- 잇는 방식: (질문→답 / 주장→반론 / 사례→원리 / 그때→지금 중 하나)
- 비율: A 40% · B 40% · 내 관점과 내 이야기 20%
- 흐름: 첫 3초 질문(댓글에서 나온 궁금증) → A가 말한 것 → "그런데" B → 내 결론 한 줄
- 350자 안팎, 말하듯 짧은 문장, 두 영상의 문장은 그대로 쓰지 말 것
- 두 영상의 사실이 서로 다르면 표시하고 [확인 필요]로 적기
내 이야기(있으면 한두 줄, 없으면 지우기):
초안 아래에 'A에서 가져온 것 | B에서 가져온 것 | 내가 더한 것'을 한 줄씩 정리해 줘.

[영상 B 대본]
(붙여 넣기)` },
    { t: '④ 내 스타일로 A롤 · B롤 표', d: '③에 이어서. 실습 1의 내 스타일 가이드를 첨부하면 더 정확합니다', a: `위 초안을 실습 1에서 만든 '내 스타일 가이드' 구조에 맞춰 60초 숏츠 대본 표로 바꿔 줘.
형식: 장면 | A롤 | B롤 | 화면 자막 (표)
조건: 세로 화면, 첫 3초 질문, 장면 6~8개, 350자 안팎, 초안의 관점은 그대로 둘 것`, b: `위 초안을 실습 1에서 만든 '내 스타일 가이드'(첨부)의 구조 · 말투 · 반전 위치에 맞춰 60초 숏츠 대본 표로 바꿔 줘.
- 초안의 관점과 결론은 바꾸지 말고, 말하는 방식만 스타일 가이드를 따를 것
- 화면: 세로 숏츠 (B롤은 위아래로 긴 화면에 맞게, 화면 자막은 가운데 크게)
- 보는 사람: 고등학생 (교과 지식이 없어도 이해할 수 있게)
- 형식: 장면 | A롤(녹음 대본) | B롤(화면에 보일 것) | 화면 자막(15자 이내) | 길이(초) 표
- 장면 6~8개, 첫 3초는 질문, 마지막 장면은 한 줄 결론
- A롤 합계 350자 안팎, 숫자 · 수식 · 영어는 읽는 소리대로 한글로
- 두 영상의 문장을 그대로 베끼지 말고 구조만 빌려 줘
표 아래에 '영상 A · B에서 빌린 것'과 '내가 더한 것(댓글 관점 · 내 이야기)'을 한 줄씩 정리해 줘.` },
    { t: '대본 고치기', d: '읽어 보고 어색한 곳이 있을 때', a: `대본에서 [○번 장면]이 어색해. 말하듯 자연스럽게 고쳐 줘.
나머지 장면은 그대로 두고, 고친 표 전체를 다시 보여 줘.`, b: `대본을 소리 내어 읽어 보니 이런 점이 걸려.
- (예: 2번 장면이 너무 길다 / 4번 장면 말투가 딱딱하다 / 결론이 약하다)
걸리는 장면만 고치고, 나머지는 한 글자도 바꾸지 마.
고친 표 전체를 다시 보여 주고, 바뀐 장면 번호를 표 아래에 적어 줘.` }
  ],
  deep3: [
    { t: '① 숏츠 화면 만들기', d: '새 대화 → 가이드 파일 첨부 → 복사 → 맨 아래에 숏츠 대본 표 붙여 넣기', a: `첨부한 가이드를 지켜서, 아래 숏츠 대본 표로 60초 모션그래픽을 HTML 한 파일로 만들어 줘.
- 세로 1080x1920(숏츠), 화면은 canvas 하나에 그리기
- [목소리 불러오기]: mp3를 고르면 장면 길이를 A롤 글자 수 비율로 나눠 목소리에 맞추기
- [영상 저장]: 처음부터 재생하면서 목소리까지 담아 MP4로 저장 (안 되면 webm)
- 재생 중에는 버튼과 커서 숨기기

(대본 표 붙여 넣기)`, b: `첨부한 가이드를 지켜서, 아래 숏츠 대본 표로 60초 모션그래픽을 HTML 한 파일로 만들어 줘.
- 세로 1080x1920(9:16) 비율, 가로 모니터에서는 가운데에 세로 화면이 보이게, 어떤 창 크기에서도 글자가 화면 밖으로 나가지 않게
- 숏츠 화면 위아래 15%(제목 · 버튼이 덮는 자리)에는 중요한 글자를 두지 말 것
- 먼저 콘티 표(장면 | 화면에 보일 것 | 움직임 | 길이)를 보여 주고, 내가 "좋아"라고 하면 HTML을 만들어
- 장면마다 화면 자막은 크게, B롤은 도형 · 숫자 · 아이콘 애니메이션으로. 한 장면에 한 가지 생각만
- 화면은 canvas 하나에 그리고, 장면 길이는 맨 위 SCENES 배열 하나에 모으기
- [목소리 불러오기] 버튼: mp3를 고르면 audio로 재생하고, 전체 길이를 장면별 A롤 글자 수 비율로 나눠 SCENES 길이를 자동으로 바꾸기
- [영상 저장] 버튼: canvas.captureStream(30)에 목소리(AudioContext → MediaStreamDestination)를 합쳐 MediaRecorder로 녹음. mimeType은 video/mp4를 먼저, 안 되면 video/webm. 처음부터 끝까지 한 번 재생한 뒤 자동으로 멈추고 파일 내려받기
- 시작 · 전체 화면 버튼, 재생 · 저장 중에는 버튼과 커서 숨기기
- 외부 파일 없이 이 HTML 하나로 동작하게

(대본 표 붙여 넣기)` },
    { t: '② 고치기 (잠그고 바꾸기)', d: '한 번에 2~3개만. 마음에 드는 장면은 잠급니다', a: `잠금: 3 · 4번 장면은 그대로 둬.
변경: 1번 장면 글자를 더 크게, 5번 장면은 숫자가 하나씩 올라가게.
고친 HTML 전체를 다시 줘.`, b: `지금 화면에서 이것만 고쳐 줘. 다른 장면은 한 줄도 바꾸지 마.
- 잠금: (마음에 드는 장면 번호)
- 변경 1: (예: 1번 장면 글자를 화면 절반 크기로)
- 변경 2: (예: 5번 장면 숫자가 0부터 하나씩 올라가게)
고친 뒤 무엇을 바꿨는지 한 줄씩 보고하고, HTML 전체를 다시 줘.` },
    { t: '③ 목소리 · 영상 저장 버튼 넣기', d: '만든 HTML에 버튼이 없거나 저장이 안 될 때. 지금 HTML이 있는 대화창에 보내세요', a: `지금 HTML에 버튼 두 개만 추가해 줘. 화면 디자인은 한 줄도 바꾸지 마.
- [목소리 불러오기]: mp3를 고르면 장면 길이를 목소리 길이에 맞추기
- [영상 저장]: 목소리까지 담아 MP4로 저장 (안 되면 webm)
고친 HTML 전체를 다시 줘.`, b: `지금 HTML에 아래 두 기능만 추가해 줘. 장면 디자인과 문구는 한 줄도 바꾸지 마.
- [목소리 불러오기]: input type=file(audio/*)로 mp3를 받아 audio로 재생. 전체 길이를 장면별 A롤 글자 수 비율로 나눠 SCENES 길이를 바꾸고, 바뀐 장면별 초를 화면 구석에 잠깐 보여 주기
- [영상 저장]: 화면이 canvas가 아니면 canvas로 다시 그리게 바꾼 뒤, canvas.captureStream(30) + 목소리(AudioContext → MediaStreamDestination)를 합쳐 MediaRecorder로 저장. video/mp4를 먼저, 안 되면 video/webm. 처음부터 끝까지 재생하고 자동으로 멈춰 '내숏츠.mp4'로 내려받기
- 저장 중에는 버튼 · 커서 숨기기, 끝나면 "저장 완료" 표시
고친 HTML 전체를 다시 주고, 크롬에서 파일로 열어야 저장된다는 안내를 한 줄 덧붙여 줘.` },
    { t: '④ 쇼츠 업로드 정보', d: '대본 표를 맨 아래에 붙여 넣으세요', a: `이 숏츠 대본으로 유튜브 업로드 정보를 써 줘.
1) 제목 3개: 레퍼런스 영상의 제목 패턴은 참고하되 그대로 베끼지 말 것
2) 설명란: 세 줄 요약 + 참고 자료 + '제작에 쓴 AI 도구'
3) 해시태그 5개 (#Shorts 포함)

(대본 표 붙여 넣기)`, b: `이 숏츠 대본으로 유튜브 업로드 정보를 써 줘. 일부 공개로 올리는 교사 연수 실습 쇼츠야.
1) 제목 3개: 40자 이내, 질문형 · 숫자형 · 반전형 하나씩. 레퍼런스 제목을 그대로 베끼지 말 것
2) 설명란: 세 줄 요약 + 참고 자료(대본에 나온 것만, 없으면 [확인 필요]) + '제작에 쓴 AI 도구'(Gemini · 일레븐랩스 등)
3) 해시태그 5개 (#Shorts 포함)
4) 실제처럼 보이는 합성 장면이 있는지 확인해서, '변경된 콘텐츠' 표시가 필요한지 알려 줘

(대본 표 붙여 넣기)` }
  ],
  deep4: [
    { t: '① 지시서 인터뷰', d: '○○에 업무 이름만 넣어 보내고, AI 질문에 하나씩 답하세요', a: `나는 ○○ 업무를 AI에게 통째로 맡기고 싶어.
나에게 질문을 한 번에 하나씩 해서, [역할 · 입력 · 순서 · 규칙 · 출력 양식 · 하지 말 것 · 검산 기준] 7칸짜리 업무 지시서를 완성해 줘.
다 끝나면 Gem(프로젝트) 지침에 바로 붙여 넣을 수 있게 정리하고, 연습용 가상 자료 1개도 만들어 줘.`, b: `나는 고등학교 교사이고, ○○ 업무를 AI에게 통째로 맡기고 싶어.
나에게 질문을 한 번에 하나씩만 해 줘. 내가 답하기 어려워하면 예시를 2~3개 보여 줘.
질문이 끝나면 아래 7칸 업무 지시서를 완성해 줘.
1. 역할: 너는 누구의 어떤 비서인가
2. 입력: 내가 무엇을 붙여 넣는가
3. 순서: 어떤 단계로 처리하는가
4. 규칙: 날짜 · 말투 · 길이 같은 지킬 것
5. 출력 양식: 표 · 문서 형식
6. 하지 말 것: 지어내기 · 실명 쓰기 등
7. 검산 기준: 끝내기 전에 스스로 확인할 것
마지막에
- Gem 안내 · 프로젝트 지침 칸에 바로 붙여 넣을 수 있는 완성본
- 개인정보 없는 연습용 가상 자료 1개
를 따로 나눠서 줘.` },
    { t: '② 가상 자료로 시험', d: '지시서를 저장한 Gem · 프로젝트에서 새 대화를 열고 보내세요', a: `이번 주 것 해 줘.
(가상 자료 붙여 넣기)`, b: `지시서대로 이번 자료를 처리해 줘.
(가상 자료 붙여 넣기)

끝나면 지시서의 '검산 기준'을 하나씩 확인한 결과를 표로 붙여 줘: 기준 | 통과 여부 | 이유` },
    { t: '③ 규칙 한 줄 더하기', d: '결과를 그대로 못 쓴 이유가 있을 때', a: `방금 결과에서 (틀린 점)이 문제였어.
다음부터 이런 일이 없게 지시서의 '규칙'이나 '하지 말 것'에 넣을 한 줄을 만들어 줘.`, b: `방금 결과를 그대로 쓸 수 없었던 이유: (예: 날짜 요일이 틀림 / 없는 행사를 만들어 냄 / 표 칸이 다름)
1) 왜 그렇게 됐는지 한 줄로
2) 지시서의 어느 칸(규칙 · 하지 말 것 · 검산 기준)에 무엇을 한 줄 추가하면 되는지
3) 고친 지시서 완성본
을 차례로 줘. 나는 완성본을 Gem · 프로젝트 지침에 다시 붙여 넣을 거야.` },
    { t: '④ 연습용 자료 만들기', d: '가상 자료가 부족할 때', a: `○○ 업무 연습용 가상 자료를 3개 만들어 줘.
실제 사람 이름 · 학교 이름은 쓰지 말고, 실제 업무와 비슷한 형식으로.`, b: `○○ 업무를 연습할 가상 자료를 3개 만들어 줘.
- 실제 사람 이름 · 학교 이름 · 연락처는 쓰지 말고 '학생 A', '○○고'처럼
- 1개는 평범한 경우, 1개는 예외가 있는 경우, 1개는 빠진 정보가 있는 경우
- 실제 업무 서식과 비슷한 형식(표 · 공문 · 메모)으로` }
  ],
  hq: [
    { t: '업무지도 만들기', d: '새 대화에서. AI 질문에 하나씩 답하세요', a: `너는 학교 업무 정리 비서야. 내 '업무지도'를 함께 만들자. 질문은 한 번에 하나씩 해 줘.
1) 내가 1년 동안 맡는 업무를 모두 묻고
2) 업무마다 [폴더 위치 · 내가 부르는 말 · 마감 · 상태]를 확인한 뒤
3) | 업무 | 폴더 | 키워드 | 마감 | 상태 | 표로 정리해 줘.
마지막에 '내가 쓰는 말' 사전 5줄도 붙여 줘.`, b: `너는 학교 업무를 정리해 주는 비서야. 내 "업무지도"를 함께 만들자. 질문은 한 번에 하나씩만 해 줘.
1) 내가 1년 동안 맡는 업무를 모두 물어보고
2) 업무마다 [업무 이름 · 자료가 있는 폴더(드라이브 경로) · 내가 부르는 말(키워드) · 마감/주기 · 지금 상태]를 확인한 뒤
3) 마지막에 아래 형식의 표로 정리해 줘.
| 업무 | 폴더 경로 | 키워드 | 마감·주기 | 상태 |
표 위에는 분류 규칙(학교에 내는 것 / 수업·평가 / 연수·연구 / 만들어 퍼뜨리는 것)을 3~5줄로 적고,
표 아래에는 "내가 쓰는 말" 사전(예: "어제 하던 거" = 작업일지 마지막 줄부터)을 5줄 이상 만들어 줘.` },
    { t: '공통 규칙 만들기', d: '맨 아래에 업무지도 표를 붙여 넣으세요. 결과는 Gem · 프로젝트 지침 칸에', a: `아래 업무지도를 바탕으로, 어떤 대화든 AI가 가장 먼저 따를 공통 규칙을 10줄 안으로 써 줘.
- 위치나 이전 작업을 물으면 업무지도와 작업일지를 먼저 확인한다
- 작업을 마치면 작업일지 맨 위에 '날짜 | 업무 | 한 일 | 다음 할 일 | 경로' 한 줄을 남긴다
- 학생 개인정보는 다루지 않고, 최종 판단은 내가 한다

(업무지도 붙여 넣기)`, b: `아래 업무지도를 바탕으로, 어떤 대화를 시작하든 AI가 가장 먼저 따를 "공통 규칙"을 10줄 안으로 써 줘.
반드시 들어갈 것:
- 위치나 이전 작업을 물으면 업무지도와 작업일지를 먼저 확인한다
- 작업을 마치면 작업일지 맨 위에 한 줄 남긴다: 날짜 | 업무 | 한 일 | 다음 할 일 | 경로
- 지도에 없는 새 업무면 업무지도에 행을 추가하자고 제안한다
- 학생 개인정보(이름 · 성적 · 상담)는 다루지 않는다, 최종 판단은 내가 한다
- 음성 입력 오타는 문맥으로 해석하고, 뜻이 둘로 갈릴 때만 되묻는다
Gem 안내 / ChatGPT 프로젝트 지침 / Claude 프로젝트 지침 칸에 그대로 붙여 넣을 수 있게 써 줘.

(업무지도 붙여 넣기)` },
    { t: '일지 한 줄', d: '일을 마칠 때마다 같은 대화창에서', a: `방금 한 일을 작업일지 한 줄로 만들어 줘.
형식: 날짜 | 업무 | 한 일 | 다음 할 일 | 경로`, b: `오늘부터 "작업일지"를 쓸 거야. 형식은 한 줄: 날짜 | 업무 | 한 일 | 다음 할 일 | 경로 (최신이 위).
지금 대화에서 한 일을 이 형식으로 한 줄 만들어 줘.
앞으로 내가 "일지 적어 줘"라고 하면 같은 형식으로 한 줄만 줘.` },
    { t: '반복 업무를 스킬로', d: '같은 일을 또 시킬 것 같을 때', a: `방금 함께 한 ○○ 업무를 다음에도 한 문장으로 시킬 수 있게 "스킬"로 만들어 줘.
[역할 · 입력 · 순서 · 규칙 · 출력 양식 · 하지 말 것 · 검산 기준] 7칸으로 쓰고,
이 스킬을 부르는 말 3개도 붙여 줘.`, b: `방금 함께 한 ○○ 업무를 다음에도 한 문장으로 시킬 수 있게 "스킬"로 만들어 줘.
[역할 · 입력 · 순서 · 규칙 · 출력 양식 · 하지 말 것 · 검산 기준] 7칸으로 쓰고,
이 스킬을 부르는 말(예: "쿨 메시지 정리해 줘")도 3개 붙여 줘.
업무지도의 해당 업무 행 '상태' 칸에 "스킬 있음"을 적자고 알려 줘.` },
    { t: '폴더 세팅 (심화)', d: 'Claude Code · Codex · Gemini CLI처럼 폴더를 다룰 수 있는 AI에게. 세밀형은 한 단계씩 확인하며 하는 전체 세팅입니다', a: `내 업무 폴더는 (드라이브 경로)야. 여기에 "업무본부"를 차려 줘. 단계마다 결과를 보여 주고 내 확인을 받은 뒤 넘어가.
1) 업무별 번호 폴더(00_올린자료 · 01~ 업무 · 99_보관함 · 업무본부)를 제안하고, 바탕화면과 업무 폴더 정리 계획표를 먼저 보여 줘
   옮길 때는 이동기록.csv(옛 위치 → 새 위치)를 남기고, 지우는 건 휴지통으로만
2) 업무본부\\업무지도.md: 폴더 구조 · 분류 규칙 · "내가 쓰는 말" 사전 · | 업무 | 폴더 경로 | 키워드 | 마감·주기 | 상태 | 표
3) 업무본부\\작업일지.md: 날짜 | 업무 | 한 일 | 다음 할 일 | 경로 (최신이 위), 오늘 정리한 일을 첫 줄로
4) 공통 규칙 파일(CLAUDE.md / AGENTS.md / GEMINI.md)을 만들고, 컴퓨터 전체 규칙 파일이 그 파일을 가리키게 해서 어느 폴더에서 시작하든 먼저 읽히게
5) 다른 컴퓨터에서도 같은 경로로 쓰도록 설정 체크리스트를 업무본부에 남겨`, b: `너는 내 학교 업무를 정리해 줄 비서야. 이 컴퓨터에 "업무본부"를 차려 줘.
- 내 업무 폴더: (예: G:\\내 드라이브\\업무 — 구글 드라이브 데스크톱으로 동기화되는 폴더)
- 코드 프로젝트 폴더(있으면): (예: 바탕화면\\Claude)
단계마다 결과를 보여 주고, 내가 확인한 뒤에 다음 단계로 넘어가.

1) 폴더 틀
- 업무 폴더 안에 00_올린자료 / 01_수업·평가 / 02_교육과정·학사 / 03_연수·연구 / 04~(내 다른 업무) / 99_보관함 / 업무본부 를 제안해 줘 (이름은 내 업무에 맞게 바꿔도 돼)
- 애매할 때 어디로 보낼지 분류 규칙 3~5줄도 함께 (예: 학교에 내는 것 → 02, 외부 발표·배움 → 03)

2) 정리 계획표 (아직 옮기지 마)
- 바탕화면과 업무 폴더를 훑어서 | 지금 위치 | 옮길 곳 | 이유 | 표로 보여 줘
- 똑같은 사본, 임시·잠금 파일(~$로 시작)은 따로 표시해 줘
- 내가 확인하면 옮기고, 옛 위치 → 새 위치를 업무본부\\이동기록_날짜.csv로 남겨 (되돌릴 수 있게). 지우는 건 휴지통으로만

3) 업무본부\\업무지도.md
- 맨 위: 폴더 구조와 분류 규칙
- "0. 내가 쓰는 말" 표 10줄 이상. 예: "그거 어디 있지?" → 키워드로 찾고 없으면 최근 수정 파일부터 / "○○ 이어서 해 줘" → 작업일지에서 ○○의 마지막 '다음 할 일'부터 / "최종본" → 그 업무 폴더의 결과물\\에 날짜 붙여 저장
- 업무별 표: | 업무 | 폴더 경로 | 키워드 | 마감·주기 | 상태 | 최근 작업일 |
- 모르는 건 지어내지 말고 나한테 하나씩 물어봐

4) 업무본부\\작업일지.md
- 형식 한 줄: - 날짜 | 업무 | 한 일 | 다음 할 일 | 경로 (최신이 위)
- 오늘 한 정리를 첫 줄로

5) 공통 규칙 (어느 폴더 · 어느 대화에서든 자동으로 읽히게)
- 업무 폴더 맨 위에 CLAUDE.md(Codex는 AGENTS.md, Gemini CLI는 GEMINI.md)를 만들고 10줄 안으로:
  · 위치나 이전 작업을 물으면 업무지도와 작업일지부터 확인한다
  · 작업을 마치면 작업일지 맨 위에 한 줄 남기고, 지도에 없는 업무면 업무지도에 행을 추가한다
  · 바탕화면에 새 파일을 만들지 않는다. 내가 참고하라고 올리는 파일은 00_올린자료에 둔다
  · 결과 파일을 만들면 그 위치를 보여 주고 탐색기에서 바로 열 수 있게 한다
  · 파일 옮기기 · 지우기는 계획표로 확인받은 뒤에만, 학생 개인정보(이름 · 성적 · 상담)는 다루지 않는다
  · 음성 입력 오타는 문맥으로 해석하고, 뜻이 둘로 갈릴 때만 되묻는다
- 컴퓨터 전체 규칙 파일(Claude Code: 사용자 폴더\\.claude\\CLAUDE.md / Codex: .codex\\AGENTS.md / Gemini CLI: .gemini\\GEMINI.md)에 "먼저 (업무 폴더)\\CLAUDE.md를 읽고 따른다" 한 줄을 넣어 줘

6) 대화 목록 정리 (Claude 앱이면)
- 사이드바에 1)의 업무 분류대로 섹션을 만들고, 지금까지의 대화를 알맞은 섹션으로 옮겨 줘

7) 두 번째 컴퓨터(학교 PC 등) 체크리스트를 업무본부\\컴퓨터_설정.md로
- 구글 드라이브 데스크톱을 설치하고 같은 경로로 보이는지
- 5)의 컴퓨터 전체 규칙 파일 한 줄을 똑같이 넣기
- 휴대폰으로 지시하려면 그 컴퓨터에서 AI 앱 자동 시작 · 원격 제어 켜기

마지막에 만든 파일 목록과 내가 직접 해야 할 일만 짧게 보고해 줘.` },
    { t: '기억 파일 3개 만들기', d: '프로젝트 하나를 시작할 때. 내려받은 양식을 첨부해도 됩니다', a: `지금 하는 ○○ 프로젝트에 기억 파일 3개를 만들어 줘.
- CLAUDE.md: 이 프로젝트의 규칙 (목표 · 지킬 것 · 하지 말 것)
- PROGRESS.md: 날짜 | 요청 | 완료 | 남은 일
- DECISIONS.md: 날짜 | 결정 | 이유
앞으로 일을 마칠 때마다 PROGRESS.md에, 방향을 바꿀 때마다 DECISIONS.md에 한 줄씩 적어 줘.
이 3개 말고 다른 파일(README 등)은 만들지 마.`, b: `지금 하는 ○○ 프로젝트를 다른 컴퓨터 · 다른 계정에서도 이어서 할 수 있게 기억 파일 3개를 만들어 줘.
1) CLAUDE.md: 프로젝트 목표 한 줄, 폴더 구조, 지킬 규칙 5개, 하지 말 것 3개, "시작하면 PROGRESS.md와 DECISIONS.md부터 읽는다"
2) PROGRESS.md: 날짜별로 요청 · 완료 · 확인한 방법 · 남은 일 (최신이 아래)
3) DECISIONS.md: 날짜 | 결정 | 이유 | 버린 대안
지금까지 이 대화에서 한 일과 정한 것을 채워 넣고,
앞으로 일을 마칠 때마다 PROGRESS.md에, 방향을 바꿀 때마다 DECISIONS.md에 한 줄씩 적어 줘.
README.md는 사람(협업자 · GitHub 방문자)이 볼 때만 필요하니, 내가 따로 말하지 않으면 만들지 마.` },
    { t: '새 컴퓨터에서 이어받기', d: '다른 컴퓨터 · 계정에서 새 대화를 열고 세 파일을 첨부한 뒤', a: `첨부한 CLAUDE.md, PROGRESS.md, DECISIONS.md를 읽고 이 프로젝트를 이어서 하자.
1) 지금까지 한 일을 세 줄로
2) 남은 일 중 다음에 할 것 하나
를 먼저 말해 줘.`, b: `첨부한 CLAUDE.md, PROGRESS.md, DECISIONS.md를 읽고 이 프로젝트를 이어서 하자.
1) 프로젝트 목표와 지킬 규칙을 한 줄씩
2) 지금까지 한 일을 세 줄로
3) DECISIONS.md에서 다시 묻지 말아야 할 결정 3가지
4) 남은 일 중 다음에 할 것 하나와 그 첫 단계
를 먼저 보고해 줘. 내가 "좋아"라고 하면 시작해.` }
  ],
  end: [
    { t: '큰 프로젝트 기획서', d: '실습 0에서 별표한 프로젝트로', a: `실습 0에서 고른 (프로젝트 이름)을 다음 주에 시작하려고 해.
기획서 6칸을 함께 채우자. 질문은 한 번에 하나씩 해 줘.
1 프로젝트 이름 2 지금 방식과 걸리는 시간 3 AI가 할 일 / 내가 할 일
4 좋은 결과의 기준 3가지 5 막히는 것 6 다음 주 월요일에 할 첫 단계 하나`, b: `실습 0에서 고른 (프로젝트 이름)을 다음 주에 실제로 시작하려고 해. 기획서를 함께 쓰자.
질문은 한 번에 하나씩 하고, 내가 막히면 예시를 보여 줘.
1. 프로젝트 이름
2. 지금 방식과 걸리는 시간
3. AI가 할 일 / 내가 할 일 (표)
4. 좋은 결과의 기준 3가지 (검산할 수 있게 숫자나 예/아니오로)
5. 막히는 것: 진짜 걸림돌 · 옛 습관 · 없는 검사로 나눠서
6. 다음 주 월요일에 할 첫 단계 하나 (30분 안에 끝나는 크기로)
끝나면 한 장짜리 기획서로 정리해 줘.` },
    { t: '내 스타일 지시문 저장', d: 'Gem · ChatGPT 프로젝트 · Claude 프로젝트에 저장하세요', a: `오늘 영상 만든 과정을 다음에도 그대로 쓸 수 있게,
내 스타일 · 순서 · 체크리스트를 담은 지시문으로 정리해 줘.`, b: `오늘 이 대화에서 영상을 만든 과정을 다음에도 그대로 쓸 수 있게 지시문으로 정리해 줘.
- 나는 누구이고 누구를 위해 만드는지
- 작업 순서: 레퍼런스 분석 → 80/20 대본 표 → 모션그래픽 화면 → 목소리 → 업로드
- 내 스타일: 색, 글꼴 느낌, 장면 길이, 말투
- 매번 지킬 규칙과 끝나기 전에 확인할 체크리스트
- 다음에 내가 "이 링크로 한 편 만들어 줘"라고만 해도 이 순서대로 하라는 문장
다른 AI에 붙여 넣어도 이해할 수 있게 써 줘.` }
  ],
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

1) 내가 AI를 어떤 식으로 쓰는 사람인지 한 줄로 말해 줘.
2) 내가 AI에게 '통째로' 맡길 수 있는 더 큰 프로젝트 3가지를 제안해 줘.
   (한 달 걸리는 일을 하루에 끝내려면?)
3) 각각을 막는 것을 [진짜 걸림돌 / 옛 습관 / 없는 검사]로 나눠 표로 정리해 줘.
마지막에 오늘 바로 시작할 일 하나만 추천해 줘.`;
}
[0, 1, 2, 3].forEach(i => $('#m' + i).oninput = buildMap); buildMap();

// ---------- 심화연수: 도구 선택 ----------
const TOOLS = {
  gemini: { n: 'Gemini', open: 'gemini.google.com → 왼쪽 위 새 채팅', attach: '입력창 왼쪽 + 버튼 → 파일 업로드', how: '입력창의 도구에서 Canvas를 켜고 요청하면 오른쪽에 화면이 생김', how2: '입력창의 도구에서 Canvas 켜기', save: '왼쪽 메뉴 Gem 둘러보기 → 새 Gem 만들기 → 안내 칸에 지시서 붙여 넣기 → 저장' },
  gpt: { n: 'ChatGPT', open: 'chatgpt.com → 왼쪽 위 새 채팅', attach: '입력창 왼쪽 + 버튼 → 파일 추가', how: '입력창 + 버튼에서 캔버스를 고르고 요청하면 오른쪽에 화면이 생김 (미리보기 버튼)', how2: '입력창 + 버튼에서 캔버스 고르기', save: '왼쪽 메뉴 새 프로젝트 → 이름 정하기 → 프로젝트 지침에 지시서 붙여 넣기 → 저장' },
  claude: { n: 'Claude', open: 'claude.ai → 왼쪽 위 새 채팅', attach: '입력창 + 버튼 → 파일 업로드', how: '요청하면 오른쪽 아티팩트 창에 화면이 바로 생김', how2: '그대로 요청하면 아티팩트로 나옴', save: '왼쪽 메뉴 프로젝트 → 새 프로젝트 → 프로젝트 지침에 지시서 붙여 넣기 → 저장' }
};
function setTool(k) {
  if (!TOOLS[k]) k = 'gemini';
  $$('.tools button').forEach(b => b.setAttribute('aria-checked', b.dataset.tool === k));
  const T = TOOLS[k], put = (id, s) => { const el = $(id); if (el) el.textContent = s; };
  put('#toolOpen', T.open); put('#toolAttach', T.attach); put('#toolHow', T.how); put('#toolHow2', T.how2);
  put('#toolSave', T.save); put('#toolSave2', T.n === 'Gemini' ? 'Gem의 안내 칸' : '프로젝트 지침 칸');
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
