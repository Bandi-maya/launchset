/**
 * The smallest honest file for a slot.
 *
 * A blank file is not zero bytes: it is a compressed run of one colour plus PNG
 * chunk overhead, so the floor cannot be a constant. Three measured points on
 * this build at 1320 x 2868 (bytes per pixel in brackets):
 *
 *   a blank render (the stage drawing nothing)      66,558   (0.018)
 *   the sparsest real card (no background, no shot) 817,335   (0.216)
 *   a normal card                                  1,549,824  (0.409)
 *
 * Three hundredths of a byte per pixel sits above the blank and well under the
 * sparsest real card: 113,573 bytes for this slot, 1.7x the blank and 7x below
 * the sparsest card. A blank or half-written file cannot reach it, and no card
 * this product can draw comes near it from below.
 */
export function byteFloor(w: number, h: number): number {
  return Math.max(2048, Math.round(w * h * 0.03))
}
