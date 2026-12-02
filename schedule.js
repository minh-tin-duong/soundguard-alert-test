/*
 * The Alert Recognition Test's schedule, an exact port of SoundGuard's own code:
 *   03_SoundGuard_Research/Shared/StudyShared.swift
 *     SeededGenerator (SplitMix64), StudySchedule.make(seed:rotation:gap:), StudyID.seed(for:) (FNV-1a 64),
 *     StudyID.make (the anonymous ID)
 * The design since Dec 2, 2026: 5 practice alerts, one of each format in a fixed order (text, pictogram, voice,
 * text + voice, pictogram + voice), then 50 test alerts, 10 per format, all mixed in random order, with a short break
 * before test alerts 11, 21, 31 and 41. No order of formats is dealt (until Dec 1: five blocks in one of 10 Williams
 * orders; see 06_SoundGuard_Alert_Test/_versions/before_random_design_20261202).
 * and the Swift standard library's random algorithms that make() uses:
 *   Array.shuffled(using:)      Fisher-Yates from the front, each swap index from Int.random(in: 0..<amount)
 *   randomElement(using:)       Int.random(in: 0..<count)
 *   Int.random(in: 0..<n)       RandomNumberGenerator.next(upperBound:) = Lemire's multiply-high method with rejection
 *   Double.random(in: a...b)    next(upperBound: 2^53 + 1) -> 2^53 gives b, otherwise rand * 2^-53; delta * unit + a
 * 64-bit arithmetic uses BigInt. Checked against the Swift code itself: tools/test_schedule.sh.
 * Works in the browser (window.AlertSchedule) and in Node (require).
 */
(function (root) {
  "use strict";

  const MASK64 = (1n << 64n) - 1n;

  /** SplitMix64, as SeededGenerator in StudyShared.swift. */
  class SeededGenerator {
    constructor(seed) {
      this.state = BigInt.asUintN(64, BigInt(seed));
    }

    /** next() -> UInt64 */
    next() {
      this.state = (this.state + 0x9E3779B97F4A7C15n) & MASK64;
      let z = this.state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK64;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK64;
      return z ^ (z >> 31n);
    }

    /** Swift's RandomNumberGenerator.next(upperBound:) for UInt64 (Lemire, "nearly divisionless"). */
    nextUpperBound(upperBound) {
      const ub = BigInt(upperBound);
      if (ub === 0n) throw new Error("upperBound cannot be zero");
      let random = this.next();
      let m = random * ub;
      if ((m & MASK64) < ub) {
        const t = ((0n - ub) & MASK64) % ub;
        while ((m & MASK64) < t) {
          random = this.next();
          m = random * ub;
        }
      }
      return m >> 64n;
    }

    /** Int.random(in: 0..<n, using:) */
    intBelow(n) {
      return Number(this.nextUpperBound(BigInt(n)));
    }

    /** Double.random(in: lo...hi, using:) */
    doubleClosed(lo, hi) {
      const delta = hi - lo;
      const maxSignificand = 1n << 53n;
      const rand = this.nextUpperBound(maxSignificand + 1n);
      if (rand === maxSignificand) return hi;
      const unit = Number(rand) * (Number.EPSILON / 2);
      return delta * unit + lo;
    }
  }

  /** Array.shuffled(using:) */
  function shuffled(array, rng) {
    const a = array.slice();
    if (a.length <= 1) return a;
    let amount = a.length;
    let current = 0;
    while (amount > 1) {
      const random = rng.intBelow(amount);
      amount -= 1;
      const other = current + random;
      const tmp = a[current];
      a[current] = a[other];
      a[other] = tmp;
      current += 1;
    }
    return a;
  }

  /** Collection.randomElement(using:) */
  function randomElement(array, rng) {
    if (array.length === 0) return null;
    return array[rng.intBelow(array.length)];
  }

  const HAZARDS = ["backup", "intellicone", "sonoblaster", "trafficguard", "shout"];
  const DIRECTIONS = ["moving_toward", "moving_away", "constant_distance"];
  const ALARM_CLASS = {
    backup: "BACKUP_ALARM", intellicone: "INTELLICONE_INTRUSION_ALARM",
    sonoblaster: "SONOBLASTER_INTRUSION_ALARM", trafficguard: "TRAFFIC_GUARD_ALARM",
    shout: "VERBAL_WARNING_SHOUT_ALARM",
  };
  const PRACTICE_GAP = [3, 6];
  /** StudyFormat.practiceOrder: one practice alert of each format, in this order, named on screen. */
  const PRACTICE_ORDER = ["text", "pictogram", "voice", "text_voice", "pictogram_voice"];
  /** StudyFormat.allCases: the order in which each format's 10 test alerts are made. */
  const FORMATS = ["text", "pictogram", "voice", "text_voice", "pictogram_voice"];
  const TESTS_PER_FORMAT = 10;
  const REST_EVERY = 10;
  const PRACTICE_TOTAL = PRACTICE_ORDER.length;               // 5
  const TESTS_TOTAL = FORMATS.length * TESTS_PER_FORMAT;      // 50

  function round1(x) {
    // Swift (x * 10).rounded() / 10: to nearest, ties away from zero (x is always positive here)
    const y = x * 10;
    const r = y < 0 ? -Math.round(-y) : Math.round(y);
    // Math.round rounds ties up, which for positive y is away from zero, as Swift does
    return r / 10;
  }

  /**
   * StudySchedule.make(seed:rotation:gap:) (since Dec 2, 2026). Returns the 55 trials in order of presentation:
   * 5 practice alerts (block 0, index 1-5), one of each format in PRACTICE_ORDER, then 50 test alerts (index 1-50),
   * 10 per format, in random order, never the same hazard twice in a row; block 1-5 = test alerts 1-10, 11-20, ...
   * Draws, in this order: the practice hazards shuffled; per practice alert a direction, then a gap; per format (in
   * FORMATS order) the hazards shuffled; the 50 drawn one at a time (restart on a dead end, up to 200 tries); then
   * one gap per test alert.
   */
  function make(seed, rotation, gap) {
    const rng = new SeededGenerator(seed);
    const trials = [];
    const practiceHazards = shuffled(HAZARDS, rng);
    PRACTICE_ORDER.forEach((format, i) => {
      const hazard = practiceHazards[i];
      const direction = randomElement(DIRECTIONS, rng) || "moving_toward";
      const gapS = round1(rng.doubleClosed(PRACTICE_GAP[0], PRACTICE_GAP[1]));
      trials.push({ block: 0, format, practice: true, index: i + 1, hazard, direction, gapS });
    });
    // each format's 10: every hazard twice with two different directions (directions 4, 3, 3; the one shown 4 times
    // rotates over the formats)
    const types = [];
    FORMATS.forEach((format, b) => {
      const extra = DIRECTIONS[(b + rotation) % 3];
      const others = DIRECTIONS.filter((d) => d !== extra);
      const leftOut = [extra, others[0], others[0], others[1], others[1]];
      shuffled(HAZARDS, rng).forEach((hazard, k) => {
        const skip = leftOut[k];
        for (const d of DIRECTIONS) if (d !== skip) types.push([format, hazard, d]);
      });
    });
    // the 50 in random order: each next alert drawn from those left whose hazard differs from the one before
    let order50 = [];
    for (let attempt = 0; attempt < 200; attempt++) {
      order50 = [];
      const left = types.slice();
      while (left.length > 0) {
        const allowed = [];
        left.forEach((t, i) => {
          if (order50.length === 0 || t[1] !== order50[order50.length - 1][1]) allowed.push(i);
        });
        if (allowed.length === 0) break;
        const pick = allowed[rng.intBelow(allowed.length)];
        order50.push(left.splice(pick, 1)[0]);
      }
      if (order50.length === types.length) break;
    }
    if (order50.length !== types.length) order50 = shuffled(types, rng);
    order50.forEach((t, i) => {
      trials.push({ block: Math.floor(i / REST_EVERY) + 1, format: t[0], practice: false, index: i + 1,
                    hazard: t[1], direction: t[2], gapS: round1(rng.doubleClosed(gap[0], gap[1])) });
    });
    trials.forEach((t) => { t.alarmClass = ALARM_CLASS[t.hazard]; });
    return trials;
  }

  /** StudyID.seed(for:): FNV-1a 64 over the ID's UTF-8 bytes. */
  function seedFor(id) {
    const bytes = new TextEncoder().encode(id);
    let h = 0xcbf29ce484222325n;
    for (const byte of bytes) {
      h ^= BigInt(byte);
      h = (h * 0x00000100000001b3n) & MASK64;
    }
    return h;
  }

  /** The rotation make() is given for an automatic ID: Int(seed % 3). */
  function rotationFor(seed) {
    return Number(BigInt(seed) % 3n);
  }

  const ID_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  /** StudyID.make: yyyyMMdd-HHmm-XXXX in local time, 4 random characters (no I, O, 0, 1). */
  function makeID(date) {
    const d = date || new Date();
    const p = (n, w) => String(n).padStart(w || 2, "0");
    const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
    let tail = "";
    const cryptoObj = (typeof crypto !== "undefined") ? crypto : null;
    for (let i = 0; i < 4; i++) {
      let r;
      if (cryptoObj && cryptoObj.getRandomValues) {
        // unbiased: 32 characters divide 256
        r = cryptoObj.getRandomValues(new Uint8Array(1))[0] % ID_CHARACTERS.length;
      } else {
        r = Math.floor(Math.random() * ID_CHARACTERS.length);
      }
      tail += ID_CHARACTERS[r];
    }
    return `${stamp}-${tail}`;
  }

  /** The 55 alerts of an ID (the app's call in PhoneStudy.begin: make(seed:rotation: Int(seed % 3), gap:)). */
  function forParticipant(id, gap) {
    const seed = seedFor(id);
    const rotation = rotationFor(seed);
    return { seed, rotation, trials: make(seed, rotation, gap || [15, 45]) };
  }

  const api = {
    SeededGenerator, shuffled, randomElement, make, seedFor, rotationFor, makeID, forParticipant, round1,
    HAZARDS, DIRECTIONS, ALARM_CLASS, PRACTICE_ORDER, FORMATS, TESTS_PER_FORMAT, REST_EVERY, PRACTICE_TOTAL,
    TESTS_TOTAL,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AlertSchedule = api;
})(typeof window !== "undefined" ? window : globalThis);
