import { Data } from 'effect'

export class BenchmarkCommandError extends Data.TaggedError('BenchmarkCommandError')<{
  message: string
  cause: unknown
}> {}
