import { AUDIO_FOCUS } from '@contract/settings';

import { type audit, type Entry, type Row, subjects, type Verdict, verdicts } from './handshake';

const advice = {
	same: '',
	web: 'Build on native',
	native: 'Build on web',
	default: 'Build on native to match the web default',
	'other type': 'Match types',
	'called another way': 'Match call forms',
	'other name': 'Match names',
	'declared but never sent': 'Check event dispatch',
};

function cell(text: string) {
	return text.replaceAll('<', '&lt;').replaceAll('|', '\\|').replace(/\s+/g, ' ');
}

function describe(entry?: Entry) {
	if (!entry)
		return '—';

	if (entry.unsent)
		return 'declared but never sent';

	const details = [entry.type, entry.value].filter(Boolean);

	if (entry.subject === 'settings' || entry.subject === 'options')
		return cell([entry.type, entry.value ?? 'unset'].filter(Boolean).join(' = '));

	return details.length
		? cell(details.join(' = '))
		: 'present';
}

function recommendation(row: Row) {
	if (row.reason)
		return 'Waived — ' + row.reason;

	const audioFocus = [AUDIO_FOCUS.name, 'audio-focus'].includes(row.name) ||
		row.name.startsWith('AudioFocusPlugin.');

	if (row.verdict === 'native' && audioFocus)
		return 'Review — ' + AUDIO_FOCUS.missing?.web;

	if (row.verdict === 'web' && /^core:player\/(element-|no-element)/.test(row.name))
		return 'Review — Native views have no browser DOM mount element';

	return advice[row.verdict];
}

function line(row: Row) {
	const columns = [
		cell(row.name),
		row.verdict,
		describe(row.web),
		row.verdict === 'other name'
			? cell(row.native?.name ?? '') + ' ' + describe(row.native)
			: describe(row.native),
		cell(recommendation(row)),
	];

	return '| ' + columns.join(' | ') + ' |';
}

export function formatReport(result: ReturnType<typeof audit>) {
	const summary = [
		'| Subject | Same | Only web | Only native | Other default | Called another way | ' +
		'Other type | Other name | Declared but never sent |',
		'|---|' + '---:|'.repeat(verdicts.length),
	];
	const report: string[] = [];

	for (const subject of subjects) {
		const rows = result.rows.filter((row) => row.subject === subject);
		const count = (kind: Verdict) => rows.filter((row) => row.verdict === kind).length;
		const counts = verdicts.map(count);

		summary.push('| ' + subject + ' | ' + counts.join(' | ') + ' |');

		report.push('', '## ' + subject, '',
			'| Name | Kind | Web | Native | Advice or platform reason |', '|---|---|---|---|---|');

		for (const row of rows) {
			report.push(line(row));
		}
	}

	const stale = result.failures.filter((key) => key.startsWith('stale '));

	if (stale.length) {
		report.push('', '## Stale waivers', '', ...stale.map((key) => '- Remove or correct ' + key));
	}

	const waived = result.rows.filter((row) => row.reason).length;
	const open = result.failures.length - stale.length;
	const counts = open + ' open differences, ' + waived + ' waived, ';

	summary.push('', counts + stale.length + ' stale waivers.');

	return {
		summary: summary.join('\n'),
		report: summary.concat(report, '').join('\n'),
	};
}
