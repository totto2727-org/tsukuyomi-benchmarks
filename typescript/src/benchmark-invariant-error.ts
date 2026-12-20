import { Data } from 'effect'

export class BenchmarkInvariantError extends Data.TaggedError('BenchmarkInvariantError')<{
  message: string
}> {}
