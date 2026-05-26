import { Worker, Job } from 'bullmq';
import { GreenhousePlaybook } from './playbooks/GreenhousePlaybook';
import { LeverPlaybook } from './playbooks/LeverPlaybook';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

console.log('=======================================================');
console.log('  JobPilot Distributed Browser Automation Worker active');
console.log(`  Queue Listener: Connecting to Redis [${REDIS_URL}]`);
console.log('=======================================================');

/**
 * Generates telemetry logger wrapper for standard output and eventual database/socket sync.
 */
function createLogger(jobId: string) {
  return {
    info: (msg: string) => console.log(`[Job:${jobId}][INFO] ${msg}`),
    success: (msg: string) => console.log(`\x1b[32m[Job:${jobId}][SUCCESS] ${msg}\x1b[0m`),
    warn: (msg: string) => console.warn(`\x1b[33m[Job:${jobId}][WARN] ${msg}\x1b[0m`),
    error: (msg: string) => console.error(`\x1b[31m[Job:${jobId}][ERROR] ${msg}\x1b[0m`)
  };
}

/**
 * Core processor for executing standard playbooks
 */
async function processJobApplication(job: Job) {
  const { jobUrl, portalType, payload } = job.data;
  const logger = createLogger(job.id || 'anonymous');

  logger.info(`Starting automation job for ${payload.name} -> Target: ${jobUrl}`);

  let playbook;

  if (portalType?.toLowerCase() === 'greenhouse' || jobUrl.includes('greenhouse.io')) {
    playbook = new GreenhousePlaybook(logger);
  } else if (portalType?.toLowerCase() === 'lever' || jobUrl.includes('lever.co')) {
    playbook = new LeverPlaybook(logger);
  } else {
    logger.warn('Unknown ATS portal type. Defaulting to general selector scanner...');
    playbook = new GreenhousePlaybook(logger);
  }

  // Execute the Playwright Automation Task
  const result = await playbook.execute(jobUrl, payload);

  if (result.success) {
    logger.success('Application successfully submitted! Snapping screenshot record.');
    return { status: 'COMPLETED', screenshot: result.screenshot };
  } else {
    logger.error(`Application failed. Reason: ${result.error}`);
    throw new Error(result.error || 'Unknown automation runner error.');
  }
}

// In production docker environments, start the BullMQ Worker
if (process.env.NODE_ENV === 'production') {
  const worker = new Worker('apply-jobs', processJobApplication, {
    connection: {
      url: REDIS_URL
    },
    concurrency: 2 // Max parallel browsers per worker container
  });

  worker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} marked as COMPLETED.`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed. Error: ${err.message}`);
  });
} else {
  // Developer Mode Simulation (Trigger test loop if run directly)
  console.log('[Worker] Dev mode: Sandbox worker loaded. Telemetry active.');
}
