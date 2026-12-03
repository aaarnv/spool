// What the CLI prints when a command throws. A person sees one plain line that says what
// went wrong and what to try; the stack trace stays hidden unless SPOOL_DEBUG=1.

const NETWORK = /\b(fetch failed|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|socket hang up)\b/;

/** The line to print for an error a command threw. */
export function cliErrorLine(e) {
  const message = String((e && e.message) || e || '').split('\n')[0].trim();
  const code = e && (e.code || (e.cause && e.cause.code));
  if (NETWORK.test(message) || NETWORK.test(String(code || ''))) {
    return 'spool could not reach the network. Check your connection (and SPOOL_URL, if you set it), then try again.';
  }
  if (code === 'ENOENT' && e.syscall && String(e.syscall).startsWith('spawn')) return `spool could not run ${e.path || 'a program it needs'}. Install it, or check that it is on your PATH, then try again.`;
  if (code === 'ENOENT') return `spool could not find a file it needs: ${e.path || message}. Check the path and try again.`;
  if (code === 'EACCES' || code === 'EPERM') return `spool is not allowed to open ${e.path || 'a file it needs'}. Check its permissions and try again.`;
  if (code === 'ENOSPC') return 'The disk is full. Free some space and try again.';
  if (!message) return 'spool stopped with an unexpected error. Run it again with SPOOL_DEBUG=1 to see the details.';
  return `spool: ${message}`;
}

/** Print the friendly line (and the stack under SPOOL_DEBUG=1), then exit 1. */
export function friendlyExit(e) {
  console.error(cliErrorLine(e));
  if (process.env.SPOOL_DEBUG) console.error(e && e.stack ? e.stack : e);
  else if (e && e.stack) console.error('Run again with SPOOL_DEBUG=1 to see the details.');
  process.exit(1);
}
