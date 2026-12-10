import '../setup.ts'
import dedent from 'dedent'
import { defineConfig } from 'oxlint'
import { describe, expect, it } from 'vitest'

import { config } from '../../index.ts'
import { lintHelper } from '../helper.ts'

const strictConfig = defineConfig({
  extends: [config],
  rules: { 'typescript/no-meaningless-void-operator': 'error' },
})

describe('no-meaningless-void-operator base config', () => {
  it('keeps rule off so fire-and-forget void promise stays unflagged', () => {
    const result = lintHelper.fromContent(
      dedent`
        async function test() {
          void Promise.resolve('value')
        }
      `,
    )
    expect(result).toRuleCount(0, {
      rule: 'typescript(no-meaningless-void-operator)',
    })
  })

  it('keeps rule off so fire-and-forget void calls stay unflagged', () => {
    const result = lintHelper.fromContent(
      dedent`
        async function test() {
          void fetchSomething()
        }

        async function fetchSomething() {}
      `,
    )
    expect(result).toRuleCount(0, {
      rule: 'typescript(no-meaningless-void-operator)',
    })
  })

  it('keeps rule off so void param marking intentionally unused parameter stays unflagged', () => {
    const result = lintHelper.fromContent(
      dedent`
        function test(someParam: string) {
          void someParam
        }
      `,
    )
    expect(result).toRuleCount(0, {
      rule: 'typescript(no-meaningless-void-operator)',
    })
  })
})

describe('no-meaningless-void-operator strict config', () => {
  it('errors on void of void-returning call', () => {
    const result = lintHelper.fromContent(
      dedent`
        function noop(): void {}

        function test() {
          void noop()
        }
      `,
      { config: strictConfig },
    )
    expect(result).toRuleCount(1, {
      rule: 'typescript(no-meaningless-void-operator)',
    })
  })

  it('errors on void of already-void value', () => {
    const result = lintHelper.fromContent(
      dedent`
        function test(x: void) {
          void x
        }
      `,
      { config: strictConfig },
    )
    expect(result).toRuleCount(1, {
      rule: 'typescript(no-meaningless-void-operator)',
    })
  })
})
