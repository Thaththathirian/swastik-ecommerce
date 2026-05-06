import { useState } from "react";

/**
 * Tracks whether a single image has failed to load.
 * Usage:
 *   const { hasError, onError } = useImageError();
 *   <img onError={onError} />
 *   {hasError && <Fallback />}
 */
export function useImageError() {
  const [hasError, setHasError] = useState(false);
  return { hasError, onError: () => setHasError(true) };
}
