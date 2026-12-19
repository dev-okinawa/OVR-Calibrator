import type { CorrectionStage } from './correctionStage';
import type { ReferenceTarget, SkeletonFitter } from './measurementTargets';

/**
 * A reference and a skeleton fit are made from corrected poses, so they stop meaning anything under another
 * alignment. Clears both whenever a correction is applied or removed; a pose fix restores the alignment they were
 * made under and keeps them. Returns the function that stops it.
 */
export function resetMeasurementsOnCorrectionChange(
  stage: CorrectionStage,
  figures: ReferenceTarget,
  skeleton: SkeletonFitter,
): () => void {
  let last = stage.getSnapshot().alignment;
  return stage.subscribe(() => {
    const next = stage.getSnapshot().alignment;
    if (next === last) return;
    last = next;
    figures.clearReference();
    skeleton.clearCalibration();
  });
}
