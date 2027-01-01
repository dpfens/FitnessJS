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
 */
export function height_from_upperbody_length(segment_length: number): number {
  check.positive(segment_length, 'segment_length');
  return segment_length/0.520;
}

/**
 * Estimates body segment lengths as fixed proportions of body height (Winter,
 * 2009). Any length unit works.
 */
export class Segment {
  private body_height;

  /** @param body_height - standing body height, in any length unit */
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
   */
  upperbody_length(): number {
    return 0.520 * this.body_height;
  }
}