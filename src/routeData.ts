import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const versions: Record<string, string> = { v1: '1.x', v2: '2.x' };

// Many pages exist for both versions. Names the version in the browser title, so tabs,
// bookmarks and web search results differ. A page title that already names it stays as it is.
export const onRequest = defineRouteMiddleware(({ locals }) => {
	const { id, entry, head, siteTitle } = locals.starlightRoute;
	const version = versions[id.split('/')[0]];
	if (!version || entry.data.title.includes(version)) return;
	const title = head.find(({ tag }) => tag === 'title');
	if (title?.content?.endsWith(siteTitle)) title.content += ` ${version}`;
});
