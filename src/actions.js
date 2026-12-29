import { MODELS, numbered } from './models.js'

export function getActions(instance, modelId) {
	const { mes, auxes, keys, sources, auxSources } = MODELS[modelId]
	const dropdown = (id, label, choices) => ({ type: 'dropdown', id, label, default: choices[0].id, choices })
	const TYPE = {
		type: 'dropdown',
		id: 'type',
		label: 'Type',
		default: 'CUT',
		choices: [
			{ id: 'AUTO', label: 'Auto' },
			{ id: 'CUT', label: 'Cut' },
		],
	}
	const LAYER = dropdown('layer', 'Layer', [
		{ id: 'A', label: 'A / PGM' },
		{ id: 'B', label: 'B / PVW' },
	])
	const ME = dropdown('me', 'ME', numbered('ME', mes))
	const MEL = dropdown('mel', 'MELite', numbered('MELite', 6))
	const number = (id, label) => ({ type: 'number', id, label, default: 0, min: 0, max: 99 })

	const actions = {
		custom: {
			name: 'Send Custom Command',
			options: [{ type: 'textinput', id: 'command', label: 'Command', default: '', minLength: 1 }],
			callback: ({ options }) => {
				const command = options.command.trim()
				if (command) instance.device?.sendRaw(command)
			},
		},
		reboot: {
			name: 'Reboot Switcher',
			options: [],
			callback: () => instance.device?.reboot(),
		},
		recall_event: {
			name: 'Recall Event',
			options: [number('event', 'Event Number')],
			callback: ({ options }) => void instance.device?.send('RECALL_EVENT', options),
		},
		recall_macro: {
			name: 'Recall Macro',
			options: [number('macro', 'Macro Number')],
			callback: ({ options }) => void instance.device?.send('RECALL_MACRO', options),
		},
		reconnect: {
			name: 'Reconnect',
			description: 'The module also connects again by itself when the connection is lost',
			options: [],
			callback: () => instance.device?.connect(),
		},
		trans_me: {
			name: 'Transition ME',
			options: [TYPE, ME],
			callback: ({ options }) => void instance.device?.send(`TRANS_ME_${options.type}`, options),
		},
		trans_key: {
			name: 'Transition Key',
			options: [TYPE, dropdown('key', 'Key', keys)],
			callback: ({ options }) => {
				const [me, key] = options.key.split(',')
				instance.device?.send(`TRANS_KEY_${options.type}`, { me, key })
			},
		},
		xpt_aux: {
			name: 'Set AUX',
			options: [dropdown('aux', 'Aux', numbered('Aux', auxes)), dropdown('source', 'Source', auxSources)],
			callback: ({ options }) => void instance.device?.send('XPT_AUX', options),
		},
		xpt_me: {
			name: 'Set ME',
			options: [ME, LAYER, dropdown('source', 'Source', sources)],
			callback: ({ options }) => void instance.device?.send('XPT_ME', options),
		},
	}
	if (modelId !== 'HVS2000') return actions

	return {
		...actions,
		xpt_mel: {
			name: 'Set MELite',
			options: [MEL, LAYER, dropdown('source', 'Source', sources)],
			callback: ({ options }) => void instance.device?.send('XPT_MEL', options),
		},
		trans_mel: {
			name: 'Transition MELite',
			options: [TYPE, MEL],
			callback: ({ options }) => void instance.device?.send(`TRANS_MEL_${options.type}`, options),
		},
		trans_flex_key: {
			name: 'Transition Flex Key',
			options: [TYPE, dropdown('key', 'Key', numbered('Flex Key', 4))],
			callback: ({ options }) => void instance.device?.send(`TRANS_FLEX_KEY_${options.type}`, options),
		},
	}
}
