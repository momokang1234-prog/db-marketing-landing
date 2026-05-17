/**
 * buildThreadsURL() — Unit Test (Sub-AC 6.1)
 *
 * URL 추적 파라미터 생성 함수 검증:
 *   ✅ UTM 파라미터 (source, medium, campaign, content) 정확성
 *   ✅ 채널/키워드 추적 파라미터 (channel, keyword) 정확성
 *   ✅ 기본값 적용
 *   ✅ 빈/잘못된 입력 처리
 *   ✅ 기존 query 파라미터 보존
 *
 * 독립 실행:  node test-url-tracker.js
 */

// ===================================================================
// url-tracker.js 로드
// ===================================================================
var buildThreadsURL = require('./js/url-tracker.js').buildThreadsURL;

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
    console.log('        expected: ' + expected);
    console.log('        got:      ' + actual);
  }
}

function testIncludes(desc, actual, substring) {
  total++;
  var ok = actual.indexOf(substring) !== -1;
  if (ok) {
    passed++;
    console.log('  PASS  ' + desc);
  } else {
    console.log('  FAIL  ' + desc);
    console.log('        expected to include: ' + substring);
    console.log('        actual:              ' + actual);
  }
}

console.log('=== Sub-AC 6.1: buildThreadsURL() ===');
console.log('');

// ===================================================================
// 1. 기본 UTM 파라미터 생성
// ===================================================================
console.log('--- 1. 기본 UTM 파라미터 ---');

var url1 = buildThreadsURL('https://ripplealba.com/compare', {
  postId: 'thread-1',
  campaign: 'lease-rental-compare',
  keyword: 'lease-rental-compare'
});

test('1a. utm_source=threads 포함',
  url1.indexOf('utm_source=threads') !== -1, true);

test('1b. utm_medium=social (기본값) 포함',
  url1.indexOf('utm_medium=social') !== -1, true);

test('1c. utm_campaign 포함',
  url1.indexOf('utm_campaign=lease-rental-compare') !== -1, true);

test('1d. utm_content 포함',
  url1.indexOf('utm_content=thread-1') !== -1, true);

test('1e. channel=threads 포함',
  url1.indexOf('channel=threads') !== -1, true);

test('1f. keyword 포함',
  url1.indexOf('keyword=lease-rental-compare') !== -1, true);

test('1g. URL이 https://ripplealba.com/compare 로 시작',
  url1.indexOf('https://ripplealba.com/compare') === 0, true);

console.log('');

// ===================================================================
// 2. 사용자 지정 source/medium
// ===================================================================
console.log('--- 2. 사용자 지정 source / medium ---');

var url2 = buildThreadsURL('https://ripplealba.com/landing', {
  postId: 'thread-2',
  source: 'instagram',
  medium: 'story',
  campaign: 'summer-promo',
  keyword: 'summer-lease'
});

test('2a. 커스텀 utm_source=instagram',
  url2.indexOf('utm_source=instagram') !== -1, true);

test('2b. 커스텀 utm_medium=story',
  url2.indexOf('utm_medium=story') !== -1, true);

test('2c. channel도 source와 동일하게 instagram',
  url2.indexOf('channel=instagram') !== -1, true);

console.log('');

// ===================================================================
// 3. 선택적 파라미터 생략 시 기본값 적용
// ===================================================================
console.log('--- 3. 기본값 적용 ---');

var url3 = buildThreadsURL('https://ripplealba.com/compare', {
  postId: 'thread-3'
});

test('3a. source 생략 → utm_source=threads',
  url3.indexOf('utm_source=threads') !== -1, true);

test('3b. medium 생략 → utm_medium=social',
  url3.indexOf('utm_medium=social') !== -1, true);

test('3c. campaign 생략 → utm_campaign 파라미터 없음 (빈값 생략)',
  url3.indexOf('utm_campaign=') === -1, true);

test('3d. keyword 생략 → keyword 파라미터 없음 (빈값 생략)',
  url3.indexOf('keyword=') === -1, true);

test('3e. channel=threads (source 기본값)',
  url3.indexOf('channel=threads') !== -1, true);

console.log('');

// ===================================================================
// 4. 빈 입력 / 경계 처리
// ===================================================================
console.log('--- 4. 빈 입력 / 경계 ---');

test('4a. baseUrl 빈 문자열 → 빈 문자열 반환',
  buildThreadsURL('', { postId: 'x' }), '');

test('4b. baseUrl null/undefined → 빈 문자열 반환',
  buildThreadsURL(null, { postId: 'x' }), '');

test('4c. options 생략 → 동작 (기본값 사용)',
  buildThreadsURL('https://ripplealba.com/compare').indexOf('utm_source=threads') !== -1, true);

test('4d. postId 생략 → utm_content 파라미터 없음 (빈값 생략)',
  buildThreadsURL('https://ripplealba.com/compare', { campaign: 'test' }).indexOf('utm_content=') === -1, true);

console.log('');

// ===================================================================
// 5. 기존 query 파라미터 보존
// ===================================================================
console.log('--- 5. 기존 query 보존 ---');

var url5 = buildThreadsURL('https://ripplealba.com/compare?type=biz', {
  postId: 'thread-5',
  campaign: 'test',
  keyword: 'test'
});

test('5a. 기존 ?type=biz 보존',
  url5.indexOf('type=biz') !== -1, true);

test('5b. 기존 query 뒤에 ?가 아닌 &로 연결',
  url5.indexOf('?type=biz&utm_') !== -1, true);

console.log('');

// ===================================================================
// 6. keyword 값에 특수문자 포함 시 인코딩
// ===================================================================
console.log('--- 6. 특수문자 인코딩 ---');

var url6 = buildThreadsURL('https://ripplealba.com/compare', {
  postId: 't1',
  campaign: 'lease vs rental',
  keyword: 'lease & rental'
});

test('6a. campaign 공백 → %20 인코딩',
  url6.indexOf('utm_campaign=lease%20vs%20rental') !== -1, true);

test('6b. keyword & → %26 인코딩',
  url6.indexOf('keyword=lease%20%26%20rental') !== -1, true);

console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
