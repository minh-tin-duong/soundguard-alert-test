/*
 * The Alert Recognition Test's schedule, an exact port of SoundGuard's own code:
 *   03_SoundGuard_Research/Shared/StudyShared.swift
 *     SeededGenerator (SplitMix64), StudySchedule.make(seed:rotation:order:gap:), StudyID.seed(for:) (FNV-1a 64),
 *     StudyID.make (the anonymous ID)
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
  const PRACTICE_PER_BLOCK = 2;
  const TESTS_PER_BLOCK = 10;

  function round1(x) {
    // Swift (x * 10).rounded() / 10: to nearest, ties away from zero (x is always positive here)
    const y = x * 10;
    const r = y < 0 ? -Math.round(-y) : Math.round(y);
    // Math.round rounds ties up, which for positive y is away from zero, as Swift does
    return r / 10;
  }

  /**
   * StudySchedule.make(seed:rotation:order:gap:). order: the formats of the five parts (any strings: the random
   * numbers depend only on how many there are). Returns the trials in order of presentation.
   */
  function make(seed, rotation, order, gap) {
    const rng = new SeededGenerator(seed);
    const trials = [];
    order.forEach((format, b) => {
      const block = b + 1;
      shuffled(HAZARDS, rng).forEach((hazard, i) => {
        const direction = randomElement(DIRECTIONS, rng) || "moving_toward";
        const gapS = round1(rng.doubleClosed(PRACTICE_GAP[0], PRACTICE_GAP[1]));
        if (i >= PRACTICE_PER_BLOCK) return;
        trials.push({ block, format, practice: true, index: i + 1, hazard, direction, gapS });
      });
      const extra = DIRECTIONS[(b + rotation) % 3];
      const others = DIRECTIONS.filter((d) => d !== extra);
      const leftOut = [extra, others[0], others[0], others[1], others[1]];
      const types = [];
      shuffled(HAZARDS, rng).forEach((hazard, k) => {
        const skip = leftOut[k];
        for (const d of DIRECTIONS) if (d !== skip) types.push([hazard, d]);
      });
      const sameInARow = (o) => o.some((t, i) => i > 0 && o[i - 1][0] === t[0]);
      let order10 = shuffled(types, rng);
      let tries = 0;
      while (tries < 500 && sameInARow(order10)) {
        order10 = shuffled(types, rng);
        tries += 1;
      }
      order10.forEach((t, i) => {
        trials.push({ block, format, practice: false, index: i + 1, hazard: t[0], direction: t[1],
                      gapS: round1(rng.doubleClosed(gap[0], gap[1])) });
      });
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

  /** The 60 alerts of an ID in a given order of the five formats (the app's call in PhoneStudy.begin). */
  function forParticipant(id, order, gap) {
    const seed = seedFor(id);
    const rotation = rotationFor(seed);
    return { seed, rotation, trials: make(seed, rotation, order, gap || [15, 45]) };
  }

  const api = {
    SeededGenerator, shuffled, randomElement, make, seedFor, rotationFor, makeID, forParticipant, round1,
    HAZARDS, DIRECTIONS, ALARM_CLASS, PRACTICE_PER_BLOCK, TESTS_PER_BLOCK,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AlertSchedule = api;
})(typeof window !== "undefined" ? window : globalThis);
