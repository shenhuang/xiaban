// Relay the original Upgrade request to the same coordinator as workers.dev.
// Keep the socket and Origin intact, with no separate room state on Pages.
export default {
  fetch(request,env) {
    const path=new URL(request.url).pathname;
    const allowed=path==='/health' || (
      /^\/room\/[A-Z0-9]{6}$/.test(path) &&
      request.headers.get('Upgrade')?.toLowerCase()==='websocket'
    );
    if (request.method!=='GET' || !allowed) return new Response('Not found',{status:404});
    return env.GAME_ROOMS.fetch(request);
  }
};
