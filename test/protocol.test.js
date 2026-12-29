import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCommand, parseMessage } from '../src/protocol.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('builds the commands of each model', () => {
	const source = { me: 2, layer: 'B', source: 5 }
	assert.equal(buildCommand('HVS390', 'XPT_ME', source), 'SET.ME_XPT_ME2_BKGD_B:5')
	assert.equal(buildCommand('HVS2000', 'XPT_ME', source), 'SET.M2BG_XPT_PST:5')
	assert.equal(buildCommand('HVS100', 'RECALL_EVENT', { event: 9 }), 'CMD.0305020a')
	assert.equal(buildCommand('HVS100', 'RECALL_MACRO', { macro: 31 }), 'CMD.040581001f')
	assert.equal(buildCommand('HVS2000', 'RECALL_MACRO', { macro: 31 }), 'SET.MACRO_PLAY:31=0')
	assert.equal(buildCommand('HVS2000', 'REBOOT'), undefined)
})

test('reads the variables of the model', () => {
	const message =
		'M1K1_KEYONAIR:1, ME_XPT_ME2_KEY3_XPT_PGM_OUT:0,ME_XPT_ME2_BKGD_A:7, M2K1_POS_SIZE_2DDVE:OFF,FLX1_KEYONAIR:1,?'
	assert.deepEqual(parseMessage('HVS390', message), {
		me_1_key_1: 'on',
		me_2_key_3: 'off',
		me_2_pgm_a: '7',
		me_2_key_1_dve: 'off',
	})
	assert.deepEqual(parseMessage('HVS100', message), { me_1_key_1: 'on' })
})

test('upgrades buttons from every version', () => {
	const fixed = (value) => ({ isExpression: false, value })
	const upgrade = (actionId, options) => {
		const action = { actionId, options }
		for (const script of UpgradeScripts) script({}, { config: null, actions: [action], feedbacks: [] })
		return action
	}
	assert.deepEqual(upgrade('xpt_me1', { layer: fixed('A'), source: fixed(3) }), {
		actionId: 'xpt_me',
		options: { layer: fixed('A'), source: fixed(3), me: fixed(1) },
	})
	assert.deepEqual(upgrade('trans_auto', {}), { actionId: 'trans_me', options: { type: fixed('AUTO'), me: fixed(1) } })
	assert.deepEqual(upgrade('recall_event', { event: fixed('12') }).options, { event: fixed(12) })
	assert.equal(UpgradeScripts[0]({}, { config: { host: '10.0.0.1' }, actions: [] }).updatedConfig.model, 'HVS100')
})
