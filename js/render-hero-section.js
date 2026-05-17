/**
 * HeroSection(containerId) — 헤드라인 + CTA + 신뢰 신호 통합 오케스트레이터 (Sub-AC 2.4)
 *
 * 위 세 컴포넌트(renderHeadline, renderCTAButton, renderTrustSignals)를
 * 조합해 viewport 상단에 배치. 초기자금 최소화 콘텐츠 기조 유지.
 *
 * @param {string} containerId - 마운트할 대상 DOM 요소의 ID
 * @returns {HTMLElement|null} 마운트가 완료된 container 요소, 실패 시 null
 *
 * Dependencies (must be loaded first):
 *   js/render-headline.js       — renderHeadline(theme, segment)
 *   js/render-cta-button.js     — renderCTAButton(label, onClick)
 *   js/render-trust-signals.js  — renderTrustSignals()
 */
(function (root) {
  'use strict';

  // ===================================================================
  // CSS — injected once
  // ===================================================================
  (function injectHeroStyles() {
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
  })();

  // ===================================================================
  // HeroSection orchestrator
  // ===================================================================

  /**
   * HeroSection(containerId)
   *
   * Orchestrates three components into a viewport-top hero section:
   *   1. renderHeadline()   → headline HTML (innerHTML)
   *   2. renderCTAButton()  → CTA <a> element (appendChild)
   *   3. renderTrustSignals() → trust-row <div> element (appendChild)
   *
   * @param {string} containerId - DOM element ID to mount into
   * @returns {HTMLElement|null} container element or null on failure
   */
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

  // ===================================================================
  // Export
  // ===================================================================
  root.HeroSection = HeroSection;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HeroSection: HeroSection };
  }

})(typeof window !== 'undefined' ? window : global);
