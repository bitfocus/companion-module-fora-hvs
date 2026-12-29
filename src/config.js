import { MODELS } from './models.js'

export function getConfigFields() {
	return [
		{
			type: 'dropdown',
			id: 'model',
			label: 'Model',
			width: 6,
			choices: Object.entries(MODELS).map(([id, { label }]) => ({ id, label })),
			default: 'HVS100',
		},
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the switcher',
			width: 6,
			default: '',
			minLength: 1,
		},
	]
}
