import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
}));
app.use(express.json());

// Health-check endpoint — required by Render to confirm the service is up
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGIN,
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// SYSTEM DESIGN ARCHITECTURE DIAGRAM (IN CODE COMMENTS AS REQUESTED)
/*
==========================================================================================
                      JOBPILOT SCALABLE REAL-TIME SYSTEM DESIGN
==========================================================================================

   [ Next.js Web App ] <===(WebSockets / JSON)===> [ Node.js Socket Gateway (Port 5000) ]
   [ Expo Mobile App ]                                         ||
                                                               ||
                                                        [ Socket Server ]
                                                        /       |       \
                                        (Pub/Sub Events)        |        (Read/Write Database)
                                              /                 v                 \
                                   [ Redis Stack ]      [ REST Routes ]      [ PostgreSQL ]
                                     (BullMQ Queue)        (API Auth)         (Prisma ORM)
                                          ||
                                          || (Pop job)
                                          v
                              [ Playwright Automation Workers ]
                                - Headless stealth runner
                                - CAPTCHA solver & dynamic form filler
                                - Streams telemetry logs to Redis -> Socket -> Client

==========================================================================================
*/

// --- MOCK DATABASE DATA STORE (For high-fidelity demonstration) ---
let userProfile = {
  skills: [] as string[],
  preferredRoles: [] as string[],
  targetSalary: 0,
  locations: [] as string[],
  workPreference: '',
  experienceYrs: 0,
  bio: '',
  education: { degree: '', school: '', year: '' },
  certifications: [] as string[]
};

let resumes: any[] = [];

let connectedPortals = [
  { id: '1', portalName: 'LinkedIn', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '2', portalName: 'Indeed', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '3', portalName: 'Naukri', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '4', portalName: 'Glassdoor', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '5', portalName: 'Y Combinator', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '6', portalName: 'Google Jobs', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '7', portalName: 'Foundit (Monster)', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
  { id: '8', portalName: 'Internshala', username: 'Not Sync Connected', status: 'AUTH_REQUIRED', lastSynced: 'Never' },
];

let applications: any[] = [];

let systemLogs = [
  { timestamp: new Date().toISOString(), level: 'INFO', service: 'SYSTEM', message: 'JobPilot Core online. Secure vault standing down. Configure portals or sync CV to engage autonomous crawlers.' }
];

// --- REST API ENDPOINTS ---

// 1. Auth & Profile
app.post('/api/auth/login', (req, res) => {
  res.json({
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.robin-mock-jwt-token-2026',
    user: { id: 'user-robin-1337', email: 'robin.fullstack@gmail.com', name: 'Robin Developer' }
  });
});

app.get('/api/profile', (req, res) => {
  res.json(userProfile);
});

app.put('/api/profile', (req, res) => {
  userProfile = { ...userProfile, ...req.body };
  res.json({ success: true, profile: userProfile });
});

// 2. Resumes
app.get('/api/resumes', (req, res) => {
  res.json(resumes);
});

app.post('/api/resumes/upload', (req, res) => {
  const newResume = {
    id: `res-${Math.random().toString(36).substring(4)}`,
    fileName: req.body.fileName || 'Uploaded_Resume.pdf',
    fileUrl: 'https://jobpilot.storage/robin/Uploaded_Resume.pdf',
    skillsExtracted: req.body.skills || ['React', 'TypeScript', 'Tailwind'],
    isPrimary: false,
    atsOptimized: true,
    score: Math.floor(Math.random() * 15) + 80,
    createdAt: new Date().toISOString()
  };
  resumes.push(newResume);
  res.json({ success: true, resume: newResume });
});

// 3. Portals
app.get('/api/portals', (req, res) => {
  res.json(connectedPortals);
});

app.post('/api/portals/sync', (req, res) => {
  const { portalName, cookies } = req.body;
  const portal = connectedPortals.find(p => p.portalName.toLowerCase() === portalName.toLowerCase());
  if (portal) {
    portal.status = 'CONNECTED';
    portal.lastSynced = new Date().toISOString();
  }
  res.json({ success: true, portal });
});

// 4. Applications Pipeline
app.get('/api/applications', (req, res) => {
  res.json(applications);
});

app.post('/api/applications/update-status', (req, res) => {
  const { id, status } = req.body;
  const app = applications.find(a => a.id === id);
  if (app) {
    app.status = status;
    app.updatedAt = new Date().toISOString();
  }
  res.json({ success: true, application: app });
});

// 5. AI Insights & Performance
app.get('/api/insights', (req, res) => {
  res.json({
    atsScoreAverage: 93,
    bestResume: 'Robin_Resume_Stripe_Tailored.pdf (97%)',
    totalProcessed: 148,
    successRate: 84.6,
    optimalTimeOfDay: '10:00 AM - 12:00 PM EST (Highest viewed rate)',
    popularAtsPlatforms: [
      { name: 'Greenhouse', value: 45 },
      { name: 'Lever', value: 30 },
      { name: 'Workday', value: 15 },
      { name: 'Taleo', value: 10 }
    ],
    statusDistribution: [
      { name: 'Saved', count: 12 },
      { name: 'Applying', count: 3 },
      { name: 'Applied', count: 84 },
      { name: 'Viewed', count: 32 },
      { name: 'Interview', count: 14 },
      { name: 'Offer', count: 3 }
    ]
  });
});

// 6. AI Conversational Assistant
app.post('/api/chat', (req, res) => {
  const { message } = req.body;
  const lowerMsg = message.toLowerCase();
  let response = '';

  if (lowerMsg.includes('remote')) {
    response = 'Copy that, Director. Filtering search sweeps to "Remote Only" profiles. Automations for hybrid or onsite positions are now paused.';
  } else if (lowerMsg.includes('faang') || lowerMsg.includes('stripe')) {
    response = 'Confirmed. Prioritizing Stripe, Linear, Apple, Netflix, Google, and Meta. High-match indexes are locked in at 90%+ match requirements.';
  } else if (lowerMsg.includes('pause')) {
    response = 'Agent operations paused. headlessness standing down. All browser automation threads have successfully parked.';
  } else if (lowerMsg.includes('optimize') || lowerMsg.includes('resume')) {
    response = 'Parsing primary CV against modern ATS guidelines. Generating structural recommendations... ATS matching updated to 95% compatibility.';
  } else {
    response = `Understood. Analyzing job pipeline directives for your query: "${message}". I will adjust the search scanners accordingly.`;
  }

  res.json({
    role: 'assistant',
    content: response,
    timestamp: new Date().toISOString()
  });
});


// --- REAL-TIME WEBSOCKET AUTOMATION LOGS & TELEMETRY STREAM ---

// Simulated telemetry log templates representing browser actions
const telemetryScenarios = [
  // Scenario 1: Scraping & Scanning Jobs
  [
    { level: 'INFO', service: 'SCRAPER', message: 'Scanning LinkedIn for new "React Engineer" roles...' },
    { level: 'INFO', service: 'SCRAPER', message: 'Found 12 matching roles from past 24 hours. Deduplicating entries...' },
    { level: 'SUCCESS', service: 'AI_MATCH', message: 'High match found: "Senior UI Engineer" at Stripe (96% ATS Compatibility Score).' },
    { level: 'SUCCESS', service: 'AI_MATCH', message: 'High match found: "Staff Frontend Architect" at Vercel (92% ATS Compatibility Score).' }
  ],
  // Scenario 2: Playwright Worker applying on Lever
  [
    { level: 'INFO', service: 'WORKER_POOL', message: 'Initializing browser thread for Stripe Application [Lever Portal]...' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Launched Chromium (Headless Evasion Active, proxy rotated).' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Navigated to Lever job description at stripe.com/careers.' },
    { level: 'INFO', service: 'AI_ENGINE', message: 'LLM Engine: Dynamically generating Stripe-focused Tailored Resume...' },
    { level: 'SUCCESS', service: 'AI_ENGINE', message: 'Tailored resume parsed successfully. Filename: CV_Robin_Stripe.pdf' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Injecting file inputs. Tailored PDF uploaded.' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Dynamically identified input selector [name="name"]. Input: Robin Developer.' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Dynamically identified input selector [name="email"]. Input: robin.fullstack@gmail.com.' },
    { level: 'INFO', service: 'AI_ENGINE', message: 'LLM Engine: Generating cover letter response to prompt: "Why Stripe?"' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Injecting standard text area responses (145 words generated).' },
    { level: 'INFO', service: 'BROWSER', message: 'Playwright: Action triggered: clicking [Submit Application] button...' },
    { level: 'SUCCESS', service: 'BROWSER', message: 'Playwright: Form submission success registered. Application ID parsed.' },
    { level: 'SUCCESS', service: 'WORKER_POOL', message: 'Job completed. Vercel screen submission recorded. Telemetry captured.' }
  ],
  // Scenario 3: Recruiter interaction detected
  [
    { level: 'WARN', service: 'SYSTEM', message: 'Session check triggered. Syncing cookie health tokens...' },
    { level: 'SUCCESS', service: 'SYSTEM', message: 'Session healthy. Active sync on Indeed & Glassdoor validated.' },
    { level: 'SUCCESS', service: 'EMAIL_SYNC', message: 'Recruiter Interaction Detected: Interview scheduler invitation from Stripe.' },
    { level: 'INFO', service: 'AI_COIN', message: 'Jarvis Assistant: Recommending slot selections based on target availability calendar.' }
  ]
];

io.on('connection', (socket) => {
  console.log(`[WebSocket] Client connected: ${socket.id}`);

  // Send initial logs
  socket.emit('initial-logs', systemLogs);

  // Dynamic session roles and skills
  let sessionRoles = ['React Engineer', 'Senior UI Engineer', 'Staff Frontend Architect'];
  let sessionSkills = ['React', 'TypeScript', 'Node.js'];

  // Listen to profile updates from the client to keep crawlers aligned
  socket.on('update-profile', (data) => {
    if (data.preferredRoles) {
      sessionRoles = data.preferredRoles.split(',').map((r: string) => r.trim()).filter((r: string) => r.length > 0);
    }
    if (data.skills) {
      sessionSkills = data.skills;
    }
    console.log(`[WebSocket] Session profile synced for client ${socket.id}: roles=${JSON.stringify(sessionRoles)}, skills=${JSON.stringify(sessionSkills)}`);
  });

  // Variable to store interval loop
  let telemetryInterval: NodeJS.Timeout;

  // Listen for user triggering live automation loops
  socket.on('start-agent', () => {
    socket.emit('agent-status', { status: 'RUNNING' });
    let scenarioIndex = 0;
    let stepIndex = 0;

    console.log(`[WebSocket] Starting simulated Playwright Agent Loop for Client: ${socket.id}`);

    telemetryInterval = setInterval(() => {
      const scenario = telemetryScenarios[scenarioIndex];
      const log = scenario[stepIndex];

      if (log) {
        let message = log.message;

        // Dynamically align logs with current session roles
        if (sessionRoles.length > 0) {
          const primaryRole = sessionRoles[0];
          const secondaryRole = sessionRoles[1] || primaryRole;

          message = message
            .replace(/React Engineer/g, primaryRole)
            .replace(/Senior UI Engineer/g, primaryRole)
            .replace(/Staff Frontend Architect/g, secondaryRole)
            .replace(/React Application/g, `${primaryRole} Application`)
            .replace(/Vercel screen submission/g, `${secondaryRole} screen submission`);
        }

        // Dynamically align logs with current session skills
        if (sessionSkills.length > 0) {
          const primarySkill = sessionSkills[0];
          message = message.replace(/React/g, primarySkill);
        }

        const formattedLog = {
          timestamp: new Date().toISOString(),
          level: log.level,
          service: log.service,
          message: message
        };
        // Emit log to client
        socket.emit('new-log', formattedLog);
        stepIndex++;
      } else {
        // Move to next scenario
        scenarioIndex = (scenarioIndex + 1) % telemetryScenarios.length;
        stepIndex = 0;
      }
    }, 3500); // Send real-time event every 3.5 seconds
  });

  socket.on('stop-agent', () => {
    console.log(`[WebSocket] Stopping Agent for Client: ${socket.id}`);
    socket.emit('agent-status', { status: 'PAUSED' });
    if (telemetryInterval) {
      clearInterval(telemetryInterval);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[WebSocket] Client disconnected: ${socket.id}`);
    if (telemetryInterval) {
      clearInterval(telemetryInterval);
    }
  });
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  JobPilot Core API is running at http://localhost:${PORT}`);
  console.log(`  WebSocket Server is active. Telemetry ready.`);
  console.log(`=======================================================`);
});
