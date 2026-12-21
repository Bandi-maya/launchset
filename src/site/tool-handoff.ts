/**
 * Hand-off between the two free tools. Same page load only: a File cannot be
 * put in a URL, and nothing here is ever sent anywhere.
 */
let pending: File | null = null

export function setPendingImage(file: File) {
  pending = file
}

export function takePendingImage(): File | null {
  const file = pending
  pending = null
  return file
}
