import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PLAYER_KMP, PLAYER_WEB } from '../../src/paths';

export { PLAYER_WEB };

const here = dirname(fileURLToPath(import.meta.url));

// testing/nomercy-player-conformance/parity/src -> the conformance repo is two
// levels up, the workspace root four.
export const CONFORMANCE_ROOT = resolve(here, '..', '..');
export const REPO_ROOT = resolve(here, '..', '..', '..', '..');

/** The web oracle: the generated contract every native port is graded against. */
export const CONTRACT = resolve(CONFORMANCE_ROOT, 'contract', 'contract.json');

/** Reasoned exemptions: what the web declares because it is the web. */
export const WAIVERS = resolve(here, '..', 'waivers.json');

export interface NativeRepo {
	name: string;
	root: string;
	/** The JVM ABI dump. Desktop is the JVM target, so this is the desktop surface. */
	jvmApi: string;
	modules?: string[];
}

export function jvmDumps(repo: NativeRepo): string[] {
	if (!existsSync(repo.jvmApi))
		throw new Error('Missing API dump ' + repo.jvmApi);

	const dumps = [repo.jvmApi];

	for (const module of repo.modules ?? []) {
		const path = resolve(repo.root, module);
		const dump = resolve(path, 'api', 'jvm', module + '.api');

		if (!existsSync(dump) || !existsSync(resolve(path, 'src', 'commonMain')))
			throw new Error('Missing native module source or dump in ' + path);
	}

	for (const entry of readdirSync(repo.root, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;

		const folder = resolve(repo.root, entry.name, 'api', 'jvm');
		const candidate = resolve(folder, entry.name + '.api');

		if (existsSync(candidate)) {
			dumps.push(candidate);
		}
	}

	return dumps;
}

function moduleAt(name: string, ...modules: string[]): NativeRepo {
	const root = resolve(PLAYER_KMP, 'packages', name);

	return {
		name,
		root,
		modules: ['ui-compose', ...modules],
		jvmApi: resolve(root, 'api', 'jvm', name + '.api'),
	};
}

export const NATIVE = {
	core: moduleAt('core', 'testing'),
	video: moduleAt('video-player', 'ass-subtitles'),
	music: moduleAt('music-player'),
};

/** The concrete player class each web player is ported to. */
export const PLAYER_CLASS = {
	video: 'tv/nomercy/player/video/NMVideoPlayer',
	music: 'tv/nomercy/player/music/NMMusicPlayer',
} as const satisfies Record<'video' | 'music', string>;
