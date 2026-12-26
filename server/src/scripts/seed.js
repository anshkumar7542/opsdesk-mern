import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import Incident from '../models/Incident.js';

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);

const SAMPLE_INCIDENTS = [
  {
    key: 'OPS-101A',
    title: 'Checkout API p99 latency spike above 4.2s',
    description:
      'Production checkout endpoint experienced elevated tail latency after the v2.14.0 rollout. Database connection pool saturation observed on primary cluster.',
    service: 'Checkout API',
    severity: 'critical',
    status: 'investigating',
    assignee: 'Aarav Mehta',
    environment: 'production',
    tags: ['latency', 'database', 'p99'],
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(0.5),
    notes: [
      {
        author: 'System',
        message: 'Alert triggered by latency monitor: p99 > 2000ms for 5m.',
        type: 'system',
        createdAt: hoursAgo(2),
      },
      {
        author: 'Aarav Mehta',
        message: 'Identified slow N+1 query inside discount validation hook. Preparing hotfix PR #412.',
        type: 'comment',
        createdAt: hoursAgo(1),
      },
    ],
  },
  {
    key: 'OPS-102B',
    title: 'TLS certificate expiring in 48h on eu-edge ingress',
    description:
      'Automated cert-manager renewal failed for ingress-eu-west due to stale DNS-01 webhook secret. Manual rotation required before expiry window.',
    service: 'Edge Ingress',
    severity: 'critical',
    status: 'open',
    assignee: 'Priya Nair',
    environment: 'production',
    tags: ['tls', 'kubernetes', 'dns'],
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(3.5),
    notes: [
      {
        author: 'System',
        message: 'Incident created in production with critical severity.',
        type: 'system',
        createdAt: hoursAgo(4),
      },
    ],
  },
  {
    key: 'OPS-103C',
    title: 'Redis cache eviction rate elevated on session cluster',
    description:
      'Session store hit 96% memory utilization following peak traffic campaign. Users reported intermittent logouts during token refresh.',
    service: 'Auth Service',
    severity: 'high',
    status: 'investigating',
    assignee: 'Rohan Kulkarni',
    environment: 'production',
    tags: ['redis', 'memory', 'sessions'],
    createdAt: hoursAgo(7),
    updatedAt: hoursAgo(2),
    notes: [
      {
        author: 'Rohan Kulkarni',
        message: 'Increased maxmemory headroom temporarily by 25% while auditing TTL keys.',
        type: 'comment',
        createdAt: hoursAgo(3),
      },
    ],
  },
  {
    key: 'OPS-104D',
    title: 'Webhook retry queue backing up for Stripe events',
    description:
      'Worker pool processed invoice.payment_succeeded events slower than ingress rate. Dead-letter queue grew to 180 messages.',
    service: 'Billing Worker',
    severity: 'high',
    status: 'open',
    assignee: 'Sneha Verma',
    environment: 'production',
    tags: ['webhooks', 'queue', 'payments'],
    createdAt: hoursAgo(11),
    updatedAt: hoursAgo(9),
    notes: [
      {
        author: 'System',
        message: 'Incident created in production with high severity.',
        type: 'system',
        createdAt: hoursAgo(11),
      },
    ],
  },
  {
    key: 'OPS-105E',
    title: 'Staging CI deployment pipeline timing out on E2E step',
    description:
      'GitHub Actions runner hit 15-minute job timeout when executing Playwright smoke suite against ephemeral preview environment.',
    service: 'CI/CD Pipeline',
    severity: 'medium',
    status: 'investigating',
    assignee: 'Kabir Joshi',
    environment: 'staging',
    tags: ['ci-cd', 'playwright', 'timeout'],
    createdAt: hoursAgo(16),
    updatedAt: hoursAgo(10),
    notes: [
      {
        author: 'Kabir Joshi',
        message: 'Isolated hang to mock SMTP container startup health check.',
        type: 'comment',
        createdAt: hoursAgo(10),
      },
    ],
  },
  {
    key: 'OPS-106F',
    title: 'Elevated 404 responses after static asset CDN purge',
    description:
      'Older browser tabs requested stale chunk hashes after deployment switched asset path prefix without keeping previous build manifest.',
    service: 'Web Frontend',
    severity: 'medium',
    status: 'resolved',
    assignee: 'Ananya Sharma',
    environment: 'production',
    tags: ['cdn', 'frontend', 'cache'],
    createdAt: hoursAgo(28),
    updatedAt: hoursAgo(22),
    resolvedAt: hoursAgo(22),
    notes: [
      {
        author: 'Ananya Sharma',
        message: 'Retained last 2 asset manifests in S3 bucket and updated CloudFront fallback policy.',
        type: 'comment',
        createdAt: hoursAgo(23),
      },
      {
        author: 'Ananya Sharma',
        message: 'Status changed from investigating to resolved.',
        type: 'status_change',
        createdAt: hoursAgo(22),
      },
    ],
  },
  {
    key: 'OPS-107G',
    title: 'Log shipper memory leak in dev namespace',
    description:
      'Fluent Bit daemonset restarted 6 times in 24 hours due to unbounded retry buffer while collector endpoint was down for maintenance.',
    service: 'Observability',
    severity: 'low',
    status: 'open',
    assignee: 'Vikram Rao',
    environment: 'development',
    tags: ['logging', 'fluent-bit', 'k8s'],
    createdAt: hoursAgo(34),
    updatedAt: hoursAgo(30),
    notes: [
      {
        author: 'System',
        message: 'Incident created in development with low severity.',
        type: 'system',
        createdAt: hoursAgo(34),
      },
    ],
  },
  {
    key: 'OPS-108H',
    title: 'Email notification templates rendering broken link',
    description:
      'Password reset emails sent from EU cluster used missing FRONTEND_BASE_URL env variable, pointing users to localhost.',
    service: 'Notification API',
    severity: 'high',
    status: 'resolved',
    assignee: 'Priya Nair',
    environment: 'production',
    tags: ['email', 'config', 'auth'],
    createdAt: hoursAgo(42),
    updatedAt: hoursAgo(38),
    resolvedAt: hoursAgo(38),
    notes: [
      {
        author: 'Priya Nair',
        message: 'Patched Helm secret values and re-verified reset link delivery in prod.',
        type: 'comment',
        createdAt: hoursAgo(39),
      },
      {
        author: 'Priya Nair',
        message: 'Status changed from investigating to resolved.',
        type: 'status_change',
        createdAt: hoursAgo(38),
      },
    ],
  },
  {
    key: 'OPS-109J',
    title: 'Scheduled PostgreSQL read-replica index rebuild complete',
    description:
      'Completed routine REINDEX CONCURRENTLY on analytics replica to reclaim 18GB bloat with zero production downtime.',
    service: 'Analytics DB',
    severity: 'low',
    status: 'closed',
    assignee: 'Aarav Mehta',
    environment: 'production',
    tags: ['maintenance', 'postgres'],
    createdAt: hoursAgo(60),
    updatedAt: hoursAgo(52),
    resolvedAt: hoursAgo(52),
    notes: [
      {
        author: 'Aarav Mehta',
        message: 'Verified replication lag returned below 50ms.',
        type: 'comment',
        createdAt: hoursAgo(53),
      },
      {
        author: 'Aarav Mehta',
        message: 'Status changed from resolved to closed.',
        type: 'status_change',
        createdAt: hoursAgo(52),
      },
    ],
  },
  {
    key: 'OPS-110K',
    title: 'S3 backup verification script returned checksum mismatch',
    description:
      'Nightly restore drill flagged gzip CRC error on snapshot from worker node 03 due to interrupted multipart upload.',
    service: 'Backup Service',
    severity: 'medium',
    status: 'closed',
    assignee: 'Rohan Kulkarni',
    environment: 'staging',
    tags: ['backups', 's3', 'reliability'],
    createdAt: hoursAgo(76),
    updatedAt: hoursAgo(68),
    resolvedAt: hoursAgo(68),
    notes: [
      {
        author: 'Rohan Kulkarni',
        message: 'Added explicit retry and SHA-256 verification before marking backup complete.',
        type: 'comment',
        createdAt: hoursAgo(69),
      },
      {
        author: 'Rohan Kulkarni',
        message: 'Status changed from resolved to closed.',
        type: 'status_change',
        createdAt: hoursAgo(68),
      },
    ],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/opsdesk';
  await connectDatabase(uri);

  let upserted = 0;
  for (const record of SAMPLE_INCIDENTS) {
    const existing = await Incident.findOne({ key: record.key });
    if (!existing) {
      await Incident.create(record);
      upserted += 1;
    }
  }

  const total = await Incident.countDocuments();
  console.log(`[Seed] Done. Added ${upserted} new incident(s). Total in DB: ${total}.`);
  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error('[Seed Error]', err.message);
  await disconnectDatabase();
  process.exit(1);
});

