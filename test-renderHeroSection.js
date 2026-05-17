/**
 * HeroSection(containerId) — Unit Test (Sub-AC 2.4)
 *
 * Verification:
 *   ✅ mount 후 container 내 headline/CTA/trust-signals 모두 존재
 *   ✅ CSS position/visibility 확인
 *   ✅ null/empty containerId 방어 처리
 *
 * 독립 실행:  node test-renderHeroSection.js
 */

// ===================================================================
// Enhanced DOM mock (Node.js 환경)
// ===================================================================
var mockCounter = 0;
var mockElements = {};

function MockElement(tagName, className) {
  mockCounter++;
  var self = this;
  this.id = 'mock-' + mockCounter;
  this.tagName = (tagName || 'div').toUpperCase();
  this.className = className || '';
  this.textContent = '';
  this._innerHTML = '';
  this.parentNode = null;
  this.children = [];
  this.childNodes = [];
  this.style = {};
  this._attributes = {};
  this._eventListeners = {};

  Object.defineProperty(this, 'innerHTML', {
    get: function () { return self._innerHTML; },
    set: function (val) {
      self._innerHTML = val;
    }
  });

  this.appendChild = function (child) {
    child.parentNode = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  };

  this.setAttribute = function (name, value) {
    this._attributes[name] = value;
  };

  this.getAttribute = function (name) {
    return this._attributes[name] || null;
  };

  this.addEventListener = function (event, handler) {
    if (!self._eventListeners[event]) {
      self._eventListeners[event] = [];
    }
    self._eventListeners[event].push(handler);
  };

  this.removeEventListener = function () {};

  // Store for getElementById lookup
  if (this.id && this.id !== 'mock-' + mockCounter) {
    mockElements[this.id] = this;
  }

  // Helper to find nested elements
  this._findDeep = function (el, predicate) {
    if (predicate(el)) return el;
    for (var i = 0; i < (el.children || []).length; i++) {
      var found = self._findDeep(el.children[i], predicate);
      if (found) return found;
    }
    return null;
  };
}

function createMockElement(tagName) {
  return new MockElement(tagName);
}

// Global document mock
global.document = {
  createElement: function (tag) {
    return createMockElement(tag);
  },
  getElementById: function (id) {
    return mockElements[id] || null;
  },
  head: createMockElement('head')
};

global.RIPPLEALBA_FORM_URL = 'https://ripplealba.com/merchant/form';

// ===================================================================
// renderHeadline inline (js/render-headline.js와 동일)
// ===================================================================
function renderHeadline(theme, segment) {
  var MERCHANT_FORM_URL = 'https://ripplealba.com/merchant/form';

  var bizHeadline = '법인차량, <span class="highlight">초기자금</span> 부담 없이<br>리스·렌트로 시작하세요';
  var bizLead = '법인이라면 리스·렌트료 전액 비용처리 가능. 초기자금 최소화로 자금 흐름을 개선하세요.';
  var youngHeadline = '첫차도 월 30만원대로,<br><span class="highlight">초기자금</span> 제로로 시작하세요';
  var youngLead = '신용점수 걱정 No. 20-30대 맞춤 리스·렌트 조건으로 부담 없이 차량을 마련하세요.';
  var defaultHeadline = '차량 리스·렌트,<br><span class="highlight">초기자금</span> 부담 확 줄이는 방법';
  var defaultLead = '법인·개인 모두에게 유리한 리스·렌트·할부 조건을 한눈에 비교하고, 내게 맞는 방법을 찾아보세요.';

  var headline, leadText, segParam;
  if (segment === 'biz') {
    headline = bizHeadline;
    leadText = bizLead;
    segParam = 'biz';
  } else if (segment === 'young') {
    headline = youngHeadline;
    leadText = youngLead;
    segParam = 'young';
  } else {
    headline = defaultHeadline;
    leadText = defaultLead;
    segParam = 'all';
  }

  var ctaHref = MERCHANT_FORM_URL + '?utm_source=landing&utm_medium=cta_top&segment=' + segParam;

  return [
    '<div class="headline-content">',
    '<h2 data-theme="' + theme + '">' + headline + '</h2>',
    '<p class="lead-text">' + leadText + '</p>',
    '<a href="' + ctaHref + '" class="cta-primary" target="_blank" rel="noopener">무료 비교 견적 받기 →</a>',
    '<div class="trust-bar">',
    '<span class="trust-item"><span class="icon">🤝</span> 리플알바 공식 파트너</span>',
    '<span class="trust-item"><span class="icon">🔒</span> 개인정보 보안 약속</span>',
    '<span class="trust-item"><span class="icon">⭐</span> 평점 4.8 / 5.0</span>',
    '</div>',
    '</div>'
  ].join('\n');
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
// renderTrustSignals inline (js/render-trust-signals.js와 동일)
// ===================================================================
function renderTrustSignals() {
  var container = document.createElement('div');
  container.className = 'trust-row';

  var badge = document.createElement('span');
  badge.className = 'trust-item partner-badge';
  badge.textContent = '리플알바 인증 업체';

  var security = document.createElement('span');
  security.className = 'trust-item security-icon';
  security.textContent = '개인정보 보호';

  container.appendChild(badge);
  container.appendChild(security);

  return container;
}

// ===================================================================
// HeroSection inline (js/render-hero-section.js와 동일)
// ===================================================================
(function (root) {
  'use strict';

  function injectHeroStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('hero-section-styles')) return;

    var css = document.createElement('style');
    css.id = 'hero-section-styles';
    css.textContent = [
      '/* HeroSection styles (Sub-AC 2.4) */',
      '.hero-section {',
      '  position: relative;',
      '  z-index: 10;',
      '  width: 100%;',
      '  text-align: center;',
      '  padding: 48px 0 40px;',
      '  background: #f8f9fc;',
      '}',
      '.hero-section .hero-inner {',
      '  max-width: 720px;',
      '  margin: 0 auto;',
      '  padding: 0 20px;',
      '}',
      '.hero-section .hero-headline-wrap {',
      '  margin-bottom: 24px;',
      '}',
      '.hero-section .hero-cta-wrap {',
      '  margin-bottom: 20px;',
      '}',
      '.hero-section .hero-trust-wrap {',
      '  margin-top: 8px;',
      '}',
      '@media (min-width: 768px) {',
      '  .hero-section { padding: 64px 0 48px; }',
      '  .hero-section .hero-inner { max-width: 960px; padding: 0 32px; }',
      '}',
      '@media (min-width: 1024px) {',
      '  .hero-section .hero-inner { max-width: 1040px; }',
      '}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function HeroSection(containerId) {
    if (!containerId || typeof containerId !== 'string') return null;

    var container = document.getElementById(containerId);
    if (!container) return null;

    // Build hero section DOM structure
    var heroOuter = document.createElement('div');
    heroOuter.className = 'hero hero-section';

    var heroInner = document.createElement('div');
    heroInner.className = 'hero-inner';

    // 1. Headline wrapper
    var headlineWrap = document.createElement('div');
    headlineWrap.className = 'hero-headline-wrap';
    headlineWrap.id = containerId + '_headline';
    if (typeof renderHeadline === 'function') {
      headlineWrap.innerHTML = renderHeadline('초기자금 최소화', '');
    }
    heroInner.appendChild(headlineWrap);

    // 2. CTA wrapper
    var ctaWrap = document.createElement('div');
    ctaWrap.className = 'hero-cta-wrap';
    ctaWrap.id = containerId + '_cta';
    if (typeof renderCTAButton === 'function') {
      var ctaBtn = renderCTAButton('무료 상담 받기', function (e) {
        e.preventDefault();
        var url = 'https://ripplealba.com/merchant/form?utm_source=landing&utm_medium=hero_cta&segment=all';
        if (typeof window !== 'undefined' && window.location) {
          window.location.href = url;
        }
      });
      ctaWrap.appendChild(ctaBtn);
    }
    heroInner.appendChild(ctaWrap);

    // 3. Trust signals wrapper
    var trustWrap = document.createElement('div');
    trustWrap.className = 'hero-trust-wrap';
    trustWrap.id = containerId + '_trust';
    if (typeof renderTrustSignals === 'function') {
      var trustEl = renderTrustSignals();
      trustWrap.appendChild(trustEl);
    }
    heroInner.appendChild(trustWrap);

    heroOuter.appendChild(heroInner);
    container.appendChild(heroOuter);

    // Inject styles once
    injectHeroStyles();

    return container;
  }

  root.HeroSection = HeroSection;

})(typeof window !== 'undefined' ? window : global);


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

// Helper: deep search for an element by class
function findDescendant(root, className) {
  function search(el) {
    if (el.className && el.className.indexOf(className) !== -1) return el;
    for (var i = 0; i < (el.children || []).length; i++) {
      var found = search(el.children[i]);
      if (found) return found;
    }
    return null;
  }
  return search(root);
}

function countDescendants(root, className) {
  var count = 0;
  function search(el) {
    if (el.className && el.className.indexOf(className) !== -1) count++;
    for (var i = 0; i < (el.children || []).length; i++) {
      search(el.children[i]);
    }
  }
  search(root);
  return count;
}

// ===================================================================
// Sub-AC 2.4: HeroSection(containerId) — 오케스트레이터 테스트
// ===================================================================
console.log('\n=== Sub-AC 2.4: HeroSection(containerId) ===\n');

// ── Setup: create a container in the mock DOM ──
var mockContainer = new MockElement('div');
mockContainer.id = 'heroContainer';
mockElements['heroContainer'] = mockContainer;

// ── 1. 방어 처리 ──
console.log('--- 1. 방어 처리 ---');

assert(HeroSection(null) === null, '1a. containerId=null → null 반환');
assert(HeroSection(undefined) === null, '1b. containerId=undefined → null 반환');
assert(HeroSection('') === null, '1c. containerId=빈 문자열 → null 반환');
assert(HeroSection('nonexistent-id') === null, '1d. 존재하지 않는 ID → null 반환');

// ── 2. 정상 마운트 ──
console.log('\n--- 2. 정상 마운트 ---');

var result = HeroSection('heroContainer');
assert(result !== null, '2a. HeroSection("heroContainer")가 null이 아니다');
assert(result === mockContainer, '2b. 반환값이 전달한 container와 동일한 참조이다');

// ── 3. 컨테이너 내 hero-section 구조 확인 ──
console.log('\n--- 3. hero-section 구조 ---');

assert(mockContainer.children.length > 0, '3a. container에 자식 요소가 존재한다');

var heroSection = findDescendant(mockContainer, 'hero-section');
assert(heroSection !== null, '3b. .hero-section 요소가 container 내에 존재한다');
assert(heroSection.className.indexOf('hero') !== -1, '3c. hero 클래스가 적용되어 있다');
assert(heroSection.className.indexOf('hero-section') !== -1, '3d. hero-section 클래스가 적용되어 있다');

var heroInner = findDescendant(mockContainer, 'hero-inner');
assert(heroInner !== null, '3e. .hero-inner 요소가 container 내에 존재한다');

// ── 4. headline 존재 확인 ──
console.log('\n--- 4. headline 존재 확인 ---');

var headlineWrap = document.getElementById('heroContainer_headline');
assert(headlineWrap !== null, '4a. 헤드라인 래퍼 요소(heroContainer_headline)가 존재한다');
assert(headlineWrap.className === 'hero-headline-wrap', '4b. 헤드라인 래퍼 class가 "hero-headline-wrap"이다');
assert(typeof headlineWrap.innerHTML === 'string', '4c. 헤드라인 래퍼의 innerHTML이 문자열이다');
assert(headlineWrap.innerHTML.length > 0, '4d. 헤드라인 HTML이 비어 있지 않다');
assert(headlineWrap.innerHTML.indexOf('headline-content') !== -1, '4e. 헤드라인 HTML에 "headline-content" 클래스가 포함된다');
assert(headlineWrap.innerHTML.indexOf('초기자금') !== -1, '4f. 헤드라인에 "초기자금" 키워드가 포함된다');

// ── 5. CTA 버튼 존재 확인 ──
console.log('\n--- 5. CTA 버튼 존재 확인 ---');

var ctaWrap = document.getElementById('heroContainer_cta');
assert(ctaWrap !== null, '5a. CTA 래퍼 요소(heroContainer_cta)가 존재한다');
assert(ctaWrap.className === 'hero-cta-wrap', '5b. CTA 래퍼 class가 "hero-cta-wrap"이다');
assert(ctaWrap.children.length > 0, '5c. CTA 래퍼에 자식 요소(CTA 버튼)가 존재한다');

var ctaBtn = ctaWrap.children[0];
assert(ctaBtn !== null, '5d. CTA 버튼 요소가 존재한다');
assert(ctaBtn.tagName === 'A', '5e. CTA 버튼이 <a> 태그이다');
assert(ctaBtn.className === 'cta-btn', '5f. CTA 버튼의 class가 "cta-btn"이다');
assert(ctaBtn.textContent === '무료 상담 받기', '5g. CTA 버튼의 텍스트가 "무료 상담 받기"이다');

// ── 6. trust-signals 존재 확인 ──
console.log('\n--- 6. trust-signals 존재 확인 ---');

var trustWrap = document.getElementById('heroContainer_trust');
assert(trustWrap !== null, '6a. trust-signals 래퍼 요소(heroContainer_trust)가 존재한다');
assert(trustWrap.className === 'hero-trust-wrap', '6b. trust-signals 래퍼 class가 "hero-trust-wrap"이다');
assert(trustWrap.children.length > 0, '6c. trust-signals 래퍼에 자식 요소가 존재한다');

var trustRow = trustWrap.children[0];
assert(trustRow !== null, '6d. trust-row 요소가 존재한다');
assert(trustRow.className === 'trust-row', '6e. trust-row의 class가 "trust-row"이다');
assert(trustRow.children.length >= 2, '6f. trust-row에 최소 2개의 자식(파트너 배지 + 보안 아이콘)이 존재한다');
assert(trustRow.children[0].textContent.indexOf('리플알바') !== -1, '6g. 신뢰 신호에 "리플알바" 텍스트가 포함된다');
assert(trustRow.children[1].textContent.indexOf('개인정보') !== -1, '6h. 신뢰 신호에 "개인정보 보호" 텍스트가 포함된다');

// ── 7. CSS position/visibility 확인 ──
console.log('\n--- 7. CSS position/visibility ---');

var cssStyle = document.getElementById('hero-section-styles');
assert(cssStyle !== null, '7a. hero-section 스타일 요소가 <head>에 주입되었다');
assert(cssStyle.tagName === 'STYLE', '7b. 스타일 요소가 <style> 태그이다');

var cssContent = cssStyle.textContent || '';
assert(cssContent.indexOf('position: relative') !== -1, '7c. CSS에 position: relative가 정의되어 있다');
assert(cssContent.indexOf('z-index: 10') !== -1, '7d. CSS에 z-index: 10이 정의되어 있다');
assert(cssContent.indexOf('width: 100%') !== -1, '7e. CSS에 width: 100%가 정의되어 있다');
assert(cssContent.indexOf('text-align: center') !== -1, '7f. CSS에 text-align: center가 정의되어 있다');

// Verify that hero-section element would get these styles via its class
assert(heroSection.className.indexOf('hero-section') !== -1,
  '7g. hero-section 요소가 hero-section 클래스를 가지고 있어 CSS가 연결된다');

// ── 8. CSS (스타일 시트)가 한 번만 주입되었는지 확인 ──
console.log('\n--- 8. 스타일 중복 주입 방지 ---');

var styleEl = document.getElementById('hero-section-styles');
assert(styleEl !== null, '8a. 스타일 요소가 존재한다');

// Mount again and verify it doesn't create a duplicate
var mockContainer2 = new MockElement('div');
mockContainer2.id = 'heroContainer2';
mockElements['heroContainer2'] = mockContainer2;

var result2 = HeroSection('heroContainer2');
assert(result2 !== null, '8b. 두 번째 마운트도 정상 작동한다');

// Should still be the same single style element reference
assert(document.getElementById('hero-section-styles') === styleEl,
  '8c. 두 번째 마운트 후에도 스타일 요소가 중복 생성되지 않는다');

// ── 9. hero-section만 한 번 생성 (중첩 방지) ──
console.log('\n--- 9. hero-section 중첩 방지 ---');

var heroCount = countDescendants(mockContainer, 'hero-section');
assert(heroCount === 1, '9a. 첫 번째 컨테이너에 hero-section이 정확히 1개 존재한다');

var heroCount2 = countDescendants(mockContainer2, 'hero-section');
assert(heroCount2 === 1, '9b. 두 번째 컨테이너에 hero-section이 정확히 1개 존재한다');

// ── 10. 구성 요소 순서: headline → CTA → trust-signals ──
console.log('\n--- 10. 구성 요소 순서 확인 ---');

var heroInnerEl = findDescendant(mockContainer, 'hero-inner');
assert(heroInnerEl !== null, '10a. hero-inner 요소가 존재한다');
assert(heroInnerEl.children.length === 3, '10b. hero-inner에 정확히 3개의 자식(headline + CTA + trust)이 존재한다');
assert(heroInnerEl.children[0].className === 'hero-headline-wrap', '10c. 첫 번째가 headline-wrap이다');
assert(heroInnerEl.children[1].className === 'hero-cta-wrap', '10d. 두 번째가 cta-wrap이다');
assert(heroInnerEl.children[2].className === 'hero-trust-wrap', '10e. 세 번째가 trust-wrap이다');

// ===================================================================
// Summary
// ===================================================================
console.log('\n=== 결과: ' + passed + ' 통과, ' + failed + ' 실패 ===\n');

process.exit(failed > 0 ? 1 : 0);
