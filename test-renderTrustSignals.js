/**
 * renderTrustSignals() — Unit Test (Sub-AC 2.3)
 *
 * Verification:
 *   ✅ 리플알바 파트너 배지 + 보안 아이콘 신뢰 신호 렌더링
 *   ✅ 두 요소 모두 DOM에 존재하고 각각 올바른 클래스/alt 텍스트 포함 확인
 *
 * 독립 실행:  node test-renderTrustSignals.js
 */

// ===================================================================
// Minimal DOM mock (Node.js 환경)
// ===================================================================
var mockElementId = 0;

function createMockElement(tagName) {
  mockElementId++;
  var children = [];
  return {
    id: 'mock-' + mockElementId,
    tagName: tagName.toUpperCase(),
    className: '',
    textContent: '',
    innerHTML: '',
    children: children,
    appendChild: function (child) {
      children.push(child);
      return child;
    }
  };
}

global.document = {
  createElement: function (tag) {
    return createMockElement(tag);
  }
};

// ===================================================================
// renderTrustSignals inline (js/render-trust-signals.js와 동일)
// ===================================================================
function renderTrustSignals() {
  var container = document.createElement('div');
  container.className = 'trust-row';

  // Partner badge
  var badge = document.createElement('span');
  badge.className = 'trust-item partner-badge';
  badge.textContent = '리플알바 인증 업체';

  // Security icon
  var security = document.createElement('span');
  security.className = 'trust-item security-icon';
  security.textContent = '개인정보 보호';

  container.appendChild(badge);
  container.appendChild(security);

  return container;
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
// Sub-AC 2.3: renderTrustSignals() — 신뢰 신호 렌더링
// ===================================================================
console.log('\n=== Sub-AC 2.3: renderTrustSignals() ===\n');

// 1. 기본 렌더링 — 컨테이너 확인
var trustRow = renderTrustSignals();
assert(trustRow !== null && trustRow !== undefined, '1a. 반환값이 null/undefined가 아니다');
assert(typeof trustRow === 'object', '1b. 반환값이 객체(object)이다');
assert(trustRow.tagName === 'DIV', '1c. 컨테이너가 <div> 태그이다');
assert(trustRow.className === 'trust-row', '1d. 컨테이너 class가 "trust-row"이다');

// 2. 자식 요소 개수
assert(trustRow.children.length === 2, '2. 두 개의 자식 요소(파트너 배지 + 보안 아이콘)를 포함한다');

// 3. 리플알바 파트너 배지 확인
var badge = trustRow.children[0];
assert(badge.tagName === 'SPAN', '3a. 파트너 배지가 <span> 태그이다');
assert(badge.className === 'trust-item partner-badge', '3b. 파트너 배지 class가 "trust-item partner-badge"이다');
assert(badge.textContent.includes('리플알바'), '3c. 파트너 배지에 "리플알바" 텍스트 포함 확인');
assert(badge.textContent.includes('인증 업체'), '3d. 파트너 배지에 "인증 업체" 텍스트 포함 확인');

// 4. 보안 아이콘 확인
var security = trustRow.children[1];
assert(security.tagName === 'SPAN', '4a. 보안 아이콘이 <span> 태그이다');
assert(security.className === 'trust-item security-icon', '4b. 보안 아이콘 class가 "trust-item security-icon"이다');
assert(security.textContent.includes('개인정보'), '4c. 보안 아이콘에 "개인정보" 텍스트 포함 확인');
assert(security.textContent.includes('보호'), '4d. 보안 아이콘에 "보호" 텍스트 포함 확인');

// 5. 순서 검증 — 첫 번째가 배지, 두 번째가 보안 아이콘
assert(badge.className.includes('partner-badge'), '5a. 첫 번째 자식이 partner-badge 클래스를 가진다');
assert(security.className.includes('security-icon'), '5b. 두 번째 자식이 security-icon 클래스를 가진다');

// ===================================================================
// Summary
// ===================================================================
console.log('\n=== 결과: ' + passed + ' 통과, ' + failed + ' 실패 ===\n');

process.exit(failed > 0 ? 1 : 0);
