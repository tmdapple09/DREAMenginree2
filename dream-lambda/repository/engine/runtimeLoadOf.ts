import { createRuntimeLoad } from '@/engine/engin-runtime/EnginBaseState';
import type { RuntimeLoad } from '@/engine/engin-runtime/EnginBaseState';

export function runtimeLoadOf(decayed: RuntimeLoad, patch: Partial<RuntimeLoad>) {
  return createRuntimeLoad({
    eventPressure: Math.max(decayed.eventPressure, patch.eventPressure ?? 0),
    stateDrift: Math.max(decayed.stateDrift, patch.stateDrift ?? 0),
    conflictCount: Math.max(decayed.conflictCount, patch.conflictCount ?? 0),
    latencyPressure: Math.max(
      decayed.latencyPressure,
      patch.latencyPressure ?? 0,
    ),
    invalidMutationCount: Math.max(
      decayed.invalidMutationCount,
      patch.invalidMutationCount ?? 0,
    ),
    unresolvedIntentCount: Math.max(
      decayed.unresolvedIntentCount,
      patch.unresolvedIntentCount ?? 0,
    ),
  });
}
