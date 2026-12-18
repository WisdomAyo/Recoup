import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`\n=============================================================`);
  console.log(` RecoupOS Control Plane API running on http://localhost:${env.port}`);
  console.log(` 5 Pluggable Nigerian Industry Packs active`);
  console.log(` AI Extractor: ${env.geminiApiKey ? 'Gemini 4 Hydrogen (ZDR Mode)' : 'Deterministic Local Fallback'}`);
  console.log(`=============================================================\n`);
});
