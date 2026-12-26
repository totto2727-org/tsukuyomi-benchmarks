import { Data, Predicate } from 'effect'

export class BenchmarkError extends Data.TaggedError('BenchmarkError')<{
  message: string
}> {}

export const formatCause = (cause: unknown): string => {
  if (Predicate.isError(cause)) {
    return cause.message
  }
  return Predicate.isString(cause) ? cause : 'unknown error'
}
