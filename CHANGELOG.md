# Changelog

## [3.10.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.9.1...v3.10.0) (2027-01-01)


### Features

* report a claude setup-token token as working in /anthropic-auth:status ([28742b2](https://github.com/gotgenes/pi-anthropic-auth/commit/28742b2e3d6a1d61027b432002596414ad042966))
* point CLAUDE_CODE_OAUTH_TOKEN users to ANTHROPIC_OAUTH_TOKEN in /anthropic-auth:status ([169bf57](https://github.com/gotgenes/pi-anthropic-auth/commit/169bf57747edc0b54a4cfe30e09e1f218b6f16ee))

### Documentation

* explain how to use a claude setup-token token ([ac51316](https://github.com/gotgenes/pi-anthropic-auth/commit/ac51316c0e14c4af2084da8fdefe15e29f430c29))

## [3.9.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.9.0...v3.9.1) (2026-12-26)


### Bug Fixes

* recognize Pi-Bolt's default preamble ([e473419](https://github.com/gotgenes/pi-anthropic-auth/commit/e4734197e7fe7ba55d0fe2837e05a3c95b6d186d))

### Documentation

* say that the preamble list also covers forks of Pi ([c1baff0](https://github.com/gotgenes/pi-anthropic-auth/commit/c1baff02263d893efe0279bf138a77d9ea74aaae)), closes [#96](https://github.com/gotgenes/pi-anthropic-auth/issues/96)

## [3.9.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.8.0...v3.9.0) (2026-12-11)


### Features

* run the OAuth transport without Node.js APIs, so Workers need no nodejs_compat ([2ca70de](https://github.com/gotgenes/pi-anthropic-auth/commit/2ca70de679c1f3ddf56dcb889938ea1658afe3cc)), closes [#94](https://github.com/gotgenes/pi-anthropic-auth/issues/94)

### Documentation

* document the Node-free OAuth transport ([f1fdfc5](https://github.com/gotgenes/pi-anthropic-auth/commit/f1fdfc501e3daa6d2912e5e3153c661ec91c86d0))

## [3.8.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.7.0...v3.8.0) (2026-12-10)


### Features

* export the OAuth transport as @gotgenes/pi-anthropic-auth/oauth-transport ([9fab772](https://github.com/gotgenes/pi-anthropic-auth/commit/9fab7727e3d5d89b52f9fe3b5466660c9605a3a6))
* ship type declarations for the oauth-transport entry ([7fc121c](https://github.com/gotgenes/pi-anthropic-auth/commit/7fc121c4a8a910e7a50fab4a23b860de5a0e160f))
* stop installing pi-coding-agent for hosts that use only the OAuth transport ([d5e8430](https://github.com/gotgenes/pi-anthropic-auth/commit/d5e8430a0cd198233f2a13fcfb5227963fea9740))
* add withAnthropicOAuthShaping for pi-ai Models hosts such as pi-durable ([332cf26](https://github.com/gotgenes/pi-anthropic-auth/commit/332cf266ee5d343cfe0084ec0164ce50f4e2de23))

### Documentation

* document the oauth-transport entry for pi-ai hosts ([#93](https://github.com/gotgenes/pi-anthropic-auth/issues/93)) ([87a621e](https://github.com/gotgenes/pi-anthropic-auth/commit/87a621e7dcdc05490b5c8bc2b8128826ecc0d34b))
* narrow the docs-section residual for non-Pi hosts ([#93](https://github.com/gotgenes/pi-anthropic-auth/issues/93)) ([30e111c](https://github.com/gotgenes/pi-anthropic-auth/commit/30e111c83d9f3e0d7e46ceaceff3986880d74245))

## [3.7.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.6.0...v3.7.0) (2026-11-26)


### Features

* set the billing header's cc_entrypoint label in config.json ([3f702f7](https://github.com/gotgenes/pi-anthropic-auth/commit/3f702f70a30bca1179ab4c4f5a08188bf697786b))
* show the active entrypoint label in /anthropic-auth:status ([8e5c4c1](https://github.com/gotgenes/pi-anthropic-auth/commit/8e5c4c131bcf93d3c804da05108e723207547dd7))

### Documentation

* document the entrypoint config key ([#91](https://github.com/gotgenes/pi-anthropic-auth/issues/91)) ([a9ba4a8](https://github.com/gotgenes/pi-anthropic-auth/commit/a9ba4a81a31eccf26c7767b82006f78d0749c8bf))

## [3.6.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.5.0...v3.6.0) (2026-11-15)


### Features

* send Anthropic OAuth requests as message threads, with the billing header on every continuation ([46af01f](https://github.com/gotgenes/pi-anthropic-auth/commit/46af01f8889f3dea00c23f692c2b3705052fa8cb))

### Documentation

* record that OAuth requests use message threads with the billing header attached ([2b4625a](https://github.com/gotgenes/pi-anthropic-auth/commit/2b4625a8361beb6fb3bf96a9aed050e8ec4d7d88))

## [3.5.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.5...v3.5.0) (2026-11-13)


### Features

* warn when Pi's default prompt opens with a preamble shaping does not recognize ([bf1bdfc](https://github.com/gotgenes/pi-anthropic-auth/commit/bf1bdfcfed137136601ca122f405c56dcf3c22de))

### Bug Fixes

* strip Pi 1.5's reworded identity, docs, and tool filler from OAuth prompts ([213970b](https://github.com/gotgenes/pi-anthropic-auth/commit/213970b9dd9624cec6f45c6b7e1c85b1f8a0a7fe))
* report Claude Code 2.1.323 in the OAuth billing header ([1b724b0](https://github.com/gotgenes/pi-anthropic-auth/commit/1b724b042f6b8bf3317f5bac921a6b804112b1fa))

### Documentation

* document both Pi prompt wordings, the preamble warning, and the thread alarm ([e7b129a](https://github.com/gotgenes/pi-anthropic-auth/commit/e7b129af28eb3b6ee6c312addf1839592d1108d3))

### Miscellaneous Chores

* bump pi-ai and pi-coding-agent devDependencies to 1.5.2 ([d83f1e9](https://github.com/gotgenes/pi-anthropic-auth/commit/d83f1e9bd96996cc3a3de8ba88945d52ca4d92e8))

## [3.4.5](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.4...v3.4.5) (2026-11-13)


### Bug Fixes

* opt OAuth requests out of message threads so every request carries the billing header ([451f42d](https://github.com/gotgenes/pi-anthropic-auth/commit/451f42d6c68df606607080ad808934fc300573f6)), closes [#86](https://github.com/gotgenes/pi-anthropic-auth/issues/86)
* point header-less version rejections at Pi's own claude-cli version instead of the env override ([0f08565](https://github.com/gotgenes/pi-anthropic-auth/commit/0f08565b5651f9bb544ea1e4ebe8a1fc88ab300b)), closes [#86](https://github.com/gotgenes/pi-anthropic-auth/issues/86)

### Documentation

* document the message-thread opt-out and the header-less hint ([aae20fe](https://github.com/gotgenes/pi-anthropic-auth/commit/aae20fe53e01bd79bf64eb4a863df2d1ceb0ebce)), closes [#86](https://github.com/gotgenes/pi-anthropic-auth/issues/86)

## [3.4.4](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.3...v3.4.4) (2026-11-01)


### Documentation

* explain why the billing header reports sdk-cli ([3c21a83](https://github.com/gotgenes/pi-anthropic-auth/commit/3c21a83e53389a285919d235dec92fd308b2a20a)), closes [#83](https://github.com/gotgenes/pi-anthropic-auth/issues/83)
* explain why Pi uses the 5-hour window faster than Claude Code ([02828fd](https://github.com/gotgenes/pi-anthropic-auth/commit/02828fdd24582ab332281edb9783adf128b189d4)), closes [#83](https://github.com/gotgenes/pi-anthropic-auth/issues/83)
* attribute the sdk-* weighting claim to its upstream report ([7fb93d9](https://github.com/gotgenes/pi-anthropic-auth/commit/7fb93d90cc293a3f089c7e79854dda63777bcb27)), closes [#83](https://github.com/gotgenes/pi-anthropic-auth/issues/83)
* soften the sdk-cli entrypoint wording ([58abc25](https://github.com/gotgenes/pi-anthropic-auth/commit/58abc25a820f868285724f8ac41ad88c2913c0b3)), closes [#83](https://github.com/gotgenes/pi-anthropic-auth/issues/83)

## [3.4.3](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.2...v3.4.3) (2026-10-16)


### Documentation

* point carriesEffort at the compat flag instead of a model list ([959c859](https://github.com/gotgenes/pi-anthropic-auth/commit/959c859a8666c811af09c121f54659d047361c1a))
* correct stale >=0.80.8 peer-floor references to >=0.86.0 ([ce3e2be](https://github.com/gotgenes/pi-anthropic-auth/commit/ce3e2be12953eec38ec69e043a562b858b0ff0aa))
* point managed-effort model lists at the compat flag and drift suite ([f222b28](https://github.com/gotgenes/pi-anthropic-auth/commit/f222b281890d39fd4fbd80e8184f179fa92488d1))

### Miscellaneous Chores

* bump pi-ai and pi-coding-agent devDependencies to 1.3.0 ([b3884c8](https://github.com/gotgenes/pi-anthropic-auth/commit/b3884c8958b362f0e39ec446ebe29c377230d94d))

## [3.4.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.1...v3.4.2) (2026-10-01)


### Documentation

* note pi 1.0.0's headless copy-code login in README ([29f99c1](https://github.com/gotgenes/pi-anthropic-auth/commit/29f99c1b2e692465d15f7efc0898e54af558414a))

### Miscellaneous Chores

* bump pi-ai and pi-coding-agent devDependencies to 1.0.0 ([7df1b17](https://github.com/gotgenes/pi-anthropic-auth/commit/7df1b17e0a125276cb72c6032b9d21ca3f53a68c))

## [3.4.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.4.0...v3.4.1) (2026-09-30)


### Documentation

* name supportsMidConvoEffort as the managed-effort source of truth ([#82](https://github.com/gotgenes/pi-anthropic-auth/issues/82)) ([f5f9c47](https://github.com/gotgenes/pi-anthropic-auth/commit/f5f9c47a7266b97db5bde713fbddc291c3f8feb5))
* record claude-sonnet-5-5 accepting cc_version 2.1.280 ([#82](https://github.com/gotgenes/pi-anthropic-auth/issues/82)) ([474285c](https://github.com/gotgenes/pi-anthropic-auth/commit/474285c3a0afbb00c0ecab2ea293b8fd6a1b5731))
* correct loader modes for the bundled Node distribution ([#82](https://github.com/gotgenes/pi-anthropic-auth/issues/82)) ([ee818cf](https://github.com/gotgenes/pi-anthropic-auth/commit/ee818cf1fde111e4eda75af86470430bfd4b5ff3))
* finish the loader 'aliases' wording sweep ([#82](https://github.com/gotgenes/pi-anthropic-auth/issues/82)) ([c743201](https://github.com/gotgenes/pi-anthropic-auth/commit/c74320138f176c643774460f9062bb07e2f7e3cc))

## [3.4.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.3.3...v3.4.0) (2026-09-30)


### Features

* show per-provider subscription info in /anthropic-auth:status ([#80](https://github.com/gotgenes/pi-anthropic-auth/issues/80)) ([2a522c7](https://github.com/gotgenes/pi-anthropic-auth/commit/2a522c7d99a192a98f69c166fb35252694d28b4b))
* offer --account completion for /anthropic-auth:status ([ed8864d](https://github.com/gotgenes/pi-anthropic-auth/commit/ed8864db4e1d371ee82ee0a6db4439fad4bab969))

### Documentation

* document status account lines and --account ([#80](https://github.com/gotgenes/pi-anthropic-auth/issues/80)) ([ebbc2df](https://github.com/gotgenes/pi-anthropic-auth/commit/ebbc2df6fe4d613f7cf5af6c4724cf39109dbc32))

## [3.3.3](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.3.2...v3.3.3) (2026-09-29)


### Miscellaneous Chores

* bump pi devDependencies to 0.99.1 ([#81](https://github.com/gotgenes/pi-anthropic-auth/issues/81)) ([d14d9bd](https://github.com/gotgenes/pi-anthropic-auth/commit/d14d9bdad0ffe7ba28b3802b5a1eeebd3e8798e6))

## [3.3.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.3.1...v3.3.2) (2026-09-24)


### Bug Fixes

* keep Pi's per-message effort on managed-effort models ([65b14d2](https://github.com/gotgenes/pi-anthropic-auth/commit/65b14d2ec1738be93565b25cb86ddf0140a4adfa))

### Documentation

* record that effort-carrying system messages survive shaping ([#79](https://github.com/gotgenes/pi-anthropic-auth/issues/79)) ([55f876a](https://github.com/gotgenes/pi-anthropic-auth/commit/55f876ab1072efe8dc580a065fe1a51da0571f9e))

## [3.3.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.3.0...v3.3.1) (2026-09-24)


### Documentation

* record the compat-dispatch re-examination for pi 0.81-0.87 ([#53](https://github.com/gotgenes/pi-anthropic-auth/issues/53)) ([cd9e752](https://github.com/gotgenes/pi-anthropic-auth/commit/cd9e752aca26ae0f9813e190ba1ea35ad1a14968))
* recommend ctx.modelRegistry.streamSimple for background agents ([#53](https://github.com/gotgenes/pi-anthropic-auth/issues/53)) ([28b56c8](https://github.com/gotgenes/pi-anthropic-auth/commit/28b56c8dd105a940d29c1ff016dd88fc4e754a00))
* narrow the documented compat-dispatch gap in agent docs ([#53](https://github.com/gotgenes/pi-anthropic-auth/issues/53)) ([089628f](https://github.com/gotgenes/pi-anthropic-auth/commit/089628f762871d262dc28eafe395e2b86b795149))

## [3.3.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.2.2...v3.3.0) (2026-09-24)


### Features

* shape Anthropic OAuth providers named in the extension config ([#70](https://github.com/gotgenes/pi-anthropic-auth/issues/70)) ([9bb9f7d](https://github.com/gotgenes/pi-anthropic-auth/commit/9bb9f7d0c45c20ec1e09e68cfe3d2099999cbca9))
* read the project extension config on trusted sessions ([#70](https://github.com/gotgenes/pi-anthropic-auth/issues/70)) ([adb1d08](https://github.com/gotgenes/pi-anthropic-auth/commit/adb1d086bc013bb13605746a3cc261d488bb2ef2))

### Documentation

* document shaping extra Anthropic providers via the extension config ([#70](https://github.com/gotgenes/pi-anthropic-auth/issues/70)) ([4a2c2ba](https://github.com/gotgenes/pi-anthropic-auth/commit/4a2c2baf0c4f72eb770b43e529b8ee83c4d0626c))

## [3.2.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.2.1...v3.2.2) (2026-09-23)


### Bug Fixes

* **release:** exclude AGENTS.md and top-level tooling config from the release scope ([#78](https://github.com/gotgenes/pi-anthropic-auth/issues/78)) ([15f1f11](https://github.com/gotgenes/pi-anthropic-auth/commit/15f1f11e0e2b8a52c6c5858d23cd7ef1376b4fa3)), closes [#78](https://github.com/gotgenes/pi-anthropic-auth/issues/78)

### Documentation

* close out issue #65 as resolved upstream in pi 0.87.1 ([3c39718](https://github.com/gotgenes/pi-anthropic-auth/commit/3c397180121289ab31d404c0cccca556df854521))

## [3.2.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.2.0...v3.2.1) (2026-09-23)


### Documentation

* **retro:** add retro notes for issue #75 ([efa65f1](https://github.com/gotgenes/pi-anthropic-auth/commit/efa65f19c68562b41a979e607ccde9c866ff7718))
* port the shell-traps skill and zsh shell facts from pi-packages ([#76](https://github.com/gotgenes/pi-anthropic-auth/issues/76)) ([5939fd1](https://github.com/gotgenes/pi-anthropic-auth/commit/5939fd19ecba989acdc2b5167b387e6cdc088260))
* dispatch the Tidy-First assessor during planning ([#76](https://github.com/gotgenes/pi-anthropic-auth/issues/76)) ([0cd4aeb](https://github.com/gotgenes/pi-anthropic-auth/commit/0cd4aeb1803e4c7260223709dd2637d1657d8cad))
* add a skill index to AGENTS.md ([#76](https://github.com/gotgenes/pi-anthropic-auth/issues/76)) ([55ae7bc](https://github.com/gotgenes/pi-anthropic-auth/commit/55ae7bc1d7dfa686538b779d57d6ac1443a640f1))

## [3.2.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.1.0...v3.2.0) (2026-09-23)


### Features

* retry claude_code_version_too_old rejections at the required version ([bbb17e4](https://github.com/gotgenes/pi-anthropic-auth/commit/bbb17e4c543740b58586e6343e88d7968f468277))
* explain unrecoverable claude_code_version_too_old rejections ([b11e371](https://github.com/gotgenes/pi-anthropic-auth/commit/b11e3711f1f0722f4c654efd5c722790295ba58d))

### Documentation

* **retro:** add retro notes for issue #74 ([5f8ae44](https://github.com/gotgenes/pi-anthropic-auth/commit/5f8ae440091769c38569303c0b61ee12266d04b9))
* record claude_code_version_too_old recovery ([e5a3a19](https://github.com/gotgenes/pi-anthropic-auth/commit/e5a3a194d966c753a75ca362469b59c896ad8eec))

## [3.1.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.0.1...v3.1.0) (2026-09-22)


### Features

* raise cc_version to Pi's claude-cli version at the wire ([6657f3a](https://github.com/gotgenes/pi-anthropic-auth/commit/6657f3aff2128c116d5ebb3d8b2a604f7f6d90fc))

### Bug Fixes

* bump the Claude Code version pin to 2.1.280 ([8dd57a1](https://github.com/gotgenes/pi-anthropic-auth/commit/8dd57a14e2ed5b69c2606cd11cb46c0b90b164fe))

### Documentation

* **retro:** add retro notes for issue #66 ([d83b174](https://github.com/gotgenes/pi-anthropic-auth/commit/d83b174f52a00fd7a0d89fbcd4abb4253f3c4e44))
* record the Claude Code version reconciliation ([02bc0ae](https://github.com/gotgenes/pi-anthropic-auth/commit/02bc0aec95f7835549aeef928edd0c1238046cfc))

## [3.0.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v3.0.0...v3.0.1) (2026-09-20)


### Bug Fixes

* stop reordering assistant tool-use content for anthropic oauth ([5e4b5d9](https://github.com/gotgenes/pi-anthropic-auth/commit/5e4b5d94f5cc354bf47e8a115d4fa6392d336d1e)), closes [#66](https://github.com/gotgenes/pi-anthropic-auth/issues/66)

### Documentation

* **retro:** add retro notes for issue #67 ([59c7cb5](https://github.com/gotgenes/pi-anthropic-auth/commit/59c7cb5f97f8d8554fc7d6d75ece4d05e5e48cb7))
* record that anthropic accepts trailing text after tool_use ([cac6c37](https://github.com/gotgenes/pi-anthropic-auth/commit/cac6c3784b90a8169fe916c62b5135f3bc1bffdc))

## [3.0.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.10...v3.0.0) (2026-09-20)


### Features

* **breaking:** require pi >=0.86.0 and shape the XML-sectioned system prompt ([c68eb2e](https://github.com/gotgenes/pi-anthropic-auth/commit/c68eb2ec038bded507217ce641447310f7a1f57c)), closes [#67](https://github.com/gotgenes/pi-anthropic-auth/issues/67)

### Bug Fixes

* **release:** exclude .pi/** from the release scope ([ac4c6f8](https://github.com/gotgenes/pi-anthropic-auth/commit/ac4c6f8d5c430036c0b841a37844e97b011bf8e6)), closes [#65](https://github.com/gotgenes/pi-anthropic-auth/issues/65)
* shape mid-conversation system prompt updates ([2817a54](https://github.com/gotgenes/pi-anthropic-auth/commit/2817a5471110c6cf910e409b18978c8641056777)), closes [#67](https://github.com/gotgenes/pi-anthropic-auth/issues/67)

### Documentation

* describe the section-aware sanitizer and the 0.86.0 floor ([e0f9cd9](https://github.com/gotgenes/pi-anthropic-auth/commit/e0f9cd9203cc0f22c4e007330e7b16c8408b2fcb)), closes [#67](https://github.com/gotgenes/pi-anthropic-auth/issues/67)

### Miscellaneous Chores

* set minimumReleaseAge: 60 to work around broken frozen-lockfile excludes ([2142af7](https://github.com/gotgenes/pi-anthropic-auth/commit/2142af7675dc4b48a5653d9a0099e88f79365f97))

## [2.0.10](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.9...v2.0.10) (2026-09-18)


### Reverts

* remove the summarization transcript stripper ([d3a56db](https://github.com/gotgenes/pi-anthropic-auth/commit/d3a56dbe6ed085747b48396095346d46c48988bc)), closes [#65](https://github.com/gotgenes/pi-anthropic-auth/issues/65)

### Documentation

* **retro:** add retro notes for issue #65 ([054e49a](https://github.com/gotgenes/pi-anthropic-auth/commit/054e49a7c6c595df1f6ebb65ba4796fff767f60c))
* describe the real compaction refusal and drop the stripper's claims ([0c9ea28](https://github.com/gotgenes/pi-anthropic-auth/commit/0c9ea28873d30050f8d6c11229c59e6e6efd198c)), closes [#65](https://github.com/gotgenes/pi-anthropic-auth/issues/65)

## [2.0.9](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.8...v2.0.9) (2026-09-15)


### Bug Fixes

* strip transcribed reasoning from Anthropic OAuth summarization requests ([d2fdab8](https://github.com/gotgenes/pi-anthropic-auth/commit/d2fdab837549e500ec30e634ab87e61b7c2f3881)), closes [#65](https://github.com/gotgenes/pi-anthropic-auth/issues/65)

### Documentation

* **retro:** add retro notes for issue #64 ([e5c51a6](https://github.com/gotgenes/pi-anthropic-auth/commit/e5c51a647c0c111daf68128ccd335c3d6dd4c99b))
* document transcribed-reasoning stripping for OAuth summarization ([4b2a070](https://github.com/gotgenes/pi-anthropic-auth/commit/4b2a0706e57a29d1cebbf69287649fb0de0ccd53))

## [2.0.8](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.7...v2.0.8) (2026-09-04)


### Documentation

* **retro:** add retro notes for issue #59 ([da1972e](https://github.com/gotgenes/pi-anthropic-auth/commit/da1972e0ea9250efc5a5fde50a70136e34eef52b))
* explain Pi's Anthropic extra-usage warning in the README ([#64](https://github.com/gotgenes/pi-anthropic-auth/issues/64)) ([ebb91ef](https://github.com/gotgenes/pi-anthropic-auth/commit/ebb91efc108101715e553202a7a78895e79578b8)), closes [#45](https://github.com/gotgenes/pi-anthropic-auth/issues/45)

## [2.0.7](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.6...v2.0.7) (2026-09-04)


### Bug Fixes

* bump Claude Code version to 2.1.260 and allow overriding it ([4b4584a](https://github.com/gotgenes/pi-anthropic-auth/commit/4b4584af36c835621b96cc12aa9c236344b57f1b))

### Documentation

* **retro:** add retro notes for issue #54 ([6734df4](https://github.com/gotgenes/pi-anthropic-auth/commit/6734df469311945b53143d9d5bd2f219217eaeaa))
* dispatch the release from the ship prompts ([6270cca](https://github.com/gotgenes/pi-anthropic-auth/commit/6270cca5a8a687a12b817117a34062c6b7a714b8)), closes [#63](https://github.com/gotgenes/pi-anthropic-auth/issues/63)
* document the dispatched git-cliff release ([7a25829](https://github.com/gotgenes/pi-anthropic-auth/commit/7a25829256b5e3bbc39379c9d36bdfbe6c1d1a95)), closes [#63](https://github.com/gotgenes/pi-anthropic-auth/issues/63)
* record the Claude Code version-floor gotcha and -ne repro isolation ([c18194e](https://github.com/gotgenes/pi-anthropic-auth/commit/c18194e171d300fed3e00253702ca6071ef03663))

### Miscellaneous Chores

* use latest versions of packages ([c6605e2](https://github.com/gotgenes/pi-anthropic-auth/commit/c6605e2db9ad3e783c3fe8b23d269848e0981d26))
* add git-cliff release configuration ([329c979](https://github.com/gotgenes/pi-anthropic-auth/commit/329c9790c69da19f6abb18a997124b08ae725d4e)), closes [#63](https://github.com/gotgenes/pi-anthropic-auth/issues/63)
* add the git-cliff release scripts ([e1669bf](https://github.com/gotgenes/pi-anthropic-auth/commit/e1669bf3dc634774d3bd1f2e1e0a62d22809bb53)), closes [#63](https://github.com/gotgenes/pi-anthropic-auth/issues/63)

<!-- Entries below this point were generated by release-please, which this
     repository used until 2026-09. Releases are now cut by git-cliff from
     .github/workflows/release.yml. See AGENTS.md. -->

## [2.0.6](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.5...v2.0.6) (2026-08-18)


### Documentation

* describe host-transport resolution as factory-or-throw ([#54](https://github.com/gotgenes/pi-anthropic-auth/issues/54)) ([0441356](https://github.com/gotgenes/pi-anthropic-auth/commit/04413569aa7cbbad2460084e8a81c2559267f45f))
* plan removal of the unreachable streamSimpleAnthropic fallback ([#54](https://github.com/gotgenes/pi-anthropic-auth/issues/54)) ([3857c21](https://github.com/gotgenes/pi-anthropic-auth/commit/3857c21987c69194e0db5bbf8438cdfb3b8813da))
* **retro:** add planning stage notes for issue [#54](https://github.com/gotgenes/pi-anthropic-auth/issues/54) ([eadb989](https://github.com/gotgenes/pi-anthropic-auth/commit/eadb9893f6c64fc385c6a73e0d8bfe6eb80c2944))
* **retro:** add retro notes for issue [#52](https://github.com/gotgenes/pi-anthropic-auth/issues/52) ([90d67d5](https://github.com/gotgenes/pi-anthropic-auth/commit/90d67d5434b5a4c17b2a5db35b7a7b5bde360270))
* **retro:** add TDD stage notes for issue [#54](https://github.com/gotgenes/pi-anthropic-auth/issues/54) ([08cbfeb](https://github.com/gotgenes/pi-anthropic-auth/commit/08cbfebd517a392e34e50553d5027c2176cb3823))

## [2.0.5](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.4...v2.0.5) (2026-08-17)


### Documentation

* plan build-time verification of pi preamble anchors ([#52](https://github.com/gotgenes/pi-anthropic-auth/issues/52)) ([b0823c6](https://github.com/gotgenes/pi-anthropic-auth/commit/b0823c65fc0d8c3b431c4b543b5b68c59a8bccac))
* record the sanctioned upstream-internals test exception ([a94c593](https://github.com/gotgenes/pi-anthropic-auth/commit/a94c5932c237132a9548dfdea5897e232b686bf2)), closes [#52](https://github.com/gotgenes/pi-anthropic-auth/issues/52)
* **retro:** add planning stage notes for issue [#52](https://github.com/gotgenes/pi-anthropic-auth/issues/52) ([9af75b2](https://github.com/gotgenes/pi-anthropic-auth/commit/9af75b24251aa303e6f5a651f192096a8fe473fe))
* **retro:** add retro notes for issue [#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47) ([27c0cee](https://github.com/gotgenes/pi-anthropic-auth/commit/27c0cee3653ababc63ab336dd79551fbc2b3d0c8))
* **retro:** add TDD stage notes for issue [#52](https://github.com/gotgenes/pi-anthropic-auth/issues/52) ([5bcf864](https://github.com/gotgenes/pi-anthropic-auth/commit/5bcf864d6395c6f4dabe16569d9bd2a33df86d65))

## [2.0.4](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.3...v2.0.4) (2026-08-17)


### Bug Fixes

* preserve appended prompt content when the preamble terminator drifts ([#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47)) ([819144b](https://github.com/gotgenes/pi-anthropic-auth/commit/819144b934566478bc15db6626481af63df07966))


### Documentation

* pin assertion-marker examples to markers Pi emits ([#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47)) ([183128d](https://github.com/gotgenes/pi-anthropic-auth/commit/183128d11a9b334aa901380dd3ed32faa87b1b5d))
* plan anchor-sanitize fallback for preamble terminator drift ([#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47)) ([b709007](https://github.com/gotgenes/pi-anthropic-auth/commit/b709007d67d23aa259018ccee8b3a54cea999f81))
* record the peer-floor decision for issue [#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47) planning ([f87fd09](https://github.com/gotgenes/pi-anthropic-auth/commit/f87fd098b2f8621062196cbb0beaf8b70c08313a))
* refresh pi-packages workflow parity ([302a0b2](https://github.com/gotgenes/pi-anthropic-auth/commit/302a0b29097f31fb17336e0581019b000a1deb6f))
* **retro:** add planning stage notes for issue [#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47) ([2f24ce1](https://github.com/gotgenes/pi-anthropic-auth/commit/2f24ce15baca9cbfdeca4d7fb2b72fda6e4fe360))
* **retro:** add retro notes for issue [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46) ([6b28731](https://github.com/gotgenes/pi-anthropic-auth/commit/6b28731131e17e0f63a57020e3fd181858f87f65))
* **retro:** add TDD stage notes for issue [#47](https://github.com/gotgenes/pi-anthropic-auth/issues/47) ([ca68283](https://github.com/gotgenes/pi-anthropic-auth/commit/ca682836f7b4a9f5e101e41e0395bae5987917d9))

## [2.0.3](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.2...v2.0.3) (2026-08-09)


### Documentation

* correct api-registry routing claims in source comments ([2579111](https://github.com/gotgenes/pi-anthropic-auth/commit/2579111af75a5f72694fe21b113cff716517e02f)), closes [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)
* correct the provider dispatch model and record the background-agent gap ([120c5a8](https://github.com/gotgenes/pi-anthropic-auth/commit/120c5a8dd9578918ed36ec07adcf5cafffe8c2e4)), closes [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)
* plan correcting the api-registry routing claim and documenting the background-agent coverage gap ([#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)) ([d8ce4ba](https://github.com/gotgenes/pi-anthropic-auth/commit/d8ce4baf8b04874043c4c8f3db177992ef6a4d2a))
* replace contested background-agent coverage with the confirmed finding ([86ee497](https://github.com/gotgenes/pi-anthropic-auth/commit/86ee49716332ee2de9551dd56ffa650052d5bcfe)), closes [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)
* **retro:** add build stage notes for issue [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46) ([995c83d](https://github.com/gotgenes/pi-anthropic-auth/commit/995c83d2254fff6ab6dc99232c38dc53da3f597c))
* **retro:** add planning stage notes for issue [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46) ([78a5aee](https://github.com/gotgenes/pi-anthropic-auth/commit/78a5aee3d5c20cf05d18ebf580a832cc90a90462))
* **retro:** add retro notes for issue [#49](https://github.com/gotgenes/pi-anthropic-auth/issues/49) ([161a0ae](https://github.com/gotgenes/pi-anthropic-auth/commit/161a0ae7fe29dce3bc555181bd09d8e2d4061c07))
* scope the seam decision records to transport acquisition ([fd36cbd](https://github.com/gotgenes/pi-anthropic-auth/commit/fd36cbd8ac9f5b5e04a7b63379f14707c3054eca)), closes [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)
* sweep the remaining stale recursion and coverage claims ([e5d7d5c](https://github.com/gotgenes/pi-anthropic-auth/commit/e5d7d5cc4010881136b2a004d8e477668e908f81)), closes [#46](https://github.com/gotgenes/pi-anthropic-auth/issues/46)


### Miscellaneous Chores

* use claude-opus-5 in plan-issue and retro prompt templates ([b7e2803](https://github.com/gotgenes/pi-anthropic-auth/commit/b7e280341a41f7e5f13a8fc2667ab69b9e58b180))

## [2.0.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.1...v2.0.2) (2026-08-07)


### Documentation

* record pi 0.84.0 three-mode extension loader ([ceb1d12](https://github.com/gotgenes/pi-anthropic-auth/commit/ceb1d126077b69f69b9c8e1534fdb1dfa5631c12))


### Miscellaneous Chores

* bump pi devDeps to 0.84.0 ([7ff6752](https://github.com/gotgenes/pi-anthropic-auth/commit/7ff6752586d35182ac3b8c83a23dcf4cc1b2d929))
* migrate biome config for biome 2.5.x ([e70806c](https://github.com/gotgenes/pi-anthropic-auth/commit/e70806c4d3e799a83f04dc96982cf47abfad1855))

## [2.0.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v2.0.0...v2.0.1) (2026-07-22)


### Bug Fixes

* bump reported Claude Code version to 2.1.206 ([4c4578a](https://github.com/gotgenes/pi-anthropic-auth/commit/4c4578ac71ce0583ff6fb76d467eb0d93c136111))
* unregister anthropic before re-registering to clear stale merged oauth ([9074632](https://github.com/gotgenes/pi-anthropic-auth/commit/907463215adec503e4fd0b5de6028ea2752105a8))


### Documentation

* mark [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) seam decision record as implemented via /compat ([864e961](https://github.com/gotgenes/pi-anthropic-auth/commit/864e961f11c97a3911a6d42453897a5b29c835df))
* note cross-major upgrade for stale installs after [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) v2.0.0 ([571f6da](https://github.com/gotgenes/pi-anthropic-auth/commit/571f6dada27c60b18373a5795638d3ba1796022c))
* record /compat realignment and defensive unregister; mark [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) resolved in practice ([bcfe3f6](https://github.com/gotgenes/pi-anthropic-auth/commit/bcfe3f6d450b47f9c63a0dd83d51c0953fabdcb4))
* **retro:** add retro notes for issue [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) ([46073d1](https://github.com/gotgenes/pi-anthropic-auth/commit/46073d17a733e0363ba72faae730d87231f3eef9))

## [2.0.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v1.0.0...v2.0.0) (2026-07-17)


### ⚠ BREAKING CHANGES

* Pi 0.80.0 through 0.80.7 hosts are no longer supported; upgrade to @earendil-works/pi-coding-agent@0.80.8 or later.  Dropping the oauth override also removes the mergeRefreshedCredentials refresh-token guard that preserved a rotated refresh_token when the refresh response omitted one; Pi's built-in anthropicOAuth now owns login and refresh, and recovery from a dropped rotation token is a manual /login anthropic.

### Bug Fixes

* require @earendil-works/pi-ai and pi-coding-agent &gt;=0.80.8 ([6e84d5d](https://github.com/gotgenes/pi-anthropic-auth/commit/6e84d5d5f5cfea1fae3266302b2844f2ffcac4e0))
* restore /login on Pi 0.80.8 by dropping the removed-API oauth override ([9624771](https://github.com/gotgenes/pi-anthropic-auth/commit/9624771dc2987ec18229a23f71667dce5221d9c5))


### Documentation

* caveat upstream oauth-override note after Issue [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) ([0178c8c](https://github.com/gotgenes/pi-anthropic-auth/commit/0178c8c789310c6651f2bb3be5392fcc9d4d487e))
* document the registerProvider merge migration hazard for [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) ([8f5618b](https://github.com/gotgenes/pi-anthropic-auth/commit/8f5618bb25bd02c5459c4697da7d5fefce4d28f2))
* drop OAuth override references after delegating login/refresh to Pi ([8f12fc2](https://github.com/gotgenes/pi-anthropic-auth/commit/8f12fc21da9650481c296eb683cdb5c965d9d260))
* plan re-enabling pi-anthropic-auth on Pi 0.80.8+ ([#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43)) ([07df94d](https://github.com/gotgenes/pi-anthropic-auth/commit/07df94d564243b1eab50de4758ba1f4c295af55c))
* **retro:** add build stage notes for issue [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) ([cf8fee1](https://github.com/gotgenes/pi-anthropic-auth/commit/cf8fee11ad90abc35f276e5fae45918317d67b4f))
* **retro:** add planning stage notes for issue [#43](https://github.com/gotgenes/pi-anthropic-auth/issues/43) ([cb3c506](https://github.com/gotgenes/pi-anthropic-auth/commit/cb3c506c459784ea1f63a2548250bd78d3cb0da6))
* **retro:** add retro notes for issue [#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40) ([b4dd58b](https://github.com/gotgenes/pi-anthropic-auth/commit/b4dd58bc19bd4aa1ccd4ead8af7b68f2f64e2284))

## [1.0.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.7.0...v1.0.0) (2026-06-29)


### ⚠ BREAKING CHANGES

* pi 0.79.x hosts are no longer supported. Upgrade pi to 0.80.0 or later. pi-anthropic-auth 0.6.3 remains usable on pi 0.79.x as a fallback. Refs #40.

### Bug Fixes

* require pi-ai/pi-coding-agent &gt;=0.80.0 to fix multi-turn OAuth 400 ([#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40)) ([1cdd14e](https://github.com/gotgenes/pi-anthropic-auth/commit/1cdd14eb922f01fc093ee6cb007cbfabf6da17ef))


### Documentation

* drop pi 0.79.x dual-layout notes after raising the floor ([#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40)) ([3a7fed9](https://github.com/gotgenes/pi-anthropic-auth/commit/3a7fed97d78495fc5c74af6d2a58e949e9283c09))
* plan raising host floor to pi-ai 0.80.0 to fix multi-turn OAuth 400 ([#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40)) ([3a49518](https://github.com/gotgenes/pi-anthropic-auth/commit/3a495180f96a684c08afc774c659d63497d779d5))
* **retro:** add build stage notes for issue [#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40) ([afe0077](https://github.com/gotgenes/pi-anthropic-auth/commit/afe00775cd9b063370c90241f98194cc69947041))
* **retro:** add planning stage notes for issue [#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40) ([d8377ec](https://github.com/gotgenes/pi-anthropic-auth/commit/d8377ec9d1569033a6efd2dac83c9d2ea566267e))
* **retro:** add retro notes for issue [#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37) ([63ea6e0](https://github.com/gotgenes/pi-anthropic-auth/commit/63ea6e0f51434d0dd82d0b4293f9860bee3b2e42))
* scope host-transport resolution to the pi-ai 0.80.x compat entry ([#40](https://github.com/gotgenes/pi-anthropic-auth/issues/40)) ([87987b8](https://github.com/gotgenes/pi-anthropic-auth/commit/87987b8d2ba2299305f5967107195ccc7ad32003))

## [0.7.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.5...v0.7.0) (2026-06-26)


### Features

* add anthropic-auth:status command handler ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([7a6d352](https://github.com/gotgenes/pi-anthropic-auth/commit/7a6d3529891b2998707fa766931318dcc2d73343))
* add diagnostics report formatter ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([7134b0c](https://github.com/gotgenes/pi-anthropic-auth/commit/7134b0cadcc9ed52bbdf7be7e173dadb352e2ec5))
* register /anthropic-auth:status diagnostics command ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([b022ca3](https://github.com/gotgenes/pi-anthropic-auth/commit/b022ca36f422588b13b3d6af4401c1dcb203406b))


### Documentation

* document container auth precedence and the diagnostics command ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([29abb77](https://github.com/gotgenes/pi-anthropic-auth/commit/29abb77e216b1d48746a6d5e4daeb4f367713fb1))
* fix command name in diagnostics JSDoc comment ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([e271d3e](https://github.com/gotgenes/pi-anthropic-auth/commit/e271d3e22c470064fdb6adf72434c8543cfd9f93))
* plan diagnostics command and container auth-precedence docs ([#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37)) ([39d939c](https://github.com/gotgenes/pi-anthropic-auth/commit/39d939c3a6395179a31cb8695755e87ebac84bc7))
* **retro:** add planning stage notes for issue [#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37) ([4f4da8e](https://github.com/gotgenes/pi-anthropic-auth/commit/4f4da8edd6fb3a1343794514c243ef330fdcde2c))
* **retro:** add retro notes for issue [#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31) ([989c945](https://github.com/gotgenes/pi-anthropic-auth/commit/989c945ec095f4b2999f33cbcc4912de33632182))
* **retro:** add TDD stage notes for issue [#37](https://github.com/gotgenes/pi-anthropic-auth/issues/37) ([459188e](https://github.com/gotgenes/pi-anthropic-auth/commit/459188e52f02146d83d5163cf4e3a9e3cbba1ec5))

## [0.6.5](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.4...v0.6.5) (2026-06-26)


### Bug Fixes

* resolve built-in Anthropic transport via bare-root import ([#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31)) ([ee3013a](https://github.com/gotgenes/pi-anthropic-auth/commit/ee3013ab44ace44a129f6c4a30de597332c77d65))


### Documentation

* clarify bare-root import keeps the &gt;=0.79.1 peer floor ([#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31)) ([f061fa6](https://github.com/gotgenes/pi-anthropic-auth/commit/f061fa615b6032c4772e3cf7df51d511642ce5e0))
* describe bare-root host-transport resolution ([#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31)) ([4dcdbba](https://github.com/gotgenes/pi-anthropic-auth/commit/4dcdbba04d11957e2eda171a3e5a3eb79cad2877))
* plan bare-root host-transport import fix ([#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31)) ([f07d96e](https://github.com/gotgenes/pi-anthropic-auth/commit/f07d96e5b32685952f0d118f3dfb6113f0b4a346))
* **retro:** add planning stage notes for issue [#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31) ([be88420](https://github.com/gotgenes/pi-anthropic-auth/commit/be88420358dd048c5da0f538d23d3bcbc29d21e6))
* **retro:** add retro notes for issue [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) ([17f9e3f](https://github.com/gotgenes/pi-anthropic-auth/commit/17f9e3f0970814016f2e88fc271d1d5ea96d4a86))
* **retro:** add TDD stage notes for issue [#31](https://github.com/gotgenes/pi-anthropic-auth/issues/31) ([6fb64cc](https://github.com/gotgenes/pi-anthropic-auth/commit/6fb64cc3d61e1a77b4f61986c047dae8c4c0e2f2))

## [0.6.4](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.3...v0.6.4) (2026-06-26)


### Documentation

* add upstream brief for a provider-bound payload transform ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([98cead6](https://github.com/gotgenes/pi-anthropic-auth/commit/98cead67b2db8e8c389c972a4b0f4255dd395294))
* cite upstream prior art (supersedes pi[#4980](https://github.com/gotgenes/pi-anthropic-auth/issues/4980), precedent pi[#3262](https://github.com/gotgenes/pi-anthropic-auth/issues/3262)) ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([bd53b09](https://github.com/gotgenes/pi-anthropic-auth/commit/bd53b09960956b627e2368977cb6f8e0106676df))
* cross-reference the transport seam decision record from architecture ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([854fecd](https://github.com/gotgenes/pi-anthropic-auth/commit/854fecdb5255eb459df05ac03fd01e7e7804eebb))
* link the decision record from the upstream brief ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([687a766](https://github.com/gotgenes/pi-anthropic-auth/commit/687a7663ed7e29347476e026a1c31e17b643ba45))
* plan transport seam gap doc + upstream brief ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([f53e68b](https://github.com/gotgenes/pi-anthropic-auth/commit/f53e68b601552d72e237ca9952d04de3700c16ad))
* record the OAuth payload-shaping seam gap and near-term direction ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([3c92752](https://github.com/gotgenes/pi-anthropic-auth/commit/3c92752b438d115f2e3aa1505ce1e69d20a0fba0))
* record upstream filing as pi[#6089](https://github.com/gotgenes/pi-anthropic-auth/issues/6089) ([#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35)) ([eda6eb0](https://github.com/gotgenes/pi-anthropic-auth/commit/eda6eb01ae2bab17efa95dd734ab740dc5d7f769))
* **retro:** add build stage notes for issue [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) ([67b451f](https://github.com/gotgenes/pi-anthropic-auth/commit/67b451f3fc1e63d0a80043a62063ca8508da5a4b))
* **retro:** add planning stage notes for issue [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) ([f71e6b6](https://github.com/gotgenes/pi-anthropic-auth/commit/f71e6b631c97303ead5b6772a3e8c44ad15b33c5))
* **retro:** add retro notes for issue [#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33) ([1b9855f](https://github.com/gotgenes/pi-anthropic-auth/commit/1b9855f993a778e580ed9f03376c2847b9f1c03e))
* **retro:** note upstream prior-art search for issue [#35](https://github.com/gotgenes/pi-anthropic-auth/issues/35) ([34e115d](https://github.com/gotgenes/pi-anthropic-auth/commit/34e115d0bdc11bc6defa724023911e936bbe81f4))

## [0.6.3](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.2...v0.6.3) (2026-06-23)


### Bug Fixes

* resolve built-in Anthropic transport across pi-ai layout change ([#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33)) ([9fcdc28](https://github.com/gotgenes/pi-anthropic-auth/commit/9fcdc287137500df03b78feb93464aa60409ea61))


### Documentation

* describe dual-layout host-transport resolution ([#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33)) ([4217f35](https://github.com/gotgenes/pi-anthropic-auth/commit/4217f35d25baa85d2b40ad72db1b7f916457e8a2))
* plan dual-layout host-transport resolution ([#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33)) ([d6e7a4e](https://github.com/gotgenes/pi-anthropic-auth/commit/d6e7a4e3942478c42968dd39fc698067811a75fa))
* remove version-specific streamSimpleAnthropic from AGENTS.md ([#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33)) ([3bb330f](https://github.com/gotgenes/pi-anthropic-auth/commit/3bb330f16163dc75d5a014b5b44f4dbdc492c3ed))
* **retro:** add planning stage notes for issue [#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33) ([2f93524](https://github.com/gotgenes/pi-anthropic-auth/commit/2f9352405f11556c77aa148a4a1c688ce08a4ba5))
* **retro:** add retro notes for issue [#27](https://github.com/gotgenes/pi-anthropic-auth/issues/27) ([abe718f](https://github.com/gotgenes/pi-anthropic-auth/commit/abe718f99a304b63caf2887f0f23f7345ae4450b))
* **retro:** add TDD stage notes for issue [#33](https://github.com/gotgenes/pi-anthropic-auth/issues/33) ([aac077e](https://github.com/gotgenes/pi-anthropic-auth/commit/aac077ef3c5bc178b7319cb23e4bb6fdd92b5575))

## [0.6.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.1...v0.6.2) (2026-06-19)


### Bug Fixes

* set usesCallbackServer on anthropicOAuthOverride ([ae2996f](https://github.com/gotgenes/pi-anthropic-auth/commit/ae2996f0507e0432f1d7f05a057c0299c90e052c))


### Documentation

* **pr-review:** triage PR [#27](https://github.com/gotgenes/pi-anthropic-auth/issues/27) → adopt-as-is ([ae34ece](https://github.com/gotgenes/pi-anthropic-auth/commit/ae34eced8f35722a08859bb04e8a92693ad04dca))
* **retro:** add retro notes for issue [#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28) ([f605a36](https://github.com/gotgenes/pi-anthropic-auth/commit/f605a360e6e36a43354b7f3d669a59674871361c))

## [0.6.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.6.0...v0.6.1) (2026-06-19)


### Bug Fixes

* import streamSimpleAnthropic directly to avoid lazy re-register clobber ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([c7b8078](https://github.com/gotgenes/pi-anthropic-auth/commit/c7b8078e6122cbd6e6e4fc2090fba4b5a0cee31a))
* resolve built-in Anthropic transport at runtime for jiti loader ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([8ba196e](https://github.com/gotgenes/pi-anthropic-auth/commit/8ba196e0565209a5507b69e5b1da470f64844d6c))
* use pathToFileURL for provider module resolution ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([27301da](https://github.com/gotgenes/pi-anthropic-auth/commit/27301da9656cf05523f6ed7dd63fec4576710a3f))


### Documentation

* describe anchor-driven prompt sanitizer that preserves extension contributions ([#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10)) ([ec64b66](https://github.com/gotgenes/pi-anthropic-auth/commit/ec64b6682f7acb0e730db7b6917888bd6af42e92))
* describe runtime host-transport resolution for jiti loader ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([bfecd63](https://github.com/gotgenes/pi-anthropic-auth/commit/bfecd6367d62b9df468f8d0e921f9eb2ba885376))
* fix stale index.ts description in architecture related-files ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([4e65899](https://github.com/gotgenes/pi-anthropic-auth/commit/4e65899b3bf9f34a9492fcd4d70cb78852268238))
* plan fix for pi-ai 0.79.8 lazy registration clobber ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([26aa85e](https://github.com/gotgenes/pi-anthropic-auth/commit/26aa85ee785ccd8baa597332646b1cc5699e8f0f))
* plan sanitizer close-out for extension snippets and guidelines ([#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10)) ([d1813ee](https://github.com/gotgenes/pi-anthropic-auth/commit/d1813eec1c6b21c644799ced628ccb293a58c6c4))
* **retro:** add build stage notes for issue [#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10) ([47d1696](https://github.com/gotgenes/pi-anthropic-auth/commit/47d1696bc82893923ca914454a88ea4726956235))
* **retro:** add planning stage notes for issue [#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10) ([dfcf0a2](https://github.com/gotgenes/pi-anthropic-auth/commit/dfcf0a2cc406f4f936f149e48ad3bdc330b7284f))
* **retro:** add planning stage notes for issue [#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28) ([b548477](https://github.com/gotgenes/pi-anthropic-auth/commit/b5484776c03cdc4b1bc92632460bd20706b52bc2))
* **retro:** add retro notes for issue [#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10) ([a495775](https://github.com/gotgenes/pi-anthropic-auth/commit/a495775a48a87355f405a87eb1e308e2734f8c39))
* **retro:** add retro notes for issue [#23](https://github.com/gotgenes/pi-anthropic-auth/issues/23) ([34de7f7](https://github.com/gotgenes/pi-anthropic-auth/commit/34de7f7b545283672bf628d08b27a540e6731fdc))
* **retro:** add runtime-resolution stage notes for issue [#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28) ([8a58432](https://github.com/gotgenes/pi-anthropic-auth/commit/8a5843210d480c3c68aa018063b95dec8a19e9a1))
* **retro:** add TDD stage notes for issue [#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28) ([9303393](https://github.com/gotgenes/pi-anthropic-auth/commit/9303393f1082c979382b10dc2a4ea2cbe90aeffd))
* **retro:** note post-review polish for issue [#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28) ([2a38838](https://github.com/gotgenes/pi-anthropic-auth/commit/2a38838edf9a50b064450f727368d4091c08e5d6))
* reword oauth-transport JSDoc for direct-import delegate ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([2d6e7ec](https://github.com/gotgenes/pi-anthropic-auth/commit/2d6e7ecf8ea851233326fdb72119e8e3592ec926))
* update architecture for direct-import transport delegate ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([d42b2a8](https://github.com/gotgenes/pi-anthropic-auth/commit/d42b2a805f25ecea2a4dc44bc6569768230ff73b))


### Miscellaneous Chores

* load local extension copy and suppress global npm package ([#28](https://github.com/gotgenes/pi-anthropic-auth/issues/28)) ([51e5bf9](https://github.com/gotgenes/pi-anthropic-auth/commit/51e5bf90deaeb293bdb485365485a1febe7e7c80))

## [0.6.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.5.1...v0.6.0) (2026-06-18)


### Features

* add adapted workflow prompt subset from pi-packages ([792a3f4](https://github.com/gotgenes/pi-anthropic-auth/commit/792a3f4ebd06c08f9420afcfe5bbf58e620288f5))
* add fallow, pre-completion skills and pre-completion-reviewer agent ([6fde1d7](https://github.com/gotgenes/pi-anthropic-auth/commit/6fde1d7ad3b800eefa240db938e080b7b8feed3d))


### Bug Fixes

* bump Claude Code version to 2.1.169 in billing header ([c0b7617](https://github.com/gotgenes/pi-anthropic-auth/commit/c0b76171254bedbcc373ef7c9209f49199a28cff))


### Documentation

* document .pi prompts, agents, and fallow/github-tools in AGENTS.md ([739b228](https://github.com/gotgenes/pi-anthropic-auth/commit/739b2281ebe8c0055db24b7c12a462c21b44ced3))
* plan reducing duplicated test setup flagged by fallow ([#23](https://github.com/gotgenes/pi-anthropic-auth/issues/23)) ([da85f5b](https://github.com/gotgenes/pi-anthropic-auth/commit/da85f5ba0138b7cee4a2eb46080357ac7ca2ed3f))
* port plan-driven release batching from pi-packages ([#434](https://github.com/gotgenes/pi-anthropic-auth/issues/434)) ([5b1f1b0](https://github.com/gotgenes/pi-anthropic-auth/commit/5b1f1b0681e924b742f6c379adc1a55493e9e849))
* **retro:** add build stage notes for issue [#23](https://github.com/gotgenes/pi-anthropic-auth/issues/23) ([dd3d7d0](https://github.com/gotgenes/pi-anthropic-auth/commit/dd3d7d09f9936a3e70198c90a867bdefa1e27d2b))
* **retro:** add planning stage notes for issue [#23](https://github.com/gotgenes/pi-anthropic-auth/issues/23) ([59de205](https://github.com/gotgenes/pi-anthropic-auth/commit/59de20503ea7dbe9a0c9057be571528de6e7fec7))
* sync mermaid and pi-extension-lifecycle skills from pi-packages ([7673a25](https://github.com/gotgenes/pi-anthropic-auth/commit/7673a2574c61b0d9c2ab42ebb5ca9d057956c109))
* sync shared workflow skills from pi-packages ([059a182](https://github.com/gotgenes/pi-anthropic-auth/commit/059a18264dd3fec9f77503210d296c79ae6397f2))


### Miscellaneous Chores

* migrate skills to .pi/skills and wire up fallow ([7e280b4](https://github.com/gotgenes/pi-anthropic-auth/commit/7e280b49353b56e4c1ae607786336add94048126))

## [0.5.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.5.0...v0.5.1) (2026-06-11)


### Bug Fixes

* shape Anthropic OAuth requests at the transport layer ([a8c2015](https://github.com/gotgenes/pi-anthropic-auth/commit/a8c2015c293c6b60d1110f73620dd3825057c6e6))


### Documentation

* document the OAuth transport-wrapper architecture ([6ce28a4](https://github.com/gotgenes/pi-anthropic-auth/commit/6ce28a484189a3f1500bc0eb3e18c87fcb1e5c6f))
* note prek rumdl-fmt pre-commit hook in markdown-conventions skill ([5838075](https://github.com/gotgenes/pi-anthropic-auth/commit/58380753961e3fa1bb0b10c1cd72ca936b926e48))
* port reusable skills from pi-packages ([1e606a9](https://github.com/gotgenes/pi-anthropic-auth/commit/1e606a97d2dfd509ad4b8c5b29f9b2eea2771afc))


### Miscellaneous Chores

* bump dependencies and establish Pi 0.79.1 base ([62696c9](https://github.com/gotgenes/pi-anthropic-auth/commit/62696c97934a3bdbd67091fb30ee2af7d8959f8b))

## [0.5.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.6...v0.5.0) (2026-05-24)


### Features

* add ESLint with type-aware rules matching pi-packages ([645e145](https://github.com/gotgenes/pi-anthropic-auth/commit/645e14517681c3ff37e798a5d8c8db94374b3fa1))


### Documentation

* clarify that non-OAuth requests pass through untouched ([1706c1f](https://github.com/gotgenes/pi-anthropic-auth/commit/1706c1f188af2dee2ec1229596d169e61ff2f0a4))
* update AGENTS.md for new build and import conventions ([01c923a](https://github.com/gotgenes/pi-anthropic-auth/commit/01c923a41405641485ec95f454d4962058a8d72f))


### Miscellaneous Chores

* bump CLAUDE_CODE_VERSION to 2.1.150 ([76081d2](https://github.com/gotgenes/pi-anthropic-auth/commit/76081d2f57b2809ef7eba49bc7703b55689129f2))
* bump pi packages to 0.75.5 and update tooling deps ([23e360d](https://github.com/gotgenes/pi-anthropic-auth/commit/23e360d408640e12b65ff92bd9ac8a893444bcec))
* update linting toolchain to match pi-packages ([40ddc5a](https://github.com/gotgenes/pi-anthropic-auth/commit/40ddc5aa6f9f18b69a6340c0bcf1a92c8614cbd8))
* update pnpm ([629f2b7](https://github.com/gotgenes/pi-anthropic-auth/commit/629f2b78c8730a2a64f1941d0d1607c6bd6ef7c3))

## [0.4.6](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.5...v0.4.6) (2026-05-08)


### Bug Fixes

* bump CLAUDE_CODE_VERSION to 2.1.119 ([119e8e5](https://github.com/gotgenes/pi-anthropic-auth/commit/119e8e5b6c725dd20907747d52852b15bbeafc83))

## [0.4.5](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.4...v0.4.5) (2026-05-08)


### Bug Fixes

* pin pnpm to 11.0.6 via packageManager field ([0fa7cea](https://github.com/gotgenes/pi-anthropic-auth/commit/0fa7cea1e1622db75448c4d8ccebc730daf7b021))

## [0.4.4](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.3...v0.4.4) (2026-05-08)


### Miscellaneous Chores

* approve build of "@google/genai" ([30d595e](https://github.com/gotgenes/pi-anthropic-auth/commit/30d595e0168a038aae45d8c4e338a96b5c168bf6))
* update dev dependencies to latest ([c5c6d69](https://github.com/gotgenes/pi-anthropic-auth/commit/c5c6d6921b108b63f70aa2280852b9ede3926cc2))

## [0.4.3](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.2...v0.4.3) (2026-05-08)


### Miscellaneous Chores

* migrate from [@mariozechner](https://github.com/mariozechner) to [@earendil-works](https://github.com/earendil-works) pi packages ([e36ab59](https://github.com/gotgenes/pi-anthropic-auth/commit/e36ab598733a2ff6501d007363a4398fff15140c))

## [0.4.2](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.1...v0.4.2) (2026-05-02)


### Documentation

* update badge to pnpm 10 ([77b0ae8](https://github.com/gotgenes/pi-anthropic-auth/commit/77b0ae8964ef857d4094df09bf099dc27dc862a4))


### Miscellaneous Chores

* bump CLAUDE_CODE_VERSION to 2.1.112 ([be65bc8](https://github.com/gotgenes/pi-anthropic-auth/commit/be65bc85822bc1752bc0d75bd2fd44cca7da8342))

## [0.4.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.4.0...v0.4.1) (2026-04-27)


### Bug Fixes

* refine OAuth prompt shaping and add debug logging ([7c2b2af](https://github.com/gotgenes/pi-anthropic-auth/commit/7c2b2afb351a18fbb3569b8552d59a9d321ef7f8))


### Documentation

* add comparison notes for similar Anthropic OAuth projects ([b6ab2de](https://github.com/gotgenes/pi-anthropic-auth/commit/b6ab2defa7f7b220d159692ed39598a84d8a8197))
* add final pull step after release merge ([9f33ca4](https://github.com/gotgenes/pi-anthropic-auth/commit/9f33ca4d06813a1a35a0821e77b7f951e775edb3))
* add git workflow and Haiku repro guidance ([a2a193a](https://github.com/gotgenes/pi-anthropic-auth/commit/a2a193a03ded63029009a57de197759ccf00d816))
* capture repo workflow and model alias gotchas ([99aa8f6](https://github.com/gotgenes/pi-anthropic-auth/commit/99aa8f6e80b40e28c5c8ee67d87aef2205459b75))
* clarify release-please end-of-workflow ([c1f83a6](https://github.com/gotgenes/pi-anthropic-auth/commit/c1f83a63691f4403e9c8333c85b87e6d9f07a68b))
* refine release workflow steps ([17480a1](https://github.com/gotgenes/pi-anthropic-auth/commit/17480a1d8605d2273e21ddc5754b546d87c0ab73))
* require explicit PR number for release merge ([59a8665](https://github.com/gotgenes/pi-anthropic-auth/commit/59a86655d9e02fe3ab45b0484975fcbf4211ab1e))


### Miscellaneous Chores

* remove pi-ask-user package ([0e51ce0](https://github.com/gotgenes/pi-anthropic-auth/commit/0e51ce05f87019bd063d99dd05e011876fe8bd68))

## [0.4.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.3.0...v0.4.0) (2026-04-25)


### Features

* adopt anchor-driven sanitizer for system prompt shaping (issue [#10](https://github.com/gotgenes/pi-anthropic-auth/issues/10)) ([f740a35](https://github.com/gotgenes/pi-anthropic-auth/commit/f740a3524e255b9153227e1f67eef342a5b57196))


### Bug Fixes

* preserve content appended after Pi default preamble for OAuth shaping ([52b2ca8](https://github.com/gotgenes/pi-anthropic-auth/commit/52b2ca83903d84c63471841c6ff90f3971c8643d)), closes [#9](https://github.com/gotgenes/pi-anthropic-auth/issues/9)
* remove body-level anthropic-beta injection that caused 400 rejection ([4ab21db](https://github.com/gotgenes/pi-anthropic-auth/commit/4ab21dbafd30f2e1d8190370cfa04a7417e5f2c5))


### Documentation

* refresh AGENTS.md testing guidance for vitest harness ([ed1b344](https://github.com/gotgenes/pi-anthropic-auth/commit/ed1b3444e001dbff74ee5197d1c37b4fe21f7602))


### Miscellaneous Chores

* switch test runner from node:test to vitest ([e0200f9](https://github.com/gotgenes/pi-anthropic-auth/commit/e0200f9308b5ee2cb31a085ac1aa256ccc3f95dd))

## [0.3.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.2.1...v0.3.0) (2026-04-24)


### Features

* add ask_user tool via pi-ask-user plugin ([8cb181a](https://github.com/gotgenes/pi-anthropic-auth/commit/8cb181a6824074f9fe3ad1f0e16bf608f3a99f68))


### Bug Fixes

* always inject required OAuth betas regardless of upstream anthropic-beta header ([a048535](https://github.com/gotgenes/pi-anthropic-auth/commit/a048535098d5ed8cfd189ac9c6e146e044b135b1))
* bump CLAUDE_CODE_VERSION to 2.1.108 ([641c406](https://github.com/gotgenes/pi-anthropic-auth/commit/641c40628f9c665790da9f3ebbab492d133b1f78))


### Documentation

* add Conventional Commits guidelines to AGENTS.md ([72dc990](https://github.com/gotgenes/pi-anthropic-auth/commit/72dc990e154a708600902ed95a11c5d6e8a45c4d))
* simplify README to focus on what, not how ([2becbd8](https://github.com/gotgenes/pi-anthropic-auth/commit/2becbd8b5c23a06ba2b52e39c5513bea4a311d6f))

## [0.2.1](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.2.0...v0.2.1) (2026-04-22)


### Documentation

* add badges and acknowledgments to README ([e963e64](https://github.com/gotgenes/pi-anthropic-auth/commit/e963e642414e73e1724d7ee3e28bc00cc9a73e5b))


### Miscellaneous Chores

* upgrade TypeScript 5 -&gt; 6.0.3 ([bd227e0](https://github.com/gotgenes/pi-anthropic-auth/commit/bd227e0bfd8165d7dd68a517fd405f1bb1ecb33a))

## [0.2.0](https://github.com/gotgenes/pi-anthropic-auth/compare/v0.1.0...v0.2.0) (2026-04-22)


### Features

* add minimal anthropic oauth compatibility override ([092da47](https://github.com/gotgenes/pi-anthropic-auth/commit/092da47c6390dff82cbf98b0e42acc473b69e41a))


### Bug Fixes

* avoid extra cached anthropic billing block ([a0e1c7e](https://github.com/gotgenes/pi-anthropic-auth/commit/a0e1c7eb70676e703bf5d7d4945ebf5211bd8a1e))
* move system prompt shaping into before_provider_request ([23e68e5](https://github.com/gotgenes/pi-anthropic-auth/commit/23e68e5c5e18a32846c17f9098e363eef91a6cbe))
* stabilize anthropic oauth prompt and payload shaping ([52819a9](https://github.com/gotgenes/pi-anthropic-auth/commit/52819a941573c64e440fddbcc4a828c4fa30609a))
* sync lockfile with package.json dependencies ([8db4a45](https://github.com/gotgenes/pi-anthropic-auth/commit/8db4a458a05d97b3e829b453f3093c90fd9a30a5))


### Documentation

* fix license copyright year ([75c2995](https://github.com/gotgenes/pi-anthropic-auth/commit/75c29954ea5b62f977be910eb174953a0abe07ce))
* update README with pi install instructions and NPM usage ([5cbdab8](https://github.com/gotgenes/pi-anthropic-auth/commit/5cbdab84017e619984dcccf8aa38e8e30fb0871c))


### Miscellaneous Chores

* fix prek hook ordering and add auto-fix flags ([204676d](https://github.com/gotgenes/pi-anthropic-auth/commit/204676d4c12732cee42c0110ce5d5e7bee54534b))
