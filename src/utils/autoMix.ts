import { SlideItem, TransitionType, PhotoAnimationType } from '../types';

// Smooth transitions read as polished even back-to-back; the flashier 3D
// ones work best as occasional accents, not on every single cut.
const SMOOTH_TRANSITIONS: TransitionType[] = [
  'slide',
  'fade',
  'ken-burns-in',
  'wipe-right',
  'pan-up',
  'pan-right',
  'open-pic',
  'ken-burns-out',
];
const ACCENT_TRANSITIONS: TransitionType[] = ['flip-book', 'corner-flip', 'twist-flip', 'zoom-rotate'];

// Camera motion comes in two "families". Alternating between them from one
// photo to the next (push in, then drift across, then pull out...) is what
// makes a sequence feel edited rather than a looped template.
const ZOOM_MOTIONS: PhotoAnimationType[] = ['zoom-in', 'zoom-out', 'pan-in-out', 'bird-eye-view'];
const PAN_MOTIONS: PhotoAnimationType[] = [
  'pan-left-to-right',
  'pan-right-to-left',
  'pan-up',
  'pan-down',
];

function pick<T>(pool: T[], exclude: T | undefined, rng: () => number): T {
  const options = exclude !== undefined ? pool.filter((p) => p !== exclude) : pool;
  const list = options.length > 0 ? options : pool;
  return list[Math.floor(rng() * list.length)];
}

/**
 * Returns a copy of `slides` where every slide from `startIndex` onward gets
 * a varied transition and camera motion. Slides before `startIndex` are left
 * untouched but still used as context, so there's no repeat across the join
 * (e.g. when new photos are appended to an existing project).
 *
 * Rules: never the same transition or motion twice in a row, flashy 3D
 * transitions at most every other cut, motion alternates between zoom and pan
 * families, the opener is a gentle push-in, and the last photo pulls back for
 * a clean ending.
 */
export function autoMixSlides(
  slides: SlideItem[],
  startIndex = 0,
  rng: () => number = Math.random
): SlideItem[] {
  const result = slides.slice();
  let lastTransition: TransitionType | undefined =
    startIndex > 0 ? slides[startIndex - 1].transition : undefined;
  let lastAnimation: PhotoAnimationType | undefined =
    startIndex > 0 ? slides[startIndex - 1].animation : undefined;
  let lastWasAccent = lastTransition ? ACCENT_TRANSITIONS.includes(lastTransition) : false;

  for (let i = startIndex; i < slides.length; i++) {
    const useAccent = !lastWasAccent && i > 0 && rng() < 0.3;
    const transition = pick(useAccent ? ACCENT_TRANSITIONS : SMOOTH_TRANSITIONS, lastTransition, rng);

    let animation: PhotoAnimationType;
    if (i === 0) {
      animation = 'zoom-in';
    } else {
      const lastWasZoom = lastAnimation ? ZOOM_MOTIONS.includes(lastAnimation) : false;
      animation = pick(lastWasZoom ? PAN_MOTIONS : ZOOM_MOTIONS, lastAnimation, rng);
    }

    result[i] = { ...slides[i], transition, animation };
    lastTransition = transition;
    lastAnimation = animation;
    lastWasAccent = ACCENT_TRANSITIONS.includes(transition);
  }

  // Clean ending: the final photo pulls back (unless the one before just did)
  if (result.length > 1 && startIndex < result.length) {
    const lastIdx = result.length - 1;
    const before = result[lastIdx - 1].animation;
    const endMotion: PhotoAnimationType = before === 'zoom-out' ? 'pan-in-out' : 'zoom-out';
    result[lastIdx] = { ...result[lastIdx], animation: endMotion };
  }

  return result;
}
