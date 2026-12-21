import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const python = fileURLToPath(
  new URL(
    process.platform === 'win32' ? '../.venv/Scripts/python.exe' : '../.venv/bin/python',
    import.meta.url,
  ),
);

export async function synthesize(text, voice, rate) {
  const result = run(
    python,
    ['-m', 'edge_tts', '--file', '-', '--voice', voice, '--rate=' + rate],
    {
      encoding: 'buffer',
      timeout: 17000,
      maxBuffer: 2 << 20,
      env: { ...process.env, PYTHONUTF8: '1' },
    },
  );
  // execFile reports early process exits through the promise.
  result.child.stdin?.on('error', () => {}).end(text);
  return (await result).stdout;
}
