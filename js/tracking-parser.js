/**
 * 추적 파라미터 추출 및 검증 모듈 (Sub-AC 2)
 *
 * 수신 HTTP 요청의 쿼리스트링에서 tracking 파라미터(UTM + channel + keyword + type)를
 * 파싱하고 검증. buildThreadsURL()로 생성된 URL의 역방향 파서.
 *
 * @example
 *   parseTrackingParams('https://ripplealba.com/compare?utm_source=threads&channel=threads&keyword=compare&type=biz')
 *   // → {
 *   //     valid: true,
 *   //     params: { utm_source: 'threads', utm_medium: '', ..., channel: 'threads', keyword: 'compare', type: 'biz' },
 *   //     errors: [],
 *   //     warnings: []
 *   //   }
 */
(function (root) {
  'use strict';

  /* ===================================================================
   * 알려진 추적 파라미터 목록
   * =================================================================== */
  var KNOWN_TRACKING_PARAMS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'channel',
    'keyword',
    'type'
  ];

  /* 유효한 세그먼트 type 값 */
  var VALID_TYPES = { biz: true, young: true };

  /* 최대 길이 제한 (비정상 값 탐지) */
  var MAX_CHANNEL_LENGTH = 50;
  var MAX_UTM_SOURCE_LENGTH = 100;
  var MAX_UTM_CAMPAIGN_LENGTH = 200;

  /* ===================================================================
   * 내부 헬퍼
   * =================================================================== */

  /**
   * 입력(source)을 URLSearchParams 객체로 변환.
   *
   * @param {string|Object} [source] - URL 문자열, query string, 또는 Location 객체
   * @returns {URLSearchParams}
   */
  function toSearchParams(source) {
    // source 생략 — 브라우저 window.location.search fallback
    if (source == null) {
      if (typeof window !== 'undefined' && window.location) {
        return new URLSearchParams(window.location.search);
      }
      return new URLSearchParams('');
    }

    if (typeof source === 'string') {
      // 전체 URL (http/https) — URL 생성자로 query string 추출
      if (/^https?:\/\//i.test(source) || source.indexOf('?') > 0) {
        try {
          return new URLSearchParams(new URL(source, 'https://ripplealba.com').search);
        } catch (_) {
          // URL 파싱 실패 시 ? 이후를 query string으로 간주
          var qIdx = source.indexOf('?');
          return new URLSearchParams(qIdx !== -1 ? source.slice(qIdx + 1) : source);
        }
      }
      // query string 그대로 (ex: '?type=biz&utm_source=threads')
      return new URLSearchParams(source.replace(/^\?/, ''));
    }

    // Location / URL 객체
    if (typeof source === 'object') {
      if (source.search !== undefined) {
        return new URLSearchParams(source.search.toString());
      }
      if (source.href !== undefined) {
        try {
          return new URLSearchParams(new URL(source.href).search);
        } catch (_) {
          return new URLSearchParams('');
        }
      }
    }

    return new URLSearchParams('');
  }

  /**
   * 문자열이 null/undefined/빈 문자열인지 확인.
   */
  function isEmpty(val) {
    return val == null || val === '';
  }

  /* ===================================================================
   * 검증 규칙
   * =================================================================== */

  /**
   * @param {Object} params  - 추출된 tracking params
   * @param {string[]} outErrors   - 누적할 오류 배열
   * @param {string[]} outWarnings - 누적할 경고 배열
   */
  function validateParams(params, outErrors, outWarnings) {
    // --- 오류 (errors) ---

    // type: biz 또는 young만 허용
    if (!isEmpty(params.type) && !VALID_TYPES[params.type]) {
      outErrors.push(
        '유효하지 않은 type 값: "' + params.type + '" (허용: biz, young)'
      );
    }

    // --- 경고 (warnings) ---

    // channel이 비정상적으로 긴 경우
    if (!isEmpty(params.channel) && params.channel.length > MAX_CHANNEL_LENGTH) {
      outWarnings.push(
        'channel 값이 비정상적으로 깁니다: ' + params.channel.length + '자'
      );
    }

    // channel은 있지만 keyword가 없는 경우
    if (!isEmpty(params.channel) && isEmpty(params.keyword)) {
      outWarnings.push(
        'channel 파라미터가 있지만 keyword가 없습니다 — 키워드별 추적 누락 가능'
      );
    }

    // UTM source 길이 초과
    if (!isEmpty(params.utm_source) && params.utm_source.length > MAX_UTM_SOURCE_LENGTH) {
      outWarnings.push('utm_source 값이 비정상적으로 깁니다');
    }

    // UTM campaign 길이 초과
    if (!isEmpty(params.utm_campaign) && params.utm_campaign.length > MAX_UTM_CAMPAIGN_LENGTH) {
      outWarnings.push('utm_campaign 값이 비정상적으로 깁니다');
    }

    // UTM content와 postId 패턴 불일치 경고
    if (!isEmpty(params.utm_content) && /^thread-\d+$/.test(params.utm_content)) {
      // Threads 쓰레드 패턴 정상 — 경고 없음
    }

    // UTM source가 'threads'인데 channel이 다른 값이면 불일치
    if (
      params.utm_source === 'threads' &&
      !isEmpty(params.channel) &&
      params.channel !== 'threads'
    ) {
      outWarnings.push(
        'utm_source=threads 이지만 channel=' + params.channel + ' — 소스 불일치'
      );
    }

    // 추적 파라미터가 전혀 없는 경우
    var hasAnyTracking = KNOWN_TRACKING_PARAMS.some(function (key) {
      return !isEmpty(params[key]);
    });
    if (!hasAnyTracking) {
      outWarnings.push('추적 파라미터가 전혀 없습니다 — 직접 유입 또는 추적 누락');
    }
  }

  /* ===================================================================
   * 알 수 없는 UTM 파라미터 감지
   * =================================================================== */

  /**
   * query string에서 KNOWN_TRACKING_PARAMS에 없는 utm_* 파라미터를 찾는다.
   */
  function findUnknownUtmParams(qs) {
    var unknown = [];
    qs.forEach(function (_value, key) {
      if (
        key.indexOf('utm_') === 0 &&
        KNOWN_TRACKING_PARAMS.indexOf(key) === -1
      ) {
        unknown.push(key);
      }
    });
    return unknown;
  }

  /* ===================================================================
   * 메인 함수
   * =================================================================== */

  /**
   * 유입 요청 쿼리스트링에서 추적 파라미터 추출 및 검증.
   *
   * @param {string|Object} [source] - URL 문자열, query string, 또는 Location/URL 객체.
   *                                   생략 시 window.location.search 사용 (브라우저).
   * @returns {Object} {
   *   valid:    boolean,     // errors.length === 0
   *   params:   Object,      // 추출된 파라미터 { utm_source, utm_medium, ..., channel, keyword, type }
   *   errors:   string[],    // 치명적 검증 오류 목록
   *   warnings: string[]     // 비치명적 경고 목록
   * }
   */
  function parseTrackingParams(source) {
    var qs = toSearchParams(source);
    var errors = [];
    var warnings = [];
    var params = {};

    // 1. 알려진 추적 파라미터 추출 (빈 문자열 기본값)
    KNOWN_TRACKING_PARAMS.forEach(function (key) {
      var val = qs.get(key);
      params[key] = val !== null ? val : '';
    });

    // 2. 알 수 없는 UTM 파라미터 감지 (정식 검증 전에)
    var unknownUtm = findUnknownUtmParams(qs);
    if (unknownUtm.length > 0) {
      warnings.push(
        '알 수 없는 UTM 파라미터 발견: ' + unknownUtm.join(', ')
      );
    }

    // 3. 검증 실행
    validateParams(params, errors, warnings);

    return {
      valid: errors.length === 0,
      params: params,
      errors: errors,
      warnings: warnings
    };
  }

  /* ===================================================================
   * Export
   * =================================================================== */
  root.parseTrackingParams = parseTrackingParams;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseTrackingParams: parseTrackingParams };
  }

})(typeof window !== 'undefined' ? window : global);
