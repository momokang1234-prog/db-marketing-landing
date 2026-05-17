/**
 * URL 추적 파라미터 생성 모듈 (Sub-AC 6.1)
 *
 * Threads 게시글 URL에 UTM 파라미터 + 채널/키워드 추적 파라미터를 추가.
 *
 * @param {string} baseUrl      - 랜딩페이지 기본 URL (예: https://ripplealba.com/compare)
 * @param {Object} options      - 추적 파라미터 옵션
 * @param {string} options.postId     - 게시글/콘텐츠 식별자 (→ utm_content)
 * @param {string} [options.source='threads']  - 유입 소스 (→ utm_source)
 * @param {string} [options.medium='social']   - 유입 매체 (→ utm_medium)
 * @param {string} [options.campaign]          - 캠페인 이름 (→ utm_campaign)
 * @param {string} [options.keyword]           - 키워드 식별자 (→ keyword 파라미터)
 * @returns {string} 추적 파라미터가 포함된 전체 URL
 *
 * 사용 예:
 *   buildThreadsURL('https://ripplealba.com/compare', {
 *     postId: 'thread-1',
 *     campaign: 'lease-rental-compare',
 *     keyword: 'lease-rental-compare'
 *   })
 *   // → https://ripplealba.com/compare?utm_source=threads&utm_medium=social&utm_campaign=lease-rental-compare&utm_content=thread-1&channel=threads&keyword=lease-rental-compare
 */
(function (root) {
  'use strict';

  /**
   * URL에 query string을 안전하게 추가.
   * 기존 query가 있으면 &로 연결, 없으면 ?로 시작.
   */
  function appendQuery(url, qs) {
    if (!qs) return url;
    var separator = url.indexOf('?') === -1 ? '?' : '&';
    return url + separator + qs;
  }

  /**
   * 주어진 객체를 URL query string으로 변환.
   * null/undefined/빈 문자열 값은 건너뛴다.
   */
  function toQueryString(params) {
    var parts = [];
    var key;
    for (key in params) {
      if (params.hasOwnProperty(key) && params[key] != null && params[key] !== '') {
        parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
      }
    }
    return parts.join('&');
  }

  /**
   * Threads 트래픽 추적 URL 생성.
   *
   * @param {string} baseUrl     - 기본 랜딩페이지 URL
   * @param {Object} options     - 아래 속성을 가진 객체
   * @param {string} options.postId      - 게시글/콘텐츠 ID (utm_content)
   * @param {string} [options.source='threads'] - utm_source
   * @param {string} [options.medium='social']  - utm_medium
   * @param {string} [options.campaign]         - utm_campaign
   * @param {string} [options.keyword]          - keyword 파라미터
   * @returns {string} 완성된 URL
   */
  function buildThreadsURL(baseUrl, options) {
    if (!baseUrl || typeof baseUrl !== 'string') {
      return '';
    }

    options = options || {};
    var source  = options.source  || 'threads';

    // UTM 파라미터
    var utmParams = {
      utm_source:   source,
      utm_medium:   options.medium   || 'social',
      utm_campaign: options.campaign || '',
      utm_content:  options.postId   || ''
    };

    // 채널/키워드 추적 파라미터
    var channelParams = {
      channel: source,
      keyword: options.keyword || ''
    };

    var utmQS = toQueryString(utmParams);
    var channelQS = toQueryString(channelParams);

    // UTM 먼저, 그 다음 채널/키워드 순서
    var fullQS = utmQS;
    if (channelQS) {
      fullQS += '&' + channelQS;
    }

    return appendQuery(baseUrl, fullQS);
  }

  // Export
  root.buildThreadsURL = buildThreadsURL;

  // Node.js 테스트 지원
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { buildThreadsURL: buildThreadsURL };
  }

})(typeof window !== 'undefined' ? window : global);
