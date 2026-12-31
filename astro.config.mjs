// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightChangelogs, { makeChangelogsSidebarLinks } from 'starlight-changelogs';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLinksValidator from 'starlight-links-validator';
import starlightPageActions from 'starlight-page-actions';
import starlightSidebarTopics from 'starlight-sidebar-topics';

const site = 'https://www.infinidysk.com';
// Bump ?v= when the card changes; Discord caches preview images by URL.
const socialCard = `${site}/assets/social/social-card.png?v=2`;
const discord = 'https://discord.gg/DAya7W6QMa';

const v2Sidebar = [
	{
		label: 'Start here',
		items: [
			{ label: 'Overview', slug: 'v2' },
			{ label: "What's new in 2.x", slug: 'v2/whats-new' },
			...makeChangelogsSidebarLinks([{ type: 'all', base: 'v2/changelog', label: 'Changelog' }]),
		],
	},
	{
		label: 'New install',
		items: [
			{ label: 'Run with Docker', slug: 'v2/install/docker' },
			{ label: 'Run on Kubernetes with Helm', slug: 'v2/install/kubernetes' },
			{ label: 'Unattended deployment', slug: 'v2/install/unattended' },
			{ label: 'Run from a Linux archive', slug: 'v2/install/linux-archive' },
			{ label: 'Providers', slug: 'v2/install/providers' },
			{ label: 'Choose an import strategy', slug: 'v2/install/import-strategy' },
			{ label: 'Which path goes where', slug: 'v2/install/paths' },
			{ label: 'Connect Arr instances', slug: 'v2/install/connect-arr' },
			{ label: 'Connect your media server', slug: 'v2/install/media-servers' },
			{ label: 'Stremio via AIOStreams', slug: 'v2/install/stremio' },
		],
	},
	{
		label: 'Torrents and debrid',
		items: [
			{ label: 'Connect a debrid account', slug: 'v2/torrents/debrid-accounts' },
			{ label: 'Use torrents with Sonarr and Radarr', slug: 'v2/torrents/sonarr-radarr' },
			{ label: 'Add torrents by hand', slug: 'v2/torrents/add-by-hand' },
			{ label: 'How long hosted files stay', slug: 'v2/torrents/hosted-files' },
			{ label: 'Problems with torrents', slug: 'v2/torrents/problems' },
		],
	},
	{
		label: 'Upgrade and migrate',
		items: [
			{ label: 'Before you upgrade', slug: 'v2/upgrade' },
			{ label: 'Move off rclone', slug: 'v2/upgrade/rclone' },
			{ label: '1.x on PostgreSQL', slug: 'v2/upgrade/postgresql' },
			{ label: 'Run the upgrade', slug: 'v2/upgrade/run' },
			{ label: 'Migrate from altmount', slug: 'v2/upgrade/altmount' },
			{ label: 'Migrate from Decypharr', slug: 'v2/upgrade/decypharr' },
		],
	},
	{
		label: 'How it works',
		items: [
			{ label: 'Streaming, caching and failover', slug: 'v2/how-it-works/streaming' },
			{ label: 'Import pipeline', slug: 'v2/how-it-works/import-pipeline' },
			{ label: 'Health checks and repair', slug: 'v2/how-it-works/health' },
			{ label: 'Restarts and crashes', slug: 'v2/how-it-works/restarts' },
		],
	},
	{
		label: 'Operate',
		items: [
			{ label: 'Web UI, Explorer and playback', slug: 'v2/operate/ui' },
			{ label: 'Library folders', slug: 'v2/operate/library-folders' },
			{ label: 'Performance and caching', slug: 'v2/operate/performance' },
			{ label: 'Notifications', slug: 'v2/operate/notifications' },
			{ label: 'Maintenance', slug: 'v2/operate/maintenance' },
			{ label: 'PAR2 repair bucket', slug: 'v2/operate/repair-bucket' },
			{ label: 'Backups and restore', slug: 'v2/operate/backups' },
			{ label: 'Update infinidysk', slug: 'v2/operate/updates' },
			{ label: 'Move to PostgreSQL', slug: 'v2/operate/postgresql' },
			{ label: 'Prometheus metrics', slug: 'v2/operate/prometheus' },
			{ label: 'Logs and traces', slug: 'v2/operate/logs-traces' },
			{ label: 'Reverse proxy', slug: 'v2/operate/reverse-proxy' },
			{ label: 'Single sign-on (SSO)', slug: 'v2/operate/sso' },
			{ label: 'WebDAV', slug: 'v2/operate/webdav' },
		],
	},
	{
		label: 'Reference',
		items: [
			{ label: 'Settings', slug: 'v2/reference/settings' },
			{ label: 'Environment variables', slug: 'v2/reference/environment' },
			{ label: 'Ports, paths and mount layout', slug: 'v2/reference/paths' },
			{ label: 'Admin API', slug: 'v2/reference/api' },
		],
	},
	{
		label: 'Help',
		items: [
			{ label: 'Troubleshooting', slug: 'v2/help/troubleshooting' },
			{ label: 'Reporting a bug', slug: 'v2/help/reporting' },
			{ label: 'Discord', link: discord },
		],
	},
];

export default defineConfig({
	site,
	outDir: './site',
	trailingSlash: 'always',
	markdown: {
		processor: satteri({ features: { headingAttributes: true } }),
	},
	integrations: [
		starlight({
			title: 'infinidysk',
			description:
				'infinidysk (formerly NzbDAV) mounts NZBs as a virtual filesystem and streams media directly from Usenet, with a SABnzbd-compatible API for Sonarr and Radarr. 2.x also plays torrents from a TorBox or Real-Debrid account.',
			logo: { src: './src/assets/logo.svg' },
			favicon: '/favicon.svg',
			customCss: [
				'@fontsource-variable/geist',
				'@fontsource-variable/geist-mono',
				'./src/styles/custom.css',
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/infinidysk/infinidysk' },
				{ icon: 'discord', label: 'Discord', href: discord },
				{ icon: 'heart', label: 'Sponsor', href: 'https://github.com/sponsors/hoivikaj' },
			],
			editLink: { baseUrl: 'https://github.com/infinidysk/docs/edit/main/' },
			head: [
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'icon', type: 'image/png', href: '/assets/favicon.png', sizes: '96x96' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/assets/apple-touch-icon.png', sizes: '180x180' } },
				{ tag: 'meta', attrs: { property: 'og:image', content: socialCard } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: socialCard } },
			],
			routeMiddleware: './src/routeData.ts',
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
				Hero: './src/components/Hero.astro',
				PageTitle: './src/components/PageTitle.astro',
				Search: './src/components/Search.astro',
				TableOfContents: './src/components/TableOfContents.astro',
				Footer: './src/components/Footer.astro',
			},
			plugins: [
				// Changelog pages are generated by a route, so the validator cannot see them.
				starlightLinksValidator({
					exclude: ['/v1/changelog/', '/v1/changelog/**/*', '/v2/changelog/', '/v2/changelog/**/*'],
				}),
				starlightImageZoom(),
				starlightChangelogs(),
				starlightPageActions({
					baseUrl: site,
					position: 'table-of-contents',
					actions: { chatgpt: true, claude: true, githubCopilot: true, markdown: true },
					share: false,
				}),
				starlightSidebarTopics(
					[
						{
							id: 'v2',
							label: 'Version 2.x',
							link: '/v2/',
							badge: { text: 'Latest', variant: 'success' },
							items: v2Sidebar,
						},
						{
							id: 'v1',
							label: 'Version 1.x',
							link: '/v1/',
							badge: { text: 'Bug fixes only', variant: 'note' },
							items: v1Sidebar(),
						},
					],
					{
						exclude: ['/'],
						topics: { v2: ['/v2/changelog/**/*'], v1: ['/v1/changelog/**/*'] },
					},
				),
			],
		}),
	],
});

function v1Sidebar() {
	const settings = (label, items) => ({ label, collapsed: true, items });
	return [
		{
			label: 'Start here',
			items: [
				{ label: 'Overview', slug: 'v1' },
				{ label: 'Before you install', slug: 'v1/getting-started' },
			],
		},
		{
			label: 'Install',
			items: [
				{ label: 'Run with Docker', slug: 'v1/getting-started/docker' },
				{ label: 'Prebuilt Linux archives', slug: 'v1/getting-started/prebuilt-archives' },
				{ label: 'First run', slug: 'v1/getting-started/first-run' },
				{ label: 'Setup guide', slug: 'v1/getting-started/setup-guide' },
				{ label: 'Connect Arr instances', slug: 'v1/getting-started/connect-arr' },
				{ label: 'Import strategies', slug: 'v1/guides/import-strategies' },
				{ label: 'Mount WebDAV with rclone', slug: 'v1/guides/mounting-webdav' },
				{ label: 'Media servers', slug: 'v1/guides/media-servers' },
			],
		},
		{
			label: 'Upgrade and migrate',
			items: [
				{ label: 'Upgrade to 2.x', link: '/v2/upgrade/' },
				{ label: 'Backups and upgrades', slug: 'v1/guides/backups-upgrades' },
				{ label: 'Migrate from nzbdav-dev', slug: 'v1/getting-started/migration' },
				{ label: 'Migrate from AltMount', slug: 'v1/guides/altmount-migration' },
			],
		},
		{
			label: 'Use cases',
			items: [
				{ label: 'Infinite library with Arr', slug: 'v1/use-cases/infinite-library-arr' },
				{ label: 'Streaming only', slug: 'v1/use-cases/streaming-only' },
				{ label: 'Multi-provider failover', slug: 'v1/use-cases/multi-provider-failover' },
				{ label: 'Stremio via AIOStreams', slug: 'v1/guides/stremio' },
			],
		},
		{
			label: 'How it works',
			items: [
				{ label: 'Architecture', slug: 'v1/guides/architecture' },
				{ label: 'WebDAV filesystem', slug: 'v1/features/webdav-filesystem' },
				{ label: 'Streaming and seeking', slug: 'v1/features/streaming-seeking' },
				{ label: 'Archives', slug: 'v1/features/archives' },
				{ label: 'Multi-provider routing', slug: 'v1/features/multi-provider' },
				{ label: 'NNTP pipelining', slug: 'v1/features/nntp-pipelining' },
				{ label: 'Connection warming', slug: 'v1/features/connection-warming' },
				{ label: 'SABnzbd API compatibility', slug: 'v1/features/sab-api' },
				{ label: 'Indexer search', slug: 'v1/features/indexer-search' },
				{ label: 'Watchtower', slug: 'v1/features/watchtower' },
				{ label: 'Warden, Watchdog and Preflight', slug: 'v1/features/warden-watchdog-preflight' },
			],
		},
		{
			label: 'Settings',
			items: [
				{ label: 'Settings overview', slug: 'v1/configuration' },
				settings('System', [
					{ label: 'Base URL and sub-paths', slug: 'v1/configuration/url-base' },
					{ label: 'Health and repairs', slug: 'v1/configuration/repairs' },
					{ label: 'Maintenance', slug: 'v1/configuration/maintenance' },
					{ label: 'Backup and restore', slug: 'v1/configuration/backup' },
					{ label: 'Support', slug: 'v1/configuration/support' },
				]),
				settings('Providers and search', [
					{ label: 'Usenet', slug: 'v1/configuration/usenet' },
					{ label: 'Indexers', slug: 'v1/configuration/indexers' },
					{ label: 'Search profiles', slug: 'v1/configuration/profiles' },
				]),
				settings('Queue and import', [
					{ label: 'Queue', slug: 'v1/configuration/queue' },
					{ label: 'SABnzbd', slug: 'v1/configuration/sabnzbd' },
				]),
				settings('Playback and files', [
					{ label: 'Streaming', slug: 'v1/configuration/streaming' },
					{ label: 'WebDAV', slug: 'v1/configuration/webdav' },
				]),
				settings('Automation', [
					{ label: 'Watchdog', slug: 'v1/configuration/watchdog' },
					{ label: 'Preflight', slug: 'v1/configuration/preflight' },
					{ label: 'Watchtower', slug: 'v1/configuration/watchtower' },
					{ label: 'Warden', slug: 'v1/configuration/warden' },
				]),
				settings('Integrations', [
					{ label: 'Arr apps', slug: 'v1/configuration/arrs' },
					{ label: 'Rclone server', slug: 'v1/configuration/rclone' },
				]),
				settings('Environment', [
					{ label: 'Headless configuration', slug: 'v1/configuration/headless' },
					{ label: 'Environment variables', slug: 'v1/configuration/environment-variables' },
					{ label: 'OIDC single sign-on', slug: 'v1/configuration/oidc' },
				]),
			],
		},
		{
			label: 'Operate',
			items: [
				{ label: 'Health checks and repairs', slug: 'v1/operations/health-repairs' },
				{ label: 'Retention and cleanup', slug: 'v1/operations/retention-cleanup' },
				{ label: 'Logs and crash dumps', slug: 'v1/operations/logs-crash-dumps' },
				{ label: 'Prometheus metrics', slug: 'v1/operations/prometheus' },
				{ label: 'PostgreSQL', slug: 'v1/operations/postgresql' },
				{ label: 'Memory-constrained hosts', slug: 'v1/operations/memory-constrained-hosts' },
			],
		},
		{
			label: 'Help',
			items: [
				{ label: 'Troubleshooting', slug: 'v1/guides/troubleshooting' },
				{ label: 'Database corruption', slug: 'v1/operations/database-corruption' },
				{ label: 'Deletion audit', slug: 'v1/operations/deletion-audit' },
				{ label: 'Plex shows items as newly added', slug: 'v1/operations/plex-readd-diagnosis' },
				{ label: 'Discord', link: discord },
			],
		},
		{
			label: 'Community',
			items: [
				{ label: 'About', slug: 'v1/community/about' },
				{ label: 'Rename FAQ', slug: 'v1/community/renaming-to-infinidysk' },
				{ label: 'GitHub and Discord', slug: 'v1/community/github' },
				{ label: 'Contributing', slug: 'v1/community/contributing' },
				{
					label: 'Code boundaries',
					link: 'https://github.com/infinidysk/infinidysk/blob/v1/docs/decisions/0001-code-boundaries.md',
				},
				{
					label: 'DI topology',
					link: 'https://github.com/infinidysk/infinidysk/blob/v1/docs/decisions/0002-di-topology.md',
				},
				...makeChangelogsSidebarLinks([{ type: 'all', base: 'v1/changelog', label: 'Changelog' }]),
				{ label: '0.7 stack announcement', slug: 'v1/community/history/release-0.7' },
			],
		},
	];
}
