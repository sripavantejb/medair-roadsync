const baseUrl = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:8080';

async function main() {
  const healthRes = await fetch(`${baseUrl}/healthz`);
  if (!healthRes.ok) {
    throw new Error(`Health check failed with status ${healthRes.status}`);
  }

  const dispatchRes = await fetch(`${baseUrl}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scenarioId: 'baseline-triage',
      prompt: 'Smoke test triage check',
    }),
  });

  if (!dispatchRes.ok) {
    throw new Error(`Dispatch check failed with status ${dispatchRes.status}`);
  }

  const payload = await dispatchRes.json();
  console.log('Smoke test passed:', payload);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
