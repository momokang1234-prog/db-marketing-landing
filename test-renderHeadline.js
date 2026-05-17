/**
 * renderHeadline('초기자금 최소화') — Unit Test (Sub-AC 2.1)
 *
 * Verification:
 *   ✅ HTML string output (not null/undefined, contains valid markup)
 *   ✅ '초기자금' keyword 포함 여부
 *
 * 독립 실행:  node test-renderHeadline.js
 */

// ===================================================================
// renderHeadline extracted from index.html for isolated test
// ===================================================================
const MERCHANT_FORM_URL = 'https://ripplealba.com/merchant/form';

function renderHeadline(theme, segment) {
  const bizHeadline = `법인차량, <span class="highlight">초기자금</span> 부담 없이<br>리스·렌트로 시작하세요`;
  const bizLead = `법인이라면 리스·렌트료 전액 비용처리 가능. 초기자금 최소화로 자금 흐름을 개선하세요.`;
  const youngHeadline = `첫차도 월 30만원대로,<br><span class="highlight">초기자금</span> 제로로 시작하세요`;
  const youngLead = `신용점수 걱정 No. 20-30대 맞춤 리스·렌트 조건으로 부담 없이 차량을 마련하세요.`;
  const defaultHeadline = `차량 리스·렌트,<br><span class="highlight">초기자금</span> 부담 확 줄이는 방법`;
  const defaultLead = `법인·개인 모두에게 유리한 리스·렌트·할부 조건을 한눈에 비교하고, 내게 맞는 방법을 찾아보세요.`;

  let headline, leadText;
  if (segment === 'biz') {
    headline = bizHeadline;
    leadText = bizLead;
  } else if (segment === 'young') {
    headline = youngHeadline;
    leadText = youngLead;
  } else {
    headline = defaultHeadline;
    leadText = defaultLead;
  }

  const ctaHref = `${MERCHANT_FORM_URL}?utm_source=landing&utm_medium=cta_top&segment=${segment || 'all'}`;

  return [
    '<div class="headline-content">',
    `<h2 data-theme="${theme}">${headline}</h2>`,
    `<p class="lead-text">${leadText}</p>`,
    `<a href="${ctaHref}" class="cta-primary" target="_blank" rel="noopener">무료 비교 견적 받기 →</a>`,
    '<div class="trust-bar">',
    '<span class="trust-item"><span class="icon">🤝</span> 리플알바 공식 파트너</span>',
    '<span class="trust-item"><span class="icon">🔒</span> 개인정보 보안 약속</span>',
    '<span class="trust-item"><span class="icon">⭐</span> 평점 4.8 / 5.0</span>',
    '</div>',
    '</div>'
  ].join('\n');
}

// ===================================================================
// Test runner
// ===================================================================
let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.log(`  ❌ ${label}`);
    failed++;
  }
}

// Sub-AC 2.1: 단일 테스트 — renderHeadline('초기자금 최소화')
console.log('\n=== Sub-AC 2.1: renderHeadline(\'초기자금 최소화\') ===\n');

// 1. 빈 세그먼트(default)로 호출
const resultDefault = renderHeadline('초기자금 최소화', '');
assert(typeof resultDefault === 'string', '1a. 반환값이 문자열이다');
assert(resultDefault.length > 0, '1b. 빈 문자열이 아니다');
assert(resultDefault.includes('초기자금'), '1c. "초기자금" 키워드를 포함한다');
assert(resultDefault.startsWith('<div class="headline-content">'), '1d. 올바른 HTML div로 시작한다');
assert(resultDefault.includes('merchant/form'), '1e. CTA 링크에 merchant form URL이 포함된다');
assert(resultDefault.includes('theme="초기자금 최소화"'), '1f. data-theme에 theme 값이 포함된다');

// 2. biz 세그먼트로 호출
const resultBiz = renderHeadline('초기자금 최소화', 'biz');
assert(resultBiz.includes('법인차량'), '2a. biz: "법인차량" 키워드를 포함한다');
assert(resultBiz.includes('초기자금'), '2b. biz: "초기자금" 키워드를 포함한다');
assert(resultBiz.includes('segment=biz'), '2c. biz: URL parameter에 segment=biz가 포함된다');

// 3. young 세그먼트로 호출
const resultYoung = renderHeadline('초기자금 최소화', 'young');
assert(resultYoung.includes('30만원대'), '3a. young: "30만원대" 키워드를 포함한다');
assert(resultYoung.includes('초기자금'), '3b. young: "초기자금" 키워드를 포함한다');
assert(resultYoung.includes('segment=young'), '3c. young: URL parameter에 segment=young이 포함된다');

// 4. trust bar 포함 여부
assert(resultDefault.includes('리플알바 공식 파트너'), '4a. 신뢰 신호: 리플알바 파트너 배지');
assert(resultDefault.includes('개인정보 보안'), '4b. 신뢰 신호: 보안 아이콘');
assert(resultDefault.includes('평점'), '4c. 신뢰 신호: 평점 표시');

// 5. HTML 구조 검증
const openTags = (resultDefault.match(/<div/g) || []).length;
const closeDivs = (resultDefault.match(/<\/div>/g) || []).length;
assert(openTags === closeDivs, '5. HTML 태그 균형: div 열림/닫힘 일치');

console.log(`\n=== 결과: ${passed} 통과, ${failed} 실패 ===\n`);

// Exit code
process.exit(failed > 0 ? 1 : 0);
