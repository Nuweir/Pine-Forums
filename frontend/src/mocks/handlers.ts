import { HttpResponse, http } from 'msw';
import { db } from './db';

type Json = Record<string, unknown>;

const ok = <T>(data: T, status = 200) => HttpResponse.json({ data }, { status });
const failure = (error: unknown) => HttpResponse.json(
  { error: error instanceof Error ? error.message : 'Unexpected mock API error' },
  { status: 400 },
);
const number = (value: string | null, fallback: number) => value ? Number(value) || fallback : fallback;
const body = async (request: Request): Promise<Json> => (await request.json().catch(() => ({}))) as Json;
const string = (value: unknown) => typeof value === 'string' ? value : '';

export const handlers = [
  http.get('/api/auth/me', () => ok(db.auth.me())),
  http.post('/api/auth/login', async ({ request }) => {
    try { const input = await body(request); return ok(db.auth.login(string(input.username))); } catch (error) { return failure(error); }
  }),
  http.post('/api/auth/register', async ({ request }) => {
    try { const input = await body(request); return ok(db.auth.register(string(input.username), string(input.displayName)), 201); } catch (error) { return failure(error); }
  }),
  http.post('/api/auth/logout', () => ok(db.auth.logout())),

  http.get('/api/users', () => ok(db.users.list())),
  http.get('/api/users/:user', ({ params }) => {
    const user = db.users.get(String(params.user));
    return user ? ok(user) : HttpResponse.json({ error: 'User not found' }, { status: 404 });
  }),
  http.patch('/api/users/me', async ({ request }) => {
    try { return ok(db.users.update(await body(request))); } catch (error) { return failure(error); }
  }),
  http.post('/api/users/:username/follow', ({ params }) => {
    try { return ok(db.users.toggleFollow(String(params.username))); } catch (error) { return failure(error); }
  }),

  http.get('/api/communities', ({ request }) => ok(db.communities.list().filter((community) => {
    const category = new URL(request.url).searchParams.get('category');
    return !category || community.category === category;
  }))),
  http.get('/api/communities/joined', () => ok(db.communities.joined())),
  http.post('/api/communities', async ({ request }) => {
    try { return ok(db.communities.create(await body(request) as never), 201); } catch (error) { return failure(error); }
  }),
  http.get('/api/communities/:name', ({ params }) => {
    const community = db.communities.get(String(params.name));
    return community ? ok(community) : HttpResponse.json({ error: 'Community not found' }, { status: 404 });
  }),
  http.patch('/api/communities/:name', async ({ params, request }) => {
    try { return ok(db.communities.update(String(params.name), await body(request) as never)); } catch (error) { return failure(error); }
  }),
  http.post('/api/communities/:name/join', ({ params }) => {
    try { return ok(db.communities.toggleJoin(String(params.name))); } catch (error) { return failure(error); }
  }),

  http.get('/api/posts', ({ request }) => {
    const search = new URL(request.url).searchParams;
    return ok(db.posts.list({
      community: search.get('community') ?? undefined, sort: search.get('sort') ?? undefined,
      author: search.get('author') ?? undefined, feed: search.get('feed') ?? undefined,
      page: number(search.get('page'), 1), limit: number(search.get('limit'), 25),
    }));
  }),
  http.post('/api/posts', async ({ request }) => {
    try { return ok(db.posts.create(await body(request) as never), 201); } catch (error) { return failure(error); }
  }),
  http.get('/api/posts/:postId', ({ params }) => {
    const post = db.posts.get(String(params.postId));
    return post ? ok(post) : HttpResponse.json({ error: 'Post not found' }, { status: 404 });
  }),
  http.patch('/api/posts/:postId', async ({ params, request }) => {
    try { return ok(db.posts.update(String(params.postId), await body(request) as never)); } catch (error) { return failure(error); }
  }),
  http.delete('/api/posts/:postId', ({ params }) => {
    try { return ok(db.posts.remove(String(params.postId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/vote', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.posts.vote(String(params.postId), Number(input.direction) === -1 ? -1 : 1)); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/poll-vote', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.posts.votePoll(String(params.postId), string(input.optionId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/award', ({ params }) => {
    try { return ok(db.posts.award(String(params.postId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/crosspost', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.posts.crosspost(String(params.postId), string(input.communityName), string(input.title)), 201); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/moderate', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.posts.moderate(String(params.postId), string(input.action) as 'approve' | 'remove' | 'pin' | 'lock', string(input.reason))); } catch (error) { return failure(error); }
  }),
  http.post('/api/posts/:postId/summary', ({ params }) => {
    try { return ok(db.posts.summary(String(params.postId))); } catch (error) { return failure(error); }
  }),

  http.get('/api/posts/:postId/comments', ({ params }) => ok(db.comments.list(String(params.postId)))),
  http.post('/api/posts/:postId/comments', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.comments.create(String(params.postId), string(input.body), input.parentId ? string(input.parentId) : null), 201); } catch (error) { return failure(error); }
  }),
  http.patch('/api/comments/:commentId', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.comments.update(String(params.commentId), string(input.body))); } catch (error) { return failure(error); }
  }),
  http.delete('/api/comments/:commentId', ({ params }) => {
    try { return ok(db.comments.remove(String(params.commentId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/comments/:commentId/vote', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.comments.vote(String(params.commentId), Number(input.direction) === -1 ? -1 : 1)); } catch (error) { return failure(error); }
  }),
  http.post('/api/comments/:commentId/award', ({ params }) => {
    try { return ok(db.comments.award(String(params.commentId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/comments/:commentId/moderate', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.comments.moderate(String(params.commentId), string(input.action) as 'approve' | 'remove', string(input.reason))); } catch (error) { return failure(error); }
  }),

  http.get('/api/search', ({ request }) => {
    const search = new URL(request.url).searchParams;
    return ok(db.search(search.get('q') ?? '', search.get('type') ?? 'all'));
  }),

  http.get('/api/workspace/:resource', ({ params }) => {
    try { return ok(db.workspace.list(String(params.resource) as never)); } catch (error) { return failure(error); }
  }),
  http.put('/api/workspace/:resource/:itemId?', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.workspace.upsert(String(params.resource) as 'customFeeds' | 'drafts', { ...input, id: params.itemId ?? input.id })); } catch (error) { return failure(error); }
  }),
  http.delete('/api/workspace/:resource/:itemId', ({ params }) => {
    try { return ok(db.workspace.delete(String(params.resource) as 'customFeeds' | 'drafts', String(params.itemId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/workspace/notifications/read', async ({ request }) => {
    try { const input = await body(request); return ok(db.workspace.notifications(input.id ? string(input.id) : undefined)); } catch (error) { return failure(error); }
  }),
  http.post('/api/workspace/messages', async ({ request }) => {
    try { const input = await body(request); return ok(db.workspace.sendDirectMessage(string(input.toUsername), string(input.subject), string(input.body)), 201); } catch (error) { return failure(error); }
  }),
  http.post('/api/workspace/chats/:chatId/messages', async ({ params, request }) => {
    try { const input = await body(request); return ok(db.workspace.chat(String(params.chatId), string(input.text))); } catch (error) { return failure(error); }
  }),
  http.post('/api/social/:list/:itemId', ({ params }) => {
    try { return ok(db.workspace.toggleList(String(params.list) as 'savedPosts' | 'savedComments' | 'hiddenPosts' | 'recentPostIds' | 'recentCommunities', String(params.itemId))); } catch (error) { return failure(error); }
  }),
  http.post('/api/__reset', () => ok(db.reset())),
];
