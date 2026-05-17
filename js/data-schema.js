/**
 * data-schema.js — Comparison table data schema and validation (Sub-AC 4.1.1)
 *
 * Schema definition for the lease/rental/installment comparison table on the
 * ripplealba landing page. Provides validation for column names, row order,
 * and data type constraints.
 *
 * Exports:
 *   COMPARISON_SCHEMA       — schema definition (columns, rows, types)
 *   COMPARISON_TABLE_DATA   — reference data array
 *   validateColumnNames(data)   — checks column labels match schema
 *   validateRowOrder(data)      — checks rows in expected sequence
 *   validateDataTypes(data)     — checks data type constraints
 *   validateComparisonData(data) — runs all three validators
 *
 * @example
 *   var result = validateComparisonData(COMPARISON_TABLE_DATA);
 *   // { valid: true, errors: [], columns: {...}, rows: {...}, types: {...} }
 */
(function (root) {
  'use strict';

  // ===================================================================
  // Schema Definition
  // ===================================================================

  /**
   * Expected columns: category label + three comparison columns.
   * key:    internal key used in row objects
   * label:  display label as rendered in the table header
   * alias:  alternate label forms for fuzzy matching
   */
  var SCHEMA_COLUMNS = [
    { key: 'category',    label: '구분',     alias: [] },
    { key: 'lease',       label: '오토리스', alias: ['리스', 'auto lease'] },
    { key: 'rental',      label: '렌터카',   alias: ['렌트', 'rent-a-car'] },
    { key: 'installment', label: '할부',     alias: ['할부금융'] }
  ];

  /**
   * Expected row order and identifiers.
   * index:   0-based position in the table (top to bottom)
   * id:      semantic identifier
   * label:   Korean row header text
   * required: true if the row must always be present
   */
  var SCHEMA_ROWS = [
    { index: 0, id: 'ownership',        label: '소유권',       required: true },
    { index: 1, id: 'initial_capital',  label: '초기 자금',    required: true },
    { index: 2, id: 'monthly_payment',  label: '월 납입금',    required: true },
    { index: 3, id: 'tax_treatment',    label: '세무 처리',    required: true },
    { index: 4, id: 'vehicle_freedom',  label: '차량 자유도',  required: true },
    { index: 5, id: 'recommended_for',  label: '추천 대상',    required: true }
  ];

  /**
   * Data type constraints per cell.
   * Constraints apply to the cell value in the comparison columns (lease, rental, installment).
   */
  var TYPE_CONSTRAINTS = {
    /** All cell values must be non-empty strings */
    nonEmptyString: { rule: 'nonEmptyString', description: '모든 셀 값은 비어 있지 않은 문자열이어야 함' },
    /** Maximum length per cell */
    maxLength:      { rule: 'maxLength', value: 200, description: '셀 값 최대 200자' },
    /** Category labels must exactly match the schema */
    exactCategory:  { rule: 'exactCategory', description: '카테고리(첫 열)는 스키마 행 레이블과 일치해야 함' }
  };

  // ===================================================================
  // Reference Data (as parsed from the actual comparison table)
  // ===================================================================

  /**
   * The canonical comparison table data used on the landing page.
   * Each row object has keys matching SCHEMA_COLUMNS[*].key.
   */
  var COMPARISON_TABLE_DATA = [
    {
      category:    '소유권',
      lease:       '만기 후 인수 가능',
      rental:      '만기 반납 (인수 선택 가능)',
      installment: '할부 완료 시 내 차'
    },
    {
      category:    '초기 자금',
      lease:       '보증금 10~30%',
      rental:      '보증금 0~10%',
      installment: '선수금 20~30%'
    },
    {
      category:    '월 납입금',
      lease:       '중간',
      rental:      '중간~높음',
      installment: '낮음~중간'
    },
    {
      category:    '세무 처리',
      lease:       '감가상각·리스료 손금 산입',
      rental:      '렌트비 전액 비용 처리',
      installment: '감가상각만 가능'
    },
    {
      category:    '차량 자유도',
      lease:       '제한적 (주행거리 등)',
      rental:      '제한적 (튜닝·거리)',
      installment: '완전 자유'
    },
    {
      category:    '추천 대상',
      lease:       '세금 혜택 원하는 법인',
      rental:      '초기 부담 최소화 원하는 개인',
      installment: '차량 소유 원하는 개인'
    }
  ];

  // ===================================================================
  // Helper Utilities
  // ===================================================================

  /** Collect all expected column keys (excluding 'category'). */
  var COMPARISON_COLUMN_KEYS = SCHEMA_COLUMNS
    .filter(function (c) { return c.key !== 'category'; })
    .map(function (c) { return c.key; });

  /** Expected comparison labels (for column name checking). */
  var COMPARISON_COLUMN_LABELS = SCHEMA_COLUMNS
    .filter(function (c) { return c.key !== 'category'; })
    .map(function (c) { return c.label; });

  /** Map from label to key (including aliases). */
  function buildLabelToKeyMap() {
    var map = {};
    SCHEMA_COLUMNS.forEach(function (col) {
      map[col.label.toLowerCase()] = col.key;
      col.alias.forEach(function (a) { map[a.toLowerCase()] = col.key; });
    });
    return map;
  }

  /** Check if a value looks like a non-empty string. */
  function isNonEmptyString(val) {
    return typeof val === 'string' && val.trim().length > 0;
  }

  // ===================================================================
  // 1. Column Name Validator
  // ===================================================================

  /**
   * Validate that the data has the expected column structure.
   * Accepts either:
   *   (a) an array of objects with keys matching SCHEMA_COLUMNS keys, or
   *   (b) an object with the first-tier keys being the column labels themselves.
   *
   * @param {Array|Object} data - comparison data to validate
   * @returns {{ valid: boolean, errors: string[], columns: Object }}
   */
  function validateColumnNames(data) {
    var errors = [];
    var columns = {};

    if (!data) {
      return { valid: false, errors: ['데이터가 제공되지 않았습니다'], columns: {} };
    }

    // Detect data format: array of objects (preferred)
    if (Array.isArray(data) && data.length > 0) {
      var firstRow = data[0];
      var keys = Object.keys(firstRow);

      // Check that 'lease', 'rental', 'installment' keys exist
      COMPARISON_COLUMN_KEYS.forEach(function (expectedKey) {
        if (keys.indexOf(expectedKey) === -1) {
          errors.push(
            '누락된 컬럼: "' + expectedKey + '" — 데이터에 ' +
            expectedKey + ' 키가 없습니다 (필수: lease, rental, installment)'
          );
        } else {
          columns[expectedKey] = true;
        }
      });

      // Check for unknown comparison keys
      keys.forEach(function (k) {
        if (k !== 'category' && COMPARISON_COLUMN_KEYS.indexOf(k) === -1) {
          errors.push(
            '알 수 없는 컬럼: "' + k + '" (예상: lease, rental, installment)'
          );
        }
      });
    }

    // Object format: keys are the display labels
    else if (typeof data === 'object' && data !== null) {
      var labelMap = buildLabelToKeyMap();
      var objKeys = Object.keys(data);

      COMPARISON_COLUMN_LABELS.forEach(function (expectedLabel) {
        // Direct match
        if (objKeys.indexOf(expectedLabel) !== -1) {
          columns[expectedLabel] = true;
          return;
        }
        // Fuzzy match via aliases
        var matched = SCHEMA_COLUMNS.some(function (col) {
          if (col.key === 'category') return false;
          var found = col.alias.some(function (a) {
            if (objKeys.indexOf(a) !== -1) {
              columns[col.key || expectedLabel] = true;
              return true;
            }
            return false;
          });
          return found;
        });
        if (!matched) {
          errors.push(
            '누락된 컬럼: "' + expectedLabel + '" — 데이터에 ' +
            expectedLabel + '(또는 별칭) 컬럼이 없습니다'
          );
        }
      });
    }

    // Empty or unrecognized format
    else {
      errors.push('지원되지 않는 데이터 형식: 배열 또는 객체가 필요합니다');
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      columns: columns
    };
  }

  // ===================================================================
  // 2. Row Order Validator
  // ===================================================================

  /**
   * Validate row order matches the expected schema sequence.
   *
   * @param {Array} data - array of row objects
   * @returns {{ valid: boolean, errors: string[], rows: Object }}
   */
  function validateRowOrder(data) {
    var errors = [];
    var rows = {};

    if (!Array.isArray(data)) {
      return { valid: false, errors: ['데이터가 배열이 아닙니다'], rows: {} };
    }

    if (data.length < SCHEMA_ROWS.length) {
      errors.push(
        '행 개수 불일치: 예상 ' + SCHEMA_ROWS.length + '행, 실제 ' + data.length + '행'
      );
    }

    var maxCheck = Math.min(data.length, SCHEMA_ROWS.length);

    for (var i = 0; i < maxCheck; i++) {
      var schemaRow = SCHEMA_ROWS[i];
      var actualRow = data[i];
      var actualCategory = (actualRow && actualRow.category) || '';

      // Check category label matches expected row label
      if (actualCategory !== schemaRow.label) {
        errors.push(
          '행 ' + (i + 1) + ' 순서 불일치: 예상 "' + schemaRow.label + '", 실제 "' + actualCategory + '"'
        );
      } else {
        rows[schemaRow.id] = { position: i, label: schemaRow.label, present: true };
      }
    }

    // Check for extra rows beyond schema
    if (data.length > SCHEMA_ROWS.length) {
      for (var j = SCHEMA_ROWS.length; j < data.length; j++) {
        errors.push(
          '예상 외 행 ' + (j + 1) + ': "' + ((data[j] && data[j].category) || '알 수 없음') + '"'
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      rows: rows
    };
  }

  // ===================================================================
  // 3. Data Type Validator
  // ===================================================================

  /**
   * Validate data type constraints for each cell in the comparison columns.
   *
   * @param {Array} data - array of row objects
   * @returns {{ valid: boolean, errors: string[], types: Object }}
   */
  function validateDataTypes(data) {
    var errors = [];

    if (!Array.isArray(data)) {
      return { valid: false, errors: ['데이터가 배열이 아닙니다'], types: {} };
    }

    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      if (!row) {
        errors.push('행 ' + (i + 1) + ': 데이터가 없습니다');
        continue;
      }

      var rowLabel = row.category || '(카테고리 없음)';

      // Check each comparison column
      COMPARISON_COLUMN_KEYS.forEach(function (colKey) {
        var cell = row[colKey];

        // nonEmptyString check
        if (!isNonEmptyString(cell)) {
          errors.push(
            '[' + rowLabel + '][' + colKey + ']: 빈 값 또는 문자열이 아님 (값: ' + JSON.stringify(cell) + ')'
          );
          return;
        }

        // maxLength check
        if (cell.length > TYPE_CONSTRAINTS.maxLength.value) {
          errors.push(
            '[' + rowLabel + '][' + colKey + ']: ' + cell.length + '자 (최대 ' + TYPE_CONSTRAINTS.maxLength.value + '자 초과)'
          );
        }
      });

      // Check category column: must be non-empty string
      if (!isNonEmptyString(row.category)) {
        errors.push(
          '행 ' + (i + 1) + ': category가 비어 있거나 문자열이 아님'
        );
      }
    }

    // Total row count check
    if (data.length === 0) {
      errors.push('데이터에 행이 없습니다');
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      types: {
        rowCount: data.length,
        cellCount: data.length * (COMPARISON_COLUMN_KEYS.length + 1), // +1 for category
        constraints: TYPE_CONSTRAINTS
      }
    };
  }

  // ===================================================================
  // 4. Composite Validator
  // ===================================================================

  /**
   * Run all three validators and return a composite result.
   *
   * @param {Array} data - comparison data to validate
   * @returns {Object} composite result
   */
  function validateComparisonData(data) {
    var colResult  = validateColumnNames(data);
    var rowResult  = validateRowOrder(data);
    var typeResult = validateDataTypes(data);

    var allErrors = [].concat(colResult.errors, rowResult.errors, typeResult.errors);

    return {
      valid:   allErrors.length === 0,
      errors:  allErrors,
      columns: colResult,
      rows:    rowResult,
      types:   typeResult
    };
  }

  // ===================================================================
  // Export
  // ===================================================================

  root.SCHEMA_COLUMNS          = SCHEMA_COLUMNS;
  root.SCHEMA_ROWS             = SCHEMA_ROWS;
  root.TYPE_CONSTRAINTS        = TYPE_CONSTRAINTS;
  root.COMPARISON_TABLE_DATA   = COMPARISON_TABLE_DATA;
  root.validateColumnNames     = validateColumnNames;
  root.validateRowOrder        = validateRowOrder;
  root.validateDataTypes       = validateDataTypes;
  root.validateComparisonData  = validateComparisonData;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      SCHEMA_COLUMNS:         SCHEMA_COLUMNS,
      SCHEMA_ROWS:            SCHEMA_ROWS,
      TYPE_CONSTRAINTS:       TYPE_CONSTRAINTS,
      COMPARISON_TABLE_DATA:  COMPARISON_TABLE_DATA,
      validateColumnNames:    validateColumnNames,
      validateRowOrder:       validateRowOrder,
      validateDataTypes:      validateDataTypes,
      validateComparisonData: validateComparisonData
    };
  }

})(typeof window !== 'undefined' ? window : global);
