/**
 * LocalStorage persistence module for ripplealba landing page segment.
 *
 * Exports:
 *   saveSegment(type)   — persist segment choice
 *   getSavedSegment()   — retrieve persisted segment (null if none/invalid)
 *   shouldSkipBranch()  — true when returning visitor has a saved valid segment
 *
 * Key: 'ripplealba_segment'
 * Valid values: 'biz', 'young'
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'ripplealba_segment';
  var VALID = { biz: true, young: true };

  /**
   * Persist a segment choice to localStorage.
   * Returns true if saved, false if type is invalid.
   */
  function saveSegment(type) {
    if (!VALID[type]) return false;
    try {
      localStorage.setItem(STORAGE_KEY, type);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Retrieve the saved segment from localStorage.
   * Returns the segment string ('biz' | 'young') or null.
   */
  function getSavedSegment() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      return VALID[stored] ? stored : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Returns true if a returning visitor has a saved valid segment,
   * meaning the branch selector can be auto-skipped.
   */
  function shouldSkipBranch() {
    return getSavedSegment() !== null;
  }

  // Export
  root.saveSegment   = saveSegment;
  root.getSavedSegment = getSavedSegment;
  root.shouldSkipBranch = shouldSkipBranch;

})(typeof window !== 'undefined' ? window : global);
