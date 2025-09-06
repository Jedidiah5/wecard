import { useState, useCallback } from 'react';

interface UseRetryOptions {
  maxAttempts?: number;
  delay?: number;
  backoff?: boolean;
}

interface UseRetryReturn<T> {
  execute: () => Promise<T>;
  isLoading: boolean;
  error: string | null;
  attemptCount: number;
  canRetry: boolean;
  reset: () => void;
}

export const useRetry = <T>(
  asyncFunction: () => Promise<T>,
  options: UseRetryOptions = {}
): UseRetryReturn<T> => {
  const { maxAttempts = 3, delay = 1000, backoff = true } = options;
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);

  const execute = useCallback(async (): Promise<T> => {
    setIsLoading(true);
    setError(null);

    let currentAttempt = 0;
    
    while (currentAttempt < maxAttempts) {
      try {
        currentAttempt++;
        setAttemptCount(currentAttempt);
        
        const result = await asyncFunction();
        setIsLoading(false);
        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
        
        if (currentAttempt >= maxAttempts) {
          setError(errorMessage);
          setIsLoading(false);
          throw err;
        }
        
        // Wait before retrying
        const waitTime = backoff ? delay * Math.pow(2, currentAttempt - 1) : delay;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    
    throw new Error('Max retry attempts reached');
  }, [asyncFunction, maxAttempts, delay, backoff]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setAttemptCount(0);
  }, []);

  const canRetry = attemptCount < maxAttempts && !isLoading;

  return {
    execute,
    isLoading,
    error,
    attemptCount,
    canRetry,
    reset
  };
};