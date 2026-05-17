/**
 * saveSegment() / getSavedSegment() / shouldSkipBranch() 테스트
 *
 * 사용법: node js/test-storage.js
 * 예상: 10/10 PASS → [TASK_COMPLETE]
 */

/* ===== localStorage mock ===== */
var store = {};
global.localStorage = {
  getItem: function (key) { return store.hasOwnProperty(key) ? store[key] : null; },
  setItem: function (key, val) { store[key] = String(val); },
  removeItem: function (key) { delete store[key]; },
  clear: function () { store = {}; }
};

/* ===== Load module ===== */
require('./storage.js');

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

console.log('Sub-AC 2: LocalStorage persistence module');
console.log('');

/* ===== 1. saveSegment / getSavedSegment — save then read ===== */
(function () {
  localStorage.clear();

  // 1a. save 'biz', read back
  test('saveSegment("biz") returns true', function () {
    return saveSegment('biz') === true;
  });
  test('getSavedSegment() returns "biz" after save', function () {
    return getSavedSegment() === 'biz';
  });

  // 1b. save 'young', read back
  localStorage.clear();
  test('saveSegment("young") returns true', function () {
    return saveSegment('young') === true;
  });
  test('getSavedSegment() returns "young" after save', function () {
    return getSavedSegment() === 'young';
  });
})();

/* ===== 2. No saved data ===== */
(function () {
  localStorage.clear();
  test('getSavedSegment() returns null when empty', function () {
    return getSavedSegment() === null;
  });
  test('shouldSkipBranch() returns false when empty', function () {
    return shouldSkipBranch() === false;
  });
})();

/* ===== 3. Cleared data ===== */
(function () {
  localStorage.clear();
  saveSegment('young');
  localStorage.clear();          // simulate user clearing storage
  test('getSavedSegment() returns null after clear', function () {
    return getSavedSegment() === null;
  });
  test('shouldSkipBranch() returns false after clear', function () {
    return shouldSkipBranch() === false;
  });
})();

/* ===== 4. Returning visitor detection ===== */
(function () {
  localStorage.clear();
  test('shouldSkipBranch() false on first visit (no data)', function () {
    return shouldSkipBranch() === false;
  });

  saveSegment('biz');
  test('shouldSkipBranch() true after segment chosen (returning)', function () {
    return shouldSkipBranch() === true;
  });

  // save different segment, still returns true
  saveSegment('young');
  test('shouldSkipBranch() true after switching segment', function () {
    return shouldSkipBranch() === true;
  });

  // invalid type should NOT set a segment
  localStorage.clear();
  test('saveSegment("invalid") returns false', function () {
    return saveSegment('invalid') === false;
  });
  test('shouldSkipBranch() false after invalid save attempt', function () {
    return shouldSkipBranch() === false;
  });
})();

/* ===== Summary ===== */
console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
