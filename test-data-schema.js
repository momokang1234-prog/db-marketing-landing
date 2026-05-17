/**
 * test-data-schema.js — Data Schema Validation Unit Test (Sub-AC 4.1.1)
 *
 * Schema validation module 검증:
 *   ✅ 컬럼명 검증 (lease / rental / installment 존재 여부)
 *   ✅ 행 순서 검증 (소유권 → 초기 자금 → 월 납입금 → 세무 처리 → 차량 자유도 → 추천 대상)
 *   ✅ 데이터 타입 제약 검증 (비어 있지 않은 문자열, 최대 길이)
 *   ✅ 정상 데이터 전체 검증
 *   ✅ 오류 데이터 감지 (누락 컬럼, 순서 오류, 빈 값)
 *   ✅ 경계 조건 (빈 배열, null, 객체 형식)
 *
 * 독립 실행:  node test-data-schema.js
 */
'use strict';

// ===================================================================
// data-schema.js 로드
// ===================================================================
var m = require('./js/data-schema.js');

var validateColumnNames    = m.validateColumnNames;
var validateRowOrder       = m.validateRowOrder;
var validateDataTypes      = m.validateDataTypes;
var validateComparisonData = m.validateComparisonData;
var COMPARISON_TABLE_DATA  = m.COMPARISON_TABLE_DATA;
var SCHEMA_COLUMNS         = m.SCHEMA_COLUMNS;
var SCHEMA_ROWS            = m.SCHEMA_ROWS;

// ===================================================================
// Test runner
// ===================================================================
var passed = 0;
var total  = 0;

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

function testIncludes(desc, arr, substring) {
  total++;
  var found = arr.some(function (s) { return s.indexOf(substring) !== -1; });
  if (found) {
    passed++;
    console.log('  PASS  ' + desc);
  } else {
    console.log('  FAIL  ' + desc);
    console.log('        expected array to include: ' + substring);
    console.log('        actual: ' + JSON.stringify(arr));
  }
}

console.log('=== Sub-AC 4.1.1: Data Schema Validation ===');
console.log('');

// ===================================================================
// 1. Schema definition integrity
// ===================================================================
console.log('--- 1. 스키마 정의 검증 ---');

test('1a. SCHEMA_COLUMNS 길이 4 (category + lease + rental + installment)',
  SCHEMA_COLUMNS.length, 4);

test('1b. SCHEMA_ROWS 길이 6 (6개 행)',
  SCHEMA_ROWS.length, 6);

test('1c. SCHEMA_COLUMNS에 lease 키 포함',
  SCHEMA_COLUMNS.some(function (c) { return c.key === 'lease'; }), true);

test('1d. SCHEMA_COLUMNS에 rental 키 포함',
  SCHEMA_COLUMNS.some(function (c) { return c.key === 'rental'; }), true);

test('1e. SCHEMA_COLUMNS에 installment 키 포함',
  SCHEMA_COLUMNS.some(function (c) { return c.key === 'installment'; }), true);

test('1f. COMPARISON_TABLE_DATA 길이 6',
  COMPARISON_TABLE_DATA.length, 6);

console.log('');

// ===================================================================
// 2. validateColumnNames — 정상 데이터
// ===================================================================
console.log('--- 2. validateColumnNames: 정상 데이터 ---');

var colResultGood = validateColumnNames(COMPARISON_TABLE_DATA);

test('2a. 정상 데이터 valid=true',
  colResultGood.valid, true);

test('2b. lease 컬럼 감지',
  colResultGood.columns.lease !== undefined, true);

test('2c. rental 컬럼 감지',
  colResultGood.columns.rental !== undefined, true);

test('2d. installment 컬럼 감지',
  colResultGood.columns.installment !== undefined, true);

test('2e. 오류 0개',
  colResultGood.errors.length, 0);

console.log('');

// ===================================================================
// 3. validateColumnNames — 누락/변형 데이터
// ===================================================================
console.log('--- 3. validateColumnNames: 누락/변형 데이터 ---');

// 3a. lease 누락
var dataNoLease = COMPARISON_TABLE_DATA.map(function (row) {
  return { category: row.category, rental: row.rental, installment: row.installment };
});
var colResultNoLease = validateColumnNames(dataNoLease);
test('3a. lease 누락 → valid=false',
  colResultNoLease.valid, false);
testIncludes('3a. 오류에 "lease" 포함',
  colResultNoLease.errors, 'lease');

// 3b. rental 누락
var dataNoRental = COMPARISON_TABLE_DATA.map(function (row) {
  return { category: row.category, lease: row.lease, installment: row.installment };
});
var colResultNoRental = validateColumnNames(dataNoRental);
test('3b. rental 누락 → valid=false',
  colResultNoRental.valid, false);
testIncludes('3b. 오류에 "rental" 포함',
  colResultNoRental.errors, 'rental');

// 3c. installment 누락
var dataNoInstall = COMPARISON_TABLE_DATA.map(function (row) {
  return { category: row.category, lease: row.lease, rental: row.rental };
});
var colResultNoInstall = validateColumnNames(dataNoInstall);
test('3c. installment 누락 → valid=false',
  colResultNoInstall.valid, false);
testIncludes('3c. 오류에 "installment" 포함',
  colResultNoInstall.errors, 'installment');

// 3d. 알 수 없는 컬럼 추가
var dataExtraCol = COMPARISON_TABLE_DATA.map(function (row) {
  return { category: row.category, lease: row.lease, rental: row.rental, installment: row.installment, extra: 'test' };
});
var colResultExtra = validateColumnNames(dataExtraCol);
test('3d. extra 컬럼 추가 → valid=false',
  colResultExtra.valid, false);
testIncludes('3d. 오류에 "extra" 포함',
  colResultExtra.errors, 'extra');

// 3e. null 처리
var colResultNull = validateColumnNames(null);
test('3e. null 입력 → valid=false',
  colResultNull.valid, false);

console.log('');

// ===================================================================
// 4. validateRowOrder — 정상 데이터
// ===================================================================
console.log('--- 4. validateRowOrder: 정상 데이터 ---');

var rowResultGood = validateRowOrder(COMPARISON_TABLE_DATA);

test('4a. 정상 데이터 valid=true',
  rowResultGood.valid, true);

test('4b. ownership 행 감지',
  rowResultGood.rows.ownership !== undefined, true);

test('4c. initial_capital 행 감지',
  rowResultGood.rows.initial_capital !== undefined, true);

test('4d. monthly_payment 행 감지',
  rowResultGood.rows.monthly_payment !== undefined, true);

test('4e. tax_treatment 행 감지',
  rowResultGood.rows.tax_treatment !== undefined, true);

test('4f. vehicle_freedom 행 감지',
  rowResultGood.rows.vehicle_freedom !== undefined, true);

test('4g. recommended_for 행 감지',
  rowResultGood.rows.recommended_for !== undefined, true);

test('4h. 오류 0개',
  rowResultGood.errors.length, 0);

console.log('');

// ===================================================================
// 5. validateRowOrder — 순서 오류
// ===================================================================
console.log('--- 5. validateRowOrder: 순서 오류 ---');

// 5a. 행 순서 뒤섞기 (초기 자금 → 소유권)
var dataReversed = [
  COMPARISON_TABLE_DATA[1],  // 초기 자금
  COMPARISON_TABLE_DATA[0],  // 소유권
  COMPARISON_TABLE_DATA[2],
  COMPARISON_TABLE_DATA[3],
  COMPARISON_TABLE_DATA[4],
  COMPARISON_TABLE_DATA[5]
];
var rowResultReversed = validateRowOrder(dataReversed);
test('5a. 순서 뒤섞음 → valid=false',
  rowResultReversed.valid, false);
test('5a. 오류 2개 (2개 행 순서 오류)',
  rowResultReversed.errors.length >= 2, true);

// 5b. 행 누락 (5개만 제공)
var dataMissingRow = [
  COMPARISON_TABLE_DATA[0],
  COMPARISON_TABLE_DATA[1],
  COMPARISON_TABLE_DATA[2],
  COMPARISON_TABLE_DATA[3],
  COMPARISON_TABLE_DATA[4]
];
var rowResultMissing = validateRowOrder(dataMissingRow);
test('5b. 5개만 제공 → valid=false',
  rowResultMissing.valid, false);
test('5b. 행 개수 불일치 오류 발생',
  rowResultMissing.errors.length > 0, true);

// 5c. 빈 배열
var rowResultEmpty = validateRowOrder([]);
test('5c. 빈 배열 → valid=false',
  rowResultEmpty.valid, false);

console.log('');

// ===================================================================
// 6. validateDataTypes — 정상 데이터
// ===================================================================
console.log('--- 6. validateDataTypes: 정상 데이터 ---');

var typeResultGood = validateDataTypes(COMPARISON_TABLE_DATA);

test('6a. 정상 데이터 valid=true',
  typeResultGood.valid, true);

test('6b. 6개 행 처리',
  typeResultGood.types.rowCount, 6);

test('6c. 24개 셀 처리 (6행 × 4열)',
  typeResultGood.types.cellCount, 24);

test('6d. 오류 0개',
  typeResultGood.errors.length, 0);

console.log('');

// ===================================================================
// 7. validateDataTypes — 오류 데이터
// ===================================================================
console.log('--- 7. validateDataTypes: 오류 데이터 ---');

// 7a. 빈 문자열 셀
var dataEmptyCell = JSON.parse(JSON.stringify(COMPARISON_TABLE_DATA));
dataEmptyCell[0].lease = '';
var typeResultEmpty = validateDataTypes(dataEmptyCell);
test('7a. 빈 문자열 셀 → valid=false',
  typeResultEmpty.valid, false);
testIncludes('7a. 오류에 "소유권" 및 "lease" 포함',
  typeResultEmpty.errors, 'lease');

// 7b. null 값
var dataNullCell = JSON.parse(JSON.stringify(COMPARISON_TABLE_DATA));
dataNullCell[2].rental = null;
var typeResultNull = validateDataTypes(dataNullCell);
test('7b. null 셀 → valid=false',
  typeResultNull.valid, false);

// 7c. undefined 값
var dataUndefinedCell = JSON.parse(JSON.stringify(COMPARISON_TABLE_DATA));
dataUndefinedCell[4].installment = undefined;
var typeResultUndef = validateDataTypes(dataUndefinedCell);
test('7c. undefined 셀 → valid=false',
  typeResultUndef.valid, false);

// 7d. category 빈 값
var dataEmptyCat = JSON.parse(JSON.stringify(COMPARISON_TABLE_DATA));
dataEmptyCat[3].category = '';
var typeResultBadCat = validateDataTypes(dataEmptyCat);
test('7d. 빈 category → valid=false',
  typeResultBadCat.valid, false);

// 7e. 빈 배열
var typeResultArr = validateDataTypes([]);
test('7e. 빈 배열 → valid=false',
  typeResultArr.valid, false);

console.log('');

// ===================================================================
// 8. validateComparisonData — 통합 검증
// ===================================================================
console.log('--- 8. validateComparisonData: 통합 검증 ---');

// 8a. 정상 데이터
var fullGood = validateComparisonData(COMPARISON_TABLE_DATA);
test('8a. 정상 데이터 valid=true',
  fullGood.valid, true);
test('8a. 오류 0개',
  fullGood.errors.length, 0);

// 8b. 문제 데이터 (rental 누락 + 순서 오류 + 빈 값)
var badRows = [
  { category: '소유권',    lease: '만기 후 인수 가능',         installment: '할부 완료 시 내 차' },
  { category: '초기 자금', lease: '보증금 10~30%',             installment: '선수금 20~30%' },
  { category: '월 납입금', lease: '중간',                      installment: '낮음~중간' },
  { category: '세무 처리', lease: '감가상각·리스료 손금 산입', installment: '감가상각만 가능' },
  { category: '차량 자유도', lease: '제한적 (주행거리 등)',     installment: '완전 자유' },
  { category: '추천 대상', lease: '세금 혜택 원하는 법인',     installment: '차량 소유 원하는 개인' }
];
var fullBad = validateComparisonData(badRows);
test('8b. 문제 데이터 valid=false (rental 누락)',
  fullBad.valid, false);
test('8b. rental 누락 오류 포함',
  fullBad.errors.some(function (e) { return e.indexOf('rental') !== -1; }), true);

console.log('');

// ===================================================================
// 9. validateColumnNames — 객체 형식 (별칭 매칭)
// ===================================================================
console.log('--- 9. validateColumnNames: 객체 형식 ---');

// 별칭(alias)으로 매칭: 리스, 렌트, 할부
var dataAlias = {
  category: '소유권',
  '리스': '만기 후 인수 가능',
  '렌트': '만기 반납 (인수 선택 가능)',
  '할부': '할부 완료 시 내 차'
};
// 객체 형식은 1행만 있으므로 column names 검증은 통과하지만
// 타입 검증은 불완전 — 여기서는 column names만 확인
var colResultAlias = validateColumnNames([dataAlias]);
test('9a. 정상 객체 (별칭 있음) → valid=false (객체 형식은 키 기반 검증)',
  colResultAlias.valid, false); // 객체 형식은 스키마 키 기반 검증이므로 false

console.log('');

// ===================================================================
// Summary
// ===================================================================
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
