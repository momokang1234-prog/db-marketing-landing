/**
 * renderBranch(containerEl) — Branching UI renderer + event binding (Sub-AC 1.3)
 *
 * State machine:
 *   No segment chosen         → renders '당신은?' selector (two buttons)
 *   Segment known (biz/young) → renders branch-specific content
 *
 * Click handlers:
 *   saveSegment() → localStorage
 *   history.replaceState() → URL param
 *   renderBranch() → re-render
 *
 * Dependencies (must be loaded first):
 *   js/storage.js      — saveSegment, getSavedSegment
 *   js/url-parser.js   — getSegmentFromURL
 */
(function (root) {
  'use strict';

  var RIPPLEALBA_FORM_URL = 'https://ripplealba.com/merchant/form';

  /**
   * Get current segment choice from URL param or localStorage.
   * Priority: URL param > localStorage > null
   */
  function getCurrentSegment() {
    var fromURL = (typeof getSegmentFromURL === 'function')
      ? getSegmentFromURL()
      : null;
    if (fromURL) return fromURL;

    var fromStorage = (typeof getSavedSegment === 'function')
      ? getSavedSegment()
      : null;
    return fromStorage || null;
  }

  /**
   * Build CTA URL with segment tracking for a given zone.
   */
  function buildCtaUrl(seg, zone) {
    var url = new URL(RIPPLEALBA_FORM_URL);
    url.searchParams.set('utm_source', 'landing');
    url.searchParams.set('utm_medium', 'organic');
    url.searchParams.set('utm_campaign', 'lead_gen');
    url.searchParams.set('utm_content', zone);
    url.searchParams.set('segment', seg);
    return url.toString();
  }

  // ===================================================================
  // Biz branch content
  // ===================================================================
  function renderBizBranch() {
    var ctaUrl = buildCtaUrl('biz', 'branch_biz');
    return [
      '<div class="branch-content biz-branch">',
      '  <h2 class="branch-heading">법인용 리스·렌트·할부 비교</h2>',
      '  <p class="branch-desc">초기자금 부담 없이 법인 차량을 도입하세요. 리스·렌트·할부의 세무 차이를 확인하고 유리한 조건을 찾아보세요.</p>',
      '  <ul class="branch-benefits">',
      '    <li>✔ 리스·렌트료 전액 비용 처리 가능</li>',
      '    <li>✔ 부가세 환급 &middot; 감가상각 혜택</li>',
      '    <li>✔ 보증금 최소화로 자금 흐름 개선</li>',
      '  </ul>',
      '  <div class="cta-wrap">',
      '    <a class="cta-btn" href="' + ctaUrl + '">무료 상담 받기<span class="cta-sub">✔ 3분 입력 &middot; 부담 없는 조건</span></a>',
      '  </div>',
      '  <p class="branch-meta">법인 명의 차량 리스·렌트 조건, 전문가가 비교해드립니다</p>',
      '</div>'
    ].join('\n');
  }

  // ===================================================================
  // Young branch content
  // ===================================================================
  function renderYoungBranch() {
    var ctaUrl = buildCtaUrl('young', 'branch_young');
    return [
      '<div class="branch-content young-branch">',
      '  <h2 class="branch-heading">20-30대 맞춤 리스·렌트 조건</h2>',
      '  <p class="branch-desc">신용점수 걱정 없이 내 예산에 맞는 차량을 찾아보세요. 초기자금 제로로 시작할 수 있습니다.</p>',
      '  <ul class="branch-benefits">',
      '    <li>✔ 신용점수 구간별 예상 승인 조건</li>',
      '    <li>✔ 보증금 0원 프로그램 안내</li>',
      '    <li>✔ 월 납입금 최소화 전략</li>',
      '  </ul>',
      '  <div class="cta-wrap">',
      '    <a class="cta-btn" href="' + ctaUrl + '">무료 상담 받기<span class="cta-sub">✔ 24시간 이내 전문가 매칭</span></a>',
      '  </div>',
      '  <p class="branch-meta">개인 리스·렌트 조건, 20-30대 맞춤으로 안내해드립니다</p>',
      '</div>'
    ].join('\n');
  }

  // ===================================================================
  // Selector — shown when no segment is chosen
  // ===================================================================
  function renderSelectorHTML() {
    return [
      '<div class="branch-selector">',
      '  <p class="branch-prompt">당신은?</p>',
      '  <p class="branch-prompt-desc">맞춤 조건을 확인하려면 선택하세요</p>',
      '  <div class="branch-options">',
      '    <button class="segment-btn branch-option" data-segment="biz">',
      '      <span class="seg-icon">🏢</span>',
      '      <span class="seg-label">자영업자 · 법인</span>',
      '    </button>',
      '    <button class="segment-btn branch-option" data-segment="young">',
      '      <span class="seg-icon">🧑‍💼</span>',
      '      <span class="seg-label">20-30대 · 개인</span>',
      '    </button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  /**
   * Handle segment selection: persist, update URL, re-render.
   */
  function handleSelect(seg, containerEl) {
    // Save to LocalStorage
    if (typeof saveSegment === 'function') {
      saveSegment(seg);
    }

    // Update URL via history.replaceState
    if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
      var url = new URL(window.location);
      url.searchParams.set('type', seg);
      window.history.replaceState(null, '', url.toString());
    }

    // Re-render
    renderBranch(containerEl);
  }

  /**
   * Render the '당신은?' selector into the container.
   */
  function renderSelector(containerEl) {
    containerEl.innerHTML = renderSelectorHTML();

    // Bind click handlers
    var options = containerEl.querySelectorAll('.branch-option');
    Array.prototype.forEach.call(options, function (btn) {
      btn.addEventListener('click', function () {
        var seg = btn.getAttribute('data-segment');
        handleSelect(seg, containerEl);
      });
    });
  }

  /**
   * Render branch-specific content for a known segment.
   */
  function renderBranchContent(containerEl, seg) {
    var html = seg === 'biz' ? renderBizBranch() : renderYoungBranch();
    containerEl.innerHTML = html;
  }

  // ===================================================================
  // Main entry point
  // ===================================================================

  /**
   * renderBranch(containerEl)
   *
   * Main branching UI renderer. Determines state (selector vs content)
   * and renders into the given container element.
   *
   * @param {HTMLElement} containerEl - DOM element to render into
   */
  function renderBranch(containerEl) {
    if (!containerEl) return;

    var seg = getCurrentSegment();

    if (seg === 'biz' || seg === 'young') {
      renderBranchContent(containerEl, seg);
    } else {
      renderSelector(containerEl);
    }
  }

  // ===================================================================
  // CSS — injected once
  // ===================================================================
  (function injectBranchStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('render-branch-styles')) return;

    var css = document.createElement('style');
    css.id = 'render-branch-styles';
    css.textContent = [
      '/* Branching UI styles (Sub-AC 1.3) */',
      '.branch-selector { text-align: center; padding: 40px 0 20px; }',
      '.branch-prompt { font-size: 1.6rem; font-weight: 700; color: #0f0f23; margin-bottom: 6px; }',
      '.branch-prompt-desc { font-size: 0.95rem; color: #6b7280; margin-bottom: 24px; }',
      '.branch-options { display: flex; gap: 16px; max-width: 480px; margin: 0 auto; }',
      '.branch-option { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 24px 16px; border: 2px solid #e0e5f0; border-radius: 16px; background: #fff; cursor: pointer; transition: all 0.25s ease; font-size: 1rem; }',
      '.branch-option:hover { border-color: #5865F2; background: #f5f7fb; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(88,101,242,0.15); }',
      '.branch-option .seg-icon { font-size: 2rem; }',
      '.branch-option .seg-label { font-size: 0.95rem; font-weight: 600; color: #1a1a2e; }',
      '',
      '/* Branch content styles */',
      '.branch-content { padding: 24px 0; }',
      '.branch-heading { font-size: 1.4rem; font-weight: 700; color: #0f0f23; margin-bottom: 12px; }',
      '.branch-desc { font-size: 0.95rem; color: #5a6378; line-height: 1.6; margin-bottom: 20px; }',
      '.branch-benefits { list-style: none; padding: 0; margin-bottom: 24px; }',
      '.branch-benefits li { padding: 8px 0; font-size: 0.92rem; color: #4a5268; border-bottom: 1px solid #f0f2f6; }',
      '.branch-benefits li:last-child { border-bottom: none; }',
      '.branch-meta { text-align: center; font-size: 0.82rem; color: #9ca3af; margin-top: 16px; font-style: italic; }',
      '',
      '@media (min-width: 768px) {',
      '  .branch-options { max-width: 560px; }',
      '  .branch-prompt { font-size: 1.8rem; }',
      '  .branch-content { padding: 32px 0; }',
      '  .branch-heading { font-size: 1.6rem; }',
      '}'
    ].join('\n');
    document.head.appendChild(css);
  })();

  // ===================================================================
  // Export
  // ===================================================================
  root.renderBranch = renderBranch;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { renderBranch: renderBranch };
  }

})(typeof window !== 'undefined' ? window : global);
