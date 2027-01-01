/**
 * Estimates body height from segment lengths, and segment lengths from height, using fixed proportions.
 * Segment lengths are proportional to body height, so any length unit works; results are in the same unit as the input.
 *
 * Source: Winter, David A. (2009). Biomechanics and Motor Control of Human Movement. Wiley.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Estimates body height from the height of the eyes from the ground (Winter, 2009).
 *
 * @param segment_length - height of the eyes from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // eyes 1.64 m above the ground
 * anthropometry.height_from_height_eyes(1.64); // ≈ 1.7521
 */
export function height_from_height_eyes(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.936;
}

/**
 * Estimates body height from the height of the bottom of the chin from the ground (Winter, 2009).
 *
 * @param segment_length - height of the bottom of the chin from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // bottom of the chin 1.52 m above the ground
 * anthropometry.height_from_height_head(1.52); // ≈ 1.7471
 */
export function height_from_height_head(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.870;
}

/**
 * Estimates body height from the height of the shoulders from the ground (Winter, 2009).
 *
 * @param segment_length - height of the shoulders from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // shoulders 1.43 m above the ground
 * anthropometry.height_from_height_shoulders(1.43); // ≈ 1.7482
 */
export function height_from_height_shoulders(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.818;
}

/**
 * Estimates body height from the height of the chest (nipple level) from the ground (Winter, 2009).
 *
 * @param segment_length - height of the chest (nipple level) from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // chest 1.26 m above the ground
 * anthropometry.height_from_height_chest(1.26); // ≈ 1.75
 */
export function height_from_height_chest(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.720;
}

/**
 * Estimates body height from the height of the elbows from the ground (Winter, 2009).
 *
 * @param segment_length - height of the elbows from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // elbow 1.11 m above the ground
 * anthropometry.height_from_height_elbow(1.11); // ≈ 1.7619
 */
export function height_from_height_elbow(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.630;
}

/**
 * Estimates body height from the height of the wrists from the ground (Winter, 2009).
 *
 * @param segment_length - height of the wrists from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // wrist 0.85 m above the ground
 * anthropometry.height_from_height_wrist(0.85); // ≈ 1.7526
 */
export function height_from_height_wrist(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.485;
}

/**
 * Estimates body height from the height of the fingertips from the ground (Winter, 2009).
 *
 * @param segment_length - height of the fingertips from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // fingertip 0.66 m above the ground
 * anthropometry.height_from_height_fingertip(0.66); // ≈ 1.7507
 */
export function height_from_height_fingertip(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.377;
}

/**
 * Estimates body height from the height of the hips from the ground (Winter, 2009).
 *
 * @param segment_length - height of the hips from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // hips 0.93 m above the ground
 * anthropometry.height_from_height_hips(0.93); // ≈ 1.7547
 */
export function height_from_height_hips(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.530;
}

/**
 * Estimates body height from the height of the buttocks from the ground (Winter, 2009).
 *
 * @param segment_length - height of the buttocks from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // buttocks 0.85 m above the ground
 * anthropometry.height_from_height_buttocks(0.85); // ≈ 1.7526
 */
export function height_from_height_buttocks(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.485;
}

/**
 * Estimates body height from the height of the knees from the ground (Winter, 2009).
 *
 * @param segment_length - height of the knees from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // knee 0.5 m above the ground
 * anthropometry.height_from_height_knee(0.5); // ≈ 1.7544
 */
export function height_from_height_knee(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.285;
}

/**
 * Estimates body height from the height of the ankles from the ground (Winter, 2009).
 *
 * @param segment_length - height of the ankles from the ground, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from landmark heights
 *
 * @example
 * // ankle 0.07 m above the ground
 * anthropometry.height_from_height_ankle(0.07); // ≈ 1.7949
 */
export function height_from_height_ankle(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.039;
}

/**
 * Estimates body height from the height of the head (Winter, 2009).
 *
 * @param segment_length - height of the head, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // head height of 0.23 m
 * anthropometry.height_from_head_height(0.23); // ≈ 1.7692
 */
export function height_from_head_height(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.130;
}

/**
 * Estimates body height from the horizontal distance from the center of the chest to the shoulder (Winter, 2009).
 *
 * @param segment_length - horizontal distance from the center of the chest to the shoulder, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from widths
 *
 * @example
 * // shoulder distance of 0.23 m
 * anthropometry.height_from_shoulder_distance(0.23); // ≈ 1.7829
 */
export function height_from_shoulder_distance(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.129;
}

/**
 * Estimates body height from the width of the shoulders (Winter, 2009).
 *
 * @param segment_length - width of the shoulders, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from widths
 *
 * @example
 * // shoulder width of 0.45 m
 * anthropometry.height_from_shoulder_width(0.45); // ≈ 1.7375
 */
export function height_from_shoulder_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.259;
}

/**
 * Estimates body height from the width of the hips (Winter, 2009).
 *
 * @param segment_length - width of the hips, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from widths
 *
 * @example
 * // hips width of 0.34 m
 * anthropometry.height_from_hips_width(0.34); // ≈ 1.7801
 */
export function height_from_hips_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.191;
}

/**
 * Estimates body height from the horizontal distance between the nipples (Winter, 2009).
 *
 * @param segment_length - horizontal distance between the nipples, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from widths
 *
 * @example
 * // nipple width of 0.3 m
 * anthropometry.height_from_nipple_width(0.3); // ≈ 1.7241
 */
export function height_from_nipple_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.174;
}

/**
 * Estimates body height from the breadth of the foot (Winter, 2009).
 *
 * @param segment_length - breadth of the foot, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from widths
 *
 * @example
 * // foot width of 0.1 m
 * anthropometry.height_from_foot_width(0.1); // ≈ 1.8182
 */
export function height_from_foot_width(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.055;
}

/**
 * Estimates body height from the length of the foot (Winter, 2009).
 *
 * @param segment_length - length of the foot, in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // foot length of 0.27 m
 * anthropometry.height_from_foot_length(0.27); // ≈ 1.7763
 */
export function height_from_foot_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.152;
}

/**
 * Estimates body height from the length of the humerus (shoulder to elbow) (Winter, 2009).
 *
 * @param segment_length - length of the humerus (shoulder to elbow), in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // humerus length of 0.33 m
 * anthropometry.height_from_humerus_length(0.33); // ≈ 1.7742
 */
export function height_from_humerus_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.186;
}

/**
 * Estimates body height from the length of the forearm (elbow to wrist) (Winter, 2009).
 *
 * @param segment_length - length of the forearm (elbow to wrist), in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // forearm length of 0.26 m
 * anthropometry.height_from_forearm_length(0.26); // ≈ 1.7808
 */
export function height_from_forearm_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.146;
}

/**
 * Estimates body height from the length of the hand (wrist to fingertips) (Winter, 2009).
 *
 * @param segment_length - length of the hand (wrist to fingertips), in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // hand length of 0.19 m
 * anthropometry.height_from_hand_length(0.19); // ≈ 1.7593
 */
export function height_from_hand_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.108;
}

/**
 * Estimates body height from the length of the upper body (top of head to bottom of torso) (Winter, 2009).
 *
 * @param segment_length - length of the upper body (top of head to bottom of torso), in any length unit
 * @returns body height in the same unit
 *
 * @group Height from segment lengths
 *
 * @example
 * // upperbody length of 0.91 m
 * anthropometry.height_from_upperbody_length(0.91); // ≈ 1.75
 */
export function height_from_upperbody_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.520;
}

/**
 * Estimates body segment lengths as fixed proportions of body height (Winter,
 * 2009). Any length unit works.
 *
 * @example
 * const segment = new anthropometry.Segment(1.75); // height in meters
 * segment.forearm_length(); // ≈ 0.2555
 * segment.height_knee(); // ≈ 0.4987
 */
export class Segment {
  private body_height;

  /**
   * @param body_height - standing body height, in any length unit
   *
   * @example
   * // Lengths come back in whatever unit the height was given in
   * const segment = new anthropometry.Segment(175); // cm
   * segment.foot_length(); // ≈ 26.6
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
   * new anthropometry.Segment(1.75).height_eyes(); // ≈ 1.638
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
   * new anthropometry.Segment(1.75).height_head(); // ≈ 1.5225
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
   * new anthropometry.Segment(1.75).height_shoulders(); // ≈ 1.4315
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
   * new anthropometry.Segment(1.75).height_chest(); // ≈ 1.26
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
   * new anthropometry.Segment(1.75).height_elbow(); // ≈ 1.1025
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
   * new anthropometry.Segment(1.75).height_hips(); // ≈ 0.9275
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
   * new anthropometry.Segment(1.75).head_height(); // ≈ 0.2275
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
   * new anthropometry.Segment(1.75).nipple_width(); // ≈ 0.3045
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
   * new anthropometry.Segment(1.75).foot_length(); // ≈ 0.266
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
   * new anthropometry.Segment(1.75).humerus_length(); // ≈ 0.3255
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
   * new anthropometry.Segment(1.75).forearm_length(); // ≈ 0.2555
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
   * new anthropometry.Segment(1.75).hand_length(); // ≈ 0.189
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
   * new anthropometry.Segment(1.75).upperbody_length(); // ≈ 0.91
   */
  upperbody_length(): number {
    return 0.520 * this.body_height;
  }
}