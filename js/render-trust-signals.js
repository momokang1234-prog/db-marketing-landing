/**
 * renderTrustSignals() — 리플알바 파트너 배지 + 보안 아이콘 신뢰 신호 렌더링 (Sub-AC 2.3)
 *
 * @returns {HTMLDivElement} trust-row 클래스 컨테이너 내 두 개의 trust-item 요소
 */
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

// Node.js 테스트를 위한 exports (환경 감지)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { renderTrustSignals: renderTrustSignals };
}
