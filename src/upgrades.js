const fixed = (value) => ({ isExpression: false, value })

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 1.1.0: added the model, and "Set ME" can select the ME
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config && !config.model) {
			config.model = 'HVS100'
			result.updatedConfig = config
		}
		for (const action of actions) {
			if (action.actionId !== 'xpt_me1') continue
			action.actionId = 'xpt_me'
			action.options.me = fixed(1)
			result.updatedActions.push(action)
		}
		return result
	},
	// 1.2.0: one action for all ME transitions
	(_context, { actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		for (const action of actions) {
			if (action.actionId !== 'trans_auto' && action.actionId !== 'trans_cut') continue
			action.options.type = fixed(action.actionId === 'trans_auto' ? 'AUTO' : 'CUT')
			action.options.me = fixed(1)
			action.actionId = 'trans_me'
			result.updatedActions.push(action)
		}
		return result
	},
	// 2.0.0: event and macro numbers could be text
	(_context, { actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		for (const action of actions) {
			const id = { recall_event: 'event', recall_macro: 'macro' }[action.actionId]
			const option = id && action.options[id]
			if (!option || option.isExpression || typeof option.value !== 'string') continue
			option.value = parseInt(option.value) || 0
			result.updatedActions.push(action)
		}
		return result
	},
]
