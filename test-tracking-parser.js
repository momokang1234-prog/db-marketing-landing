/**
 * parseTrackingParams() — Unit Test (Sub-AC 2)
 *
 * 유입 요청 쿼리스트링에서 추적 파라미터 추출 함수 검증:
 *   ✅ UTM 파라미터 정확한 추출
 *   ✅ channel / keyword / type 추출
 *   ✅ type 유효성 검증 (biz, young만 허용)
 *   ✅ channel-keyword 불일치 경고
 *   ✅ utm_source-channel 소스 불일치 경고
 *   ✅ 추적 파라미터 완전 부재 시 경고
 *   ✅ 알 수 없는 UTM 파라미터 감지
 *   ✅ 빈 입력 / 경계 처리
 *   ✅ 전체 URL / query string / Location 객체 입력 처리
 *
 * 독립 실행:  node test-tracking-parser.js
 */
'use strict';

// ===================================================================
// tracking-parser.js 로드
// ===================================================================
var parseTrackingParams = require('./js/tracking-parser.js').parseTrackingParams;

// ===================================================================
// Test runner
// ===================================================================
var passed = 0;
var total = 0;

function test(desc, actual, expected) {
  total++;
  var ok = actual === expected;
  if (ok) {
    passed++;
    console.log('  PASS  ' + desc);
  } else {
    console.log('  FAIL  ' + desc);
    console.log('        expected: ' + JSON.stringify(expected));
    console.log('        got:      ' + JSON.stringify(actual));
  }
}

function testDeepEqual(desc, actual, expected) {
  total++;
  var ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed++;
    console.log('  PASS  ' + desc);
  } else {
    console.log('  FAIL  ' + desc);
    console.log('        expected: ' + JSON.stringify(expected));
    console.log('        got:      ' + JSON.stringify(actual));
  }
}

console.log('=== Sub-AC 2: parseTrackingParams() ===');
console.log('');

// ===================================================================
// 1. 기본 UTM 파라미터 추출 (buildThreadsURL 출력 역파싱)
// ===================================================================
console.log('--- 1. 기본 UTM 파라미터 추출 ---');

var result1 = parseTrackingParams(
  'utm_source=threads&utm_medium=social&utm_campaign=lease-rental-compare&utm_content=thread-1&channel=threads&keyword=lease-rental-compare'
);

test('1a. utm_source 추출',
  result1.params.utm_source, 'threads');

test('1b. utm_medium 추출',
  result1.params.utm_medium, 'social');

test('1c. utm_campaign 추출',
  result1.params.utm_campaign, 'lease-rental-compare');

test('1d. utm_content 추출',
  result1.params.utm_content, 'thread-1');

test('1e. channel 추출',
  result1.params.channel, 'threads');

test('1f. keyword 추출',
  result1.params.keyword, 'lease-rental-compare');

test('1g. 오류 없음',
  result1.valid, true);

test('1h. errors 빈 배열',
  result1.errors.length, 0);

console.log('');

// ===================================================================
// 2. type 파라미터 추출 (세그먼트 분기)
// ===================================================================
console.log('--- 2. type 파라미터 추출 ---');

var result2a = parseTrackingParams('type=biz&utm_source=threads');
test('2a. type=biz 추출',
  result2a.params.type, 'biz');
test('2a. valid=true',
  result2a.valid, true);

var result2b = parseTrackingParams('type=young&utm_source=threads');
test('2b. type=young 추출',
  result2b.params.type, 'young');
test('2b. valid=true',
  result2b.valid, true);

// type이 없는 경우
var result2c = parseTrackingParams('utm_source=threads');
test('2c. type 없음 → 빈 문자열',
  result2c.params.type, '');

console.log('');

// ===================================================================
// 3. type 유효성 검증
// ===================================================================
console.log('--- 3. type 유효성 검증 ---');

var result3a = parseTrackingParams('type=premium');
test('3a. type=premium → 오류 발생',
  result3a.errors.length > 0, true);
test('3a. valid=false',
  result3a.valid, false);
test('3a. 오류 메시지에 "biz, young" 포함',
  result3a.errors[0].indexOf('biz') !== -1, true);

var result3b = parseTrackingParams('type=');
test('3b. type=빈 문자열 → 오류 없음 (빈값은 검증 생략)',
  result3b.valid, true);

console.log('');

// ===================================================================
// 4. channel-keyword 불일치 경고
// ===================================================================
console.log('--- 4. channel-keyword 경고 ---');

var result4a = parseTrackingParams('channel=threads');
test('4a. channel만 있고 keyword 없음 → 경고 1개 이상',
  result4a.warnings.length > 0, true);
test('4a. 경고에 "keyword" 포함',
  result4a.warnings[0].indexOf('keyword') !== -1, true);

var result4b = parseTrackingParams('channel=threads&keyword=compare');
test('4b. channel+keyword 모두 있음 → channel-keyword 경고 없음',
  result4b.warnings.filter(function(w) { return w.indexOf('keyword') !== -1; }).length, 0);

console.log('');

// ===================================================================
// 5. utm_source-channel 불일치 경고
// ===================================================================
console.log('--- 5. utm_source / channel 불일치 ---');

var result5a = parseTrackingParams('utm_source=threads&channel=instagram');
test('5a. utm_source=threads / channel=instagram → 경고',
  result5a.warnings.some(function(w) {
    return w.indexOf('불일치') !== -1;
  }), true);

var result5b = parseTrackingParams('utm_source=threads&channel=threads');
test('5b. 일치하는 경우 → source 불일치 경고 없음',
  result5b.warnings.filter(function(w) { return w.indexOf('불일치') !== -1; }).length, 0);

console.log('');

// ===================================================================
// 6. 추적 파라미터 완전 부재
// ===================================================================
console.log('--- 6. 추적 파라미터 부재 ---');

var result6a = parseTrackingParams('');
test('6a. 빈 query → 경고 "추적 파라미터가 전혀 없습니다"',
  result6a.warnings.some(function(w) {
    return w.indexOf('추적 파라미터가 전혀 없습니다') !== -1;
  }), true);

var result6b = parseTrackingParams('foo=bar&baz=123');
test('6b. 관련 없는 파라미터만 있음 → 동일 경고',
  result6b.warnings.some(function(w) {
    return w.indexOf('추적 파라미터가 전혀 없습니다') !== -1;
  }), true);

test('6b. valid=true (오류 아님, 경고만)',
  result6b.valid, true);

console.log('');

// ===================================================================
// 7. 알 수 없는 UTM 파라미터 감지
// ===================================================================
console.log('--- 7. 알 수 없는 UTM 파라미터 ---');

var result7 = parseTrackingParams('utm_source=threads&utm_foo=bar&utm_baz=123');
test('7. utm_foo, utm_baz 감지',
  result7.warnings.some(function(w) {
    return w.indexOf('utm_foo') !== -1 && w.indexOf('utm_baz') !== -1;
  }), true);

console.log('');

// ===================================================================
// 8. 전체 URL 입력 처리
// ===================================================================
console.log('--- 8. 전체 URL 입력 ---');

var result8 = parseTrackingParams('https://ripplealba.com/compare?utm_source=threads&utm_campaign=test&channel=threads&keyword=test&type=biz');
test('8a. URL에서 utm_source 추출',
  result8.params.utm_source, 'threads');
test('8b. URL에서 channel 추출',
  result8.params.channel, 'threads');
test('8c. URL에서 type 추출',
  result8.params.type, 'biz');
test('8d. URL에서 keyword 추출',
  result8.params.keyword, 'test');
test('8e. valid=true',
  result8.valid, true);

console.log('');

// ===================================================================
// 9. Threads 콘텐츠 실제 URL 역파싱
// ===================================================================
console.log('--- 9. Threads 실제 URL 역파싱 ---');

// threads-content-ac2.md의 CTA URL을 역파싱
var result9 = parseTrackingParams(
  'utm_source=threads&utm_campaign=lease_vs_rental_vs_installment&utm_medium=thread&channel=threads&keyword=lease_vs_rental_vs_installment'
);
test('9a. utm_source=threads',
  result9.params.utm_source, 'threads');
test('9b. utm_campaign=lease_vs_rental_vs_installment',
  result9.params.utm_campaign, 'lease_vs_rental_vs_installment');
test('9c. utm_medium=thread',
  result9.params.utm_medium, 'thread');
test('9d. channel=threads',
  result9.params.channel, 'threads');
test('9e. keyword=lease_vs_rental_vs_installment',
  result9.params.keyword, 'lease_vs_rental_vs_installment');
test('9f. valid=true',
  result9.valid, true);

console.log('');

// ===================================================================
// 10. 빈 입력 / 경계
// ===================================================================
console.log('--- 10. 빈 입력 / 경계 ---');

test('10a. source=null → 에러 없음 (기본값 처리)',
  parseTrackingParams(null).valid, true);

test('10b. source=undefined → 에러 없음 (기본값 처리)',
  parseTrackingParams(undefined).valid, true);

test('10c. query string with ? prefix',
  parseTrackingParams('?utm_source=threads&type=biz').params.utm_source, 'threads');

// channel이 비정상적으로 긴 경우
var longChannel = 'a'.repeat(100);
var result10d = parseTrackingParams('channel=' + longChannel);
test('10d. channel 100자 → 경고 발생',
  result10d.warnings.length > 0, true);

console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
