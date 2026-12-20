import { Data } from 'effect'

export class BenchmarkError extends Data.TaggedError('BenchmarkError')<{
  message: string
}> {}
