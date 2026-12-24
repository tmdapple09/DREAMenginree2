# DREAM Lambda log

Newest run first.

## Run 2 (2026-12-24 07:36 UTC)

- **Rounds:** 18 (50 in its life so far)
- **Size:** 120 to 2152 neurons, 27,616,618 connections
- **Skill:** 86% to 91% right on links it never trained on, with the rest of the address hidden
- **The copy:** 2,307 files. 30 of 49 broken references connected: 0 new, 0 corrected, 0 undone this run

How it built itself:

- Round 33: grew new neurons, 150 neurons, 88%
- Round 34: kept its shape and practised, 150 neurons, 88%
- Round 35: grew new neurons, 187 neurons, 90%
- Round 36: grew new neurons, 233 neurons, 91%
- Round 37: grew new neurons, 291 neurons, 91%
- Round 38: grew new neurons, 363 neurons, 91%
- Round 39: grew new neurons, 453 neurons, 92%
- Round 40: grew new neurons, 566 neurons, 92%
- Round 41: took bigger learning steps, 566 neurons, 92%
- Round 42: grew new neurons, 707 neurons, 92%
- Round 43: grew new neurons, 883 neurons, 92%
- Round 44: grew new neurons, 1103 neurons, 92%
- Round 45: grew new neurons, 1378 neurons, 92%
- Round 46: took bigger learning steps, 1378 neurons, 92%
- Round 47: took bigger learning steps, 1378 neurons, 92%
- Round 48: grew new neurons, 1722 neurons, 91%
- Round 49: grew new neurons, 2152 neurons, 92%
- Round 50: took bigger learning steps, 2152 neurons, 91%

## Run 1 (2026-12-24 06:49 UTC)

- **Rounds:** 32 (32 in its life so far)
- **Size:** born with 120 neurons, 1,296,122 connections
- **Skill:** 86% right on links it never trained on, with the rest of the address hidden
- **The copy:** 2,307 files. 30 of 49 broken references connected: 30 new, 0 corrected, 0 undone this run

How it built itself:

- Round 1: kept its shape and practised, 32 neurons, 87%
- Round 2: grew new neurons, 40 neurons, 91%
- Round 3: kept its shape and practised, 40 neurons, 91%
- Round 4: took smaller learning steps, 40 neurons, 92%
- Round 5: grew new neurons, 50 neurons, 92%
- Round 6: took bigger learning steps, 50 neurons, 92%
- Round 7: grew new neurons, 62 neurons, 92%
- Round 8: grew new neurons, 77 neurons, 92%
- Round 9: took smaller learning steps, 77 neurons, 92%
- Round 10: took smaller learning steps, 77 neurons, 93%
- Round 11: kept its shape and practised, 77 neurons, 92%
- Round 12: kept its shape and practised, 77 neurons, 92%
- Round 13: took bigger learning steps, 77 neurons, 92%
- Round 14: took bigger learning steps, 77 neurons, 92%
- Round 15: took bigger learning steps, 77 neurons, 92%
- Round 16: took bigger learning steps, 77 neurons, 92%
- Round 17: took bigger learning steps, 77 neurons, 90%
- Round 18: kept its shape and practised, 77 neurons, 88%
- Round 19: grew new neurons, 96 neurons, 88%
- Round 20: kept its shape and practised, 96 neurons, 86%
- Round 21: took bigger learning steps, 96 neurons, 86%
- Round 22: kept its shape and practised, 96 neurons, 86%
- Round 23: took bigger learning steps, 96 neurons, 84%
- Round 24: kept its shape and practised, 96 neurons, 85%
- Round 25: kept its shape and practised, 96 neurons, 84%
- Round 26: kept its shape and practised, 96 neurons, 84%
- Round 27: grew new neurons, 120 neurons, 87%
- Round 28: took bigger learning steps, 120 neurons, 85%
- Round 29: kept its shape and practised, 120 neurons, 86%
- Round 30: kept its shape and practised, 120 neurons, 87%
- Round 31: took bigger learning steps, 120 neurons, 89%
- Round 32: kept its shape and practised, 120 neurons, 86%

What it changed in the copy:

- `.github/issue-triage/issue-753.md`: `docs/ACTION_AUDIT.md` to `../../docs/ACTION_AUDIT.md` (96% sure)
- `.github/issue-triage/issue-754.md`: `docs/ACTION_AUDIT.md` to `../../docs/ACTION_AUDIT.md` (96% sure)
- `hooks/useResponsive.ts`: `../ui/responsive` to `../components/ui-system/responsive` (100% sure)
- `scripts/postbuild.ts`: `../lib/adari` to `../engine/agents/adari` (96% sure)
- `tests/activity-first-protocol.test.ts`: `../lib/activity/types` to `../dreamr/activity/types` (100% sure)
- `tests/activity-first-protocol.test.ts`: `../lib/activity/scoring` to `../dreamr/activity/scoring` (100% sure)
- `tests/activity-first-protocol.test.ts`: `../lib/activity/aqs` to `../dreamr/activity/aqs` (100% sure)
- `tests/activity-first-protocol.test.ts`: `../lib/activity/visibility-score` to `../dreamr/activity/visibility-score` (99% sure)
- `tests/coercion-table.test.ts`: `../lib/runtime/coercionTable` to `../engine/runtime/coercionTable` (100% sure)
- `tests/collector-extended.test.ts`: `../lib/observability/collector` to `../engine/observability/collector` (100% sure)
- `tests/compositeengin-features.test.ts`: `../lib/composite/motionCapture` to `../engins/contentengin/composite/motionCapture` (97% sure)
- `tests/compositeengin-features.test.ts`: `../lib/composite/compositor` to `../engins/contentengin/composite/compositor` (97% sure)
- `tests/compositeengin-features.test.ts`: `../lib/composite/rotoscope` to `../engins/contentengin/composite/rotoscope` (93% sure)
- `tests/compositeengin-features.test.ts`: `../lib/composite/fxSimulation` to `../engins/contentengin/composite/fxSimulation` (96% sure)
- `tests/compositeengin-features.test.ts`: `../lib/composite/matchmover` to `../engins/contentengin/composite/matchmover` (98% sure)
- `tests/contentengin-features.test.ts`: `../lib/content/transcriptEditor` to `../engins/contentengin/content/transcriptEditor` (98% sure)
- `tests/contentengin-features.test.ts`: `../lib/content/voiceClone` to `../engins/contentengin/content/voiceClone` (100% sure)
- `tests/data-transform-extended.test.ts`: `../lib/data-transform` to `../engine/data-transform` (99% sure)
- `tests/drop-target-registry.test.ts`: `../lib/runtime/dropTargetRegistry` to `../engine/runtime/dropTargetRegistry` (98% sure)
- `tests/drop-target-registry.test.ts`: `../lib/runtime/coercionTable` to `../engine/runtime/coercionTable` (98% sure)
- `tests/engin-workflow.test.ts`: `../lib/engins/workflowEngine` to `../engins/rulesets/workflowEngine` (100% sure)
- `tests/gameengin-power-systems.test.ts`: `../lib/gameengin/power-systems` to `../engins/gameengin/power-systems` (99% sure)
- `tests/instance-manager.test.ts`: `../lib/runtime/instanceManager` to `../engine/runtime/instanceManager` (100% sure)
- `tests/offline-queue.test.ts`: `../lib/runtime/offlineQueue` to `../engine/runtime/offlineQueue` (99% sure)
- `tests/platform-utils.test.ts`: `../lib/platform/index` to `../engins/gameengin/platform` (97% sure)
- `tests/readme-autosync.test.ts`: `../lib/dreams/types` to `../engine/dreams/types` (100% sure)
- `tests/responsive.test.ts`: `../lib/ui/responsive` to `../components/ui-system/responsive` (100% sure)
- `tests/swap-manager-extended.test.ts`: `../lib/runtime/swapManager` to `../engine/runtime/swapManager` (99% sure)
- `tests/tech-foundation.test.ts`: `../lib/supabase/vector` to `../supabase/vector` (98% sure)
- `tests/utils-extended.test.ts`: `../lib/utils` to `../utils` (99% sure)
