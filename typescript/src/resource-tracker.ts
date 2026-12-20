import { Context, Effect, Layer, Ref } from 'effect'

const BIG_ZERO = BigInt(0)
const BIG_ONE = BigInt(1)

export interface ResourceTrackerService {
  acquire: () => Effect.Effect<void>
  release: () => Effect.Effect<void>
  counts: () => Effect.Effect<{ acquired: bigint; released: bigint }>
}

export class ResourceTracker extends Context.Service<ResourceTracker, ResourceTrackerService>()('ResourceTracker') {}

export const resourceTrackerLayer: Layer.Layer<ResourceTracker> = Layer.effect(
  ResourceTracker,
  Effect.gen(function* () {
    const acquired = yield* Ref.make(BIG_ZERO)
    const released = yield* Ref.make(BIG_ZERO)
    return {
      acquire: () => Ref.update(acquired, (count) => count + BIG_ONE),
      release: () => Ref.update(released, (count) => count + BIG_ONE),
      counts: () =>
        Effect.gen(function* () {
          const acq = yield* Ref.get(acquired)
          const rel = yield* Ref.get(released)
          return { acquired: acq, released: rel }
        }),
    }
  }),
)
