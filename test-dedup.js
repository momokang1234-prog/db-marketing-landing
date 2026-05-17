/**
 * checkDuplicate() / recordLead() — Unit Test (Sub-AC 3a)
 *
 * 중복 유입 검증 함수 검증:
 *   ✅ 동일 channel+keyword+type → 중복 판별
 *   ✅ 다른 channel → 중복 아님
 *   ✅ 다른 keyword → 중복 아님
 *   ✅ 시간 윈도우 초과 → 중복 아님
 *   ✅ 빈 필드 처리
 *   ✅ recordLead → 저장 정확성
 *   ✅ getDuplicateSummary 출력 형식
 *   ✅ getAllLeads / clearLeads
 *
 * 독립 실행:  node test-dedup.js
 */

'use strict';

// ===================================================================
// localStorage mock
// ===================================================================
var store = {};
global.localStorage = {
  getItem: function (key) { return store.hasOwnProperty(key) ? store[key] : null; },
  setItem: function (key, val) { store[key] = String(val); },
  removeItem: function (key) { delete store[key]; },
  clear: function () { store = {}; }
};

// ===================================================================
// Module load
// ===================================================================
var mod = require('./js/dedup.js');
var checkDuplicate      = mod.checkDuplicate;
var recordLead          = mod.recordLead;
var getAllLeads         = mod.getAllLeads;
var clearLeads          = mod.clearLeads;
var getDuplicateSummary = mod.getDuplicateSummary;
var setDuplicateWindow  = mod.setDuplicateWindow;

// ===================================================================
// Test runner
// ===================================================================
var passed = 0;
var total = 0;

function test(desc, fn) {
  total++;
  try {
    var ok = fn();
    if (ok) {
      passed++;
      console.log('  PASS  ' + desc);
    } else {
      console.log('  FAIL  ' + desc);
    }
  } catch (e) {
    console.log('  FAIL  ' + desc + ' (error: ' + e.message + ')');
  }
}

function assertEqual(a, b) {
  return a === b;
}

function assert(condition) {
  return !!condition;
}

console.log('=== Sub-AC 3a: 중복 유입 검증 (Dedup) ===');
console.log('');

// ===================================================================
// 1. 기본 중복 판별 — 동일 channel+keyword+type
// ===================================================================
console.log('--- 1. 기본 중복 판별 ---');

(function () {
  clearLeads();

  // 기록할 리드 데이터
  var lead = {
    channel: 'threads',
    keyword: 'lease-rental-compare',
    type: 'biz'
  };

  var recordResult = recordLead(lead);
  test('1a. recordLead 성공', function () {
    return recordResult.success === true;
  });
  test('1b. recordLead가 레코드를 반환', function () {
    return recordResult.record !== null && recordResult.record.id !== undefined;
  });
  test('1c. totalLeads = 1', function () {
    return recordResult.totalLeads === 1;
  });

  // 동일 데이터로 중복 검사
  var dupResult = checkDuplicate(lead);
  test('1d. 동일 channel+keyword+type → isDuplicate=true', function () {
    return dupResult.isDuplicate === true;
  });
  test('1e. match 객체가 있으며 channel 일치', function () {
    return dupResult.match !== null && dupResult.match.channel === 'threads';
  });
  test('1f. match의 keyword 일치', function () {
    return dupResult.match !== null && dupResult.match.keyword === 'lease-rental-compare';
  });
  test('1g. match의 type 일치', function () {
    return dupResult.match !== null && dupResult.match.type === 'biz';
  });
  test('1h. totalLeads 유지', function () {
    return dupResult.totalLeads === 1;
  });
})();

console.log('');

// ===================================================================
// 2. 중복이 아닌 경우 — 다른 channel
// ===================================================================
console.log('--- 2. 다른 channel → 중복 아님 ---');

(function () {
  var result = checkDuplicate({
    channel: 'instagram',
    keyword: 'lease-rental-compare',
    type: 'biz'
  });
  test('2a. 다른 channel → isDuplicate=false', function () {
    return result.isDuplicate === false;
  });
  test('2b. match=null', function () {
    return result.match === null;
  });
  test('2c. totalLeads는 기존과 동일', function () {
    return result.totalLeads >= 1;
  });
})();

console.log('');

// ===================================================================
// 3. 중복이 아닌 경우 — 다른 keyword
// ===================================================================
console.log('--- 3. 다른 keyword → 중복 아님 ---');

(function () {
  var result = checkDuplicate({
    channel: 'threads',
    keyword: 'summer-promo',
    type: 'biz'
  });
  test('3a. 다른 keyword → isDuplicate=false', function () {
    return result.isDuplicate === false;
  });
  test('3b. match=null', function () {
    return result.match === null;
  });
})();

console.log('');

// ===================================================================
// 4. 중복이 아닌 경우 — 다른 type (segment)
// ===================================================================
console.log('--- 4. 다른 type → 중복 아님 ---');

(function () {
  var result = checkDuplicate({
    channel: 'threads',
    keyword: 'lease-rental-compare',
    type: 'young'
  });
  test('4a. 다른 type → isDuplicate=false', function () {
    return result.isDuplicate === false;
  });
  test('4b. match=null', function () {
    return result.match === null;
  });
})();

console.log('');

// ===================================================================
// 5. 시간 윈도우 초과 → 중복 아님
// ===================================================================
console.log('--- 5. 시간 윈도우 초과 ---');

(function () {
  clearLeads();

  // 윈도우를 10ms로 설정
  setDuplicateWindow(10);

  // 먼저 기록
  recordLead({
    channel: 'threads',
    keyword: 'time-test',
    type: 'biz'
  });

  // 10ms 이상 대기 후 동일 데이터 검사
  var waitThenCheck = function () {
    var start = Date.now();
    // Busy-wait for 15ms
    while (Date.now() - start < 15) {}
    return checkDuplicate({
      channel: 'threads',
      keyword: 'time-test',
      type: 'biz'
    });
  };

  var result = waitThenCheck();
  test('5a. 윈도우 초과 후 → isDuplicate=false', function () {
    return result.isDuplicate === false;
  });
  test('5b. match=null', function () {
    return result.match === null;
  });

  // 윈도우 복원
  setDuplicateWindow(24 * 60 * 60 * 1000);
})();

console.log('');

// ===================================================================
// 6. 빈/null/잘못된 입력
// ===================================================================
console.log('--- 6. 빈/null/잘못된 입력 ---');

(function () {
  clearLeads();

  test('6a. null 입력 → isDuplicate=false', function () {
    return checkDuplicate(null).isDuplicate === false;
  });
  test('6b. undefined 입력 → isDuplicate=false', function () {
    return checkDuplicate(undefined).isDuplicate === false;
  });
  test('6c. 빈 객체 → isDuplicate=false', function () {
    return checkDuplicate({}).isDuplicate === false;
  });
  test('6d. 문자열 입력 → isDuplicate=false', function () {
    return checkDuplicate('').isDuplicate === false;
  });

  // channel만 있고 keyword/type 없는 경우
  test('6e. channel만 있으면 그걸로 fingerprint 생성', function () {
    return checkDuplicate({ channel: 'threads' }).isDuplicate === false;
  });

  // recordLead null
  test('6f. recordLead(null) → success=false', function () {
    return recordLead(null).success === false;
  });
  test('6g. recordLead(undefined) → success=false', function () {
    return recordLead(undefined).success === false;
  });
  test('6h. recordLead({}) → success=true, 레코드 생성', function () {
    var r = recordLead({});
    return r.success === true && r.record !== null;
  });
})();

console.log('');

// ===================================================================
// 7. getAllLeads / clearLeads
// ===================================================================
console.log('--- 7. getAllLeads / clearLeads ---');

(function () {
  clearLeads();
  test('7a. clearLeads 후 getAllLeads가 빈 배열 반환', function () {
    return getAllLeads().length === 0;
  });

  recordLead({ channel: 'a', keyword: 'b', type: 'young' });
  recordLead({ channel: 'c', keyword: 'd', type: 'biz' });
  test('7b. 2개 기록 후 getAllLeads 길이=2', function () {
    return getAllLeads().length === 2;
  });

  test('7c. getAllLeads의 각 항목에 id, timestamp 있음', function () {
    var leads = getAllLeads();
    return leads.every(function (l) {
      return l.id && l.timestamp;
    });
  });

  clearLeads();
  test('7d. clearLeads 후 다시 0개', function () {
    return getAllLeads().length === 0;
  });
})();

console.log('');

// ===================================================================
// 8. getDuplicateSummary 형식
// ===================================================================
console.log('--- 8. getDuplicateSummary ---');

(function () {
  clearLeads();

  // 신규 케이스
  var summaryNew = getDuplicateSummary({ channel: 'x', keyword: 'y', type: 'biz' });
  test('8a. 신규 유입 → "신규 유입" 포함', function () {
    return summaryNew.indexOf('신규 유입') !== -1;
  });
  test('8b. 신규 유입 → "중복 아님" 포함', function () {
    return summaryNew.indexOf('중복 아님') !== -1;
  });

  // 중복 케이스
  recordLead({ channel: 'dup', keyword: 'test', type: 'biz' });
  var summaryDup = getDuplicateSummary({ channel: 'dup', keyword: 'test', type: 'biz' });
  test('8c. 중복 → "중복 감지" 포함', function () {
    return summaryDup.indexOf('중복 감지') !== -1;
  });
  test('8d. 중복 → channel 정보 포함', function () {
    return summaryDup.indexOf('channel=') !== -1;
  });
  test('8e. 중복 → keyword 정보 포함', function () {
    return summaryDup.indexOf('keyword=') !== -1;
  });
  test('8f. 중복 → type 정보 포함', function () {
    return summaryDup.indexOf('type=') !== -1;
  });
})();

console.log('');

// ===================================================================
// 9. 다중 기록 후 중복 검사 정확성
// ===================================================================
console.log('--- 9. 다중 기록 후 정확성 ---');

(function () {
  clearLeads();

  // 여러 리드 기록
  recordLead({ channel: 'threads', keyword: 'k1', type: 'biz' });
  recordLead({ channel: 'threads', keyword: 'k2', type: 'young' });
  recordLead({ channel: 'instagram', keyword: 'k1', type: 'biz' });
  recordLead({ channel: 'threads', keyword: 'k1', type: 'young' });

  test('9a. 총 4개 기록', function () {
    return getAllLeads().length === 4;
  });

  // 각각 중복 검사
  test('9b. threads/k1/biz → 중복', function () {
    return checkDuplicate({ channel: 'threads', keyword: 'k1', type: 'biz' }).isDuplicate === true;
  });
  test('9c. threads/k2/young → 중복', function () {
    return checkDuplicate({ channel: 'threads', keyword: 'k2', type: 'young' }).isDuplicate === true;
  });
  test('9d. instagram/k1/biz → 중복', function () {
    return checkDuplicate({ channel: 'instagram', keyword: 'k1', type: 'biz' }).isDuplicate === true;
  });
  test('9e. threads/k1/young → 중복', function () {
    return checkDuplicate({ channel: 'threads', keyword: 'k1', type: 'young' }).isDuplicate === true;
  });
  test('9f. 새 조합 → 중복 아님', function () {
    return checkDuplicate({ channel: 'facebook', keyword: 'new-campaign', type: 'biz' }).isDuplicate === false;
  });
  test('9g. 모든 중복 검사 후 totalLeads 정확', function () {
    return checkDuplicate({ channel: 'threads', keyword: 'k1', type: 'biz' }).totalLeads === 4;
  });
})();

console.log('');

// ===================================================================
// Summary
// ===================================================================
console.log('Result: ' + passed + '/' + total + ' passed');
console.log('');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
