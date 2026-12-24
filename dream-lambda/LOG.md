# DREAM Lambda log

Newest run first.

## Run 4 (2026-12-24 23:18 UTC)

**How well it knows your code: 49%.** That is how often its first guess is right about which part of the app belongs in a place it was never shown. Its never-trained twin gets 18%. The right answer is in its first ten guesses 91% of the time (the twin: 71%).

| | Before this run | After |
| --- | --- | --- |
| Does the whole app build? | No | Yes |
| Things the app asks for that are not there | 77 | 55 |
| Compile errors | 10 | 4 |
| Size of the code (words and symbols) | 725,794 | 720,229 |
| Rounds in its life | 114 | 126 |

### What it wrote (131 changes in 207 files)

Every change was compiled with everything that leans on it, then run and compared with how things worked before. The whole app was built after every round that changed something.

- Wrote the missing file `engins/gameReadyIntegrity.ts` with `computeIndexedGeometryDigest`, `digestObject`, `sha256Hex`, `verifyGameReadyCertificate`, `verifySha256Integrity`. 6 files were asking for it.
- `/projects` led nowhere. 1 file that sent people there now sends them to `/engines/code/projects`. It was 98% sure.
- `/reset-password` led nowhere. 1 file that sent people there now sends them to `/auth/reset-password`. It was 98% sure.
- `/account/settings` led nowhere. 1 file that sent people there now sends them to `/settings/account`. It was 97% sure.
- `/app/daydream/code` led nowhere. 1 file that sent people there now sends them to `/daydream/code`. It was 96% sure.
- `/app/daydream/create` led nowhere. 1 file that sent people there now sends them to `/daydream/create`. It was 91% sure.
- `/app/daydream/brand` led nowhere. 1 file that sent people there now sends them to `/daydream/brand`. It was 90% sure.
- `/app/daydream/lab` led nowhere. 1 file that sent people there now sends them to `/daydream/lab`. It was 89% sure.
- `/account/delete` led nowhere. 1 file that sent people there now sends them to `/settings/account`. It was 86% sure.
- `/app/daydream/games` led nowhere. 1 file that sent people there now sends them to `/daydream/games`. It was 84% sure.
- `/help` led nowhere. 1 file that sent people there now sends them to `/settings/help`. It was 78% sure.
- `/create` led nowhere. 4 files that sent people there now send them to `/daydream/create`. It was 69% sure.
- `/dreams` led nowhere. 1 file that sent people there now sends them to `/settings/dreams`. It was 61% sure.
- `/account/security` led nowhere. 1 file that sent people there now sends them to `/settings/security`. It was 52% sure.
- Wrote the page `/privacy`. The app sent people there but it did not exist. It shows `PrivacyPanel`, which was finished but no page showed it. It was 50% sure.
- `/game` led nowhere. 1 file that sent people there now sends them to `/gameengin/cartridges`. It was 56% sure.
- Wrote `ToggleButton` in `components/ui/dream.ToggleButton.tsx`. The same code was written out in 6 places in 6 files; they all use it now. That is 240 words and symbols less code.
- Wrote `sumOf` in `utils/shared.ts`. The same code was written out in 24 places in 14 files; they all use it now. That is 127 words and symbols less code.
- Wrote `messageOf` in `utils/shared.ts`. The same code was written out in 22 places in 9 files; they all use it now. That is 123 words and symbols less code.
- `parseCode` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 127 words and symbols less code.
- `extractTSSymbols` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 116 words and symbols less code.
- `extractRustSymbols` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 104 words and symbols less code.
- `extractGoSymbols` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 89 words and symbols less code.
- Wrote `capsTextStyle` in `utils/shared.ts`. The same code was written out in 19 places in 5 files; they all use it now. That is 147 words and symbols less code.
- `cross` was written out 3 times. Now it is written once, in `engins/isosurfaceDualContouring.ts`. That is 82 words and symbols less code.
- `useAgentSession` was written out 2 times. Now it is written once, in `engins/useAgentSession.ts`. That is 132 words and symbols less code.
- Wrote `buttonStyle` in `components/panels/shared.ts`. The same code was written out in 8 places in 8 files; they all use it now. That is 98 words and symbols less code.
- Wrote `ArrowButton` in `components/panels/dream.ArrowButton.tsx`. The same code was written out in 8 places in 8 files; they all use it now. That is 97 words and symbols less code.
- `Toggle` was written out 6 times. Now it is written once, in `components/ui/dream.Toggle.tsx`. That is 82 words and symbols less code.
- `extractPythonSymbols` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 71 words and symbols less code.
- `checkPythonIndent` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 71 words and symbols less code.
- Wrote `runtimeLoadOf` in `engine/runtimeLoadOf.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 84 words and symbols less code.
- `stableJson` was written out 2 times. Now it is written once, in `engine/shared.ts`. That is 59 words and symbols less code.
- `createAutoSave` was written out 2 times. Now it is written once, in `engine/createAutoSave.ts`. That is 55 words and symbols less code.
- Wrote `unauthorizedResponse` in `utils/unauthorizedResponse.ts`. The same code was written out in 15 places in 9 files; they all use it now. That is 75 words and symbols less code.
- Wrote `newId` in `utils/shared.ts`. The same code was written out in 7 places in 6 files; they all use it now. That is 75 words and symbols less code.
- Wrote `extentHandler` in `dreamr/components/dreamrfeed.tsx`. The same code was written out in 3 places in one file; they all use it now. That is 108 words and symbols less code.
- Wrote `rowStyle` in `engins/shared.ts`. The same code was written out in 13 places in 2 files; they all use it now. That is 75 words and symbols less code.
- Wrote `dimButtonStyle` in `utils/shared.ts`. The same code was written out in 5 places in 3 files; they all use it now. That is 75 words and symbols less code.
- Wrote `glassCardStyle` in `app/about/page.tsx`. The same code was written out in 7 places in one file; they all use it now. That is 73 words and symbols less code.
- Wrote `headerStyle` in `components/panels/shared.ts`. The same code was written out in 8 places in 8 files; they all use it now. That is 72 words and symbols less code.
- Wrote `dollarSignStyle` in `utils/shared.ts`. The same code was written out in 7 places in 3 files; they all use it now. That is 69 words and symbols less code.
- Wrote `barStyle` in `engins/engin.StarMakerEngin.tsx`. The same code was written out in 11 places in one file; they all use it now. That is 65 words and symbols less code.
- Wrote `SoftRow` in `components/ui/dream.SoftRow.tsx`. The same code was written out in 3 places in 3 files; they all use it now. That is 66 words and symbols less code.
- Wrote `boldCardStyle` in `utils/shared.ts`. The same code was written out in 7 places in 7 files; they all use it now. That is 61 words and symbols less code.
- Wrote `inputStyle` in `utils/shared.ts`. The same code was written out in 5 places in 2 files; they all use it now. That is 61 words and symbols less code.
- Wrote `dimTextStyle` in `utils/shared.ts`. The same code was written out in 12 places in 7 files; they all use it now. That is 60 words and symbols less code.
- Wrote `ArrowLink` in `components/ui/dream.ArrowLink.tsx`. The same code was written out in 6 places in 6 files; they all use it now. That is 67 words and symbols less code.
- `/notifications` led nowhere. 1 file that sent people there now sends them to `/settings/notifications`. It was 52% sure.
- `WIDGETS` was written out 2 times. Now it is written once, in `utils/shared.ts`. That is 94 words and symbols less code.
- Wrote `targetHandler` in `utils/shared.ts`. The same code was written out in 11 places in 3 files; they all use it now. That is 67 words and symbols less code.
- Wrote `lengthOf` in `utils/shared.ts`. The same code was written out in 17 places in 13 files; they all use it now. That is 61 words and symbols less code.
- Wrote `RaisedKnob` in `components/ui/dream.RaisedKnob.tsx`. The same code was written out in 4 places in 2 files; they all use it now. That is 51 words and symbols less code.
- `sub` was written out 3 times. Now it is written once, in `engins/isosurfaceDualContouring.ts`. That is 46 words and symbols less code.
- Wrote `magnitudeOf` in `utils/shared.ts`. The same code was written out in 5 places in 2 files; they all use it now. That is 56 words and symbols less code.
- `LANG_ALIASES` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 66 words and symbols less code.
- `NAV_ITEMS` was written out 3 times. Now it is written once, in `utils/shared.ts`. That is 56 words and symbols less code.
- Wrote `errorMessageOf` in `utils/errorMessageOf.ts`. The same code was written out in 13 places in 5 files; they all use it now. That is 62 words and symbols less code.
- `relTime` was written out 2 times. Now it is written once, in `utils/shared.ts`. That is 43 words and symbols less code.
- Wrote `PickOverlay` in `components/ui/dream.PickOverlay.tsx`. The same code was written out in 3 places in 3 files; they all use it now. That is 48 words and symbols less code.
- `/account/sessions` led nowhere. 1 file that sent people there now sends them to `/settings/account`. It was 53% sure.
- Wrote `cardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 4 files; they all use it now. That is 41 words and symbols less code.
- Wrote `enginRowStyle` in `utils/shared.ts`. The same code was written out in 10 places in 6 files; they all use it now. That is 48 words and symbols less code.
- Wrote `dimRowStyle` in `components/daydream/dream.LabDreamIDE.tsx`. The same code was written out in 4 places in one file; they all use it now. That is 46 words and symbols less code.
- Wrote `dimBoldRowStyle` in `components/daydream/dream.CodeDreamIDE.tsx`. The same code was written out in 4 places in one file; they all use it now. That is 46 words and symbols less code.
- `clamp` was written out 4 times. Now it is written once, in `engins/gameengin/games/madmaxi-wildfall-world.ts`. That is 38 words and symbols less code.
- `clamp` was written out 4 times. Now it is written once, in `engins/starmakerengin/music/starmaker.ts`. That is 37 words and symbols less code.
- `checkJSON` was written out 2 times. Now it is written once, in `engins/codeengin-ui/core/parser.ts`. That is 44 words and symbols less code.
- Wrote `SparklesBox` in `components/ui/dream.SparklesBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 43 words and symbols less code.
- Wrote `WorkflowRow` in `engins/dream.ForgeEngin.tsx`. The same code was written out in 2 places in one file; they all use it now. That is 48 words and symbols less code.
- Wrote `lightGradient` in `dreamr/components/dreamrfeed.tsx`. The same code was written out in 7 places in one file; they all use it now. That is 52 words and symbols less code.
- Wrote `EyeBar` in `components/ui/dream.EyeBar.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 43 words and symbols less code.
- `cross` was written out 2 times. Now it is written once, in `engins/shared.ts`. That is 34 words and symbols less code.
- Wrote `PrincipleGrid` in `app/about/page.tsx`. The same code was written out in 2 places in one file; they all use it now. That is 42 words and symbols less code.
- Wrote `ZapText` in `components/daydream/dream.ZapText.tsx`. The same code was written out in 4 places in 2 files; they all use it now. That is 38 words and symbols less code.
- Wrote `DescBox` in `components/ui/dream.DescBox.tsx`. The same code was written out in 4 places in 4 files; they all use it now. That is 36 words and symbols less code.
- Wrote `wideInputStyle` in `utils/shared.ts`. The same code was written out in 4 places in 3 files; they all use it now. That is 42 words and symbols less code.
- Wrote `matchedOf` in `engins/codeengin/diff/aiEditEngine.ts`. The same code was written out in 4 places in one file; they all use it now. That is 49 words and symbols less code.
- Wrote `BackButton` in `components/ui/dream.BackButton.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 31 words and symbols less code.
- Wrote `ShareRow` in `components/ui/dream.ShareRow.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 38 words and symbols less code.
- Wrote `AdsLink` in `components/ui/dream.AdsLink.tsx`. The same code was written out in 4 places in 2 files; they all use it now. That is 37 words and symbols less code.
- Wrote `boldTextStyle` in `components/daydream/dream.CodeDreamIDE.tsx`. The same code was written out in 6 places in one file; they all use it now. That is 42 words and symbols less code.
- Wrote `DceBox` in `components/ui/dream.DceBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 36 words and symbols less code.
- Wrote `capsBoldTextStyle` in `engins/engin.GameEngin.tsx`. The same code was written out in 5 places in one file; they all use it now. That is 39 words and symbols less code.
- Wrote `SideCard` in `components/ui/dream.SideCard.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 37 words and symbols less code.
- Wrote `SparklesCard` in `components/ui/dream.SparklesCard.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 46 words and symbols less code.
- Wrote `centeredCardStyle` in `engins/engin.BrandingEngin.tsx`. The same code was written out in 3 places in one file; they all use it now. That is 37 words and symbols less code.
- Wrote `settledOf` in `utils/shared.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 42 words and symbols less code.
- Wrote `linkCardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 3 files; they all use it now. That is 36 words and symbols less code.
- Wrote `loadedOf` in `utils/shared.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 68 words and symbols less code.
- Wrote `PencilBox` in `components/ui/dream.PencilBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 33 words and symbols less code.
- Wrote `messageResponse` in `utils/messageResponse.ts`. The same code was written out in 10 places in 8 files; they all use it now. That is 51 words and symbols less code.
- Wrote `filesOf` in `engins/gameengin/brain-reader.ts`. The same code was written out in 8 places in one file; they all use it now. That is 44 words and symbols less code.
- Wrote `crossOf` in `utils/shared.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 50 words and symbols less code.
- Wrote `binaryOf` in `engins/isosurfaceAssetPipeline.ts`. The same code was written out in 7 places in one file; they all use it now. That is 46 words and symbols less code.
- Wrote `glassRaisedCardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 4 files; they all use it now. That is 34 words and symbols less code.
- `normalizeQuat` was written out 2 times. Now it is written once, in `engins/renderengin/shared.ts`. That is 27 words and symbols less code.
- Wrote `boldSmallCardStyle` in `utils/shared.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 33 words and symbols less code.
- `performanceNow` was written out 3 times. Now it is written once, in `engine/engin-runtime/HotRuntime.ts`. That is 25 words and symbols less code.
- Wrote `boldTinyCardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 2 files; they all use it now. That is 32 words and symbols less code.
- Wrote `HeadingBox` in `components/ui/dream.HeadingBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 32 words and symbols less code.
- Wrote `buttonFor` in `dreamdmbar/dreamsurface.dreamdmbar.tsx`. The same code was written out in 2 places in one file; they all use it now. That is 42 words and symbols less code.
- Wrote `onEnter` in `utils/shared.ts`. The same code was written out in 13 places in 10 files; they all use it now. That is 42 words and symbols less code.
- `AgentPanel` was written out 2 times. Now it is written once, in `engins/AgentPanel.tsx`. That is 147 words and symbols less code.
- Wrote `cardFor` in `components/ui/dream.cardFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 25 words and symbols less code.
- Wrote `dotOf` in `utils/shared.ts`. The same code was written out in 5 places in 5 files; they all use it now. That is 37 words and symbols less code.
- Wrote `labCardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 2 files; they all use it now. That is 20 words and symbols less code.
- Wrote `codeStyle` in `components/daydream/dream.CodeDreamIDE.tsx`. The same code was written out in 2 places in one file; they all use it now. That is 34 words and symbols less code.
- Wrote `smallCodeStyle` in `components/daydream/dream.LabDreamIDE.tsx`. The same code was written out in 2 places in one file; they all use it now. That is 34 words and symbols less code.
- Wrote `textStyle` in `engins/engin.GameEngin.tsx`. The same code was written out in 5 places in one file; they all use it now. That is 33 words and symbols less code.
- Wrote `PageRow` in `components/ui/dream.PageRow.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 29 words and symbols less code.
- Wrote `ToggleBox` in `components/ui/dream.ToggleBox.tsx`. The same code was written out in 3 places in 2 files; they all use it now. That is 25 words and symbols less code.
- Wrote `ChannelBox` in `components/ui/dream.ChannelBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 25 words and symbols less code.
- `lerp` was written out 3 times. Now it is written once, in `engins/contentengin/composite/rotoscope.ts`. That is 25 words and symbols less code.
- Wrote `headingRowStyle` in `components/panels/shared.ts`. The same code was written out in 8 places in 8 files; they all use it now. That is 30 words and symbols less code.
- Wrote `spreadCardStyle` in `utils/shared.ts`. The same code was written out in 4 places in 3 files; they all use it now. That is 30 words and symbols less code.
- Wrote `publishingButtonFor` in `components/ui/dream.publishingButtonFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 22 words and symbols less code.
- Wrote `dimSmallTextStyle` in `utils/shared.ts`. The same code was written out in 7 places in 5 files; they all use it now. That is 29 words and symbols less code.
- Wrote `enginCardStyle` in `engins/engin.LabEngin.tsx`. The same code was written out in 3 places in one file; they all use it now. That is 29 words and symbols less code.
- Wrote `smallInputStyle` in `engins/engin.BrandingEngin.tsx`. The same code was written out in 3 places in one file; they all use it now. That is 31 words and symbols less code.
- Wrote `leaveCardStyle` in `engins/engin.BrandingEngin.tsx`. The same code was written out in 3 places in one file; they all use it now. That is 31 words and symbols less code.
- Wrote `avatarCardStyle` in `utils/shared.ts`. The same code was written out in 3 places in 3 files; they all use it now. That is 29 words and symbols less code.
- Wrote `ZapBox` in `components/ui/dream.ZapBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 25 words and symbols less code.
- Wrote `EditBox` in `components/ui/dream.EditBox.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 29 words and symbols less code.
- `mirrorConversationParticipants` was written out 2 times. Now it is written once, in `utils/shared.ts`. That is 21 words and symbols less code.
- Wrote `detailCardFor` in `components/ui/dream.detailCardFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 19 words and symbols less code.
- Wrote `linkFor` in `components/ui/dream.linkFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 11 words and symbols less code.
- Wrote `headingTextStyle` in `utils/shared.ts`. The same code was written out in 6 places in 2 files; they all use it now. That is 28 words and symbols less code.
- Wrote `emojiLinkFor` in `daydreams/emojiLinkFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 9 words and symbols less code.
- Wrote `itemFor` in `components/ui/dream.itemFor.tsx`. The same code was written out in 2 places in 2 files; they all use it now. That is 23 words and symbols less code.
- Wrote `unknownHandler` in `components/ui/dream.unknownHandler.tsx`. The same code was written out in 4 places in 2 files; they all use it now. That is 32 words and symbols less code.

Put back, because the whole app did not build with it:

- Wrote the page `/game`. The app sent people there but it did not exist. It shows `GameRemote`, which was finished but no page showed it.
- `/account/profile` led nowhere. 1 file that sent people there now sends them to `/edit-profiledream`.
- Wrote the page `/status`. The app sent people there but it did not exist. It shows `BabylonOptimizeroScene`, which was finished but no page showed it.
- `/forgot-password` led nowhere. 1 file that sent people there now sends them to `/auth/reset-password`.
- `/account/data-delete` led nowhere. 1 file that sent people there now sends them to `/engines/lab/data`.
- `/account/data-export` led nowhere. 1 file that sent people there now sends them to `/engines/lab/data`.
- `Toggle` was written out 6 times. Now it is written once, in `components/ui/dream.Toggle.tsx`.
- `checkBracketBalance` was written out 2 times. Now it is written once, in `engins/CodeEngin/core/parser.ts`.
- Wrote `ArrowButton` in `components/panels/dream.ArrowButton.tsx`. The same code was written out in 8 places in 8 files; they all use it now.
- `AgentPanel` was written out 2 times. Now it is written once, in `engins/AgentPanel.tsx`.
- Wrote `messageOf` in `utils/messageOf.ts`. The same code was written out in 35 places in 26 files; they all use it now.
- Wrote `meanOf` in `utils/shared.ts`. The same code was written out in 19 places in 12 files; they all use it now.

<details><summary>Every file it changed (207)</summary>

- `app/(internal)/idari-console/page.tsx`
- `app/about/page.tsx`
- `app/ads/create/page.tsx`
- `app/ads/slot/[id]/page.tsx`
- `app/api/ai/execute/route.ts`
- `app/api/connectors/[provider]/disconnect/route.ts`
- `app/api/dreams/transfer/route.ts`
- `app/api/home-layout/route.ts`
- `app/api/messages/route.ts`
- `app/api/metrics/platform/route.ts`
- `app/api/platform/errors/route.ts`
- `app/api/settings/appearance/route.ts`
- `app/api/settings/feed/route.ts`
- `app/api/settings/notifications/route.ts`
- `app/api/settings/privacy/route.ts`
- `app/api/user/layout/route.ts`
- `app/auth/reset-password/page.tsx`
- `app/auth/update-password/page.tsx`
- `app/connectors/page.tsx`
- `app/daydream/code/page.tsx`
- `app/daydream/create/page.tsx`
- `app/daydream/games/page.tsx`
- `app/daydream/lab/page.tsx`
- `app/daydream/music/upload/page.tsx`
- `app/dreamdmbar/_components/dreamr/algorithms/botDetector.ts`
- `app/dreamdmbar/_components/dreamr/dreamsurface.dreamr.tsx`
- `app/edit-profiledream/page.tsx`
- `app/engines/games/builder/page.tsx`
- `app/engines/games/library/page.tsx`
- `app/engines/games/scores/page.tsx`
- `app/feed-settings/dream.FeedSettingsClient.tsx`
- `app/join/page.tsx`
- `app/lab/new/page.tsx`
- `app/login/page.tsx`
- `app/marketplace/sell/page.tsx`
- `app/messages/new/page.tsx`
- `app/onboarding/page.tsx`
- `app/privacy/page.tsx`
- `app/settings/appearance/page.tsx`
- `app/settings/controls/dream.ControlsClient.tsx`
- `app/settings/controls/dream.PositionIndicatorToggle.tsx`
- `app/settings/data/dream.DataClient.tsx`
- `app/settings/help/page.tsx`
- `app/settings/privacy/dream.PrivacyClient.tsx`
- `app/settings/safety/page.tsx`
- `app/shop/sell/page.tsx`
- `app/view-profile/page.tsx`
- `components/branding/dream.Nav.tsx`
- `components/daydream/dream.CodeDreamIDE.tsx`
- `components/daydream/dream.LabDreamIDE.tsx`
- `components/daydream/dream.ZapText.tsx`
- `components/daydream/dream.shell.DaydreamShell.tsx`
- `components/daydream/dreamsurface.daydream.BrandDaydream.tsx`
- `components/draggable/dream.DraggableModule.tsx`
- `components/dream.AIAssistant.tsx`
- `components/dream.CreatePostModal.tsx`
- `components/dream.DrEamsVoiceAssistant.tsx`
- `components/dream.LandingHero.tsx`
- `components/dream.panel.IDariPanel.tsx`
- `components/dreamengin/dream.DREAMenginOS.tsx`
- `components/dreamengin/dream.bar.DrEamsSearchBar.tsx`
- `components/dreamengin/dream.scene.DrEamsScene.tsx`
- `components/dreamr/dream.panel.DreamRChannelPanel.tsx`
- `components/dreamr/dream.panel.DreamRCreatorPanel.tsx`
- `components/dreams/dream.widget.SuperDreamWidget.tsx`
- `components/engines/create/panels/dream.panel.CalendarPanel.tsx`
- `components/engines/create/panels/dream.panel.QueuePanel.tsx`
- `components/feed/dream.AlgorithmEngine.tsx`
- `components/home/dream.widget.DreamWidget.tsx`
- `components/landing/dream.scene.UniverseField.tsx`
- `components/offline/dream.OfflineRuntimeBootstrap.tsx`
- `components/panels/dream.ArrowButton.tsx`
- `components/panels/dream.panel.AlgorithmPanel.tsx`
- `components/panels/dream.panel.AppearancePanel.tsx`
- `components/panels/dream.panel.ControlsPanel.tsx`
- `components/panels/dream.panel.DataPanel.tsx`
- `components/panels/dream.panel.FeedSettingsPanel.tsx`
- `components/panels/dream.panel.HelpPanel.tsx`
- `components/panels/dream.panel.PrivacyPanel.tsx`
- `components/panels/dream.panel.ProfilePanel.tsx`
- `components/panels/dream.panel.SafetyPanel.tsx`
- `components/panels/dream.panel.SettingsPanel.tsx`
- `components/panels/dream.panel.WidgetsPanel.tsx`
- `components/panels/shared.ts`
- `components/profile/dream.widget.ProfileWidgetGrid.tsx`
- `components/shared-dream/dream.SharedDreamProvider.tsx`
- `components/shared-dream/dream.SharedDreamRuntime.tsx`
- `components/ui/dream.AdsLink.tsx`
- `components/ui/dream.ArrowLink.tsx`
- `components/ui/dream.BackButton.tsx`
- `components/ui/dream.ChannelBox.tsx`
- `components/ui/dream.DceBox.tsx`
- `components/ui/dream.DescBox.tsx`
- `components/ui/dream.EditBox.tsx`
- `components/ui/dream.EyeBar.tsx`
- `components/ui/dream.HeadingBox.tsx`
- `components/ui/dream.PageRow.tsx`
- `components/ui/dream.PencilBox.tsx`
- `components/ui/dream.PickOverlay.tsx`
- `components/ui/dream.RaisedKnob.tsx`
- `components/ui/dream.ShareRow.tsx`
- `components/ui/dream.SideCard.tsx`
- `components/ui/dream.SoftRow.tsx`
- `components/ui/dream.SparklesBox.tsx`
- `components/ui/dream.SparklesCard.tsx`
- `components/ui/dream.Toggle.tsx`
- `components/ui/dream.ToggleBox.tsx`
- `components/ui/dream.ToggleButton.tsx`
- `components/ui/dream.ZapBox.tsx`
- `components/ui/dream.cardFor.tsx`
- `components/ui/dream.detailCardFor.tsx`
- `components/ui/dream.itemFor.tsx`
- `components/ui/dream.linkFor.tsx`
- `components/ui/dream.publishingButtonFor.tsx`
- `components/ui/dream.unknownHandler.tsx`
- `coresurfaces/dreamsurface.EditProfileDream.tsx`
- `coresurfaces/dreamsurface.ViewProfile.tsx`
- `coresurfaces/home/buttons/button-groups.ts`
- `daydreams/code/page.tsx`
- `daydreams/create/page.tsx`
- `daydreams/emojiLinkFor.tsx`
- `daydreams/games/page.tsx`
- `daydreams/lab/page.tsx`
- `dr-eams/ai/tool-router.ts`
- `dreamdmbar/dreamsurface.dreamdmbar.tsx`
- `dreamr/bot-detection/swipe-physics.ts`
- `dreamr/botDetection.ts`
- `dreamr/components/dreamrfeed.tsx`
- `dreamr/social-feed.ts`
- `engine/agents/idariLoop.ts`
- `engine/createAutoSave.ts`
- `engine/dream-window/useDreamWindowActions.ts`
- `engine/dreams/dreamIntentBus.ts`
- `engine/engin-runtime/EnginDomainCores.ts`
- `engine/engin-runtime/EnginPerformanceProbe.ts`
- `engine/engin-runtime/EnginRuntime.ts`
- `engine/engin-runtime/HotRuntime.ts`
- `engine/gestures/touchGestures.ts`
- `engine/navigation/manifold.ts`
- `engine/navigation/quaternion.ts`
- `engine/observability/correlator.ts`
- `engine/observability/healthTrend.ts`
- `engine/offline/offlineCache.ts`
- `engine/rendering/babylon/createEngine.ts`
- `engine/rendering/god-tier/useGodTier.ts`
- `engine/rendering/warp/warpEngine.ts`
- `engine/rendering/webgpu.ts`
- `engine/runtime/dreamOSBus.ts`
- `engine/runtime/iEngine.ts`
- `engine/runtime/instanceManager.ts`
- `engine/runtime/runtimeContainer.ts`
- `engine/runtimeLoadOf.ts`
- `engine/scene/sceneState.ts`
- `engine/shared.ts`
- `engine/social/rss-feed.ts`
- `engine/user-sim/userSimAgent.ts`
- `engine/widgets/feed-resolver.ts`
- `engins/AgentPanel.tsx`
- `engins/CodeEngin/core/parser.ts`
- `engins/CodeEngin/modules/ai-co-pilot/dream.panel.AgentPanel.tsx`
- `engins/CodeEngin/modules/ai-co-pilot/useAgentSession.ts`
- `engins/codeengin-ui/core/parser.ts`
- `engins/codeengin-ui/modules/ai-co-pilot/dream.panel.AgentPanel.tsx`
- `engins/codeengin-ui/modules/ai-co-pilot/useAgentSession.ts`
- `engins/codeengin/diagnostics.ts`
- `engins/codeengin/diff/aiEditEngine.ts`
- `engins/contentengin/AssetViewport.tsx`
- `engins/contentengin/composite/matchmover.ts`
- `engins/contentengin/composite/rotoscope.ts`
- `engins/contentengin/content/transcriptEditor.ts`
- `engins/contentengin/pipeline/exportGlb.ts`
- `engins/contentengin/pipeline/validate.ts`
- `engins/contentengin/scan/gameReadyMeshBuilder.ts`
- `engins/contentengin/scan/intrinsicAssetScanner.ts`
- `engins/dream.ForgeEngin.tsx`
- `engins/engin.BrandingEngin.tsx`
- `engins/engin.CodeEngin.tsx`
- `engins/engin.GameEngin.tsx`
- `engins/engin.LabEngin.tsx`
- `engins/engin.StarMakerEngin.tsx`
- `engins/forgeengin/forge/forgeRituals.ts`
- `engins/gameReadyIntegrity.ts`
- `engins/gameengin/GameRuntime.tsx`
- `engins/gameengin/assets/BundleManifest.ts`
- `engins/gameengin/brain-reader.ts`
- `engins/gameengin/games/madmaxi-wildfall-world.ts`
- `engins/gameengin/games/performance-baseline.ts`
- `engins/isosurfaceAssetPipeline.ts`
- `engins/isosurfaceDualContouring.ts`
- `engins/renderengin/RenderEnginViewport.tsx`
- `engins/renderengin/advancedRendering.ts`
- `engins/renderengin/animation.ts`
- `engins/renderengin/assets.ts`
- `engins/renderengin/diagnostics.ts`
- `engins/renderengin/liveBenchmark.ts`
- `engins/renderengin/shared.ts`
- `engins/renderengin/wasmAcceleration.ts`
- `engins/shared.ts`
- `engins/starmakerengin/audio-fingerprint/peak-map.ts`
- `engins/starmakerengin/audioFingerprint.ts`
- `engins/starmakerengin/music/starmaker.ts`
- `engins/starmakerengin/music/starmakerDaw.ts`
- `engins/useAgentSession.ts`
- `utils/errorMessageOf.ts`
- `utils/messageResponse.ts`
- `utils/shared.ts`
- `utils/unauthorizedResponse.ts`

</details>

Brought up to date in what was already built, so it matches the new code:

- `Dreamengin.names.json`
- `VISUAL-SCHEMATIC.md`
- `build-memory/os-architecture-map.md`
- `build-memory/registry.json`
- `build-memory/ui-surfaces.json`
- `repo-visualizer/graph-stats.json`
- `repo-visualizer/graph.json`
- `src/engin/generated/engins.ts`
- `src/engin/generated/osArchitectureMap.ts`
- `src/engin/generated/surfaces.ts`

### Still missing (55)

The app sends people to these addresses, or asks these services for something, and nothing in the app fits well enough. They need something new from you.

| Address | Closest thing in the app | How sure |
| --- | --- | --- |
| `/api/profiles/search` | `/api/close-friends` | 56% |
| `/forgot-password` | `/auth/reset-password` | 55% |
| `/api/analytics` | `/api/connectors/status` | 52% |
| `/status` | `OfflineStatusPill` | 52% |
| `/account/data-delete` | `/engines/lab/data` | 42% |
| `/account/data-export` | `/engines/lab/data` | 42% |
| `/account/profile` | `/edit-profiledream` | 38% |
| `/account/connections` | `/settings/account` | 38% |
| `/account/2fa` | `/settings/account` | 35% |
| `/account/subscriptions` | `/settings/account` | 35% |
| `/api/settings/controls` | `/api/settings/feed` | 34% |
| `/account/payments` | `/settings/account` | 32% |
| `/api/widgets` | `/api/widgets/feed` | 31% |
| `/account/billing` | `/settings/account` | 30% |
| `/lab/*/edit` | `/lab` | 28% |
| `/api/account/delete` | `/api/music` | 26% |
| `/app/daydream/music` | `/daydream/music` | 23% |
| `/engines/game` | `GameRemote` | 17% |
| `/daydream/analytics` | `/daydream/games` | 15% |
| `/developer/diagnostics` | nothing fits | 15% |
| `/signup` | nothing fits | 10% |
| `/acceptable-use` | nothing fits | 8% |
| `/accessibility` | nothing fits | 4% |
| `/developer/webhooks` | nothing fits | 4% |
| `/social` | nothing fits | 4% |
| `/cookies` | nothing fits | 4% |
| `/integrations` | nothing fits | 4% |
| `/signin` | nothing fits | 4% |
| `/legal` | nothing fits | 4% |
| `/templates` | nothing fits | 4% |
| `/developer/sandbox` | nothing fits | 4% |
| `/updates` | nothing fits | 4% |
| `/disclaimer` | nothing fits | 4% |
| `/community` | nothing fits | 4% |
| `/affiliates` | nothing fits | 4% |
| `/blog` | nothing fits | 4% |
| `/careers` | nothing fits | 4% |
| `/compliance` | nothing fits | 4% |
| `/dashboard` | nothing fits | 4% |
| `/faq` | nothing fits | 4% |
| `/licensing` | nothing fits | 4% |
| `/newsletter` | nothing fits | 4% |
| `/partners` | nothing fits | 4% |
| `/support/feature` | nothing fits | 4% |
| `/support/ticket` | nothing fits | 4% |
| `/developer/api-keys` | nothing fits | 4% |
| `/developer/logs` | nothing fits | 4% |
| `/verify-email` | nothing fits | 4% |
| `/support/bug` | nothing fits | 4% |
| `/developer/usage` | nothing fits | 4% |
| `/developer` | nothing fits | 4% |
| `/terms` | nothing fits | 4% |
| `/press` | nothing fits | 4% |
| `/support/contact` | nothing fits | 3% |
| `/search` | nothing fits | 3% |

### How it built itself

Each round it writes code, practises on what the app is now, and looks for new neurons: ways through the app that point to the right part. New ones only stay if they make the whole network better at connections it never practised on.

| Round | Changes kept | Tried | Whole app builds | First guess right | In its top ten | New neurons |
| --- | --- | --- | --- | --- | --- | --- |
| 115 | 12 | 13 | yes | 43% | 88% | “the file it is in → files that lean on those → files those lean on → the parts in there”; “the words around it → parts named with those words → files that use them → files those lean on → the parts in there” |
| 116 | 0 | 13 | yes | 44% | 89% | “the words around it → parts those words go with → the words in their names → parts named with those words”; “the file it is in → files that lean on those → files those lean on → files those lean on → files those lean on → the parts in there” |
| 117 | 12 | 14 | yes | 47% | 89% | “the file it is in → the parts in there” |
| 118 | 12 | 14 | yes | 48% | 90% | none stayed |
| 119 | 12 | 14 | yes | 47% | 90% | “the words around it → parts those words go with → the words around those → parts named with those words”; “the file it is in → files that lean on those → files those lean on → files those lean on → parts used there”; “the words around it → parts those words go with → parts that use them” |
| 120 | 12 | 16 | yes | 48% | 90% | none stayed |
| 121 | 12 | 20 | yes | 48% | 90% | “the words around it → parts named with those words → the words around those → parts named with those words”; “the words around it → parts those words go with → files that use them → the parts in there” |
| 122 | 12 | 18 | yes | 48% | 91% | “the file it is in → files that lean on those → files those lean on → files those lean on → the parts in there → parts they use” |
| 123 | 11 | 24 | yes | 48% | 91% | “the file it is in → files those lean on → the parts in there” |
| 124 | 12 | 16 | yes | 49% | 91% | “the file it is in → the folder → files in that folder → the parts in there” |
| 125 | 12 | 16 | yes | 48% | 91% | none stayed |
| 126 | 12 | 18 | yes | 49% | 91% | none stayed |

It now has 9 ring neurons and 28 evidence neurons (13 of them it grew itself), 1,044 weights, and reads 9,657 parts of the app and 17,803 places where they lean on each other. It has taken 640 steps of `DREAM16Joint` in its life.

How often each kind of change has worked, in its whole life (this decides what it tries first):

- write repeated code once (style): kept 35 of 35
- write repeated code once (jsx): kept 26 of 26
- fix an address that led nowhere: kept 23 of 24
- write repeated code once (sum): kept 17 of 20
- share one copy (function): kept 20 of 20
- write repeated code once (handler): kept 11 of 12
- share one copy (component): kept 4 of 4
- share one copy (value): kept 3 of 3
- write repeated code once (data): kept 2 of 2
- share one copy (hook): kept 1 of 1
- write something missing: kept 1 of 1

Why it threw ideas away this run (it remembers them, so it does not try them again):

- 26 times: leans on a private type
- 7 times: leans on something private
- 4 times: did not compile
- 4 times: too many kinds of input
- 4 times: that file is taken
- 4 times: each one is kept apart by a key
- 2 times: it leans on something that changes later
- 1 time: the closest service does not take the same questions or give the same answers

Good to know:

- The network from before (114 rounds) could not be carried over whole, because this one is built differently. It is kept in `dream-lambda/memory/second-network/`, and this one still reads what it learned about the words in your code.

<details><summary>Which parts of DREAM16_Joint run, and what a computer cannot do</summary>

- DREAMLambda (the sixteen equations and how they are linked)
- DREAMRewrite (Kernel, Better, seek, Phi, install, undo, advance)
- DREAMFusion (share, sharedJoint, the plan that picks the cheaper of two equal ways)
- DREAMMachine (the network's own state and all its next… equations)
- DREAMJoint (gain, guided, grid, pick, winner)
- DREAMBridge (feed, opticalScale, DREAM16Joint)
- Not possible to run as written: `automatic`, `autoRun` and `DREAM` choose their own budget by a search that Lean proves exists but cannot carry out. `DREAM16Joint` is the same step with the budget given, and that is what runs.
- `stationary` in equation 02 speaks about every possible variation. A computer reports it for chosen directions only.
- Equation 16 (light) is worked out on a ring of 16 points. That is the only approximation; everything else is exact up to rounding.
- Proven, and used here: nothing is installed unless it is `Better`, so by its own score the app can never get worse; and `undo` puts back exactly what was there. Not proven: that it finds every improvement, or that it gets better every single time.

</details>

## Run 3 (2026-12-24 10:20 UTC)

- **Rounds:** 64 (114 in its life so far)
- **Size:** 8 quantum units, 1,396,614 connections
- **Skill, on files it never practised on:** fills in hidden code 16.9% right, finds the file a reference means 83.0% of the time. Its twin, the same size and never practised: 0.0% and 92.8%. The difference is what practice taught it. Measured once, after the last round, and nothing it learns depends on it.
- **The copy:** 2,307 files. 30 of 49 broken references connected (0 new, 0 corrected, 0 undone). 0 names changed.
- **Built on:** build-memory/actions.json (880 facts); build-memory/events.json (151 facts); build-memory/registry.json (12,436 facts); build-memory/routes.json (180 facts); build-memory/schema.json (0 facts); build-memory/ui-surfaces.json (622 facts); repo-visualizer/graph.json (5,040 connections); Dreamengin.names.json (4,826 names); 370 data files, 67 of them from the brain
- **Carried over:** the memory of the 2152-neuron network, 10,664 of its 10,664 words with 91% of what it had learned about them

How it built itself. The scores are its guesses while practising, before it learned from each one. "How it went" is against what it expected: past 2 either way leaves a permanent mark, less than that fades.

| Round | What it did | Units | Hidden code | Right file | How it went | Path straightness |
| --- | --- | --- | --- | --- | --- | --- |
| 51 | kept its shape and practised | 4 | 4.7% | 83.5% | +0.0 | 0.919 |
| 52 | took smaller learning steps | 4 | 7.4% | 89.0% | +4.1 marked | 0.712 |
| 53 | kept its shape and practised | 4 | 9.2% | 89.5% | +1.2 | 0.918 |
| 54 | took smaller learning steps | 4 | 10.1% | 88.8% | +0.1 | 0.920 |
| 55 | took smaller learning steps | 4 | 10.5% | 89.4% | +0.0 | 0.929 |
| 56 | took smaller learning steps | 4 | 10.7% | 89.3% | -0.3 | 0.921 |
| 57 | took smaller learning steps | 4 | 13.7% | 89.9% | +0.8 | 0.933 |
| 58 | took smaller learning steps | 4 | 13.4% | 90.0% | -0.3 | 0.935 |
| 59 | took smaller learning steps | 4 | 14.2% | 89.0% | -0.6 | 0.944 |
| 60 | took smaller learning steps | 4 | 14.1% | 90.1% | -0.2 | 0.945 |
| 61 | took smaller learning steps | 4 | 14.6% | 89.8% | -0.3 | 0.940 |
| 62 | took smaller learning steps | 4 | 14.8% | 89.6% | -0.4 | 0.942 |
| 63 | took smaller learning steps | 4 | 14.3% | 89.5% | -0.8 | 0.945 |
| 64 | equation 03 propagator cut (sprang back) | 4 | 14.4% | 90.3% | +0.2 | 0.944 |
| 65 | kept its shape and practised | 4 | 14.9% | 89.5% | -0.2 | 0.944 |
| 66 | equation 08 forward diffusion cut (sprang back) | 4 | 14.2% | 89.5% | -0.6 | 0.946 |
| 67 | took smaller learning steps | 4 | 15.2% | 90.3% | +0.5 | 0.948 |
| 68 | took smaller learning steps | 4 | 13.5% | 90.4% | -1.2 | 0.947 |
| 69 | took smaller learning steps | 4 | 15.0% | 89.5% | +0.0 | 0.945 |
| 70 | took smaller learning steps | 4 | 15.1% | 90.1% | +0.6 | 0.947 |
| 71 | took smaller learning steps | 4 | 13.6% | 89.9% | -1.3 | 0.948 |
| 72 | followed the straightest path in the geometry of its answers | 4 | 15.5% | 90.0% | +1.3 | 0.841 |
| 73 | took smaller learning steps | 4 | 14.2% | 89.6% | -0.9 | 0.945 |
| 74 | followed the straightest path in the geometry of its answers | 4 | 14.8% | 89.8% | +0.4 | 0.833 |
| 75 | took bigger learning steps | 4 | 16.2% | 89.7% | +1.1 | 0.945 |
| 76 | took smaller learning steps | 4 | 14.7% | 90.1% | -0.7 | 0.944 |
| 77 | took smaller learning steps | 4 | 16.0% | 89.8% | +0.5 | 0.942 |
| 78 | took smaller learning steps | 4 | 15.5% | 90.1% | -0.2 | 0.946 |
| 79 | followed the straightest path in the geometry of its answers | 4 | 14.0% | 90.4% | -1.4 | 0.837 |
| 80 | took smaller learning steps | 4 | 16.1% | 89.8% | +1.0 | 0.939 |
| 81 | took smaller learning steps | 4 | 15.4% | 90.2% | -0.0 | 0.941 |
| 82 | equation 12 evidence bound cut (sprang back) | 4 | 15.0% | 90.1% | -0.6 | 0.947 |
| 83 | took smaller learning steps | 4 | 16.1% | 89.7% | -0.0 | 0.943 |
| 84 | took smaller learning steps | 4 | 15.2% | 89.5% | -1.4 | 0.940 |
| 85 | kept its shape and practised | 4 | 17.1% | 89.7% | +1.9 | 0.943 |
| 86 | took smaller learning steps | 4 | 16.3% | 89.9% | -0.2 | 0.942 |
| 87 | took smaller learning steps | 4 | 15.8% | 90.0% | -0.7 | 0.942 |
| 88 | grew two quantum units | 6 | 16.2% | 89.9% | +0.0 | 0.937 |
| 89 | took smaller learning steps | 6 | 15.8% | 89.8% | -0.5 | 0.937 |
| 90 | took smaller learning steps | 6 | 15.3% | 89.5% | -1.1 | 0.942 |
| 91 | took bigger learning steps | 6 | 15.2% | 89.8% | +0.1 | 0.943 |
| 92 | took smaller learning steps | 6 | 15.6% | 90.3% | +1.5 | 0.942 |
| 93 | equation 04 currents cut (sprang back) | 6 | 16.4% | 89.4% | +0.2 | 0.941 |
| 94 | took smaller learning steps | 6 | 15.6% | 90.2% | +0.3 | 0.941 |
| 95 | took smaller learning steps | 6 | 16.5% | 90.1% | +1.1 | 0.932 |
| 96 | took smaller learning steps | 6 | 16.0% | 90.2% | -0.5 | 0.939 |
| 97 | took smaller learning steps | 6 | 16.5% | 89.7% | -0.5 | 0.937 |
| 98 | equation 12 evidence bound cut (sprang back) | 6 | 15.5% | 89.4% | -2.1 marked | 0.938 |
| 99 | took smaller learning steps | 6 | 16.5% | 89.7% | -0.3 | 0.943 |
| 100 | took smaller learning steps | 6 | 16.9% | 89.7% | +0.5 | 0.937 |
| 101 | followed the straightest path in the geometry of its answers | 6 | 16.8% | 89.3% | -0.8 | 0.804 |
| 102 | took bigger learning steps | 6 | 15.8% | 90.2% | -0.5 | 0.938 |
| 103 | took smaller learning steps | 6 | 16.7% | 90.1% | +1.3 | 0.935 |
| 104 | took smaller learning steps | 6 | 17.2% | 90.3% | +1.2 | 0.937 |
| 105 | took smaller learning steps | 6 | 16.1% | 89.4% | -2.9 marked | 0.937 |
| 106 | pulse reversed (sprang back) | 6 | 16.7% | 89.6% | -0.0 | 0.927 |
| 107 | took smaller learning steps | 6 | 18.1% | 89.6% | +1.1 | 0.914 |
| 108 | followed the straightest path in the geometry of its answers | 6 | 17.5% | 90.4% | +0.1 | 0.799 |
| 109 | took smaller learning steps | 6 | 16.0% | 90.2% | -2.3 marked | 0.935 |
| 110 | equation 03 propagator cut (sprang back) | 6 | 16.9% | 90.2% | -0.2 | 0.937 |
| 111 | kept its shape and practised | 6 | 16.7% | 89.9% | -1.0 | 0.933 |
| 112 | grew two quantum units | 8 | 17.3% | 89.2% | -0.5 | 0.934 |
| 113 | kept its shape and practised | 8 | 17.0% | 89.8% | -0.0 | 0.930 |
| 114 | followed the straightest path in the geometry of its answers | 8 | 17.1% | 89.8% | -0.0 | 0.795 |

Its permanent marks (what it leans toward or away from from now on):

- For took smaller learning steps: +0.8
- Against changing its own program: -0.1
- Against equation 12 evidence bound cut: -0.1

Where it goes wrong most (it practises these more):

- `app/mission/page.tsx`
- `engine/vm/index.ts`
- `components/customize/dream.GlobalCustomizeUI.tsx`
- `engine/editor/universalEditor.ts`
- `components/contentengin/ExportPanel.tsx`

What it has down best:

- `engins/gameengin/index.ts`
- `src/engin/generated/osArchitectureMap.ts`
- `engine/generated/osArchitectureMap.ts`
- `tailwind.config.ts`
- `engins/forgeengin/forge-ngn/piece-registry.ts`

Straight paths and learning, over 64 rounds: correlation -0.33 between how straight a round's path was and how well it went (+1 means straighter always went better, 0 means no link). It took the straightest path in the geometry of its answers 6 times.

What it brought up to date in what was already built:

- `Dreamengin.names.json`
- `VISUAL-SCHEMATIC.md`
- `build-memory/os-architecture-map.md`
- `build-memory/registry.json`
- `repo-visualizer/graph-stats.json`
- `repo-visualizer/graph.json`
- `src/engin/generated/osArchitectureMap.ts`
- `src/engin/generated/systems.ts`

Its own program (how it computes, which it rewrites itself):

- Now: 7 of 7 parts on; 16 of 16 equations wired; pulse as it is; thought settles 3 steps.
- Changes tried this run: 7. Stayed: 0. 0 have stayed in its life so far, and every earlier program is saved.

How much it listens to each equation:

| Equation | Wired in | Listens |
| --- | --- | --- |
| 04 currents | yes | 0.017 |
| 08 forward diffusion | yes | 0.011 |
| 01 Lindblad | yes | 0.010 |
| 15 spike timing | yes | 0.010 |
| 09 reverse diffusion | yes | 0.010 |
| 10 neural ODE | yes | 0.009 |
| 02 optimal control | yes | 0.009 |
| 14 gating | yes | 0.009 |
| 16 optics | yes | 0.009 |
| 07 Boltzmann | yes | 0.009 |
| 05 continuity and Poisson | yes | 0.009 |
| 03 propagator | yes | 0.008 |
| 13 membrane voltage | yes | 0.008 |
| 11 flow matching | yes | 0.008 |
| 12 evidence bound | yes | 0.008 |
| 06 Schrodinger | yes | 0.007 |

Names: not changed yet; in practice it is not right 95 times in 100.

Files that read almost the same (left alone):

- `engine/generated/surfaces.ts` and `src/engin/generated/surfaces.ts`
- `engins/CodeEngin/modules/ai-co-pilot/useAgentSession.ts` and `engins/codeengin-ui/modules/ai-co-pilot/useAgentSession.ts`
- `engins/CodeEngin/core/parser.ts` and `engins/codeengin-ui/core/parser.ts`
- `engine/generated/osArchitectureMap.ts` and `src/engin/generated/osArchitectureMap.ts`
- `engins/CodeEngin/modules/ai-co-pilot/dream.panel.AgentPanel.tsx` and `engins/codeengin-ui/modules/ai-co-pilot/dream.panel.AgentPanel.tsx`
- `app/engines/games/builder/page.tsx` and `app/engines/games/scores/page.tsx`
- `app/engines/code/ai/page.tsx` and `app/engines/code/projects/page.tsx`
- `app/engines/lab/experiments/page.tsx` and `app/engines/lab/quantum/page.tsx`
- `app/engines/music/arrange/page.tsx` and `app/engines/music/studio/page.tsx`
- `app/engines/music/arrange/page.tsx` and `app/engines/music/library/page.tsx`

Where the repository is least like itself (left alone):

- `next-env.d.ts`
- `tests/setup-env.ts`
- `tailwindcss-animate.d.ts`
- `engine/dreamnav/tau.ts`
- `src/engin/generated/brain.ts`
- `scripts/postbuild.ts`
- `engine/generated/brain.ts`
- `components/games/css-modules.d.ts`
- `src/engin/generated/rulesets.ts`
- `postcss.config.js`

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
