import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { MODELS } from './models.js'
import { Switcher } from './switcher.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class HvsInstance extends InstanceBase {
	/** @type {Switcher | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated({ host, model }) {
		await this.destroy()
		this.setActionDefinitions(getActions(this, model))
		this.setVariableDefinitions(MODELS[model].variables)
		this.device = new Switcher(
			{ host, model },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onValues: (values) => this.setVariableValues(values),
			},
		)
		this.device.connect()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
