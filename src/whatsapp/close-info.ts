import { Boom } from '@hapi/boom';
import { DisconnectReason } from '@whiskeysockets/baileys';

export interface CloseInfo {
  statusCode: number | undefined;
  shouldReconnect: boolean;
  linked: boolean;
  reason: string | undefined;
  errorCode: string | undefined;
}

/** What a closed connection means for the app: every close is retried except a logout, which only a new link can fix. */
export function describeClose(error: Error | undefined, linked: boolean): CloseInfo {
  const closeError = new Boom(error);
  const { statusCode } = closeError.output;
  return {
    statusCode,
    shouldReconnect: statusCode !== DisconnectReason.loggedOut,
    linked,
    reason: error?.message,
    errorCode: typeof closeError.data?.code === 'string' ? closeError.data.code : undefined,
  };
}
