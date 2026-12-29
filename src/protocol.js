import { MODELS } from './models.js'

const hex = (value) => Number(value).toString(16).padStart(2, '0')

/**
 * @param {string} modelId
 * @param {string} name of the command in MODELS
 * @returns {string | undefined} undefined when the model does not have this command
 */
export function buildCommand(modelId, name, options = {}) {
	const { commands, layers } = MODELS[modelId]
	const values = {
		...options,
		layer: layers[options.layer],
		// The switcher shows events from 0, but recalls them from 1
		eventHex: hex(options.event + 1),
		macroHex: hex(options.macro),
	}
	return commands[name]?.replace(/{(\w+)}/g, (_, key) => values[key])
}

const onOff = (value) => (value === '0' || value === 'OFF' ? 'off' : 'on')

/** What the switcher reports, and the variable that shows it */
const REPORTS = [
	[/^EVT_SETUP_LAST_RCL_NO$/, () => 'event_recall'],
	[/^EVENT_LASTRECALL_NO$/, () => 'global_event_recall'],
	[/^ME([1-3])_EVENT_LASTRECALL_NO$/, (me) => `me_${me}_event_recall`],
	[/^M([1-3])K([1-4])_KEYONAIR$/, (me, key) => `me_${me}_key_${key}`, onOff],
	[/^ME_XPT_ME([1-3])_KEY([1-4])_XPT_PGM_OUT$/, (me, key) => `me_${me}_key_${key}`, onOff],
	[/^ME_XPT_ME([1-3])_KEY([1-4])_DVE_LAMP$/, (me, key) => `me_${me}_key_${key}_dve`, onOff],
	[/^M([1-3])K([1-4])_POS_SIZE_2DDVE$/, (me, key) => `me_${me}_key_${key}_dve`, onOff],
	[/^ME_XPT_ME([1-3])_BKGD_A$/, (me) => `me_${me}_pgm_a`],
	[/^ME_XPT_ME([1-3])_BKGD_B$/, (me) => `me_${me}_prv_b`],
	[/^FLX([1-4])_KEYONAIR$/, (key) => `flex_key_${key}`, onOff],
]

/**
 * @param {string} message `KEY:value, KEY:value…`
 * @returns {Record<string, string>} the variables of this model that the message changes
 */
export function parseMessage(modelId, message) {
	const { variables } = MODELS[modelId]
	const values = {}
	for (const item of message.split(',')) {
		const [, name, value] = /^(\w+):(\w*)$/.exec(item.trim()) ?? []
		if (!name) continue
		for (const [pattern, getId, convert = String] of REPORTS) {
			const match = pattern.exec(name)
			if (!match) continue
			const id = getId(...match.slice(1))
			if (id in variables) values[id] = convert(value)
		}
	}
	return values
}
