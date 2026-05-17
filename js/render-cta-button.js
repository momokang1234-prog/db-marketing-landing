/**
 * renderCTAButton(label, onClick) — 주요 CTA 버튼 생성 (Sub-AC 2.2)
 *
 * @param {string} label - 버튼에 표시할 텍스트
 * @param {Function} onClick - 클릭 시 호출할 핸들러
 * @returns {HTMLAnchorElement} cta-btn 클래스가 적용된 <a> 요소
 */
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

// Node.js 테스트를 위한 exports (환경 감지)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { renderCTAButton: renderCTAButton };
}
