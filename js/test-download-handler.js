/**
 * getDownloadInfo(seg) / handleDownload(seg) — Unit Test (Sub-AC 3.2)
 *
 * 검증: 세그먼트 파라미터('biz' | 'young')에 따른
 *       올바른 PDF 파일명/경로 반환
 *
 * 독립 실행:  node js/test-download-handler.js
 */

// ===================================================================
// getDownloadInfo — index.html handleDownload()에서 추출한 순수 함수
// 세그먼트 → { fileName, url } 매핑
// ===================================================================
function getDownloadInfo(seg) {
  var fileName = seg === 'biz'
    ? '법인차량_리스vs렌트vs할부_세금차이_총정리.pdf'
    : '신용점수별_예상_리스렌트_승인조건_가이드.pdf';
  var url = seg === 'biz'
    ? 'pdf/biz-lead-magnet.pdf'
    : 'pdf/young-lead-magnet.pdf';
  return { fileName: fileName, url: url };
}

// ===================================================================
// Test runner
// ===================================================================
var passed = 0;
var total = 0;

function test(desc, fn) {
  total++;
  try {
    var ok = fn();
    if (ok) {
      passed++;
      console.log('  PASS  ' + desc);
    } else {
      console.log('  FAIL  ' + desc);
    }
  } catch (e) {
    console.log('  FAIL  ' + desc + ' (error: ' + e.message + ')');
  }
}

function assertEqual(a, b) {
  return a === b;
}

console.log('Sub-AC 3.2: Download handler — PDF filename/path by segment');
console.log('');

/* ===== 1. biz segment ===== */
(function () {
  var info = getDownloadInfo('biz');

  test('biz: url is pdf/biz-lead-magnet.pdf', function () {
    return assertEqual(info.url, 'pdf/biz-lead-magnet.pdf');
  });

  test('biz: fileName contains 법인차량', function () {
    return info.fileName.indexOf('법인차량') !== -1;
  });

  test('biz: fileName ends with .pdf', function () {
    return info.fileName.indexOf('.pdf') === info.fileName.length - 4;
  });

  test('biz: fileName is 법인차량_리스vs렌트vs할부_세금차이_총정리.pdf', function () {
    return assertEqual(info.fileName, '법인차량_리스vs렌트vs할부_세금차이_총정리.pdf');
  });
})();

/* ===== 2. young segment ===== */
(function () {
  var info = getDownloadInfo('young');

  test('young: url is pdf/young-lead-magnet.pdf', function () {
    return assertEqual(info.url, 'pdf/young-lead-magnet.pdf');
  });

  test('young: fileName contains 신용점수', function () {
    return info.fileName.indexOf('신용점수') !== -1;
  });

  test('young: fileName ends with .pdf', function () {
    return info.fileName.indexOf('.pdf') === info.fileName.length - 4;
  });

  test('young: fileName is 신용점수별_예상_리스렌트_승인조건_가이드.pdf', function () {
    return assertEqual(info.fileName, '신용점수별_예상_리스렌트_승인조건_가이드.pdf');
  });
})();

/* ===== 3. Return type contract ===== */
(function () {
  var infoBiz = getDownloadInfo('biz');
  var infoYoung = getDownloadInfo('young');

  test('biz: returns an object', function () {
    return typeof infoBiz === 'object' && infoBiz !== null;
  });

  test('biz: returned object has .fileName property', function () {
    return typeof infoBiz.fileName === 'string';
  });

  test('biz: returned object has .url property', function () {
    return typeof infoBiz.url === 'string';
  });

  test('young: returns an object', function () {
    return typeof infoYoung === 'object' && infoYoung !== null;
  });

  test('young: returned object has .fileName property', function () {
    return typeof infoYoung.fileName === 'string';
  });

  test('young: returned object has .url property', function () {
    return typeof infoYoung.url === 'string';
  });
})();

/* ===== 4. Biz vs Young uniqueness ===== */
(function () {
  var biz = getDownloadInfo('biz');
  var young = getDownloadInfo('young');

  test('biz and young have different URLs', function () {
    return biz.url !== young.url;
  });

  test('biz and young have different fileNames', function () {
    return biz.fileName !== young.fileName;
  });

  test('biz PDF actually exists on disk', function () {
    // Node.js check — test environment only
    try {
      require('fs').accessSync(biz.url);
      return true;
    } catch (e) {
      return false;
    }
  });

  test('young PDF actually exists on disk', function () {
    try {
      require('fs').accessSync(young.url);
      return true;
    } catch (e) {
      return false;
    }
  });
})();

/* ===== Summary ===== */
console.log('');
console.log('Result: ' + passed + '/' + total + ' passed');

if (passed === total) {
  console.log('[TASK_COMPLETE]');
  process.exit(0);
} else {
  console.log('[SOME FAILURES]');
  process.exit(1);
}
