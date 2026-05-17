/**
 * renderBranch(containerEl) — Unit Test (Sub-AC 1.3)
 *
 * Verification:
 *   ✅ render selector state  — when no segment chosen, shows '당신은?' prompt
 *   ✅ render branch state    — when segment known, shows branch content
 *   ✅ click → localStorage   — clicking saves segment choice
 *   ✅ click → URL param      — clicking updates URL via replaceState
 *
 * 독립 실행:  node js/test-render-branch.js
 */

// ===================================================================
// Mock localStorage
// ===================================================================
var store = {};
global.localStorage = {
  getItem: function (key) { return store.hasOwnProperty(key) ? store[key] : null; },
  setItem: function (key, val) { store[key] = String(val); },
  removeItem: function (key) { delete store[key]; },
  clear: function () { store = {}; }
};

// ===================================================================
// Mock location / history — must work with new URL(location)
// ===================================================================
var mockSearchString = '';

function buildMockUrl() {
  return 'https://ripplealba.com/landing' + mockSearchString;
}

global.window = {
  location: {
    href: 'https://ripplealba.com/landing',
    get search() { return mockSearchString; },
    toString: function () { return buildMockUrl(); }
  },
  history: {
    replaceState: function (state, title, url) {
      mockHistoryUrl = url;
    }
  }
};
var mockHistoryUrl = '';

// ===================================================================
// Mock URL / URLSearchParams
// ===================================================================
global.URL = (typeof require !== 'undefined') ? require('url').URL : URL;
global.URLSearchParams = (typeof require !== 'undefined') ? require('url').URLSearchParams : URLSearchParams;

// ===================================================================
// Mock document — DOM helpers for test
// ===================================================================
var mockHeadAppendCalls = [];

/**
 * Parse innerHTML-like string and extract button elements with data-segment attributes.
 * This is a simple text scanner — no real DOM parsing.
 */
function scanButtonsFromHTML(html) {
  var buttons = [];
  var regex = /<button[^>]*data-segment="([^"]+)"[^>]*>/g;
  var match;
  while ((match = regex.exec(html)) !== null) {
    buttons.push(match[1]); // segment value
  }
  return buttons;
}

/**
 * Create a mock DOM element with basic DOM-like behavior.
 */
function createMockElement(tagName) {
  var el = {
    tagName: tagName.toUpperCase(),
    className: '',
    id: '',
    textContent: '',
    _innerHTML: '',
    href: '',
    children: [],
    _eventListeners: {},
    _attributes: {},
    get innerHTML() { return this._innerHTML; },
    set innerHTML(val) {
      this._innerHTML = val;
      // Rebuild children from innerHTML
      this.children = [];
      var segs = scanButtonsFromHTML(val);
      for (var i = 0; i < segs.length; i++) {
        var child = createMockElement('button');
        child.className = 'branch-option';
        child._data_segment = segs[i];
        child.setAttribute('data-segment', segs[i]);
        this.children.push(child);
      }
    },
    getAttribute: function (attr) {
      return el._attributes[attr] !== undefined ? el._attributes[attr] : null;
    },
    setAttribute: function (attr, val) {
      el._attributes[attr] = String(val);
    },
    addEventListener: function (event, handler) {
      if (!el._eventListeners[event]) el._eventListeners[event] = [];
      el._eventListeners[event].push(handler);
    },
    querySelectorAll: function (selector) {
      if (selector === '.branch-option') {
        return el.children.filter(function (c) {
          return c.className && c.className.indexOf('branch-option') !== -1;
        });
      }
      return [];
    },
    appendChild: function (child) {
      el.children.push(child);
    }
  };
  return el;
}

global.document = {
  createElement: function (tag) { return createMockElement(tag); },
  getElementById: function () { return null; },
  head: {
    appendChild: function (el) { mockHeadAppendCalls.push(el); }
  }
};

// ===================================================================
// Mock DOM helper for test — creates a simple container element
// ===================================================================
function createContainer() {
  var el = createMockElement('div');
  el.innerHTML = '';
  return el;
}

// ===================================================================
// Load dependencies
// ===================================================================
require('./storage.js');
require('./url-parser.js');
require('./render-branch.js');

// ===================================================================
// Copy exported functions to global scope
// ===================================================================
var fnNames = ['saveSegment', 'getSavedSegment', 'shouldSkipBranch',
               'getSegmentFromURL', 'renderBranch'];
for (var fi = 0; fi < fnNames.length; fi++) {
  if (typeof window[fnNames[fi]] === 'function') {
    global[fnNames[fi]] = window[fnNames[fi]];
  }
}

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

function assertIncludes(str, substr) {
  return str.indexOf(substr) !== -1;
}

// ===================================================================
// Sub-AC 1.3: Branching UI renderer + event binding
// ===================================================================
console.log('');
console.log('=== Sub-AC 1.3: renderBranch(containerEl) ===');
console.log('');

// Reset historyUrl capture mock
global.window.history.replaceState = function (state, title, url) {
  mockHistoryUrl = url;
};

/* ===== 1. Selector state: when no segment chosen ===== */
(function () {
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';

  var container = createContainer();
  renderBranch(container);

  test('1a. selector: prompt "당신은?" is rendered', function () {
    return assertIncludes(container.innerHTML, '당신은?');
  });

  test('1b. selector: prompt description shown', function () {
    return assertIncludes(container.innerHTML, '맞춤 조건을 확인하려면');
  });

  test('1c. selector: biz button present', function () {
    return assertIncludes(container.innerHTML, '자영업자');
  });

  test('1d. selector: young button present', function () {
    return assertIncludes(container.innerHTML, '20-30대');
  });

  test('1e. selector: no branch content when unselected', function () {
    // Should NOT contain branch-specific text like '법인용' or '20-30대 맞춤'
    var hasBranchContent = assertIncludes(container.innerHTML, '법인용 리스');
    return hasBranchContent === false;
  });
})();

/* ===== 2. Branch state: when segment is known ===== */
(function () {
  localStorage.clear();
  mockSearchString = '?type=biz';
  mockHistoryUrl = '';

  var container = createContainer();
  renderBranch(container);

  test('2a. branch (biz): shows biz heading', function () {
    return assertIncludes(container.innerHTML, '법인용 리스');
  });

  test('2b. branch (biz): shows biz benefits', function () {
    return assertIncludes(container.innerHTML, '비용 처리');
  });

  test('2c. branch (biz): shows CTA button', function () {
    return assertIncludes(container.innerHTML, '무료 상담 받기');
  });

  test('2d. branch (biz): no selector shown', function () {
    return assertIncludes(container.innerHTML, '당신은?') === false;
  });
})();

/* ===== 3. Branch state: young ===== */
(function () {
  localStorage.clear();
  mockSearchString = '?type=young';
  mockHistoryUrl = '';

  var container = createContainer();
  renderBranch(container);

  test('3a. branch (young): shows young heading', function () {
    return assertIncludes(container.innerHTML, '20-30대 맞춤');
  });

  test('3b. branch (young): shows young benefits', function () {
    return assertIncludes(container.innerHTML, '신용점수');
  });

  test('3c. branch (young): shows CTA with merchant form link', function () {
    return assertIncludes(container.innerHTML, 'merchant/form');
  });

  test('3d. branch (young): no selector shown', function () {
    return assertIncludes(container.innerHTML, '당신은?') === false;
  });
})();

/* ===== 4. Click → localStorage set ===== */
(function () {
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';

  var container = createContainer();
  renderBranch(container);

  // Find the biz button and simulate click
  var options = container.querySelectorAll('.branch-option');
  var bizOption = null;
  for (var i = 0; i < options.length; i++) {
    if (options[i].getAttribute('data-segment') === 'biz') {
      bizOption = options[i];
      break;
    }
  }

  if (bizOption && bizOption._eventListeners && bizOption._eventListeners.click) {
    bizOption._eventListeners.click.forEach(function (handler) {
      handler({ preventDefault: function () {} });
    });
  }

  test('4a. click saves segment to localStorage', function () {
    return assertEqual(store.ripplealba_segment, 'biz');
  });

  // Now test young click
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';
  container = createContainer();
  renderBranch(container);

  var youngOption = null;
  options = container.querySelectorAll('.branch-option');
  for (var j = 0; j < options.length; j++) {
    if (options[j].getAttribute('data-segment') === 'young') {
      youngOption = options[j];
      break;
    }
  }

  if (youngOption && youngOption._eventListeners && youngOption._eventListeners.click) {
    youngOption._eventListeners.click.forEach(function (handler) {
      handler({ preventDefault: function () {} });
    });
  }

  test('4b. click young saves "young" to localStorage', function () {
    return assertEqual(store.ripplealba_segment, 'young');
  });
})();

/* ===== 5. Click → URL param updated via history.replaceState ===== */
(function () {
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';

  var container = createContainer();
  renderBranch(container);

  // Click biz button
  var options = container.querySelectorAll('.branch-option');
  var bizOption = null;
  for (var i = 0; i < options.length; i++) {
    if (options[i].getAttribute('data-segment') === 'biz') {
      bizOption = options[i];
      break;
    }
  }

  if (bizOption && bizOption._eventListeners && bizOption._eventListeners.click) {
    bizOption._eventListeners.click.forEach(function (handler) {
      handler({ preventDefault: function () {} });
    });
  }

  test('5a. click biz: URL updated with type=biz', function () {
    return assertIncludes(mockHistoryUrl, 'type=biz');
  });

  // Click young
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';
  container = createContainer();
  renderBranch(container);

  var youngOption = null;
  options = container.querySelectorAll('.branch-option');
  for (var j = 0; j < options.length; j++) {
    if (options[j].getAttribute('data-segment') === 'young') {
      youngOption = options[j];
      break;
    }
  }

  if (youngOption && youngOption._eventListeners && youngOption._eventListeners.click) {
    youngOption._eventListeners.click.forEach(function (handler) {
      handler({ preventDefault: function () {} });
    });
  }

  test('5b. click young: URL updated with type=young', function () {
    return assertIncludes(mockHistoryUrl, 'type=young');
  });
})();

/* ===== 6. Branch state from localStorage (not URL) ===== */
(function () {
  localStorage.clear();
  mockSearchString = '';
  mockHistoryUrl = '';

  // First save 'biz' to localStorage directly
  saveSegment('biz');

  var container = createContainer();
  renderBranch(container);

  test('6. segment from localStorage renders branch content', function () {
    return assertIncludes(container.innerHTML, '법인용 리스');
  });
})();

/* ===== 7. Empty/null container ===== */
(function () {
  localStorage.clear();
  var result;

  // Should not throw
  try {
    renderBranch(null);
    result = true;
  } catch (e) {
    result = false;
  }

  test('7. null container does not throw', function () {
    return result === true;
  });
})();

/* ===== 8. CSS injection ===== */
(function () {
  mockHeadAppendCalls = [];
  global.document.getElementById = function (id) {
    // Return null so injection runs
    return null;
  };

  test('8a. renderBranch function is defined', function () {
    return typeof renderBranch === 'function';
  });

  // Restore
  global.document.getElementById = function () { return null; };
})();

// ===================================================================
// Summary
// ===================================================================
console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
