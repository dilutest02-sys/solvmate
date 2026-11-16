import { runDeploymentSmoke } from './checks';
import { vercelTransport } from './vercel-request';

const origin = process.argv[2];
if (!origin) {
  console.error('Usage: npm run test:deployment -- https://your-preview.vercel.app [--via-vercel]');
  process.exitCode = 1;
} else {
  const transport = process.argv.includes('--via-vercel') ? vercelTransport(origin) : undefined;
  runDeploymentSmoke(origin, transport).then(
    () => console.log('Deployment smoke checks passed. No authenticated mutations were performed.'),
    () => {
      console.error('Deployment smoke failed. Check routing, protection, API status and the targeted preview configuration.');
      process.exitCode = 1;
    }
  );
}
