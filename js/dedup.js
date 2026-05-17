/**
 * 중복 유입 검증 모듈 (Sub-AC 3a)
 *
 * 기존 저장된 리드 데이터와 비교해 동일 유입(중복)인지 판별.
 *
 * 중복 판별 기준:
 *   동일한 { channel + keyword + type(segment) } 조합이
 *   설정된 DUPLICATE_WINDOW_MS (기본 24시간) 이내에 이미 기록된 경우 = 중복
 *
 * Exports:
 *   checkDuplicate(leadData)   — 중복 여부 반환
 *   recordLead(leadData)       — 새 리드 기록 저장소에 추가
 *   getAllLeads()              — 저장된 전체 리드 기록 반환
 *   clearLeads()               — 저장소 초기화 (테스트 전용)
 *   getDuplicateSummary(leadData) — 중복 상태 요약 문자열
 *
 * Storage key: 'ripplealba_leads'
 * 각 레코드 형식:
 *   { id, channel, keyword, type, utm_source, utm_campaign, utm_content, timestamp }
 */
(function (root) {
  'use strict';

  /* ===================================================================
   * 설정
   * =================================================================== */

  var STORAGE_KEY = 'ripplealba_leads';

  /** 중복 간주 시간 윈도우 (밀리초) — 기본 24시간 */
  var DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

  /** 중복 식별에 사용할 키 필드 (이 조합이 모두 일치하면 중복) */
  var DEDUP_FIELDS = ['channel', 'keyword', 'type'];

  /* ===================================================================
   * 내부 헬퍼
   * =================================================================== */

  /**
   * 리드 레코드에서 중복 검사용 fingerprint 생성.
   * channel + keyword + type 조합을 정규화하여 키로 사용.
   *
   * @param {Object} leadData
   * @returns {string} fingerprint 키
   */
  function makeFingerprint(leadData) {
    if (!leadData || typeof leadData !== 'object') {
      return '';
    }
    return DEDUP_FIELDS
      .map(function (f) {
        var val = leadData[f];
        return (val != null ? String(val).trim() : '').toLowerCase();
      })
      .join('||');
  }

  /**
   * localStorage에서 모든 리드 레코드를 읽어 배열로 반환.
   * @returns {Array}
   */
  function loadLeads() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * 리드 레코드 배열을 localStorage에 저장.
   * @param {Array} leads
   */
  function saveLeads(leads) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
    } catch (e) {
      // 저장 실패 시 무시 (쿼터 초과 등)
    }
  }

  /**
   * 리드 레코드 생성.
   * @param {Object} params - 추적 파라미터 객체
   * @returns {Object} lead record
   */
  function createRecord(params) {
    params = params || {};
    return {
      id:         Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      channel:    params.channel     || '',
      keyword:    params.keyword     || '',
      type:       params.type        || '',
      utm_source: params.utm_source  || '',
      utm_campaign: params.utm_campaign || '',
      utm_content:  params.utm_content   || '',
      timestamp:  Date.now()
    };
  }

  /* ===================================================================
   * 메인 API
   * =================================================================== */

  /**
   * 주어진 리드 데이터가 기존 저장 데이터와 중복되는지 검사.
   *
   * @param {Object} leadData - 검증할 리드 데이터
   *   예: { channel: 'threads', keyword: 'lease-rental-compare', type: 'biz' }
   * @returns {Object} { isDuplicate: boolean, match: Object|null, totalLeads: number }
   *   isDuplicate — 중복이면 true
   *   match       — 중복된 경우 일치하는 기존 레코드 (null if not duplicate)
   *   totalLeads  — 현재 저장된 전체 리드 수
   */
  function checkDuplicate(leadData) {
    if (!leadData || typeof leadData !== 'object') {
      return { isDuplicate: false, match: null, totalLeads: 0 };
    }

    var fp = makeFingerprint(leadData);
    if (!fp) {
      // channel + keyword + type 모두 빈 문자열 → 중복 검사 불가
      return { isDuplicate: false, match: null, totalLeads: 0 };
    }

    var now = Date.now();
    var leads = loadLeads();

    for (var i = 0; i < leads.length; i++) {
      var record = leads[i];
      var recordFp = makeFingerprint(record);

      if (recordFp === fp) {
        // 시간 윈도우 내에 동일 fingerprint가 있는지 확인
        var age = now - record.timestamp;
        if (age < DUPLICATE_WINDOW_MS) {
          return {
            isDuplicate: true,
            match: record,
            totalLeads: leads.length
          };
        }
      }
    }

    return { isDuplicate: false, match: null, totalLeads: leads.length };
  }

  /**
   * 새 리드를 저장소에 기록하고 저장.
   * 중복 여부와 관계없이 기록 (호출 전 checkDuplicate()로 사전 검증 가능).
   *
   * @param {Object} leadData - 저장할 리드 데이터
   * @returns {Object} { success: boolean, record: Object, totalLeads: number }
   */
  function recordLead(leadData) {
    if (!leadData || typeof leadData !== 'object') {
      return { success: false, record: null, totalLeads: 0 };
    }

    var leads = loadLeads();
    var record = createRecord(leadData);
    leads.push(record);
    saveLeads(leads);

    return {
      success: true,
      record: record,
      totalLeads: leads.length
    };
  }

  /**
   * 저장된 모든 리드 기록을 반환.
   * @returns {Array}
   */
  function getAllLeads() {
    return loadLeads();
  }

  /**
   * 저장된 모든 리드 기록을 삭제 (테스트 전용).
   */
  function clearLeads() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // 무시
    }
  }

  /**
   * 중복 상태에 대한 사람이 읽기 쉬운 요약 문자열 반환.
   *
   * @param {Object} leadData
   * @returns {string}
   */
  function getDuplicateSummary(leadData) {
    var result = checkDuplicate(leadData);
    if (result.isDuplicate) {
      var match = result.match;
      var date = new Date(match.timestamp);
      var dateStr =
        date.getFullYear() + '-' +
        ('0' + (date.getMonth() + 1)).slice(-2) + '-' +
        ('0' + date.getDate()).slice(-2) + ' ' +
        ('0' + date.getHours()).slice(-2) + ':' +
        ('0' + date.getMinutes()).slice(-2);
      return '중복 감지: channel="' + match.channel + '", keyword="' + match.keyword + '", type="' + match.type + '" — ' + dateStr + ' 에 기록됨';
    }
    return '신규 유입 — 중복 아님';
  }

  /**
   * 중복 검사 윈도우 시간 변경 (테스트 전용).
   * @param {number} ms - 밀리초
   */
  function setDuplicateWindow(ms) {
    if (typeof ms === 'number' && ms > 0) {
      DUPLICATE_WINDOW_MS = ms;
    }
  }

  // Export
  root.checkDuplicate       = checkDuplicate;
  root.recordLead           = recordLead;
  root.getAllLeads          = getAllLeads;
  root.clearLeads           = clearLeads;
  root.getDuplicateSummary  = getDuplicateSummary;
  root.setDuplicateWindow   = setDuplicateWindow;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      checkDuplicate:      checkDuplicate,
      recordLead:          recordLead,
      getAllLeads:         getAllLeads,
      clearLeads:          clearLeads,
      getDuplicateSummary: getDuplicateSummary,
      setDuplicateWindow:  setDuplicateWindow
    };
  }

})(typeof window !== 'undefined' ? window : global);
