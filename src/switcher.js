import { InstanceStatus } from '@companion-module/base'
import { buildCommand, parseMessage } from './protocol.js'

const PORT = 8621
const RECONNECT = 5000
const CONNECT_TIMEOUT = 10_000
const REBOOT = 120_000

export class Switcher {
	#model
	#host
	#events
	/** @type {WebSocket | undefined} */
	#socket
	#timer

	/**
	 * @param {{ host: string, model: string }} options
	 * @param {{ onStatus: Function, onLog: Function, onValues: Function }} events
	 */
	constructor({ host, model }, events) {
		this.#model = model
		this.#host = host?.includes(':') ? `[${host}]` : host
		this.#events = events
	}

	connect() {
		this.#close()
		if (!this.#host) {
			this.#events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the switcher')
			return
		}
		this.#events.onStatus(InstanceStatus.Connecting)
		// The switcher expects a connection from its own web page
		const socket = new WebSocket(`ws://${this.#host}:${PORT}/`, { headers: { Origin: `http://${this.#host}` } })
		this.#socket = socket
		this.#timer = setTimeout(() => this.#lost('The switcher does not answer'), CONNECT_TIMEOUT)
		socket.addEventListener('open', () => {
			if (socket !== this.#socket) return
			clearTimeout(this.#timer)
			this.#events.onStatus(InstanceStatus.Ok)
			this.send('GET_STATE')
		})
		socket.addEventListener('message', ({ data }) => {
			if (socket === this.#socket && typeof data === 'string') this.#events.onValues(parseMessage(this.#model, data))
		})
		socket.addEventListener('close', () => {
			if (socket === this.#socket) this.#lost('Not connected to the switcher')
		})
		// Always followed by a close event
		socket.addEventListener('error', () => {})
	}

	destroy() {
		this.#close()
	}

	/** @param {string} name of the command in the model */
	send(name, options) {
		const command = buildCommand(this.#model, name, options)
		if (command) return this.sendRaw(command)
		this.#events.onLog('warn', 'The chosen model does not support this action')
		return false
	}

	sendRaw(command) {
		if (this.#socket?.readyState !== WebSocket.OPEN) {
			this.#events.onLog('warn', 'Not connected to the switcher, so the command was not sent')
			return false
		}
		this.#socket.send(command)
		return true
	}

	reboot() {
		if (this.send('REBOOT')) this.#lost('The switcher is rebooting', REBOOT)
	}

	#lost(reason, wait = RECONNECT) {
		this.#close()
		this.#events.onStatus(InstanceStatus.ConnectionFailure, reason)
		this.#timer = setTimeout(() => this.connect(), wait)
	}

	#close() {
		clearTimeout(this.#timer)
		const socket = this.#socket
		this.#socket = undefined
		socket?.close()
	}
}
