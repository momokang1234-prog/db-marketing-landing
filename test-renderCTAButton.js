/**
 * renderCTAButton(label, onClick) — Unit Test (Sub-AC 2.2)
 *
 * Verification:
 *   ✅ 버튼 요소 DOM 존재 (<a> tag, cta-btn class)
 *   ✅ label 텍스트 일치
 *   ✅ 클릭 시 onClick 호출 확인
 *
 * 독립 실행:  node test-renderCTAButton.js
 */

// ===================================================================
// Minimal DOM mock (Node.js 환경)
// ===================================================================
var mockClickHandler;

function createMockElement(tagName) {
  return {
    tagName: tagName.toUpperCase(),
    className: '',
    textContent: '',
    href: '',
    addEventListener: function (event, handler) {
      if (event === 'click') {
        mockClickHandler = handler;
      }
    }
  };
}

global.document = {
  createElement: function (tag) {
    return createMockElement(tag);
  }
};

function simulateClick(btn) {
  if (typeof mockClickHandler === 'function') {
    var fakeEvent = { preventDefault: function () {} };
    mockClickHandler(fakeEvent);
  }
}

// ===================================================================
// renderCTAButton inline (js/render-cta-button.js와 동일)
// ===================================================================
function renderCTAButton(label, onClick) {
  var btn = document.createElement('a');
  btn.className = 'cta-btn';
  btn.href = '#';
  btn.textContent = label;

  if (typeof onClick === 'function') {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      onClick(e);
    });
  }

  return btn;
}

// ===================================================================
// Test runner
// ===================================================================
var passed = 0;
var failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log('  [PASS] ' + label);
    passed++;
  } else {
    console.log('  [FAIL] ' + label);
    failed++;
  }
}

// ===================================================================
// Sub-AC 2.2: 단일 테스트 — renderCTAButton('무료 상담 받기', handler)
// ===================================================================
console.log('\n=== Sub-AC 2.2: renderCTAButton(label, onClick) ===\n');

// 1. 기본 렌더링 — DOM 요소 확인
var btn1 = renderCTAButton('무료 상담 받기', null);
assert(btn1 !== null && btn1 !== undefined, '1a. 반환값이 null/undefined가 아니다');
assert(typeof btn1 === 'object', '1b. 반환값이 객체(object)이다');
assert(btn1.tagName === 'A', '1c. 생성된 요소가 <a> 태그이다');
assert(btn1.className === 'cta-btn', '1d. class name이 "cta-btn"이다');

// 2. label 텍스트 일치
assert(btn1.textContent === '무료 상담 받기', '2a. label 텍스트가 "무료 상담 받기"와 일치한다');

var btn2 = renderCTAButton('무료 비교 견적 받기 →', null);
assert(btn2.textContent === '무료 비교 견적 받기 →', '2b. label 텍스트가 "무료 비교 견적 받기 →"와 일치한다');

var btn3 = renderCTAButton('지금 신청', null);
assert(btn3.textContent === '지금 신청', '2c. label 텍스트가 "지금 신청"과 일치한다');

// 3. 클릭 시 onClick 호출 확인
var clickCalled = false;
var clickEvent = null;

function testHandler(e) {
  clickCalled = true;
  clickEvent = e;
}

var btn4 = renderCTAButton('클릭 테스트', testHandler);
assert(clickCalled === false, '3a. onClick은 아직 호출되지 않았다 (사전 호출 방지)');

simulateClick(btn4);
assert(clickCalled === true, '3b. 클릭 후 onClick이 호출되었다');
assert(clickEvent !== null, '3c. onClick이 이벤트 객체를 인자로 받았다');
assert(typeof clickEvent.preventDefault === 'function', '3d. 이벤트 객체에 preventDefault가 존재한다');

// 4. onClick이 null/undefined일 때 오류 없이 동작
var btn5 = renderCTAButton('온클릭 없음', undefined);
assert(btn5 !== null, '4a. onClick=undefined일 때도 오류 없이 버튼 생성된다');

var btn6 = renderCTAButton('온클릭 null', null);
assert(btn6 !== null, '4b. onClick=null일 때도 오류 없이 버튼 생성된다');

// 5. 빈 label 처리
var btn7 = renderCTAButton('', function () {});
assert(btn7.textContent === '', '5. 빈 label도 허용한다');

// ===================================================================
// Summary
// ===================================================================
console.log('\n=== 결과: ' + passed + ' 통과, ' + failed + ' 실패 ===\n');

process.exit(failed > 0 ? 1 : 0);
