/**
 * Body segment proportions (Winter, 2009): estimate body height from a measured segment, or segment lengths from height.
 *
 * Use these for biomechanical modeling or a rough height when someone cannot stand. They are average adult proportions and vary with age, sex, ancestry and build. Every function takes any length unit and returns the same one. **Not medical advice.**
 *
 * - Height known: {@link Segment}
 * - One segment known: the `height_from_*` function below (`height = measurement / proportion`)
 *
 * For forensic or skeletal estimates use {@link composition.stature}.
 *
 * | Measurement | Proportion of height | Function |
 * |---|---|---|
 * | height of the eyes from the ground | 0.936 | {@link height_from_height_eyes} |
 * | height of the bottom of the chin from the ground | 0.870 | {@link height_from_height_head} |
 * | height of the shoulders from the ground | 0.818 | {@link height_from_height_shoulders} |
 * | height of the chest (nipple level) from the ground | 0.720 | {@link height_from_height_chest} |
 * | height of the elbows from the ground | 0.630 | {@link height_from_height_elbow} |
 * | height of the wrists from the ground | 0.485 | {@link height_from_height_wrist} |
 * | height of the fingertips from the ground | 0.377 | {@link height_from_height_fingertip} |
 * | height of the hips from the ground | 0.530 | {@link height_from_height_hips} |
 * | height of the buttocks from the ground | 0.485 | {@link height_from_height_buttocks} |
 * | height of the knees from the ground | 0.285 | {@link height_from_height_knee} |
 * | height of the ankles from the ground | 0.039 | {@link height_from_height_ankle} |
 * | height of the head | 0.130 | {@link height_from_head_height} |
 * | horizontal distance from the center of the chest to the shoulder | 0.129 | {@link height_from_shoulder_distance} |
 * | width of the shoulders | 0.259 | {@link height_from_shoulder_width} |
 * | width of the hips | 0.191 | {@link height_from_hips_width} |
 * | horizontal distance between the nipples | 0.174 | {@link height_from_nipple_width} |
 * | breadth of the foot | 0.055 | {@link height_from_foot_width} |
 * | length of the foot | 0.152 | {@link height_from_foot_length} |
 * | length of the humerus (shoulder to elbow) | 0.186 | {@link height_from_humerus_length} |
 * | length of the forearm (elbow to wrist) | 0.146 | {@link height_from_forearm_length} |
 * | length of the hand (wrist to fingertips) | 0.108 | {@link height_from_hand_length} |
 * | length of the upper body (top of head to bottom of torso) | 0.520 | {@link height_from_upperbody_length} |
 *
 * Source: D. A. Winter, *Biomechanics and Motor Control of Human Movement*, 4th ed. (2009), after Drillis and Contini (1966). **Unverified:** the proportions were not checked against the book.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Estimated body height from the height of the eyes from the ground.
 *
 * `body height = measurement / 0.936` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the eyes from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_eyes(0.936 * 175); // 175
 */
export function height_from_height_eyes(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.936;
}

/**
 * Estimated body height from the height of the bottom of the chin from the ground.
 *
 * `body height = measurement / 0.870` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the bottom of the chin from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_head(0.870 * 175); // 175
 */
export function height_from_height_head(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.870;
}

/**
 * Estimated body height from the height of the shoulders from the ground.
 *
 * `body height = measurement / 0.818` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the shoulders from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_shoulders(0.818 * 175); // 175
 */
export function height_from_height_shoulders(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.818;
}

/**
 * Estimated body height from the height of the chest (nipple level) from the ground.
 *
 * `body height = measurement / 0.720` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the chest (nipple level) from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_chest(0.720 * 175); // 175
 */
export function height_from_height_chest(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.720;
}

/**
 * Estimated body height from the height of the elbows from the ground.
 *
 * `body height = measurement / 0.630` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the elbows from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_elbow(0.630 * 175); // 175
 */
export function height_from_height_elbow(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.630;
}

/**
 * Estimated body height from the height of the wrists from the ground.
 *
 * `body height = measurement / 0.485` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the wrists from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_wrist(0.485 * 175); // 175
 */
export function height_from_height_wrist(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.485;
}

/**
 * Estimated body height from the height of the fingertips from the ground.
 *
 * `body height = measurement / 0.377` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the fingertips from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_fingertip(0.377 * 175); // 175
 */
export function height_from_height_fingertip(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.377;
}

/**
 * Estimated body height from the height of the hips from the ground.
 *
 * `body height = measurement / 0.530` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the hips from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_hips(0.530 * 175); // 175
 */
export function height_from_height_hips(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.530;
}

/**
 * Estimated body height from the height of the buttocks from the ground.
 *
 * `body height = measurement / 0.485` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the buttocks from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_buttocks(0.485 * 175); // 175
 */
export function height_from_height_buttocks(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.485;
}

/**
 * Estimated body height from the height of the knees from the ground.
 *
 * `body height = measurement / 0.285` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the knees from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_knee(0.285 * 175); // 175
 */
export function height_from_height_knee(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.285;
}

/**
 * Estimated body height from the height of the ankles from the ground.
 *
 * `body height = measurement / 0.039` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the ankles from the ground.
 * @returns Estimated body height.
 *
 * @example
 * height_from_height_ankle(0.039 * 175); // 175
 */
export function height_from_height_ankle(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.039;
}

/**
 * Estimated body height from the height of the head.
 *
 * `body height = measurement / 0.130` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured height of the head.
 * @returns Estimated body height.
 *
 * @example
 * height_from_head_height(0.130 * 175); // 175
 */
export function height_from_head_height(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.130;
}

/**
 * Estimated body height from the horizontal distance from the center of the chest to the shoulder.
 *
 * `body height = measurement / 0.129` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured horizontal distance from the center of the chest to the shoulder.
 * @returns Estimated body height.
 *
 * @example
 * height_from_shoulder_distance(0.129 * 175); // 175
 */
export function height_from_shoulder_distance(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.129;
}

/**
 * Estimated body height from the width of the shoulders.
 *
 * `body height = measurement / 0.259` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured width of the shoulders.
 * @returns Estimated body height.
 *
 * @example
 * height_from_shoulder_width(0.259 * 175); // 175
 */
export function height_from_shoulder_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.259;
}

/**
 * Estimated body height from the width of the hips.
 *
 * `body height = measurement / 0.191` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured width of the hips.
 * @returns Estimated body height.
 *
 * @example
 * height_from_hips_width(0.191 * 175); // 175
 */
export function height_from_hips_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.191;
}

/**
 * Estimated body height from the horizontal distance between the nipples.
 *
 * `body height = measurement / 0.174` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured horizontal distance between the nipples.
 * @returns Estimated body height.
 *
 * @example
 * height_from_nipple_width(0.174 * 175); // 175
 */
export function height_from_nipple_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.174;
}

/**
 * Estimated body height from the breadth of the foot.
 *
 * `body height = measurement / 0.055` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured breadth of the foot.
 * @returns Estimated body height.
 *
 * @example
 * height_from_foot_width(0.055 * 175); // 175
 */
export function height_from_foot_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.055;
}

/**
 * Estimated body height from the length of the foot.
 *
 * `body height = measurement / 0.152` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured length of the foot.
 * @returns Estimated body height.
 *
 * @example
 * height_from_foot_length(0.152 * 175); // 175
 */
export function height_from_foot_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.152;
}

/**
 * Estimated body height from the length of the humerus (shoulder to elbow).
 *
 * `body height = measurement / 0.186` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured length of the humerus (shoulder to elbow).
 * @returns Estimated body height.
 *
 * @example
 * height_from_humerus_length(0.186 * 175); // 175
 */
export function height_from_humerus_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.186;
}

/**
 * Estimated body height from the length of the forearm (elbow to wrist).
 *
 * `body height = measurement / 0.146` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured length of the forearm (elbow to wrist).
 * @returns Estimated body height.
 *
 * @example
 * height_from_forearm_length(0.146 * 175); // 175
 */
export function height_from_forearm_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.146;
}

/**
 * Estimated body height from the length of the hand (wrist to fingertips).
 *
 * `body height = measurement / 0.108` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured length of the hand (wrist to fingertips).
 * @returns Estimated body height.
 *
 * @example
 * height_from_hand_length(0.108 * 175); // 175
 */
export function height_from_hand_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.108;
}

/**
 * Estimated body height from the length of the upper body (top of head to bottom of torso).
 *
 * `body height = measurement / 0.520` (Winter, 2009). Any length unit; the result uses the same one. It applies an average adult proportion, so expect an error of several centimeters for one person; see the {@link anthropometry | table of proportions}.
 *
 * @param segment_length - The measured length of the upper body (top of head to bottom of torso).
 * @returns Estimated body height.
 *
 * @example
 * height_from_upperbody_length(0.520 * 175); // 175
 */
export function height_from_upperbody_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.520;
}

/**
 * Segment lengths and landmark heights predicted from one person's body height.
 *
 * Create it with a height in any unit, then call the method for the segment. Each returns `height × proportion`; the proportions are in the {@link anthropometry | module table}. Useful for setting up a link-segment model when segments were not measured. The constructor does not validate its input.
 *
 * @example
 * const body = new Segment(175); // cm
 * body.foot_length(); // 26.6
 * body.forearm_length(); // 25.55
 * body.height_knee(); // ≈ 49.87
 */
export class Segment {
  private body_height;

  /**
   * @param body_height - standing body height, in any length unit
   *
   * @example
   * // Lengths come back in whatever unit the height was given in
   * const segment = new anthropometry.Segment(175); // cm
   * segment.foot_length(); // 26.6
   */
  constructor(body_height: number) {
      check.positive(body_height, 'body_height');
      this.body_height = body_height
  }

  /**
   * Estimates the height of the eyes from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // eyes height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_eyes(); // ≈ 1.64
   */
  height_eyes(): number {
    return 0.936 * this.body_height;
  }

  /**
   * Estimates the height of the bottom of the chin from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // chin height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_head(); // ≈ 1.52
   */
  height_head(): number {
    return 0.870 * this.body_height;
  }

  /**
   * Estimates the height of the shoulders from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // shoulders height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_shoulders(); // ≈ 1.43
   */
  height_shoulders(): number {
    return 0.818 * this.body_height;
  }

  /**
   * Estimates the height of the chest (nipple level) from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // chest height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_chest(); // 1.26
   */
  height_chest(): number {
    return 0.720 * this.body_height;
  }

  /**
   * Estimates the height of the elbows from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // elbow height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_elbow(); // ≈ 1.1
   */
  height_elbow(): number {
    return 0.630 * this.body_height;
  }

  /**
   * Estimates the height of the wrists from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // wrist height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_wrist(); // ≈ 0.8488
   */
  height_wrist(): number {
    return 0.485 * this.body_height;
  }

  /**
   * Estimates the height of the fingertips from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // fingertip height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_fingertip(); // ≈ 0.6598
   */
  height_fingertip(): number {
    return 0.377 * this.body_height;
  }

  /**
   * Estimates the height of the hips from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // hips height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_hips(); // 0.9275
   */
  height_hips(): number {
    return 0.530 * this.body_height;
  }

  /**
   * Estimates the height of the buttocks from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // buttocks height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_buttocks(); // ≈ 0.8488
   */
  height_buttocks(): number {
    return 0.485 * this.body_height;
  }

  /**
   * Estimates the height of the knees from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // knee height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_knee(); // ≈ 0.4987
   */
  height_knee(): number {
    return 0.285 * this.body_height;
  }

  /**
   * Estimates the height of the ankles from the ground.
   *
   * @returns length in the same unit as the body height
   *
   * @group Landmark heights
   *
   * @example
   * // ankle height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).height_ankle(); // ≈ 0.0683
   */
  height_ankle(): number {
    return 0.039 * this.body_height;
  }

  /**
   * Estimates the height of the head.
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // chin height in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).head_height(); // 0.2275
   */
  head_height(): number {
    return 0.130 * this.body_height;
  }

  /**
   * Estimates the horizontal distance from the center of the chest to the shoulder.
   *
   * @returns length in the same unit as the body height
   *
   * @group Widths
   *
   * @example
   * // shoulder distance in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).shoulder_distance(); // ≈ 0.2258
   */
  shoulder_distance(): number {
    return 0.129 * this.body_height;
  }

  /**
   * Estimates the width of the shoulders.
   *
   * @returns length in the same unit as the body height
   *
   * @group Widths
   *
   * @example
   * // shoulder width in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).shoulder_width(); // ≈ 0.4533
   */
  shoulder_width(): number {
    return 0.259 * this.body_height;
  }

  /**
   * Estimates the width of the hips.
   *
   * @returns length in the same unit as the body height
   *
   * @group Widths
   *
   * @example
   * // hips width in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).hips_width(); // ≈ 0.3342
   */
  hips_width(): number {
    return 0.191 * this.body_height;
  }

  /**
   * Estimates the horizontal distance between the nipples.
   *
   * @returns length in the same unit as the body height
   *
   * @group Widths
   *
   * @example
   * // nipple width in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).nipple_width(); // 0.3045
   */
  nipple_width(): number {
    return 0.174 * this.body_height;
  }

  /**
   * Estimates the breadth of the foot.
   *
   * @returns length in the same unit as the body height
   *
   * @group Widths
   *
   * @example
   * // foot width in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).foot_width(); // ≈ 0.0963
   */
  foot_width(): number {
    return 0.055 * this.body_height;
  }

  /**
   * Estimates the length of the foot.
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // foot length in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).foot_length(); // 0.266
   */
  foot_length(): number {
    return 0.152 * this.body_height;
  }

  /**
   * Estimates the length of the humerus (shoulder to elbow).
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // humerus length in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).humerus_length(); // 0.3255
   */
  humerus_length(): number {
    return 0.186 * this.body_height;
  }

  /**
   * Estimates the length of the forearm (elbow to wrist).
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // forearm length in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).forearm_length(); // 0.2555
   */
  forearm_length(): number {
    return 0.146 * this.body_height;
  }

  /**
   * Estimates the length of the hand (wrist to fingertips).
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // hand length in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).hand_length(); // 0.189
   */
  hand_length(): number {
    return 0.108 * this.body_height;
  }

  /**
   * Estimates the length of the upper body (top of head to bottom of torso).
   *
   * @returns length in the same unit as the body height
   *
   * @group Segment lengths
   *
   * @example
   * // upperbody length in meters, for someone 1.75 m tall
   * new anthropometry.Segment(1.75).upperbody_length(); // 0.91
   */
  upperbody_length(): number {
    return 0.520 * this.body_height;
  }
}