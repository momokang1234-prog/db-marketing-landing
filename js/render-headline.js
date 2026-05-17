/**
 * renderHeadline(theme, segment) — 세그먼트별 헤드라인 렌더링 (Sub-AC 2.1)
 *
 * @param {string} theme - 콘텐츠 테마 (예: '초기자금 최소화')
 * @param {string} [segment=''] - 세그먼트 식별자 ('biz', 'young', 또는 빈 문자열)
 * @returns {string} headline-content HTML 문자열
 */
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

// Node.js 테스트를 위한 exports (환경 감지)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { renderHeadline: renderHeadline };
}
