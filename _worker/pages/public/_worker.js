// A direct service binding keeps the same D1 data and limits on both hosts.
export default {
  fetch(request,env) {
    if (!/^\/api\/challenges(?:\/|$)/.test(new URL(request.url).pathname))
      return new Response('Not found', {status:404});
    return env.CHALLENGES.fetch(request);
  }
};
