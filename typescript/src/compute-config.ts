import { Context, Effect, Layer } from 'effect'

const BIG_MULTIPLIER = BigInt('37')
const BIG_BIAS = BigInt('13')

export interface ComputeConfigService {
  multiplier: () => Effect.Effect<bigint>
  bias: () => Effect.Effect<bigint>
}

export class ComputeConfig extends Context.Service<ComputeConfig, ComputeConfigService>()('ComputeConfig') {}

export const computeConfigLayer: Layer.Layer<ComputeConfig> = Layer.succeed(ComputeConfig, {
  multiplier: () => Effect.succeed(BIG_MULTIPLIER),
  bias: () => Effect.succeed(BIG_BIAS),
})
