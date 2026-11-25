const rsp = { ok: false, status: 500, statusText: 'bad' };

try {
  if (!rsp.ok) {
    const text = await msg.text().catch(() => '');
    throw Error(`HTTP status ${rsp.status}: ${rsp.statusText}; ${text}`);
  }
  console.log('OK no-throw');
} catch (error) {
  console.log(`${error instanceof Error ? error.name : 'unknown'} ${error instanceof Error ? error.message : String(error)}`);
}
