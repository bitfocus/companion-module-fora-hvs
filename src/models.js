/**
 * @typedef {object} Model
 * @property {string} label
 * @property {Record<string, string>} commands with {placeholders} for the options
 * @property {{ A: string, B: string }} layers how the commands name the program and preview layer
 * @property {number} auxes
 * @property {number} mes
 * @property {{ id: string, label: string }[]} keys
 * @property {{ id: number, label: string }[]} sources
 * @property {{ id: number, label: string }[]} auxSources
 * @property {Record<string, { name: string }>} variables
 */

export const numbered = (label, count) =>
	Array.from({ length: count }, (_, i) => ({ id: i + 1, label: `${label} ${i + 1}` }))

const sorted = (sources) => sources.map(([id, label]) => ({ id, label })).sort((a, b) => (a.label > b.label ? 1 : -1))

const meKeys = (mes) =>
	numbered('ME', mes).flatMap((me) =>
		numbered('Key', 4).map((key) => ({ id: `${me.id},${key.id}`, label: `ME${me.id} Key${key.id}` })),
	)

const keyVariables = (mes) =>
	Object.fromEntries(
		numbered('ME', mes).flatMap((me) =>
			numbered('KEY', 4).map((key) => [`me_${me.id}_key_${key.id}`, { name: `ME${me.id} ${key.label} on/off` }]),
		),
	)

const dveVariables = (mes) =>
	Object.fromEntries(
		Object.entries(keyVariables(mes)).map(([id, { name }]) => [
			`${id}_dve`,
			{ name: name.replace('on/off', 'DVE on/off') },
		]),
	)

const busVariables = (mes) =>
	Object.fromEntries(
		numbered('ME', mes).flatMap(({ id }) => [
			[`me_${id}_pgm_a`, { name: `ME${id} PGM` }],
			[`me_${id}_prv_b`, { name: `ME${id} PRV` }],
		]),
	)

const COMMANDS_100 = {
	GET_STATE: 'GET.ALLDATA_ME_XPT',
	REBOOT: 'CMD.020503',
	RECALL_EVENT: 'CMD.030502{eventHex}',
	RECALL_MACRO: 'CMD.04058100{macroHex}',
	TRANS_ME_AUTO: 'SET.ME_XPT_ME{me}_BKGD_TRS_AUTO_STAT:1',
	TRANS_ME_CUT: 'SET.ME_XPT_ME{me}_BKGD_TRS_AUTO_STAT:3',
	TRANS_KEY_AUTO: 'SET.ME_XPT_ME{me}_KEY{key}_TRS_AUTO_STAT:1',
	TRANS_KEY_CUT: 'SET.ME_XPT_ME{me}_KEY{key}_TRS_AUTO_STAT:3',
	XPT_ME: 'SET.ME_XPT_ME{me}_BKGD_{layer}:{source}',
	XPT_AUX: 'SET.ME_XPT_AUX{aux}:{source}',
}

const COMMANDS_2000 = {
	GET_STATE: 'GET.PNL_ALLDATA',
	RECALL_MACRO: 'SET.MACRO_PLAY:{macro}=0',
	TRANS_ME_AUTO: 'SET.M{me}BG_TRANSITION:AUTO',
	TRANS_ME_CUT: 'SET.M{me}BG_TRANSITION:CUT',
	TRANS_KEY_AUTO: 'SET.M{me}K{key}_TRANSITION:AUTO',
	TRANS_KEY_CUT: 'SET.M{me}K{key}_TRANSITION:CUT',
	TRANS_FLEX_KEY_AUTO: 'SET.FLX{key}_TRANSITION:AUTO',
	TRANS_FLEX_KEY_CUT: 'SET.FLX{key}_TRANSITION:CUT',
	XPT_ME: 'SET.M{me}BG_XPT_{layer}:{source}',
	XPT_AUX: 'SET.AUX{aux}_XPT:{source}',
	TRANS_MEL_AUTO: 'SET.MEL{mel}_TRANSITION:AUTO',
	TRANS_MEL_CUT: 'SET.MEL{mel}_TRANSITION:CUT',
	XPT_MEL: 'SET.MEL{mel}BG_XPT_{layer}:{source}',
}

const SYSTEM_SOURCES_100 = [
	[0, 'Black'],
	[29, 'Still 1'],
	[30, 'Still 2'],
	[37, 'Color Bars'],
	[38, 'Matte 1'],
	[39, 'Matte 2'],
	[40, 'Color Key Fill'],
	[41, 'Color Key Key'],
	[42, 'Sub Effect 1'],
	[43, 'Sub Effect 2'],
]

const SYSTEM_SOURCES_2000 = [
	[0, 'Black'],
	[49, 'Still 1'],
	[50, 'Still 2'],
	[51, 'Still 3'],
	[52, 'Still 4'],
	[53, 'Still 5'],
	[54, 'Still 6'],
	[61, 'Color Bars'],
	[62, 'White'],
	[63, 'Matte 1'],
	[64, 'Matte 2'],
	[65, 'Grand Matte'],
	[72, 'ME1'],
	[73, 'ME1 Out 1'],
	[74, 'ME1 Out 2'],
	[75, 'ME2'],
	[76, 'ME2 Out 1'],
	[77, 'ME2 Out 2'],
	[80, 'MV1 Out A'],
	[81, 'MV2 Out A'],
	[84, 'ME3'],
	[85, 'ME3 Out 1'],
	[86, 'ME3 Out 2'],
	[95, 'MV3 Out A'],
	[96, 'MV4 Out A'],
	[105, 'ME1 Out 3'],
	[106, 'ME2 Out 3'],
	[107, 'ME3 Out 3'],
	[108, 'Chroma Key 1 Fill'],
	[109, 'Chroma Key 1 Key'],
	[110, 'Chroma Key 2 Fill'],
	[111, 'Chroma Key 2 Key'],
	[112, 'Chroma Key 3 Fill'],
	[113, 'Chroma Key 3 Key'],
	[114, 'Chroma Key 4 Fill'],
	[115, 'Chroma Key 4 Key'],
	[116, 'Chroma Key 5 Fill'],
	[117, 'Chroma Key 5 Key'],
	[118, 'Chroma Key 6 Fill'],
	[119, 'Chroma Key 6 Key'],
	[120, 'Chroma Key 7 Fill'],
	[121, 'Chroma Key 7 Key'],
	[122, 'Chroma Key 8 Fill'],
	[123, 'Chroma Key 8 Key'],
	[124, 'Effect 1'],
	[125, 'Effect 2'],
	[126, 'Effect 3'],
	[127, 'Effect 4'],
	[130, 'Color Correct 1'],
	[131, 'Color Correct 2'],
	[132, 'Color Correct 3'],
	[133, 'Color Correct 4'],
	[134, 'Color Correct 5'],
	[135, 'Color Correct 6'],
	[136, 'Color Correct 7'],
	[137, 'Color Correct 8'],
	[139, 'Aux 1'],
	[140, 'Aux 2'],
	[141, 'Aux 3'],
	[142, 'Aux 4'],
	[143, 'Aux 5'],
	[144, 'Aux 6'],
	[145, 'Aux 7'],
	[146, 'Aux 8'],
	[147, 'Aux 9'],
	[148, 'Aux 10'],
	[149, 'Aux 11'],
	[150, 'Aux 12'],
	[151, 'Aux 13'],
	[152, 'Aux 14'],
	[153, 'Aux 15'],
	[154, 'Aux 16'],
	[155, 'Aux 17'],
	[156, 'Aux 18'],
	[157, 'MELite 1 PGM'],
	[158, 'MELite 2 PGM'],
	[159, 'MELite 3 PGM'],
	[160, 'MELite 4 PGM'],
	[161, 'MELite 5 PGM'],
	[162, 'MELite 6 PGM'],
	[163, 'MELite 1 PVW'],
	[164, 'MELite 2 PVW'],
	[165, 'MELite 3 PVW'],
	[166, 'MELite 4 PVW'],
	[167, 'MELite 5 PVW'],
	[168, 'MELite 6 PVW'],
	[169, 'Still 1 Key'],
	[170, 'Still 2 Key'],
	[171, 'Still 3 Key'],
	[172, 'Still 4 Key'],
	[173, 'Still 5 Key'],
	[174, 'Still 6 Key'],
	[175, 'MV1 Out B'],
	[176, 'MV2 Out B'],
	[177, 'MV3 Out B'],
	[178, 'MV4 Out B'],
]

const SOURCES_100 = [...numbered('Source', 20), ...sorted(SYSTEM_SOURCES_100)]
const SOURCES_2000 = [...numbered('Source', 48), ...sorted(SYSTEM_SOURCES_2000)]

/** @type {Record<string, Model>} */
export const MODELS = {
	HVS100: {
		label: 'HVS 100/110',
		commands: COMMANDS_100,
		layers: { A: 'A', B: 'B' },
		auxes: 8,
		mes: 1,
		keys: [
			{ id: '1,1', label: 'KEY 1' },
			{ id: '1,2', label: 'KEY 2' },
			{ id: '1,3', label: 'DSK 1' },
			{ id: '1,4', label: 'DSK 2' },
		],
		sources: SOURCES_100,
		auxSources: [
			...SOURCES_100,
			...sorted([
				[46, 'Program'],
				[47, 'Preview'],
				[48, 'Clean'],
				[50, 'Multi-View'],
			]),
		],
		variables: {
			event_recall: { name: 'Last event to be recalled' },
			me_1_key_1: { name: 'KEY 1 on/off' },
			me_1_key_2: { name: 'KEY 2 on/off' },
			me_1_key_3: { name: 'DSK 1 on/off' },
			me_1_key_4: { name: 'DSK 2 on/off' },
			...busVariables(1),
		},
	},
	HVS390: {
		label: 'HVS 390',
		commands: COMMANDS_100,
		layers: { A: 'A', B: 'B' },
		auxes: 8,
		mes: 2,
		keys: meKeys(2),
		sources: SOURCES_100,
		auxSources: [
			// 42 and 43 are other sources on an AUX
			...SOURCES_100.filter(({ id }) => id !== 42 && id !== 43),
			...sorted([
				[42, 'Program 1'],
				[43, 'Preview 1'],
				[44, 'Clean 1'],
				[46, 'Program 2'],
				[47, 'Preview 2'],
				[48, 'Clean 2'],
				[54, 'Multi-View 1'],
				[55, 'Multi-View 2'],
			]),
		],
		variables: {
			event_recall: { name: 'Last event to be recalled' },
			...keyVariables(2),
			...dveVariables(2),
			...busVariables(2),
		},
	},
	HVS2000: {
		label: 'HVS 2000',
		commands: COMMANDS_2000,
		layers: { A: 'PGM', B: 'PST' },
		auxes: 18,
		mes: 3,
		keys: meKeys(3),
		sources: SOURCES_2000,
		auxSources: SOURCES_2000,
		variables: {
			global_event_recall: { name: 'Last global event to be recalled' },
			me_1_event_recall: { name: 'Last ME1 event to be recalled' },
			me_2_event_recall: { name: 'Last ME2 event to be recalled' },
			me_3_event_recall: { name: 'Last ME3 event to be recalled' },
			...keyVariables(3),
			...Object.fromEntries(
				numbered('FLEX KEY', 4).map(({ id, label }) => [`flex_key_${id}`, { name: `${label} on/off` }]),
			),
		},
	},
}
