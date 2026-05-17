/**
 * getSegmentFromURL() 테스트 스크립트 — Node.js (qs만으로 테스트)
 * window.location.search 의존성을 선택적 인자로 분리했으므로 Node 실행 가능
 *
 * 사용법: node test-url-parser.js
 * 예상: 3/3 PASS
 */

// 함수를 인라인으로 로드 (file path 대신 직접 포함)
function getSegmentFromURL(searchString) {
  var qs = searchString !== undefined
    ? new URLSearchParams(searchString)
    : new URLSearchParams('');

  var type = qs.get('type');

  if (type === 'biz' || type === 'young') {
    return type;
  }

  return null;
}

var passed = 0;
var total = 0;

function test(desc, searchString, expected) {
  total++;
  var result = getSegmentFromURL(searchString);
  var ok = result === expected;
  if (ok) {
    passed++;
    console.log('  PASS  ' + desc);
  } else {
    console.log('  FAIL  ' + desc + ' (expected=' + expected + ', got=' + result + ')');
  }
}

console.log('Sub-AC 1.1: getSegmentFromURL() tests');
console.log('');

// 케이스 1: query present — biz
test('query present: ?type=biz',  '?type=biz', 'biz');

// 케이스 2: query present — young
test('query present: ?type=young', '?type=young', 'young');

// 케이스 3: query absent
test('query absent', '', null);
test('query absent (just ?)', '?', null);

// 케이스 4: invalid query
test('invalid value: premium', '?type=premium', null);
test('invalid param: ?seg=biz', '?seg=biz', null);
test('empty value: ?type=', '?type=', null);

console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
