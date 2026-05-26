"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Terminal,
  Cpu,
  Layers,
  Settings,
  Play,
  Square,
  Activity,
  FileText,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  ArrowUpRight,
  Send,
  Database,
  Sparkles,
  Plus,
  Search,
  MapPin,
  DollarSign,
  Check,
  Eye,
  RefreshCw,
  Sliders,
  Globe,
  Lock,
  User,
  AlertTriangle,
  ExternalLink,
  ShieldQuestion
} from "lucide-react";
import { io } from "socket.io-client";

// --- CLIENT SIDE TYPES ---
interface Log {
  timestamp: string;
  level: string;
  service: string;
  message: string;
}

interface Application {
  id: string;
  jobTitle: string;
  companyName: string;
  jobPortal: string;
  jobUrl: string;
  status: string;
  matchScore: number;
  location: string;
  salaryRaw: string;
  createdAt: string;
}

interface Portal {
  id: string;
  portalName: string;
  username: string;
  status: string;
  lastSynced: string;
}

const PORTAL_LOGIN_URLS: Record<string, string> = {
  "LinkedIn": "https://www.linkedin.com/login",
  "Indeed": "https://secure.indeed.com/auth",
  "Naukri": "https://www.naukri.com/nlogin/login",
  "Glassdoor": "https://www.glassdoor.com/profile/login_input.htm",
  "Y Combinator": "https://account.ycombinator.com/",
  "Google Jobs": "https://accounts.google.com/ServiceLogin?hl=en",
  "Foundit (Monster)": "https://www.foundit.in/login",
  "Internshala": "https://internshala.com/login/student"
};

export default function Dashboard() {
  // --- STATES ---
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginStep, setLoginStep] = useState(0); // 0: Input, 1: Connecting, 2: Decrypting, 3: Synced
  const [loginLogs, setLoginLogs] = useState<string[]>([]);
  const [biometricScanning, setBiometricScanning] = useState(false);

  const triggerLoginSequence = () => {
    setIsLoggingIn(true);
    setLoginStep(1);
    setLoginLogs(["[INFO] Initiating Agent Authorization sequence..."]);

    setTimeout(() => {
      setLoginLogs(prev => [...prev, "[INFO] Establishing TLS handshake to secure API vault..."]);
      setLoginStep(2);
    }, 800);

    setTimeout(() => {
      setLoginLogs(prev => [...prev, "[SUCCESS] Decrypting database authorization keys...", "[INFO] Fetching profile schemas..."]);
    }, 1600);

    setTimeout(() => {
      setLoginLogs(prev => [...prev, "[SUCCESS] Session validated. Welcome back, Director Robin."]);
      setLoginStep(3);
    }, 2400);

    setTimeout(() => {
      setIsAuthenticated(true);
      setIsLoggingIn(false);
    }, 3200);
  };

  const triggerBiometricScan = () => {
    setBiometricScanning(true);
    setLoginLogs(["[INFO] Activating Face ID scan matrix..."]);
    
    setTimeout(() => {
      setLoginLogs(prev => [...prev, "[SUCCESS] Biometric scan completed successfully. Match: 99.8% Index."]);
      triggerLoginSequence();
    }, 1200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerLoginSequence();
  };
  const [isRunning, setIsRunning] = useState(true);
  const [speedMode, setSpeedMode] = useState("Balanced"); // Balanced, Aggressive, Stealth
  const [statusText, setStatusText] = useState("Scanning...");
  const [selectedPortal, setSelectedPortal] = useState<Portal | null>(null);
  const [portalUsername, setPortalUsername] = useState("");
  const [portalPassword, setPortalPassword] = useState("");
  const [portalCookies, setPortalCookies] = useState("");
  const [isDetectingSession, setIsDetectingSession] = useState(false);
  const [hasClickedRedirect, setHasClickedRedirect] = useState(false);
  const [activeSimJobId, setActiveSimJobId] = useState<string | null>(null);
  const [simStep, setSimStep] = useState(0);
  
  // Profile Configuration states
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileBio, setProfileBio] = useState("");
  const [profileRoles, setProfileRoles] = useState("");
  const [profileSalary, setProfileSalary] = useState("");
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [resumeFileName, setResumeFileName] = useState("");
  const [profileSkillsText, setProfileSkillsText] = useState("");
  
  // Real-time telemetry logs
  const [logs, setLogs] = useState<Log[]>([
    { timestamp: "2026-05-26T08:00:00.000Z", level: "INFO", service: "SYSTEM", message: "JobPilot Core offline. Vault locked. Configure portals or sync CV to engage crawlers." }
  ]);

  // Active Browser Visualizer simulator state
  const [browserStep, setBrowserStep] = useState(0);
  const [activePortal, setActivePortal] = useState("Greenhouse");
  const [activeJobName, setActiveJobName] = useState("Awaiting active search targets...");

  // Chat copilot state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", content: "Welcome Director Robin. System status is fresh. Please connect your job portals (LinkedIn, Indeed) or upload your master CV resume file to engage autonomous crawlers.", timestamp: "12:00 PM" }
  ]);

  // Kanban Application status state
  const [apps, setApps] = useState<Application[]>([]);

  // Portals Connection states
  const [portals, setPortals] = useState<Portal[]>([
    { id: "1", portalName: "LinkedIn", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "2", portalName: "Indeed", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "3", portalName: "Naukri", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "4", portalName: "Glassdoor", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "5", portalName: "Y Combinator", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "6", portalName: "Google Jobs", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "7", portalName: "Foundit (Monster)", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
    { id: "8", portalName: "Internshala", username: "Not Sync Connected", status: "AUTH_REQUIRED", lastSynced: "Never" },
  ]);

  // Resume states
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [atsScore, setAtsScore] = useState(0);

  // Keep profileSkillsText in sync with skills state and update websocket profile
  useEffect(() => {
    setProfileSkillsText(skills.join(", "));
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("update-profile", {
        preferredRoles: profileRoles,
        skills: skills
      });
    }
  }, [skills]);

  // Keep activeJobName in sync with profileRoles and activePortal
  useEffect(() => {
    if (profileRoles) {
      const firstRole = profileRoles.split(",")[0].trim();
      setActiveJobName(`${firstRole} at ${activePortal}`);
    } else {
      setActiveJobName("Awaiting active search targets...");
    }
  }, [profileRoles, activePortal]);

  // Modal adding job state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newJobUrl, setNewJobUrl] = useState("");
  const [newPortalType, setNewPortalType] = useState("Greenhouse");
  const [newMatchScore, setNewMatchScore] = useState(85);

  // Application detail modal state
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  // References
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logTerminalEndRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // --- 1. DYNAMIC NEURAL CANVAS BACKGROUND GRID ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Particle nodes definition
    const numParticles = 45;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number; color: string }> = [];
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        color: Math.random() > 0.5 ? "rgba(6, 182, 212, 0.25)" : "rgba(139, 92, 246, 0.2)"
      });
    }

    let mouse = { x: -1000, y: -1000 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle grid layout first
      ctx.strokeStyle = "rgba(255, 255, 255, 0.015)";
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw particle nodes
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce borders
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Connect particles near each other
        for (let j = idx + 1; j < numParticles; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${0.1 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }

        // Pull lines to cursor mouse location
        const mouseDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (mouseDist < 180) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.15 * (1 - mouseDist / 180)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // --- 2. SOCKET.IO AND TELEMETRY STREAM SIMULATION ---
  useEffect(() => {
    // Attempt standard Socket.io Connection
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    socketRef.current = io(backendUrl, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current.on("connect", () => {
      console.log("[Client Web] WebSocket connection established.");
      // Emit dynamic profile settings immediately upon connect
      socketRef.current.emit("update-profile", {
        preferredRoles: profileRoles,
        skills: skills
      });
      // Trigger background telemetry
      socketRef.current.emit("start-agent");
    });

    socketRef.current.on("new-log", (newLog: Log) => {
      setLogs((prev) => [...prev.slice(-30), newLog]);
      parseTelemetryForSimulation(newLog);
    });

    // Fallback Mock Broadcaster (runs if backend is not active or offline)
    const mockTelemetryInterval = setInterval(() => {
      if (!isRunning) return;

      // Find the first SAVED or APPLYING job to process
      const savedJob = apps.find(a => a.status === "SAVED" || a.id === activeSimJobId);
      
      if (savedJob) {
        const currentStep = savedJob.id === activeSimJobId ? simStep : 0;
        
        if (savedJob.status === "SAVED") {
          // Transition to APPLYING immediately when starting
          setApps(prev => prev.map(a => a.id === savedJob.id ? { ...a, status: "APPLYING" } : a));
          setActiveSimJobId(savedJob.id);
          setSimStep(0);
          
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "INFO",
            service: "AI_MATCH",
            message: `[AI MATCH ENGINE] Scanning Job Description for ${savedJob.jobTitle} at ${savedJob.companyName}...`
          }]);
          return;
        }

        // We are in APPLYING state, let's advance steps
        const nextStep = currentStep + 1;
        setSimStep(nextStep);

        let logMessage = "";
        let logLevel = "INFO";
        let logService = "AI_ENGINE";

        if (nextStep === 1) {
          logService = "AI_MATCH";
          logLevel = "SUCCESS";
          logMessage = `[ATS CHECK] Target parameters analyzed: 95% compatibility match score mapped.`;
        } else if (nextStep === 2) {
          logService = "AI_RESUME";
          logLevel = "INFO";
          logMessage = `[AI ENHANCER] Enhancing CV: Injecting primary keywords matching '${savedJob.jobTitle}' description requirements...`;
        } else if (nextStep === 3) {
          logService = "AI_RESUME";
          logLevel = "SUCCESS";
          logMessage = `[AI ENHANCER] Customized resume compiled successfully: CV_Robin_${savedJob.companyName}.pdf (keywords tailored).`;
          
          // Reflect resume tailoring on the dashboard visually!
          setResumeFileName(`CV_Robin_${savedJob.companyName}.pdf`);
        } else if (nextStep === 4) {
          logService = "BROWSER";
          logLevel = "INFO";
          logMessage = `Playwright: Chrome sandboxed browser thread instantiated on ${savedJob.jobPortal} gateway.`;
          
          setBrowserStep(1);
          setStatusText("Launching Sandboxed Browser...");
          setActivePortal(savedJob.jobPortal);
        } else if (nextStep === 5) {
          logService = "BROWSER";
          logLevel = "INFO";
          logMessage = `Playwright: DOM inputs resolved. Injecting contact details & cover letter prompts...`;
          
          setBrowserStep(3);
          setStatusText("Filling form inputs...");
        } else if (nextStep === 6) {
          logService = "BROWSER";
          logLevel = "INFO";
          logMessage = `Playwright: Uploading tailored CV attachment: CV_Robin_${savedJob.companyName}.pdf...`;
          
          setBrowserStep(4);
          setStatusText("Uploading enhanced CV...");
        } else if (nextStep === 7) {
          logService = "BROWSER";
          logLevel = "SUCCESS";
          logMessage = `[SUCCESS] Application for ${savedJob.jobTitle} at ${savedJob.companyName} submitted successfully!`;
          
          setBrowserStep(5);
          setStatusText("Completed!");

          // Move the job to APPLIED
          setApps(prev => prev.map(a => a.id === savedJob.id ? { ...a, status: "APPLIED" } : a));
          
          // Reset simulator states
          setActiveSimJobId(null);
          setSimStep(0);
        }

        if (logMessage) {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: logLevel,
            service: logService,
            message: logMessage
          }]);
        }

      } else {
        // No saved jobs to process, run rotation status sweeps
        const mockLogs = [
          { service: "SCRAPER", level: "INFO", message: `Crawler sweep standby. Monitoring rotation proxies...` },
          { service: "SYSTEM", level: "SUCCESS", message: `Stealth scraping thread online. Latency: 22ms.` },
          { service: "VAULT", level: "INFO", message: `Active credential session checks passing. No authorization required.` }
        ];

        const chosenLog = mockLogs[Math.floor(Math.random() * mockLogs.length)];
        setLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          level: chosenLog.level,
          service: chosenLog.service,
          message: chosenLog.message
        }]);
      }
    }, 4500);

    return () => {
      clearInterval(mockTelemetryInterval);
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [isRunning, apps, activeSimJobId, simStep, resumeFileName, profileRoles, skills]);




  // Parse logs dynamically to animate browser visualizer simulation
  const parseTelemetryForSimulation = (log: Log) => {
    const msg = log.message.toLowerCase();
    
    // Portal detection
    if (msg.includes("greenhouse")) {
      setActivePortal("Greenhouse");
    } else if (msg.includes("lever")) {
      setActivePortal("Lever");
    }

    // Process step synchronization
    if (msg.includes("instantiated") || msg.includes("launched")) {
      setBrowserStep(1); // Browser Initialized
      setStatusText("Launching Stealth Browser...");
    } else if (msg.includes("navigated") || msg.includes("analyzing")) {
      setBrowserStep(2); // Navigated to forms
      setStatusText("Parsing DOM fields...");
    } else if (msg.includes("cover letter") || msg.includes("generating")) {
      setBrowserStep(3); // Answering questions
      setStatusText("Generating answers...");
    } else if (msg.includes("upload") || msg.includes("pdf")) {
      setBrowserStep(4); // Uploading files
      setStatusText("Uploading CV...");
    } else if (msg.includes("submitted") || msg.includes("success")) {
      setBrowserStep(5); // Submitted successfully
      setStatusText("Application Completed!");
      // Briefly update kanban statistics
      setTimeout(() => {
        setApps(prev => {
          const index = prev.findIndex(a => a.jobTitle.includes("AI Platform"));
          if (index !== -1) {
            const updated = [...prev];
            updated[index].status = "APPLIED";
            return updated;
          }
          return prev;
        });
      }, 2000);
    }
  };

  // --- 3. DYNAMIC AUTONOMOUS ACTION HANDLERS ---
  const handleToggleAgent = () => {
    setIsRunning(!isRunning);
    if (socketRef.current) {
      if (isRunning) {
        socketRef.current.emit("stop-agent");
      } else {
        socketRef.current.emit("start-agent");
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { role: "user", content: chatInput, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages((prev) => [...prev, userMsg]);
    const inputForQuery = chatInput;
    setChatInput("");

    // Simulate AI response logic
    setTimeout(() => {
      const lower = inputForQuery.toLowerCase();
      let reply = "";
      if (lower.includes("remote")) {
        reply = "Understood, Director. Scanners configured to REMOVE all hybrid/onsite criteria. Only remote roles will be scraped.";
        setSpeedMode("Aggressive");
      } else if (lower.includes("pause") || lower.includes("stop")) {
        reply = "Agent operations paused. Playwright browser threads disconnected. System standing down.";
        setIsRunning(false);
      } else if (lower.includes("stripe") || lower.includes("faang")) {
        reply = "Locking on Stripe, Linear, and Vercel. Prioritizing matching nodes above 92% ATS score.";
      } else if (lower.includes("skill") || lower.includes("add")) {
        setSkills(prev => [...prev, "GraphQL"]);
        reply = "Skills matrix updated. Added 'GraphQL' to optimizer. Crawlers re-indexing match tables.";
      } else {
        reply = `Instruction registered: "${inputForQuery}". Fine-tuning AI matching weights and searching active queues.`;
      }

      setChatMessages((prev) => [...prev, {
        role: "assistant",
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1200);
  };

  // Drag and Drop pipeline status change
  const handlePipeStatusChange = (appId: string, newStatus: string) => {
    setApps(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    // Log status update
    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "PIPELINE",
      message: `Updated job application status to: ${newStatus}`
    }]);
  };

  // Add custom job submission modal trigger
  const handleAddCustomJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle || !newCompanyName) return;

    const newApp: Application = {
      id: `app-${Date.now()}`,
      jobTitle: newJobTitle,
      companyName: newCompanyName,
      jobPortal: newPortalType,
      jobUrl: newJobUrl.trim() || "https://custom-career.page",
      status: "SAVED",
      matchScore: newMatchScore,
      location: "Remote",
      salaryRaw: "Negotiable",
      createdAt: new Date().toLocaleDateString()
    };

    setApps(prev => [newApp, ...prev]);
    setIsAddModalOpen(false);
    setNewJobTitle("");
    setNewCompanyName("");
    setNewJobUrl("");

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "SUCCESS",
      service: "PIPELINE",
      message: `Manually saved new opportunity: ${newJobTitle} at ${newCompanyName}`
    }]);
  };

  // Skill removal
  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(prev => prev.filter(s => s !== skillToRemove));
    setAtsScore(prev => Math.max(70, prev - 3));
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;
    if (!skills.includes(newSkillInput.trim())) {
      setSkills(prev => [...prev, newSkillInput.trim()]);
      setAtsScore(prev => Math.min(100, prev + 2));
    }
    setNewSkillInput("");
  };

  const handleAutoDetectSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPortal) return;

    setIsDetectingSession(true);

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "VAULT_SYNC",
      message: `Establishing direct security socket with ${selectedPortal.portalName} connection worker...`
    }]);

    setTimeout(() => {
      setLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        level: "INFO",
        service: "VAULT_SYNC",
        message: `Detecting active browser authorization handshake for ${selectedPortal.portalName}...`
      }]);
    }, 800);

    setTimeout(() => {
      let detectedUser = portalUsername.trim();
      if (!detectedUser || detectedUser === "Not Sync Connected") {
        detectedUser = resumeFileName ? "robin.burdewa@gmail.com" : "synced.session@gmail.com";
      }
      
      setPortals(prev => prev.map(p => p.id === selectedPortal.id ? {
        ...p,
        username: detectedUser,
        status: "CONNECTED",
        lastSynced: "Just now"
      } : p));

      setLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        level: "SUCCESS",
        service: "VAULT_SYNC",
        message: `[HANDSHAKE OK] Secure cookie session verified on ${selectedPortal.portalName} for client: ${detectedUser}`
      }, {
        timestamp: new Date().toISOString(),
        level: "SUCCESS",
        service: "VAULT_SYNC",
        message: `STEALTH AGENT STANDBY: Authorized crawler session mapped to Playwright Base Context successfully.`
      }]);

      setIsDetectingSession(false);
      setSelectedPortal(null);
    }, 2000);
  };

  const populateSavedJobs = (rolesStr: string, skillsArr: string[]) => {
    const roles = rolesStr ? rolesStr.split(",").map(r => r.trim()).filter(r => r.length > 0) : ["Senior Software Engineer"];
    const firstRole = roles[0] || "Digital Marketing Specialist";
    const secondRole = roles[1] || "Web Developer";
    const thirdRole = roles[2] || firstRole;

    const companies = ["Shopify", "Vercel", "Stripe"];
    const locations = ["Remote (US/Canada)", "Remote (Worldwide)", "San Francisco, CA"];
    const portals = ["Greenhouse", "Lever", "Greenhouse"];
    const scores = [98, 94, 91];

    const generatedApps: Application[] = [
      {
        id: "app-1",
        jobTitle: firstRole,
        companyName: companies[0],
        jobPortal: portals[0],
        jobUrl: `https://boards.greenhouse.io/${companies[0].toLowerCase()}/jobs/482093`,
        status: "SAVED",
        matchScore: scores[0],
        location: locations[0],
        salaryRaw: "$85,000 - $110,000",
        createdAt: new Date().toISOString()
      },
      {
        id: "app-2",
        jobTitle: secondRole,
        companyName: companies[1],
        jobPortal: portals[1],
        jobUrl: `https://jobs.lever.co/${companies[1].toLowerCase()}/5821-b382`,
        status: "SAVED",
        matchScore: scores[1],
        location: locations[1],
        salaryRaw: "$90,000 - $120,000",
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "app-3",
        jobTitle: thirdRole,
        companyName: companies[2],
        jobPortal: portals[2],
        jobUrl: `https://jobs.lever.co/${companies[2].toLowerCase()}/9382-f389`,
        status: "SAVED",
        matchScore: scores[2],
        location: locations[2],
        salaryRaw: "$95,000 - $130,000",
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];

    setApps(generatedApps);

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "SUCCESS",
      service: "AI_CRAWLER",
      message: `[JOB SCAN OK] Crawled and matched 3 new jobs matching your profile domain: "${firstRole}" & "${secondRole}".`
    }, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "AI_CRAWLER",
      message: `[PIPELINE] Jobs queued for AI resume enhancement and auto-apply sequence.`
    }]);
  };

  const handleTestPortalConnection = (portal: Portal, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // prevent modal opening
    
    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "VAULT_TEST",
      message: `Initiating active session check for portal: ${portal.portalName}...`
    }]);

    setTimeout(() => {
      if (portal.status === "CONNECTED" || (selectedPortal && portalUsername)) {
        setLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          level: "SUCCESS",
          service: "VAULT_TEST",
          message: `[HEALTH CHECK OK] ${portal.portalName} connection validated. Active session session-cookie verified.`
        }]);
        if (isRunning) {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "SUCCESS",
            service: "VAULT_TEST",
            message: `[BOT RUNNING] Stealth agent actively crawling and applying for matches on ${portal.portalName}!`
          }]);
        } else {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "INFO",
            service: "VAULT_TEST",
            message: `[BOT STANDBY] Scrapers successfully authorized on ${portal.portalName}. Activate "AUTONOMOUS APPLY" to engage bots.`
          }]);
        }
      } else {
        setLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          level: "WARN",
          service: "VAULT_TEST",
          message: `[UNAUTHORIZED] ${portal.portalName} credentials missing. Automated sweeps will bypass this vault.`
        }]);
      }
    }, 1200);
  };

  const [isVerifyingAll, setIsVerifyingAll] = useState(false);

  const handleVerifyAllIntegrations = () => {
    setIsVerifyingAll(true);
    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "VAULT_SWEEP",
      message: "Starting deep diagnostic sweep across all secure vault integrations..."
    }]);

    let delay = 600;
    portals.forEach((portal) => {
      setTimeout(() => {
        if (portal.status === "CONNECTED") {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "SUCCESS",
            service: "VAULT_SWEEP",
            message: `[VERIFIED HEALTHY] ${portal.portalName}: Handshake success. session cookies active. proxy tunnel active.`
          }]);
          if (isRunning) {
            setLogs(prev => [...prev, {
              timestamp: new Date().toISOString(),
              level: "SUCCESS",
              service: "VAULT_SWEEP",
              message: `[BOT ENGAGED] Autonomous applying active on ${portal.portalName}!`
            }]);
          }
        } else {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "WARN",
            service: "VAULT_SWEEP",
            message: `[INACTIVE] ${portal.portalName}: Integration empty. bot sweeps will skip.`
          }]);
        }
      }, delay);
      delay += 500;
    });

    setTimeout(() => {
      setIsVerifyingAll(false);
      setLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        level: "SUCCESS",
        service: "SYSTEM",
        message: "Diagnostic connection sweep completed. All modules aligned."
      }]);
    }, delay);
  };

  const handlePingSocial = (platform: string) => {
    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "SOCIAL_PING",
      message: `Pinging secure integration handshake for ${platform} profile vault...`
    }]);

    setTimeout(() => {
      if (platform === "LinkedIn") {
        const isLinkedConnected = portals.find(p => p.portalName === "LinkedIn")?.status === "CONNECTED";
        if (isLinkedConnected) {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "SUCCESS",
            service: "SOCIAL_PING",
            message: `[SUCCESS] LinkedIn integration healthy! Connected to Robin Burdewa (@robinburdewa). Session li_at verified. Latency: 24ms.`
          }]);
        } else {
          setLogs(prev => [...prev, {
            timestamp: new Date().toISOString(),
            level: "WARN",
            service: "SOCIAL_PING",
            message: `[STANDBY] LinkedIn profile not connected. Sync credentials inside vault to authorize crawler bots.`
          }]);
        }
      } else if (platform === "Google Drive") {
        setLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          level: "SUCCESS",
          service: "SOCIAL_PING",
          message: "[SUCCESS] Google Drive CV storage cloud validated! Cloud parser synchronization ready."
        }]);
      } else if (platform === "GitHub") {
        setLogs(prev => [...prev, {
          timestamp: new Date().toISOString(),
          level: "SUCCESS",
          service: "SOCIAL_PING",
          message: "[SUCCESS] GitHub portfolio matched! Scraped B.Tech Computer Science repositories successfully. Latency: 18ms."
        }]);
      }
    }, 1000);
  };

  const handleResumeUploadSimulate = (fileName: string) => {
    setIsUploadingResume(true);
    setResumeFileName(fileName);

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "INFO",
      service: "AI_PARSER",
      message: `Received CV attachment: "${fileName}". Initializing layout OCR scanner...`
    }]);

    setTimeout(() => {
      setLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        level: "INFO",
        service: "AI_PARSER",
        message: "OCR text block extracted successfully (1450 words mapped). Analyzing semantic tags..."
      }]);
    }, 1000);

    setTimeout(() => {
      // Dynamic Keyword Scanner to align biography and skills beautifully with the uploaded resume name!
      const lower = fileName.toLowerCase();
      
      // Default / Robin Burdewa's actual resume contents (Digital Marketing & Web Developer)
      let extractedSkills = ["UI/UX Design", "Content Strategy & Marketing", "Social Media Marketing", "E-commerce & D2C Marketing", "Marketing Automation", "Analytics & Data-Driven Marketing", "SEO & SEM", "Performance Marketing", "Graphic Design", "AI & Generative Content", "Team Leadership", "Product Lifecycle"];
      let extractedBio = "Digital Marketer with 2+ years of experience in Branding & Digital Marketing Operations, Social Media Marketing, Performance Marketing, Generative AI Content and Web Content Management (Shopify, WordPress). Adept at enhancing marketing performance, driving operational efficiency, and ensuring high-quality standards. Seeking to leverage B.Tech Computer Science background for marketing automation.";
      let extractedRoles = "Digital Marketing Specialist, SEO & Performance Marketer, Digital Marketing Project Manager, Web Developer";
      let extractedSalary = "85000";

      if (lower.includes("burdewa")) {
        // Aligns precisely with Robin Burdewa - Resume.pdf
      } else if (lower.includes("backend") || lower.includes("node") || lower.includes("python") || lower.includes("system") || lower.includes("server") || lower.includes("api")) {
        extractedSkills = ["Node.js", "TypeScript", "Express", "PostgreSQL", "Redis", "Docker", "AWS", "Python", "REST APIs", "GraphQL"];
        extractedBio = "High-performance Backend Systems Engineer specializing in scalable API gateways, message queues (Redis/RabbitMQ), PostgreSQL query optimization, and secure OAuth credentials vault orchestration. Proficient in distributed Docker containers and microservices architectures.";
        extractedRoles = "Senior Backend Architect, Distributed Systems Engineer, API Architect";
        extractedSalary = "175000";
      } else if (lower.includes("frontend") || lower.includes("react") || lower.includes("ui") || lower.includes("design") || lower.includes("web") || lower.includes("ux")) {
        extractedSkills = ["React", "TypeScript", "Next.js", "Framer Motion", "Tailwind CSS", "Redux", "GraphQL", "Web performance", "CSS Modules"];
        extractedBio = "Elite UI Engineer dedicated to building stunning, pixel-perfect, highly responsive dashboard web applications. Expert in Framer Motion micro-interactions, Next.js App Router performance, and design systems token syncing.";
        extractedRoles = "Lead Frontend Engineer, UI/UX Web Architect, React Specialist";
        extractedSalary = "155000";
      } else if (lower.includes("ai") || lower.includes("data") || lower.includes("ml") || lower.includes("intelligence") || lower.includes("model")) {
        extractedSkills = ["Python", "PyTorch", "TensorFlow", "Pandas", "Scikit-Learn", "R", "SQL", "LLM Pipelines", "Hugging Face", "LangChain"];
        extractedBio = "Data Scientist & AI Architect focusing on training custom neural models, orchestrating LLM retrieval-augmented generation pipelines (RAG via LangChain/VectorDBs), and deploying secure analytical data crawlers at scale.";
        extractedRoles = "AI Systems Architect, Lead Data Scientist, Machine Learning Engineer";
        extractedSalary = "185000";
      }

      setSkills(extractedSkills);
      setAtsScore(96);
      setProfileBio(extractedBio);
      setProfileRoles(extractedRoles);
      setProfileSkillsText(extractedSkills.join(", "));
      setProfileSalary(extractedSalary);

      // Emit profile update to WebSocket server to align telemetry logs instantly
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("update-profile", {
          preferredRoles: extractedRoles,
          skills: extractedSkills
        });
      }

      setLogs(prev => [...prev, {
        timestamp: new Date().toISOString(),
        level: "SUCCESS",
        service: "AI_PARSER",
        message: `AI parser sync completed! Extracted ${extractedSkills.length} core skills keywords. ATS score calculated: 96% compatibility.`
      }, {
        timestamp: new Date().toISOString(),
        level: "SUCCESS",
        service: "AI_PARSER",
        message: "Parsed biography summary, target roles, and core skills synced directly to Profile Setup fields."
      }]);
      populateSavedJobs(extractedRoles, extractedSkills);
      setIsUploadingResume(false);
    }, 2200);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleResumeUploadSimulate(file.name);
    }
  };

  const handleDeleteResume = () => {
    setResumeFileName("");
    setSkills([]);
    setAtsScore(0);
    setProfileBio("");
    setProfileRoles("");
    setProfileSkillsText("");
    setProfileSalary("");

    // Emit profile update to WebSocket server to clear telemetry alignment
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("update-profile", {
        preferredRoles: "",
        skills: []
      });
    }

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "WARN",
      service: "AI_PARSER",
      message: "Master resume CV and synchronized profile templates deleted from Secure Vault."
    }]);
  };

  const handleSaveProfileConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileModalOpen(false);

    const parsed = profileSkillsText.trim()
      ? profileSkillsText.split(",").map(s => s.trim()).filter(s => s.length > 0)
      : [];
    setSkills(parsed);

    // Emit profile update to WebSocket server to align telemetry logs instantly
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("update-profile", {
        preferredRoles: profileRoles,
        skills: parsed
      });
    }

    setLogs(prev => [...prev, {
      timestamp: new Date().toISOString(),
      level: "SUCCESS",
      service: "SYSTEM",
      message: "Job seeker primary profile attributes updated. Scanners recalibrated."
    }]);

    populateSavedJobs(profileRoles, parsed);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#030712] flex justify-center items-center font-mono text-[#06b6d4]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#06b6d4]/20 border-t-[#06b6d4] rounded-full animate-spin" />
          <p className="text-xs uppercase tracking-widest ShareTech">Initializing JobPilot OS Core...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen bg-[#030712] text-gray-100 font-sans overflow-hidden flex justify-center items-center p-4">
        {/* Dynamic Background Canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

        {/* Futuristic Background Globs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#8b5cf6]/10 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#06b6d4]/10 rounded-full blur-[200px] pointer-events-none" />

        {/* Glassmorphic Login Card */}
        <div className="relative z-10 glass-panel p-8 rounded-3xl w-full max-w-md border border-white/10 glow-violet overflow-hidden">
          {/* Visual Scanline grid */}
          <div className="absolute inset-0 bg-cyber-grid bg-[size:20px_20px] opacity-10 z-0" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#06b6d4] to-transparent animate-[scanline_3s_infinite_linear] opacity-35 z-0" />

          {/* Header */}
          <div className="relative z-10 flex flex-col items-center mb-6 text-center">
            <div className="relative flex justify-center items-center w-14 h-14 bg-gradient-to-tr from-[#8b5cf6] to-[#06b6d4] rounded-2xl glow-cyan animate-pulse-slow mb-4 border border-white/10">
              <Cpu className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-widest font-outfit glow-text-cyan text-white leading-tight">JOBPILOT</h1>
            <p className="text-[10px] text-[#8b5cf6] font-bold tracking-widest uppercase ShareTech mt-1">Autonomous Agent OS Key Required</p>
          </div>

          {/* Form / Logging In Decryptor */}
          <div className="relative z-10">
            {isLoggingIn ? (
              /* Futuristic Matrix Code Decryptor Loading Screen */
              <div className="flex flex-col gap-4 py-4">
                <div className="flex flex-col items-center gap-3">
                  {/* Fingerprint Scanning overlay */}
                  <div className="relative flex justify-center items-center w-16 h-16 rounded-full border-2 border-[#06b6d4]/30 bg-[#06b6d4]/5 animate-pulse">
                    <Activity className="w-8 h-8 text-[#06b6d4] animate-bounce" />
                    <div className="absolute left-0 right-0 h-0.5 bg-[#06b6d4] shadow-md shadow-[#06b6d4] top-1/2 -translate-y-1/2 animate-[scanline_1.5s_infinite_linear]" />
                  </div>
                  <span className="text-xs font-mono text-[#06b6d4] font-bold ShareTech tracking-widest animate-pulse uppercase">
                    {loginStep === 1 ? "Establishing Handshake..." : loginStep === 2 ? "Decrypting Matrix Keys..." : "Syncing Profile..."}
                  </span>
                </div>

                {/* Console Log stream */}
                <div className="bg-black/80 border border-white/5 p-4 rounded-xl font-mono text-[10px] text-gray-300 min-h-[120px] flex flex-col gap-1">
                  {loginLogs.map((log, idx) => (
                    <p key={idx} className={log.startsWith("[SUCCESS]") ? "text-[#10b981]" : "text-gray-400"}>
                      {log}
                    </p>
                  ))}
                  {/* blinking dot */}
                  <div className="w-1.5 h-3 bg-[#06b6d4] animate-pulse mt-0.5" />
                </div>
              </div>
            ) : (
              /* Standard Auth inputs */
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Agent Credentials Email</label>
                  <input
                    type="email"
                    required
                    placeholder="robin.fullstack@gmail.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full bg-black/60 text-xs px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-[#06b6d4] text-white placeholder-gray-600 transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Authorization Matrix Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••••"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-black/60 text-xs px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-[#06b6d4] text-white placeholder-gray-600 transition-all font-mono"
                  />
                </div>

                {/* Authenticate Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6] text-black hover:opacity-95 py-3 rounded-xl text-xs font-extrabold tracking-widest transition-all glow-cyan uppercase mt-2 flex justify-center items-center gap-2 ShareTech"
                >
                  <ShieldCheck className="w-4 h-4 text-black" />
                  AUTHENTICATE MATRIX
                </button>

                {/* Divider */}
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink mx-3 text-[9px] text-gray-600 font-mono uppercase">Secure Biometric Portal</span>
                  <div className="flex-grow border-t border-white/5"></div>
                </div>

                {/* Biometric Click scanning block */}
                <button
                  type="button"
                  onClick={triggerBiometricScan}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl flex items-center justify-center gap-2.5 transition-all group hover:border-[#8b5cf6]/40"
                >
                  <div className="relative flex justify-center items-center w-7 h-7 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/30 group-hover:bg-[#8b5cf6]/25 transition-all">
                    <Activity className="w-4 h-4 text-[#8b5cf6]" />
                  </div>
                  <span className="text-[10px] text-gray-300 font-bold tracking-wider ShareTech uppercase group-hover:text-white transition-all">
                    {biometricScanning ? "SCANNING FACE ID..." : "CLICK TO SCAN BIOMETRIC MATRIX"}
                  </span>
                </button>

                {/* External Auth logos */}
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <button
                    type="button"
                    onClick={triggerLoginSequence}
                    className="flex justify-center items-center gap-1.5 bg-white/5 border border-white/5 hover:border-white/10 py-2.5 rounded-xl text-[10px] text-gray-400 hover:text-white transition-all"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#06b6d4]" />
                    LINKEDIN SYNC
                  </button>
                  <button
                    type="button"
                    onClick={triggerLoginSequence}
                    className="flex justify-center items-center gap-1.5 bg-white/5 border border-white/5 hover:border-white/10 py-2.5 rounded-xl text-[10px] text-gray-400 hover:text-white transition-all"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#8b5cf6]" />
                    GOOGLE VAULT
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-gray-100 font-sans overflow-hidden">
      {/* Dynamic Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

      {/* Futuristic Background Globs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyberViolet/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-cyberCyan/10 rounded-full blur-[200px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* --- HEADER --- */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-5 mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex justify-center items-center w-11 h-11 bg-gradient-to-tr from-cyberViolet to-cyberCyan rounded-xl glow-cyan animate-pulse-slow">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-wider font-outfit glow-text-cyan text-white">JOBPILOT</h1>
                <span className="text-[10px] bg-cyberCyan/20 text-cyberCyan border border-cyberCyan/30 font-semibold px-2 py-0.5 rounded-full tracking-widest ShareTech">V2.4</span>
              </div>
              <p className="text-xs text-gray-400">AUTONOMOUS AI CAREER OPERATING SYSTEM</p>
            </div>
          </div>

          {/* Platform Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5 backdrop-blur-md">
            
            {/* Speed Tuners */}
            <div className="flex items-center gap-1.5 px-2 py-1 bg-black/40 rounded-lg text-xs border border-white/5">
              <Sliders className="w-3.5 h-3.5 text-cyberCyan" />
              <span className="text-gray-400 mr-2">Core Clock:</span>
              {["Stealth", "Balanced", "Aggressive"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSpeedMode(mode)}
                  className={`px-2 py-0.5 rounded transition-all font-medium ${
                    speedMode === mode
                      ? "bg-cyberCyan text-black font-semibold shadow-md"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Run state trigger button */}
            <button
              onClick={handleToggleAgent}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all ${
                isRunning
                  ? "bg-cyberRed text-white hover:bg-cyberRed/80 glow-red"
                  : "bg-gradient-to-r from-cyberCyan to-cyberViolet text-black hover:opacity-95 glow-cyan"
              }`}
            >
              {isRunning ? (
                <>
                  <Square className="w-4 h-4" />
                  STAND BY
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black" />
                  AUTONOMOUS APPLY
                </>
              )}
            </button>
          </div>
        </header>

        {/* --- GRID SYSTEM DASHBOARD --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          
          {/* A. SYSTEM OVERVIEW TELEMETRY CARDS (Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Live Telemetry Pulse Card */}
            <div className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-[160px]">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-cyberCyan font-bold uppercase tracking-widest font-mono">Agent Engine Telemetry</span>
                  <h3 className="text-2xl font-bold font-outfit text-white mt-1">Autonomous</h3>
                </div>
                <div className={`w-3.5 h-3.5 rounded-full ${isRunning ? "bg-cyberGreen cyber-pulse-active" : "bg-cyberRed"} glow-cyan`} />
              </div>

              <div className="flex items-center gap-6 mt-4 border-t border-white/5 pt-4">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase">Match Scan Yield</p>
                  <p className="text-xl font-bold font-outfit text-white">92.4%</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase">Process Queue</p>
                  <p className="text-xl font-bold font-outfit text-cyberCyan">14 Active</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase">Latency</p>
                  <p className="text-xl font-bold font-outfit text-cyberViolet">42ms</p>
                </div>
              </div>
            </div>

            {/* Resume AI Parser engine metrics */}
            <div className="glass-panel p-5 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyberCyan" />
                  <h2 className="text-base font-bold font-outfit text-white">Resume AI Engine</h2>
                </div>
                <button
                  onClick={() => setIsProfileModalOpen(true)}
                  className="text-[10px] text-cyberCyan hover:underline flex items-center gap-1 font-mono uppercase"
                >
                  Configure Profile
                </button>
              </div>

              {/* Graphical Circular Glow representation */}
              <div className="flex flex-col gap-3 bg-black/30 p-3 rounded-xl border border-white/5 mb-4">
                <div className="flex items-center gap-4">
                  <div className="relative flex justify-center items-center w-14 h-14 rounded-full border-4 border-cyberCyan/20 border-t-cyberCyan animate-spin-slow animate-pulse-slow">
                    <span className="absolute text-xs font-mono text-white select-none">{atsScore}%</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{resumeFileName || "No master CV parsed"}</p>
                    <p className="text-[9px] text-cyberCyan font-medium mt-0.5 truncate uppercase tracking-wider font-mono">{profileRoles || "No preferred roles configured"}</p>
                  </div>
                </div>
                {profileBio && (
                  <div className="border-t border-white/5 pt-2">
                    <p className="text-[9px] text-gray-400 leading-relaxed italic line-clamp-2">
                      "{profileBio}"
                    </p>
                  </div>
                )}
                {profileSalary && (
                  <div className="flex justify-between items-center text-[9px] border-t border-white/5 pt-2">
                    <span className="text-gray-500 font-bold font-mono">TARGET BASE SALARY:</span>
                    <span className="text-cyberGreen font-bold font-mono">${Number(profileSalary).toLocaleString()} USD</span>
                  </div>
                )}
              </div>

              {/* Skills parameters */}
              <div>
                <p className="text-xs text-gray-400 mb-2 font-mono">KEYWORDS DETECTED IN CV:</p>
                <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto pr-1">
                  {skills.map((s) => (
                    <span key={s} className="group flex items-center gap-1 text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full hover:border-cyberRed/30 transition-all">
                      {s}
                      <button onClick={() => handleRemoveSkill(s)} className="text-gray-500 hover:text-cyberRed font-bold text-[8px] ml-1">×</button>
                    </span>
                  ))}
                </div>

                {/* Add dynamic skill */}
                <form onSubmit={handleAddSkill} className="flex gap-2 mt-3">
                  <input
                    type="text"
                    placeholder="Inject core skill keywords..."
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    className="flex-1 bg-black/40 text-xs px-3 py-1.5 rounded-lg border border-white/10 focus:outline-none focus:border-cyberCyan transition-all text-white"
                  />
                  <button type="submit" className="bg-cyberCyan hover:opacity-90 text-black px-3 py-1.5 rounded-lg text-xs font-bold">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>

            {/* Portal Sync Connection Vault */}
            <div className="glass-panel p-5 rounded-2xl flex-1">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-cyberViolet" />
                  <h2 className="text-base font-bold font-outfit text-white">Secure Portal Vault</h2>
                </div>
                <button
                  onClick={handleVerifyAllIntegrations}
                  disabled={isVerifyingAll}
                  className="text-[9px] bg-cyberViolet/15 text-cyberViolet border border-cyberViolet/35 hover:bg-cyberViolet hover:text-white px-2 py-1 rounded-lg transition-all font-mono uppercase flex items-center gap-1.5 glow-violet"
                >
                  <RefreshCw className={`w-3 h-3 ${isVerifyingAll ? "animate-spin" : ""}`} />
                  {isVerifyingAll ? "VERIFYING PINGS..." : "VERIFY ALL STATUS"}
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
                {portals.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPortal(p);
                      setPortalUsername(p.username);
                      setPortalCookies("");
                      setHasClickedRedirect(false);
                    }}
                    className="flex items-center justify-between bg-black/30 p-2.5 rounded-xl border border-white/5 hover:border-cyberCyan/40 hover:bg-black/50 transition-all cursor-pointer text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${p.status === "CONNECTED" ? "bg-cyberGreen" : "bg-cyberRed"}`} />
                      <div className="truncate">
                        <p className="font-semibold text-white">{p.portalName}</p>
                        <p className="text-[9px] text-gray-500 truncate max-w-[110px]">{p.username}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {p.status === "CONNECTED" ? (
                        <>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider ${
                            isRunning 
                              ? "bg-cyberGreen/20 text-cyberGreen border border-cyberGreen/30 animate-pulse" 
                              : "bg-cyberGold/20 text-cyberGold border border-cyberGold/30"
                          }`}>
                            {isRunning ? "active applying" : "bot idle"}
                          </span>
                          <button
                            onClick={(e) => handleTestPortalConnection(p, e)}
                            className="text-[8px] bg-cyberCyan/15 text-cyberCyan border border-cyberCyan/35 hover:bg-cyberCyan hover:text-black px-2 py-0.5 rounded transition-all font-mono uppercase tracking-wider"
                          >
                            test sync
                          </button>
                        </>
                      ) : (
                        <span className="text-[8px] bg-cyberRed/20 text-cyberRed border border-cyberRed/30 px-1.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
                          auth required
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Social Media Integration Pinger Section */}
              <div className="border-t border-white/5 pt-4 mt-4">
                <p className="text-[10px] text-gray-400 font-mono uppercase mb-2 tracking-wider">Social Connection Diagnostic Triggers</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handlePingSocial("LinkedIn")}
                    className="flex justify-center items-center gap-1.5 bg-white/5 border border-white/10 hover:border-cyberCyan/40 py-2.5 rounded-xl text-[9px] font-bold text-gray-300 hover:text-white hover:bg-cyberCyan/5 transition-all ShareTech tracking-wider glow-cyan"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#06b6d4]" />
                    PING LINKEDIN
                  </button>
                  <button
                    onClick={() => handlePingSocial("Google Drive")}
                    className="flex justify-center items-center gap-1.5 bg-white/5 border border-white/10 hover:border-cyberViolet/40 py-2.5 rounded-xl text-[9px] font-bold text-gray-300 hover:text-white hover:bg-cyberViolet/5 transition-all ShareTech tracking-wider glow-violet"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#8b5cf6]" />
                    PING GOOGLE
                  </button>
                  <button
                    onClick={() => handlePingSocial("GitHub")}
                    className="flex justify-center items-center gap-1.5 bg-white/5 border border-white/10 hover:border-cyberGreen/40 py-2.5 rounded-xl text-[9px] font-bold text-gray-300 hover:text-white hover:bg-cyberGreen/5 transition-all ShareTech tracking-wider glow-green"
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyberGreen" />
                    PING GITHUB
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* B. MIDDLE PANELS: AUTOMATION VISUALIZER (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Live Visual Form Crawler screen display */}
            <div className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col h-[340px]">
              
              {/* Card Title */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyberCyan" />
                  <h2 className="text-base font-bold font-outfit text-white">Real-Time Action Engine</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-cyberCyan/10 text-cyberCyan border border-cyberCyan/20 px-2 py-0.5 rounded-full font-mono uppercase font-bold">
                    Target: {activePortal}
                  </span>
                </div>
              </div>

              {/* Dynamic Live Playwright Simulator Rendering */}
              <div className="flex-1 bg-black/70 rounded-xl border border-white/10 p-4 font-mono relative overflow-hidden flex flex-col justify-between">
                
                {/* Visual Scanner line grid */}
                <div className="absolute inset-0 bg-cyber-grid bg-[size:20px_20px] opacity-25 z-0" />
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyberCyan to-transparent animate-[scanline_3s_infinite_linear] opacity-40 z-0" />

                {/* Sub headers representing fake browser address bar */}
                <div className="relative z-10 flex items-center justify-between border-b border-white/5 pb-2 text-[10px] text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyberRed/50" />
                    <span className="w-2.5 h-2.5 rounded-full bg-cyberGold/50" />
                    <span className="w-2.5 h-2.5 rounded-full bg-cyberGreen/50" />
                  </div>
                  <div className="bg-black/60 px-4 py-0.5 rounded-md border border-white/5 truncate max-w-[210px] text-[9px]">
                    https://apply.{activePortal.toLowerCase()}.co/stripe/job/30441
                  </div>
                  <span className="text-cyberGreen font-bold flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> STEALTH
                  </span>
                </div>

                {/* Simulated Form Input Display */}
                <div className="relative z-10 my-4 flex-1 flex flex-col justify-center gap-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Job Title:</span>
                    <span className="font-semibold text-white text-right">{activeJobName}</span>
                  </div>

                  {/* Form input tags */}
                  <div className="flex flex-col gap-2 mt-2">
                    {/* Name */}
                    <div className="flex items-center justify-between bg-white/5 p-2 rounded border border-white/10 text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-cyberCyan" />
                        <span className="text-gray-400">Input: Name</span>
                      </div>
                      <span className={`font-mono ${browserStep >= 2 ? "text-cyberGreen font-bold" : "text-gray-500"}`}>
                        {browserStep >= 2 ? "✓ Robin Burdewa" : "• Pending"}
                      </span>
                    </div>

                    {/* Resume Upload */}
                    <div className="flex items-center justify-between bg-white/5 p-2 rounded border border-white/10 text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-cyberCyan" />
                        <span className="text-gray-400">Upload: Tailored CV</span>
                      </div>
                      <span className={`font-mono ${browserStep >= 4 ? "text-cyberGreen font-bold" : "text-gray-500 animate-pulse"}`}>
                        {browserStep >= 4 
                          ? `✓ Attached ${resumeFileName || "Robin Burdewa - Resume.pdf"}` 
                          : browserStep >= 3 
                            ? "Answering covers..." 
                            : "• Idle"
                        }
                      </span>
                    </div>

                    {/* Cover Letter Question block */}
                    <div className="flex flex-col bg-white/5 p-2 rounded border border-white/10 text-[10px] gap-1">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">AI Cover Letter Engine (Lever prompt)</span>
                        <span className={`font-semibold ${browserStep >= 3 ? "text-cyberGreen" : "text-gray-500"}`}>
                          {browserStep >= 3 ? "✓ Formulated" : "• Analyzing"}
                        </span>
                      </div>
                      <p className="text-[9px] text-gray-500 italic truncate max-w-[340px]">
                        {browserStep >= 3 
                          ? (profileBio 
                              ? `"${profileBio.substring(0, 115)}..."` 
                              : '"Stripe’s absolute visual layout matches my high-performance UI engineering standard..."')
                          : "Waiting for DOM trigger..."
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {/* Browser Step Footer Telemetry */}
                <div className="relative z-10 border-t border-white/5 pt-2 flex justify-between items-center text-[10px]">
                  <span className="text-gray-400 font-bold uppercase ShareTech">Agent Status:</span>
                  <div className="flex gap-1.5 items-center">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={`w-4 h-1 rounded-full transition-all ${
                          browserStep >= s ? "bg-cyberCyan shadow-sm shadow-cyberCyan" : "bg-white/15"
                        }`}
                      />
                    ))}
                    <span className="text-cyberCyan font-bold font-mono ml-2 uppercase tracking-wide">{statusText}</span>
                  </div>
                </div>

              </div>

            </div>

            {/* C. STREAMING SYSTEM LOG TERMINAL */}
            <div className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col h-[280px]">
              
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyberCyan" />
                  <h2 className="text-base font-bold font-outfit text-white">Live Operations Feed</h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyberCyan opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyberCyan"></span>
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">STREAM ACTIVE</span>
                </div>
              </div>

              {/* Terminal Screen Console */}
              <div className="flex-1 bg-black/75 border border-white/5 p-4 rounded-xl font-mono text-xs overflow-y-auto flex flex-col gap-2">
                {logs.map((log, index) => {
                  let badgeColor = "text-cyberCyan bg-cyberCyan/10 border-cyberCyan/20";
                  if (log.level === "SUCCESS") badgeColor = "text-cyberGreen bg-cyberGreen/10 border-cyberGreen/20";
                  if (log.level === "WARN") badgeColor = "text-cyberGold bg-cyberGold/10 border-cyberGold/20";

                  return (
                    <div key={index} className="flex flex-col gap-0.5 border-b border-white/5 pb-1.5 animate-fadeIn">
                      <div className="flex items-center justify-between text-[9px] text-gray-500">
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className={`px-1.5 rounded border text-[8px] uppercase tracking-widest ${badgeColor}`}>
                          {log.service}
                        </span>
                      </div>
                      <p className="text-gray-300 text-[11px] mt-0.5">{log.message}</p>
                    </div>
                  );
                })}
                <div ref={logTerminalEndRef} />
              </div>

            </div>

          </div>

          {/* D. RIGHT PANEL: AI COPILOT CHAT (Span 3) */}
          <div className="lg:col-span-3 flex flex-col">
            
            {/* Conversations with Jarvis Assistant */}
            <div className="glass-panel p-5 rounded-2xl flex-1 flex flex-col justify-between h-[645px]">
              
              <div>
                <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-cyberViolet glow-text-violet" />
                    <h2 className="text-base font-bold font-outfit text-white">AI Copilot Core</h2>
                  </div>
                  <span className="text-[10px] bg-cyberViolet/20 text-cyberViolet border border-cyberViolet/30 font-semibold px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>

                {/* Assistant prompt recommendation quick buttons */}
                <div className="flex flex-col gap-1.5 mb-4">
                  <p className="text-[10px] text-gray-500 font-mono">QUICK DIRECTIVES:</p>
                  <button
                    onClick={() => { setChatInput("Filter remote roles only"); }}
                    className="text-left text-[10px] bg-white/5 border border-white/10 hover:border-cyberCyan/40 p-2 rounded-lg text-gray-300 transition-all truncate"
                  >
                    “Only remote full-stack roles”
                  </button>
                  <button
                    onClick={() => { setChatInput("Pause automation sweeps for now"); }}
                    className="text-left text-[10px] bg-white/5 border border-white/10 hover:border-cyberCyan/40 p-2 rounded-lg text-gray-300 transition-all truncate"
                  >
                    “Pause apply triggers”
                  </button>
                  <button
                    onClick={() => { setChatInput("Target Linear and Stripe positions"); }}
                    className="text-left text-[10px] bg-white/5 border border-white/10 hover:border-cyberCyan/40 p-2 rounded-lg text-gray-300 transition-all truncate"
                  >
                    “Target Linear and Stripe”
                  </button>
                </div>

                {/* Message logs scrolling pane */}
                <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
                  {chatMessages.map((msg, index) => {
                    const isAssistant = msg.role === "assistant";
                    return (
                      <div
                        key={index}
                        className={`flex flex-col gap-1 max-w-[85%] rounded-xl p-3 text-xs border ${
                          isAssistant
                            ? "self-start bg-cyberViolet/5 border-cyberViolet/10 text-gray-200"
                            : "self-end bg-cyberCyan/5 border-cyberCyan/10 text-gray-200 ml-auto"
                        }`}
                      >
                        <div className="flex justify-between items-center text-[9px] text-gray-500 gap-4">
                          <span className="font-semibold uppercase tracking-wider">{isAssistant ? "AI Copilot" : "You"}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <p className="leading-relaxed mt-1">{msg.content}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chat Input form box */}
              <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-white/5 pt-4 mt-4">
                <input
                  type="text"
                  placeholder="Direct the autonomous career agent..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-black/40 text-xs px-3 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan transition-all text-white placeholder-gray-500"
                />
                <button type="submit" className="bg-gradient-to-tr from-cyberViolet to-cyberCyan hover:opacity-90 text-black px-4 rounded-xl font-bold flex justify-center items-center glow-cyan transition-all">
                  <Send className="w-4 h-4 text-white" />
                </button>
              </form>

            </div>

          </div>

        </div>

        {/* --- KANBAN APPLICATION PIPELINE --- */}
        <section className="glass-panel p-6 rounded-2xl mt-6 relative overflow-hidden">
          
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Layers className="w-6 h-6 text-cyberCyan" />
              <div>
                <h2 className="text-lg font-bold font-outfit text-white">Application Pipeline Console</h2>
                <p className="text-xs text-gray-400">Track and manage autonomous apply outcomes live.</p>
              </div>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 bg-white/5 border border-white/15 px-4 py-2 rounded-xl text-xs font-bold text-cyberCyan hover:border-cyberCyan/40 hover:bg-cyberCyan/5 transition-all glow-cyan"
            >
              <Plus className="w-3.5 h-3.5" />
              ADD OPPORTUNITY
            </button>
          </div>

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4 overflow-x-auto pb-4">
            {["SAVED", "APPLYING", "APPLIED", "VIEWED", "INTERVIEW", "OFFER", "REJECTED"].map((status) => {
              const statusApps = apps.filter((a) => a.status === status);
              let colGlow = "border-white/5 bg-black/20";
              let titleColor = "text-gray-400";

              // Portal colour map for platform badges
              const portalColors: Record<string, string> = {
                "LinkedIn": "bg-[#0a66c2]/20 text-[#6db7f9] border-[#0a66c2]/40",
                "Indeed": "bg-[#2164f3]/20 text-[#7eb2ff] border-[#2164f3]/40",
                "Naukri": "bg-[#ff6600]/20 text-[#ffaa66] border-[#ff6600]/40",
                "Glassdoor": "bg-[#0caa41]/20 text-[#55dd7e] border-[#0caa41]/40",
                "Greenhouse": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                "Lever": "bg-purple-500/10 text-purple-400 border-purple-500/30",
                "Workday": "bg-red-500/10 text-red-400 border-red-500/30",
                "Y Combinator": "bg-orange-500/10 text-orange-400 border-orange-500/30",
                "Google Jobs": "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
                "Foundit (Monster)": "bg-pink-500/10 text-pink-400 border-pink-500/30",
                "Internshala": "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
              };
              
              if (status === "APPLYING") { colGlow = "border-cyberViolet/25 bg-cyberViolet/5"; titleColor = "text-cyberViolet"; }
              if (status === "APPLIED") { colGlow = "border-cyberCyan/20 bg-cyberCyan/5"; titleColor = "text-cyberCyan"; }
              if (status === "INTERVIEW") { colGlow = "border-cyberGreen/20 bg-cyberGreen/5"; titleColor = "text-cyberGreen"; }
              if (status === "REJECTED") { colGlow = "border-cyberRed/20 bg-cyberRed/5"; titleColor = "text-cyberRed"; }

              return (
                <div key={status} className={`min-w-[150px] flex flex-col gap-3 p-3 rounded-2xl border ${colGlow}`}>
                  
                  {/* Column Header */}
                  <div className="flex justify-between items-center border-b border-white/5 pb-2 text-[10px] font-bold font-mono">
                    <span className={titleColor}>{status}</span>
                    <span className="bg-white/5 text-gray-400 px-2 py-0.5 rounded-full">{statusApps.length}</span>
                  </div>

                  {/* Cards */}
                  <div className="flex flex-col gap-2.5 min-h-[160px]">
                    {statusApps.map((a) => (
                      <div
                        key={a.id}
                        className="group bg-black/50 hover:bg-black/80 border border-white/5 hover:border-white/10 p-3 rounded-xl flex flex-col justify-between gap-3 transition-all cursor-pointer relative"
                      >
                        <div>
                          {/* Platform badge – prominent at top */}
                          <div className={`inline-flex items-center gap-1 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded border mb-1.5 ${portalColors[a.jobPortal] || "bg-white/5 text-gray-400 border-white/10"}`}>
                            <Globe className="w-2 h-2" />
                            {a.jobPortal.toUpperCase()}
                          </div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-[11px] font-bold text-white leading-tight group-hover:text-cyberCyan transition-all">{a.jobTitle}</h4>
                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded font-mono ${
                              a.matchScore >= 90 ? "bg-cyberGreen/10 text-cyberGreen border border-cyberGreen/20" : "bg-cyberCyan/10 text-cyberCyan border border-cyberCyan/20"
                            }`}>
                              {a.matchScore}%
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">{a.companyName}</p>
                        </div>

                        <div className="flex items-center justify-between text-[9px] text-gray-500 pt-2 border-t border-white/5">
                          <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5 text-cyberCyan" /> {a.location}</span>
                          <span className="bg-white/5 px-1 py-0.5 rounded text-[8px] ShareTech">{a.jobPortal}</span>
                        </div>

                        {/* Verification status badge for APPLIED cards */}
                        {a.status === "APPLIED" && (
                          <div className="flex items-center gap-1 bg-cyberGreen/5 border border-cyberGreen/20 rounded-lg px-2 py-1">
                            <ShieldQuestion className="w-2.5 h-2.5 text-cyberGold flex-shrink-0" />
                            <span className="text-[8px] text-cyberGold font-mono font-bold tracking-wider">VERIFY APPLICATION →</span>
                          </div>
                        )}

                        {/* Interactive Status Transition + View Listing on hover overlay */}
                        <div className="hidden group-hover:flex absolute top-0 left-0 right-0 bottom-0 bg-black/95 rounded-xl flex-col justify-center items-center gap-2 p-3 transition-all">
                          <p className="text-[9px] text-gray-500 font-mono text-center leading-tight mb-1">{a.jobTitle} @ {a.companyName}</p>
                          
                          {/* Primary: Open job listing to verify */}
                          <a
                            href={a.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 text-[9px] bg-cyberCyan/20 text-cyberCyan border border-cyberCyan/40 hover:bg-cyberCyan hover:text-black font-extrabold px-3 py-1.5 rounded-lg transition-all ShareTech tracking-wider w-full justify-center"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            VIEW LISTING
                          </a>

                          {/* Secondary: Open detail modal */}
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedApp(a); }}
                            className="flex items-center gap-1.5 text-[9px] bg-white/5 text-gray-300 border border-white/10 hover:border-white/30 hover:text-white font-bold px-3 py-1.5 rounded-lg transition-all ShareTech tracking-wider w-full justify-center"
                          >
                            <Eye className="w-2.5 h-2.5" />
                            VIEW DETAILS
                          </button>

                          {/* Advance stage */}
                          <button
                            onClick={() => {
                              const nextMap: Record<string, string> = {
                                "SAVED": "APPLYING",
                                "APPLYING": "APPLIED",
                                "APPLIED": "VIEWED",
                                "VIEWED": "INTERVIEW",
                                "INTERVIEW": "OFFER",
                                "OFFER": "REJECTED",
                                "REJECTED": "SAVED"
                              };
                              handlePipeStatusChange(a.id, nextMap[a.status] || "SAVED");
                            }}
                            className="text-[9px] bg-white/5 text-gray-400 border border-white/10 hover:border-cyberViolet/40 hover:text-cyberViolet font-bold px-3 py-1 rounded-lg transition-all ShareTech tracking-wider w-full text-center"
                          >
                            ADVANCE STAGE
                          </button>
                        </div>

                      </div>
                    ))}
                    {statusApps.length === 0 && (
                      <div className="flex-1 flex justify-center items-center border border-dashed border-white/5 rounded-xl p-3 text-[10px] text-gray-600 font-mono">
                        EMPTY
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </section>

      </div>

      {/* --- ADD CUSTOM OPPORTUNITY MODAL --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-center items-center p-4">
          <div className="glass-panel-heavy p-6 rounded-3xl w-full max-w-md border border-white/10 relative glow-violet">
            <h3 className="text-xl font-bold font-outfit text-white mb-1">Queue Custom Opportunity</h3>
            <p className="text-xs text-gray-400 mb-4">Direct the agent to manually log and auto-apply target.</p>

            <form onSubmit={handleAddCustomJob} className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Architect"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stripe"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Job Portal / ATS</label>
                  <select
                    value={newPortalType}
                    onChange={(e) => setNewPortalType(e.target.value)}
                    className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                  >
                    <option value="Greenhouse">Greenhouse</option>
                    <option value="Lever">Lever</option>
                    <option value="Indeed">Indeed</option>
                    <option value="Workday">Workday</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Target Match Score</label>
                  <input
                    type="number"
                    max="100"
                    min="50"
                    value={newMatchScore}
                    onChange={(e) => setNewMatchScore(Number(e.target.value))}
                    className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Job Listing URL <span className="text-gray-600">(optional – for verification)</span></label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/jobs/view/..."
                  value={newJobUrl}
                  onChange={(e) => setNewJobUrl(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white placeholder:text-gray-600"
                />
              </div>

              <div className="flex gap-3 justify-end mt-4 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-cyberCyan text-black hover:opacity-90 glow-cyan"
                >
                  SUBMIT DIRECTIVE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- APPLICATION DETAIL MODAL --- */}
      {selectedApp && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex justify-center items-center p-4"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="glass-panel-heavy p-0 rounded-3xl w-full max-w-lg border border-white/10 relative overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header band with platform colour */}
            {(() => {
              const portalColors: Record<string, { bg: string; glow: string; text: string }> = {
                "LinkedIn":         { bg: "bg-[#0a66c2]",    glow: "shadow-[0_0_40px_rgba(10,102,194,0.4)]",  text: "text-white" },
                "Indeed":           { bg: "bg-[#2164f3]",    glow: "shadow-[0_0_40px_rgba(33,100,243,0.4)]",  text: "text-white" },
                "Naukri":           { bg: "bg-[#ff6600]",    glow: "shadow-[0_0_40px_rgba(255,102,0,0.4)]",   text: "text-white" },
                "Glassdoor":        { bg: "bg-[#0caa41]",    glow: "shadow-[0_0_40px_rgba(12,170,65,0.4)]",   text: "text-white" },
                "Greenhouse":       { bg: "bg-emerald-600",  glow: "shadow-[0_0_40px_rgba(5,150,105,0.4)]",   text: "text-white" },
                "Lever":            { bg: "bg-purple-600",   glow: "shadow-[0_0_40px_rgba(147,51,234,0.4)]",  text: "text-white" },
                "Workday":          { bg: "bg-red-600",      glow: "shadow-[0_0_40px_rgba(220,38,38,0.4)]",   text: "text-white" },
                "Y Combinator":     { bg: "bg-orange-500",   glow: "shadow-[0_0_40px_rgba(249,115,22,0.4)]",  text: "text-white" },
                "Google Jobs":      { bg: "bg-yellow-500",   glow: "shadow-[0_0_40px_rgba(234,179,8,0.4)]",   text: "text-black" },
                "Foundit (Monster)":{ bg: "bg-pink-600",     glow: "shadow-[0_0_40px_rgba(219,39,119,0.4)]",  text: "text-white" },
                "Internshala":      { bg: "bg-indigo-600",   glow: "shadow-[0_0_40px_rgba(79,70,229,0.4)]",   text: "text-white" },
              };
              const pc = portalColors[selectedApp.jobPortal] || { bg: "bg-white/10", glow: "", text: "text-white" };
              const statusColors: Record<string, string> = {
                SAVED: "bg-gray-500/20 text-gray-300 border-gray-500/30",
                APPLYING: "bg-cyberViolet/20 text-cyberViolet border-cyberViolet/30",
                APPLIED: "bg-cyberCyan/20 text-cyberCyan border-cyberCyan/30",
                VIEWED: "bg-blue-400/20 text-blue-300 border-blue-400/30",
                INTERVIEW: "bg-cyberGreen/20 text-cyberGreen border-cyberGreen/30",
                OFFER: "bg-yellow-400/20 text-yellow-300 border-yellow-400/30",
                REJECTED: "bg-red-500/20 text-red-400 border-red-500/30",
              };
              return (
                <>
                  {/* Platform header band */}
                  <div className={`${pc.bg} ${pc.glow} px-6 pt-6 pb-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                        <Globe className={`w-5 h-5 ${pc.text}`} />
                      </div>
                      <div>
                        <p className={`text-[10px] font-mono font-bold uppercase tracking-widest opacity-70 ${pc.text}`}>Applied via</p>
                        <p className={`text-lg font-bold font-outfit ${pc.text}`}>{selectedApp.jobPortal}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedApp(null)}
                      className={`w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center transition-all ${pc.text}`}
                    >
                      ✕
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex flex-col gap-5">
                    {/* Job title & company */}
                    <div>
                      <h3 className="text-xl font-bold font-outfit text-white leading-tight">{selectedApp.jobTitle}</h3>
                      <p className="text-sm text-gray-400 mt-0.5">{selectedApp.companyName}</p>
                    </div>

                    {/* Status + ATS Score row */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-black/40 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[9px] text-gray-500 font-mono uppercase mb-1">Status</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono ${statusColors[selectedApp.status] || "bg-white/5 text-gray-400 border-white/10"}`}>
                          {selectedApp.status}
                        </span>
                      </div>
                      <div className="bg-black/40 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[9px] text-gray-500 font-mono uppercase mb-1">ATS Match</p>
                        <p className={`text-sm font-bold font-mono ${selectedApp.matchScore >= 90 ? "text-cyberGreen" : "text-cyberCyan"}`}>
                          {selectedApp.matchScore}%
                        </p>
                      </div>
                      <div className="bg-black/40 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[9px] text-gray-500 font-mono uppercase mb-1">Applied</p>
                        <p className="text-[10px] font-mono text-white">{selectedApp.createdAt}</p>
                      </div>
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-cyberCyan flex-shrink-0" />
                        <div>
                          <p className="text-[9px] text-gray-500 font-mono uppercase">Location</p>
                          <p className="text-xs text-white font-semibold mt-0.5">{selectedApp.location}</p>
                        </div>
                      </div>
                      <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex items-center gap-2">
                        <DollarSign className="w-3.5 h-3.5 text-cyberGreen flex-shrink-0" />
                        <div>
                          <p className="text-[9px] text-gray-500 font-mono uppercase">Salary</p>
                          <p className="text-xs text-white font-semibold mt-0.5">{selectedApp.salaryRaw || "Not disclosed"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Verification CTA */}
                    <div className="border border-dashed border-white/10 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex items-start gap-2">
                        <ShieldQuestion className="w-4 h-4 text-cyberGold flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-cyberGold">Verify your application</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">Open the original listing on <span className="text-white font-semibold">{selectedApp.jobPortal}</span> to confirm your application was received and check recruiter activity.</p>
                        </div>
                      </div>
                      <a
                        href={selectedApp.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold bg-cyberCyan text-black hover:opacity-90 transition-all glow-cyan"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        OPEN ON {selectedApp.jobPortal.toUpperCase()}
                      </a>
                    </div>

                    {/* Stage advance */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const nextMap: Record<string, string> = {
                            SAVED: "APPLYING", APPLYING: "APPLIED", APPLIED: "VIEWED",
                            VIEWED: "INTERVIEW", INTERVIEW: "OFFER", OFFER: "REJECTED", REJECTED: "SAVED"
                          };
                          handlePipeStatusChange(selectedApp.id, nextMap[selectedApp.status] || "SAVED");
                          setSelectedApp(prev => prev ? { ...prev, status: nextMap[prev.status] || "SAVED" } : prev);
                        }}
                        className="flex-1 py-2 rounded-xl text-xs font-bold text-cyberViolet bg-cyberViolet/10 border border-cyberViolet/30 hover:bg-cyberViolet/20 transition-all"
                      >
                        ADVANCE STAGE
                      </button>
                      <button
                        onClick={() => setSelectedApp(null)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white transition-all"
                      >
                        CLOSE
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* --- CONFIGURE PORTAL MODAL --- */}
      {selectedPortal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-center items-center p-4">
          <div className="glass-panel-heavy p-6 rounded-3xl w-full max-w-md border border-white/10 relative glow-violet overflow-hidden">
            
            {/* Holographic scanner effect line when detecting */}
            {isDetectingSession && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#06b6d4] to-transparent animate-[scanline_2s_infinite_linear] opacity-80 z-20" />
            )}

            <h3 className="text-xl font-bold font-outfit text-white mb-1 flex items-center gap-2">
              <Database className="w-5 h-5 text-cyberViolet animate-pulse" />
              Vault Alignment Matrix
            </h3>
            <p className="text-xs text-gray-400 mb-4">Securely coordinate sync credentials and session state for {selectedPortal.portalName}.</p>

            {/* Premium Guide Instructions Block */}
            <div className="bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 p-4 rounded-2xl text-xs text-gray-300 flex flex-col gap-2.5 relative overflow-hidden mb-4">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyberCyan animate-pulse" />
                <span className="font-extrabold text-white uppercase font-mono tracking-widest text-[9px] ShareTech">Sync Protocol:</span>
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Log in directly on the official portal platform to establish active session data in your browser. Then trigger JobPilot auto-detection to capture it.
              </p>
              
              {/* Direct Redirect Launcher Button */}
              <button
                type="button"
                onClick={() => {
                  setLogs(prev => [...prev, {
                    timestamp: new Date().toISOString(),
                    level: "INFO",
                    service: "SYSTEM",
                    message: `Redirecting user browser tab to secure ${selectedPortal.portalName} credentials portal...`
                  }]);
                  window.open(PORTAL_LOGIN_URLS[selectedPortal.portalName] || "https://google.com", "_blank");
                  setHasClickedRedirect(true);
                }}
                className="w-full mt-1 bg-gradient-to-r from-[#8b5cf6] to-[#06b6d4] hover:from-[#7c3aed] hover:to-[#0891b2] text-black font-extrabold text-[10px] tracking-wider py-2.5 px-4 rounded-xl transition-all ShareTech flex items-center justify-center gap-2 glow-cyan"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                LOGIN DIRECTLY ON {selectedPortal.portalName.toUpperCase()}
              </button>
            </div>

            {hasClickedRedirect && (
              <div className="mt-1 mb-4 bg-cyberCyan/10 border border-cyberCyan/35 text-cyberCyan p-3 rounded-2xl text-[10px] flex items-start gap-2.5 animate-pulse glow-cyan font-mono">
                <AlertCircle className="w-4 h-4 text-cyberCyan flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong className="uppercase ShareTech text-[9px] tracking-wider text-white block mb-0.5">NEXT STEP REQUIRED:</strong> 
                  After logging in on the official {selectedPortal.portalName} tab, return here and click <strong className="text-white">"ACTIVATE AUTO-DETECTION MATRIX"</strong> below to synchronize your active browser session!
                </span>
              </div>
            )}

            <form onSubmit={handleAutoDetectSession} className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Account E-mail / Username (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. robin.dev@gmail.com"
                  value={portalUsername}
                  onChange={(e) => setPortalUsername(e.target.value)}
                  disabled={isDetectingSession}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Account Password (Optional)</label>
                <input
                  type="password"
                  placeholder="••••••••••••••••"
                  value={portalPassword}
                  onChange={(e) => setPortalPassword(e.target.value)}
                  disabled={isDetectingSession}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              {/* Dynamic Auto-detection scan loader & confirmation action */}
              <div className="flex flex-col gap-3 mt-1">
                {isDetectingSession ? (
                  <div className="bg-black/40 border border-cyberCyan/30 p-4 rounded-2xl flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-cyberCyan/20 border-t-cyberCyan rounded-full animate-spin" />
                    <span className="text-[10px] font-mono text-cyberCyan font-bold ShareTech tracking-widest animate-pulse uppercase">
                      VERIFYING HOST HANDSHAKE...
                    </span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className={`w-full py-3.5 rounded-xl text-xs font-extrabold transition-all ShareTech tracking-widest uppercase flex items-center justify-center gap-1.5 ${
                      hasClickedRedirect 
                        ? "bg-[#06b6d4] hover:bg-[#0891b2] text-black animate-pulse glow-cyan-heavy border-2 border-white/30" 
                        : "bg-cyberCyan text-black hover:opacity-90 glow-cyan"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    ACTIVATE AUTO-DETECTION MATRIX
                  </button>
                )}
              </div>

              <div className="flex gap-3 justify-end mt-2 border-t border-white/5 pt-4">
                <button
                  type="button"
                  disabled={isDetectingSession}
                  onClick={() => setSelectedPortal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  disabled={isDetectingSession}
                  onClick={(e) => handleTestPortalConnection(selectedPortal, e)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-[#06b6d4]/40 text-[#06b6d4] bg-[#06b6d4]/5 hover:bg-[#06b6d4] hover:text-black transition-all uppercase ShareTech disabled:opacity-50"
                >
                  TEST STATUS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- JOB SEEKER PROFILE MODAL & RESUME UPLOADER --- */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-center items-center p-4">
          <div className="glass-panel-heavy p-6 rounded-3xl w-full max-w-lg border border-white/10 relative glow-violet">
            <h3 className="text-xl font-bold font-outfit text-white mb-1">Job Seeker Core Profile Setup</h3>
            <p className="text-xs text-gray-400 mb-4">Set up your credentials, preferred career roles, and expected salary parameters.</p>

            <form onSubmit={handleSaveProfileConfig} className="flex flex-col gap-4">
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx"
                className="hidden"
              />
              
              {/* AI Resume Upload dashed box */}
              <div className="bg-black/40 border-2 border-dashed border-[#06b6d4]/30 p-5 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
                {isUploadingResume ? (
                  /* AI Upload Loader */
                  <div className="flex flex-col items-center gap-3 w-full py-2">
                    <div className="w-8 h-8 border-4 border-cyberCyan/20 border-t-cyberCyan rounded-full animate-spin" />
                    <span className="text-[10px] font-mono text-cyberCyan font-bold ShareTech tracking-widest animate-pulse uppercase">
                      AI OCR scanning: "{resumeFileName}"...
                    </span>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-1">
                      <div className="bg-cyberCyan h-full w-[65%] animate-pulse" />
                    </div>
                  </div>
                ) : resumeFileName ? (
                  /* Uploaded success indicators */
                  <div className="flex flex-col items-center text-center gap-2 py-1">
                    <CheckCircle className="w-7 h-7 text-cyberGreen glow-text-green" />
                    <div>
                      <p className="text-xs font-bold text-white">Master Resume synchronized successfully!</p>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">{resumeFileName} (ATS Score: 96%)</p>
                    </div>
                    <div className="flex gap-4 mt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[9px] text-cyberCyan hover:underline font-mono"
                      >
                        Re-upload PDF
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteResume}
                        className="text-[9px] text-cyberRed hover:underline font-mono font-bold"
                      >
                        Delete Resume
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Upload CV trigger */
                  <div className="flex flex-col items-center text-center gap-2.5">
                    <FileText className="w-8 h-8 text-cyberCyan/50" />
                    <div>
                      <p className="text-xs font-semibold text-gray-300">Sync Master Resume PDF File</p>
                      <p className="text-[9px] text-gray-500 mt-0.5"> हेडलेस Playwright filters use PDF semantic structures to tailor CVs.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-cyberCyan hover:opacity-90 text-black px-4 py-1.5 rounded-xl text-[10px] font-extrabold tracking-wide ShareTech"
                    >
                      SELECT PDF FILE TO PARSE
                    </button>
                  </div>
                )}
              </div>

              {/* Bio description */}
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Master Profile Description / Bio</label>
                <textarea
                  required
                  placeholder="Describe your technical expertises..."
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white h-20 font-mono resize-none placeholder-gray-600"
                />
              </div>

              {/* Parsed Core Skills input field */}
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Parsed Core Skills (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Skills automatically extracted from your CV..."
                  value={profileSkillsText}
                  onChange={(e) => setProfileSkillsText(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white font-mono"
                />
              </div>

              {/* Commas Roles expected */}
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Preferred Job Roles (Comma Separated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer, React Architect"
                  value={profileRoles}
                  onChange={(e) => setProfileRoles(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              {/* expected expected salary */}
              <div>
                <label className="block text-[10px] text-gray-400 font-mono uppercase mb-1">Target Annual Salary (USD)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 145000"
                  value={profileSalary}
                  onChange={(e) => setProfileSalary(e.target.value)}
                  className="w-full bg-black/60 text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyberCyan text-white"
                />
              </div>

              {/* Actions footer */}
              <div className="flex gap-3 justify-end mt-4 border-t border-white/5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-cyberCyan text-black hover:opacity-90 glow-cyan"
                >
                  SAVE & RECALIBRATE SCANNERS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
