// Cloudflare Worker entrypoint for varosligetimuterem.hu
// Handles /api/health and /api/inquiry via native `cloudflare:sockets` TLS SMTP
// and delegates all non-API website requests to env.ASSETS.fetch(request).

import { connect } from 'cloudflare:sockets';
import { handleWorkerRequest } from './handler';
import type { WorkerEnv, WorkerExecutionContext } from './types';

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    _ctx: WorkerExecutionContext
  ): Promise<Response> {
    return handleWorkerRequest(request, env, {
      connector: (address, options) => connect(address, options),
    });
  },
};
