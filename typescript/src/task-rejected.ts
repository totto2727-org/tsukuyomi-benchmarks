import { Data } from 'effect'

export class TaskRejected extends Data.TaggedError('TaskRejected')<{
  id: bigint
  code: bigint
}> {}
