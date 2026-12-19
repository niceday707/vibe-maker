/**
 * 심화연수 작품 갤러리 — 구글 시트 + Apps Script 웹 앱
 *
 * 설치
 * 1) 새 구글 시트 → 확장 프로그램 → Apps Script → 이 파일 내용을 붙여넣고 저장
 * 2) 프로젝트 설정(톱니바퀴) → 스크립트 속성 → 속성 추가: CODE = 현장에서 알려 줄 참여 코드
 * 3) 배포 → 새 배포 → 유형: 웹 앱 / 실행 계정: 나 / 액세스 권한: 모든 사용자 → 배포
 * 4) 나온 웹 앱 주소(…/exec)를 app.js 의 GALLERY_URL 에 넣고 저장소에 올리기
 *
 * 운영
 * - '작품' 시트의 '공개' 칸을 FALSE 로 바꾸면 갤러리에서 숨겨집니다.
 * - 웹 앱 주소를 아는 사람은 누구나 목록을 볼 수 있습니다. 참여 코드는 장난 제출을 막는 간단한 잠금입니다.
 */
const SHEET = '작품';
const HEAD = ['시각', '별명', '학교·교과', '도구', '제목', '링크', '내 관점', '공개'];
const LIMIT = { nick: 20, school: 30, tool: 20, title: 40, url: 500, view: 80 };

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const list = rows
    .filter(r => r[4] && String(r[7]).toUpperCase() !== 'FALSE')
    .map(r => ({ time: r[0], nick: r[1], school: r[2], tool: r[3], title: r[4], url: r[5], view: r[6] }))
    .reverse();
  return out_({ ok: true, list });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: '형식이 올바르지 않습니다.' }); }
  const code = PropertiesService.getScriptProperties().getProperty('CODE');
  if (code && String(d.code || '').trim() !== code) return out_({ ok: false, error: '참여 코드가 맞지 않습니다.' });
  const v = {};
  Object.keys(LIMIT).forEach(k => { v[k] = String(d[k] || '').trim().slice(0, LIMIT[k]); });
  if (!v.nick || !v.title) return out_({ ok: false, error: '별명과 제목을 적어 주세요.' });
  if (!/^https?:\/\/\S+$/i.test(v.url)) return out_({ ok: false, error: 'https:// 로 시작하는 링크를 넣어 주세요.' });
  // 시트가 수식으로 읽지 않게
  Object.keys(v).forEach(k => { if (/^[=+\-@]/.test(v[k])) v[k] = "'" + v[k]; });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_().appendRow([new Date(), v.nick, v.school, v.tool, v.title, v.url, v.view, true]);
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}
