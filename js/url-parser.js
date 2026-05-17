/**
 * URL 쿼리 파라미터에서 세그먼트 타입(biz / young) 추출 (Sub-AC 1.1)
 *
 * @param {string} [searchString] - 테스트용 선택적 인자. 생략 시 window.location.search 사용
 * @returns {'biz' | 'young' | null}
 */
(function (root) {
  'use strict';

  function getSegmentFromURL(searchString) {
    var qs = searchString !== undefined
      ? new URLSearchParams(searchString)
      : new URLSearchParams(root.location ? root.location.search : '');

    var type = qs.get('type');

    if (type === 'biz' || type === 'young') {
      return type;
    }

    return null;
  }

  // Export
  root.getSegmentFromURL = getSegmentFromURL;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getSegmentFromURL: getSegmentFromURL };
  }

})(typeof window !== 'undefined' ? window : global);
