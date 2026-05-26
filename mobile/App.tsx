import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  Dimensions
} from 'react-native';
import {
  Cpu,
  Terminal,
  Activity,
  Shield,
  Send,
  Plus,
  Compass,
  CheckCircle,
  AlertTriangle,
  RotateCw
} from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';

const { width } = Dimensions.get('window');

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [logs, setLogs] = useState([
    { id: '1', service: 'SYSTEM', message: 'Mobile Core active. Standing by for dynamic master resume sync...' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatReply, setChatReply] = useState('Assistant standing by...');
  const [activeTab, setActiveTab] = useState('telemetry'); // telemetry, credentials, pipeline

  // Telemetry status metrics
  const [atsScore, setAtsScore] = useState(0);
  const [totalApplied, setTotalApplied] = useState(0);
  const [totalQueued, setTotalQueued] = useState(0);
  const [apps, setApps] = useState<any[]>([]);

  // 1. BIOMETRIC AUTHENTICATION TRIGGER
  const triggerBiometricAuth = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        // Fallback if no biometrics are enrolled
        setIsAuthenticated(true);
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access JobPilot Career OS',
        fallbackLabel: 'Enter Password',
        disableDeviceFallback: false,
      });

      if (result.success) {
        setIsAuthenticated(true);
      } else {
        Alert.alert('Authentication Failed', 'Secure authentication is required to access your session.');
      }
    } catch (e: any) {
      Alert.alert('Auth Error', e.message);
      // Mock bypass for ease of demonstration in simulated environments
      setIsAuthenticated(true);
    }
  };

  useEffect(() => {
    triggerBiometricAuth();

    // Telemetry stream generator simulation
    const telemetryInterval = setInterval(() => {
      const services = ['PLAYWRIGHT', 'AI_ENGINE', 'SCRAPER'];
      const actions = [
        'Chrome browser evasions initialized.',
        'Extracted 14 skills from candidate CV.',
        '96% compatibility ATS match found at Stripe.',
        'Submitting Lever form answers...',
        'Greenhouse application successfully confirmed!'
      ];

      const chosenAction = actions[Math.floor(Math.random() * actions.length)];
      const newLog = {
        id: Math.random().toString(),
        service: services[Math.floor(Math.random() * services.length)],
        message: chosenAction
      };

      if (chosenAction.includes('Extracted')) {
        setAtsScore(96);
      }
      if (chosenAction.includes('compatibility')) {
        setTotalApplied((prev) => prev + 1);
        setApps((prev) => {
          if (prev.some(a => a.company === 'Stripe')) return prev;
          return [
            { id: Math.random().toString(), role: 'Senior UI Architect', company: 'Stripe', status: 'INTERVIEW', match: '96%' },
            ...prev
          ];
        });
      }
      if (chosenAction.includes('Greenhouse')) {
        setTotalApplied((prev) => prev + 1);
        setApps((prev) => {
          if (prev.some(a => a.company === 'Vercel')) return prev;
          return [
            { id: Math.random().toString(), role: 'Full Stack Engineer', company: 'Vercel', status: 'APPLIED', match: '92%' },
            ...prev
          ];
        });
      }

      setLogs((prev) => [newLog, ...prev.slice(0, 10)]);
    }, 5000);

    return () => clearInterval(telemetryInterval);
  }, []);

  const handleSendPrompt = () => {
    if (!chatInput.trim()) return;
    const prompt = chatInput.toLowerCase();
    setChatInput('');

    if (prompt.includes('remote')) {
      setChatReply('Scanners adjusted. Paused hybrid and onsite job sweeps.');
    } else if (prompt.includes('pause')) {
      setChatReply('Autonomous Playwright queue threads successfully parked.');
    } else {
      setChatReply(`Instruction received. Optimizing scraper schedules...`);
    }
  };

  // Secure biometric screen block
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.darkBackground}>
        <StatusBar barStyle="light-content" />
        <View style={styles.authContainer}>
          <View style={styles.glowLogoBox}>
            <Cpu size={48} color="#06b6d4" />
          </View>
          <Text style={styles.titleText}>JOBPILOT</Text>
          <Text style={styles.subtitleText}>SECURE AI CAREER OS</Text>

          <TouchableOpacity style={styles.biometricButton} onPress={triggerBiometricAuth}>
            <Shield size={20} color="#000" />
            <Text style={styles.biometricButtonText}>UNLOCK CONSOLE</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.darkBackground}>
      <StatusBar barStyle="light-content" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTitleBox}>
          <Cpu size={24} color="#06b6d4" />
          <Text style={styles.headerTitle}>JOBPILOT</Text>
          <View style={styles.badge}><Text style={styles.badgeText}>LIVE</Text></View>
        </View>
        <TouchableOpacity onPress={triggerBiometricAuth}>
          <Shield size={20} color="#8b5cf6" />
        </TouchableOpacity>
      </View>

      {/* CORE CONTROL TABS */}
      <View style={styles.tabContainer}>
        {['telemetry', 'pipeline', 'assistant'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
              {tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        
        {/* TELEMETRY SCREEN */}
        {activeTab === 'telemetry' && (
          <View style={styles.sectionContainer}>
            
            {/* Engine Overview Card */}
            <View style={styles.engineCard}>
              <View style={styles.engineHeader}>
                <View>
                  <Text style={styles.cardMiniTitle}>Scanners Active</Text>
                  <Text style={styles.cardMainTitle}>Auto-Scouting</Text>
                </View>
                <Activity size={24} color="#10b981" />
              </View>

              <View style={styles.statsContainer}>
                <View>
                  <Text style={styles.statLabel}>ATS SCORE</Text>
                  <Text style={styles.statVal}>{atsScore ? `${atsScore}%` : "0%"}</Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>APPLIED</Text>
                  <Text style={styles.statVal}>{totalApplied}</Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>QUEUED</Text>
                  <Text style={styles.statVal}>{totalQueued}</Text>
                </View>
              </View>
            </View>

            {/* Live Terminal Log Feeds */}
            <View style={styles.terminalBox}>
              <View style={styles.terminalHeader}>
                <Terminal size={16} color="#06b6d4" />
                <Text style={styles.terminalTitle}>LIVE AGENT TELEMETRY</Text>
              </View>
              
              <View style={styles.terminalLogsContainer}>
                {logs.map((item) => (
                  <View key={item.id} style={styles.logLine}>
                    <Text style={styles.logService}>[{item.service}]</Text>
                    <Text style={styles.logMessage}>{item.message}</Text>
                  </View>
                ))}
              </View>
            </View>

          </View>
        )}

        {/* PIPELINE KANBAN PREVIEW */}
        {activeTab === 'pipeline' && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>ACTIVE PIPELINE</Text>
            
            {apps.length > 0 ? (
              apps.map((app) => (
                <View key={app.id} style={styles.pipelineCard}>
                  <View style={styles.pipelineHeader}>
                    <View>
                      <Text style={styles.pipelineRole}>{app.role}</Text>
                      <Text style={styles.pipelineCompany}>{app.company}</Text>
                    </View>
                    <Text style={styles.pipelineMatch}>{app.match}</Text>
                  </View>
                  <View style={styles.pipelineStatusBadge}>
                    <Text style={styles.pipelineStatusText}>{app.status}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={{ padding: 20, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }}>
                <Text style={{ color: '#9ca3af', fontSize: 11, fontWeight: 'bold' }}>NO ACTIVE OPPORTUNITIES</Text>
                <Text style={{ color: '#6b7280', fontSize: 9, marginTop: 4, textAlign: 'center' }}>Scrapers will log high-match entries once your resume is synced via console.</Text>
              </View>
            )}
          </View>
        )}

        {/* AI ASSISTANT CONSOLE */}
        {activeTab === 'assistant' && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>AI COPILOT CONTROLS</Text>
            
            <View style={styles.copilotCard}>
              <Text style={styles.copilotReplyLabel}>AGENT DIRECTIVE STATUS</Text>
              <Text style={styles.copilotReplyText}>{chatReply}</Text>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.chatInput}
                placeholder="Direct autonomous agent (e.g. Pause applies)"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
                value={chatInput}
                onChangeText={setChatInput}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={handleSendPrompt}>
                <Send size={18} color="#000" />
              </TouchableOpacity>
            </View>

            {/* Quick Prompts */}
            <View style={styles.quickPrompts}>
              <TouchableOpacity
                style={styles.quickPromptBtn}
                onPress={() => { setChatInput('Filter remote jobs only'); }}
              >
                <Text style={styles.quickPromptBtnText}>"Remote roles only"</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickPromptBtn}
                onPress={() => { setChatInput('Pause current applications'); }}
              >
                <Text style={styles.quickPromptBtnText}>"Pause automations"</Text>
              </TouchableOpacity>
            </View>

          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  darkBackground: {
    flex: 1,
    backgroundColor: '#030712',
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  glowLogoBox: {
    width: 90,
    height: 90,
    borderRadius: 25,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#06b6d4',
    marginBottom: 20,
  },
  titleText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 4,
    fontFamily: 'sans-serif-condensed',
  },
  subtitleText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#8b5cf6',
    letterSpacing: 2,
    marginTop: 5,
    marginBottom: 40,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#06b6d4',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 15,
    gap: 8,
  },
  biometricButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1.5,
  },
  badge: {
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    borderWidth: 0.5,
    borderColor: '#06b6d4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#06b6d4',
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
  },
  activeTabButton: {
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderColor: '#06b6d4',
  },
  tabButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9ca3af',
  },
  activeTabButtonText: {
    color: '#06b6d4',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  sectionContainer: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8b5cf6',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  engineCard: {
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 16,
  },
  engineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingBottom: 12,
    marginBottom: 12,
  },
  cardMiniTitle: {
    fontSize: 9,
    color: '#06b6d4',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  cardMainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  statLabel: {
    fontSize: 8,
    color: '#9ca3af',
    fontWeight: 'bold',
  },
  statVal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 2,
  },
  terminalBox: {
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    padding: 14,
    height: 300,
  },
  terminalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingBottom: 8,
    marginBottom: 10,
  },
  terminalTitle: {
    fontSize: 10,
    color: '#06b6d4',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  terminalLogsContainer: {
    flex: 1,
  },
  logLine: {
    flexDirection: 'row',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  logService: {
    color: '#8b5cf6',
    fontWeight: 'bold',
    fontSize: 10,
    marginRight: 6,
  },
  logMessage: {
    color: '#d1d5db',
    fontSize: 11,
    flex: 1,
  },
  pipelineCard: {
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 14,
  },
  pipelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pipelineRole: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  pipelineCompany: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  pipelineMatch: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#10b981',
  },
  pipelineStatusBadge: {
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(6, 182, 212, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  pipelineStatusText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#06b6d4',
  },
  copilotCard: {
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 16,
    padding: 16,
  },
  copilotReplyLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#8b5cf6',
  },
  copilotReplyText: {
    fontSize: 12,
    color: '#d1d5db',
    lineHeight: 18,
    marginTop: 6,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  chatInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: '#fff',
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#06b6d4',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickPrompts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  quickPromptBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  quickPromptBtnText: {
    fontSize: 9,
    color: '#9ca3af',
  }
});
