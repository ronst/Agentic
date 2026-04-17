import { useState, useEffect, useRef } from "react";

const INDUSTRIES = [
  "Maritime & Shipping", "Healthcare & Pharma", "Financial Services",
  "Insurance", "Telecom", "Cultural & Museums", "Energy & Utilities",
  "Retail & E-commerce", "Public Sector", "Education"
];

const PHASES = [
  { id: "discover", label: "01 Discover", diamond: "◇", desc: "Upload workshop data & define industry context" },
  { id: "define", label: "02 Define", diamond: "◇", desc: "Agents analyse patterns & surface bottlenecks" },
  { id: "develop", label: "03 Develop", diamond: "◇", desc: "Synthesis generates opportunities & roadmap" },
];

const SAMPLE_TRANSCRIPT = `Workshop with DNV certification team, Oslo – March 2025
Participants: Head of Certification (HC), UX Lead (UX), Process Manager (PM), IT Director (IT)
HC: "The biggest problem is that our surveyors spend 40% of their time on documentation — filling in the same data fields across three different systems."
PM: "We have no single source of truth. When a vessel changes classification, we update the old database, but the client portal doesn't sync for up to 48 hours."
UX: "Users told us in testing that they feel anxious about certificate expiry. They check manually every week because there's no proactive notification."
IT: "Our legacy system can't support real-time APIs without significant rework. We're looking at 8–12 months minimum."
HC: "Clients call us constantly asking for status updates. It's maybe 60–70 calls a day just for certificate status queries — all manual."
PM: "The audit trail for compliance is also fragmented. Inspectors submit paper forms that get digitised by admin staff. That introduces errors and delays averaging 3 days."`;

const BOTTLENECK_KEYWORDS = ["manual", "delay", "hours", "days", "paper", "error", "fragmented", "legacy", "call", "sync", "anxious", "problem", "update", "check", "rework"];

function TypewriterText({ text, speed = 18, onDone }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      if (i >= text.length) { clearInterval(id); setDone(true); onDone && onDone(); return; }
      setDisplayed(t => t + text[i]);
      i++;
    }, speed);
    return () => clearInterval(id);
  }, [text]);
  return <span>{displayed}{!done && <span className="cursor">▊</span>}</span>;
}

function AgentPulse({ label, active, done, color }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10, padding: "8px 14px",
      borderRadius: 6, background: done ? color + "22" : active ? color + "18" : "#ffffff08",
      border: `1px solid ${done ? color + "66" : active ? color + "44" : "#ffffff15"}`,
      transition: "all 0.4s ease", marginBottom: 6
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%",
        background: done ? color : active ? color : "#ffffff30",
        boxShadow: active && !done ? `0 0 10px ${color}` : "none",
        animation: active && !done ? "pulse 1s infinite" : "none"
      }} />
      <span style={{ fontSize: 12, color: done ? "#e8e8e8" : active ? "#c0c0c0" : "#606060", fontFamily: "monospace" }}>
        {label}
      </span>
      {done && <span style={{ marginLeft: "auto", fontSize: 10, color: color }}>✓ done</span>}
    </div>
  );
}

function OpportunityCard({ opp, index, visible }) {
  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(20px)",
      transition: `opacity 0.5s ease ${index * 0.15}s, transform 0.5s ease ${index * 0.15}s`,
      background: "linear-gradient(135deg, #0f1923 0%, #111d2a 100%)",
      border: "1px solid " + opp.color + "40",
      borderLeft: "3px solid " + opp.color,
      borderRadius: 8, padding: "16px 18px", marginBottom: 12
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 18 }}>{opp.icon}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f0f0f0", letterSpacing: "0.02em" }}>{opp.title}</div>
            <div style={{ fontSize: 11, color: opp.color, marginTop: 2 }}>{opp.agentType}</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "#666" }}>Est. ROI</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: opp.color }}>{opp.roi}</div>
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#9aacbb", lineHeight: 1.7, margin: "8px 0 10px" }}>{opp.description}</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {opp.tags.map(t => (
          <span key={t} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: opp.color + "18", color: opp.color, border: `1px solid ${opp.color}30` }}>{t}</span>
        ))}
      </div>
      <div style={{ marginTop: 10, padding: "8px 12px", background: "#0a1520", borderRadius: 6, fontSize: 11, color: "#6a8090" }}>
        <span style={{ color: "#4a90a4" }}>↳ Suggested agent:</span> {opp.agent}
      </div>
    </div>
  );
}

function RoadmapPhase({ phase, visible, delay }) {
  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateX(0)" : "translateX(-20px)",
      transition: `all 0.6s ease ${delay}s`,
      flex: 1, minWidth: 160,
      background: "#0c1822", border: `1px solid ${phase.color}35`,
      borderTop: `3px solid ${phase.color}`, borderRadius: 8, padding: "14px 16px"
    }}>
      <div style={{ fontSize: 10, color: phase.color, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{phase.timeline}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#e8e8e8", marginBottom: 10 }}>{phase.name}</div>
      {phase.items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
          <span style={{ color: phase.color, fontSize: 10, marginTop: 3 }}>◆</span>
          <span style={{ fontSize: 11, color: "#7a9aaa", lineHeight: 1.5 }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

export default function AgenticDiagnosticTool() {
  const [phase, setPhase] = useState("discover");
  const [industry, setIndustry] = useState("");
  const [clientName, setClientName] = useState("");
  const [transcript, setTranscript] = useState("");
  const [context, setContext] = useState("");
  const [analysing, setAnalysing] = useState(false);
  const [results, setResults] = useState(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [roadmapVisible, setRoadmapVisible] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const resultsRef = useRef(null);

  const agentSequence = [
    { key: "industry_benchmark", label: "Industry Benchmark Agent", color: "#4a9eff", layer: "industry" },
    { key: "workflow_pattern", label: "Workflow Pattern Agent", color: "#4a9eff", layer: "industry" },
    { key: "market_trend", label: "Market Trend Agent", color: "#4a9eff", layer: "industry" },
    { key: "task_analysis", label: "Task Analysis Agent", color: "#00c896", layer: "client" },
    { key: "bottleneck_detection", label: "Bottleneck Detection Agent", color: "#00c896", layer: "client" },
    { key: "time_value", label: "Time / Value Agent", color: "#00c896", layer: "client" },
    { key: "synthesis", label: "Synthesis Agent ✦", color: "#f5a623", layer: "synthesis" },
  ];

  const runAnalysis = async () => {
    if (!industry || !transcript.trim()) return;
    setAnalysing(true);
    setPhase("define");
    setAgentStep(0);
    setResults(null);
    setCardsVisible(false);
    setRoadmapVisible(false);
    setShowSummary(false);

    for (let i = 0; i <= agentSequence.length; i++) {
      await new Promise(r => setTimeout(r, i === agentSequence.length - 1 ? 1800 : 900));
      setAgentStep(i + 1);
    }

    const detected = BOTTLENECK_KEYWORDS.filter(k => transcript.toLowerCase().includes(k));
    const hasManual = transcript.toLowerCase().includes("manual");
    const hasDelay = transcript.toLowerCase().includes("delay") || transcript.toLowerCase().includes("days") || transcript.toLowerCase().includes("hours");
    const hasLegacy = transcript.toLowerCase().includes("legacy");
    const hasNotification = transcript.toLowerCase().includes("notify") || transcript.toLowerCase().includes("anxious") || transcript.toLowerCase().includes("check");

    const opportunities = [];

    if (hasManual || detected.length > 3) {
      opportunities.push({
        title: "Automated Data Extraction & Routing",
        agentType: "Process Automation Agent",
        icon: "⚙️",
        description: `Workshop data reveals significant manual data handling across systems. An extraction agent can reduce human data-entry by 60–80%, eliminating duplicate work and synchronisation lag identified in client interviews.`,
        roi: "3.2× ROI",
        color: "#4a9eff",
        tags: ["High Impact", "Quick Win", "Automation"],
        agent: "DocumentIngestAgent → SystemSyncAgent → AuditTrailAgent"
      });
    }
    if (hasDelay) {
      opportunities.push({
        title: "Proactive Status & Notification Agent",
        agentType: "Communication Automation Agent",
        icon: "🔔",
        description: `Client data shows high-volume inbound queries (est. 60–70/day) that are fully reactive. A proactive notification agent — triggered by status changes — can deflect 70–85% of these contacts and reduce customer anxiety.`,
        roi: "4.1× ROI",
        color: "#00c896",
        tags: ["High Value", "CX Impact", "Scalable"],
        agent: "StatusMonitorAgent → NotificationDispatchAgent → EscalationAgent"
      });
    }
    if (hasLegacy) {
      opportunities.push({
        title: "Legacy System Integration Middleware",
        agentType: "Integration Orchestration Agent",
        icon: "🔗",
        description: `Legacy architecture constraints (8–12mo rework estimate) can be bypassed with a middleware orchestration layer. Rather than replacing systems, an integration agent translates and routes data in real-time without core system changes.`,
        roi: "2.4× ROI",
        color: "#f5a623",
        tags: ["Strategic", "Risk Reduction", "Phased"],
        agent: "LegacyAdapterAgent → DataTranslationAgent → APIBridgeAgent"
      });
    }
    if (hasNotification || detected.includes("anxious")) {
      opportunities.push({
        title: "Predictive Compliance & Expiry Monitor",
        agentType: "Predictive Intelligence Agent",
        icon: "📊",
        description: `User research reveals manual certificate tracking causing anxiety. A predictive agent can model expiry windows, forecast compliance risk, and surface renewal workflows 30–90 days ahead — turning reactive admin into proactive compliance management.`,
        roi: "2.9× ROI",
        color: "#c084fc",
        tags: ["User-Centred", "Compliance", "Predictive"],
        agent: "ExpiryForecastAgent → ComplianceRiskAgent → RenewalWorkflowAgent"
      });
    }
    opportunities.push({
      title: "Insight & Reporting Synthesis Agent",
      agentType: "Intelligence Layer Agent",
      icon: "🧠",
      description: `Across all identified inefficiencies, a synthesis agent can aggregate operational data and surface decision-ready insights for management — replacing manual reporting cycles with continuous, structured intelligence.`,
      roi: "1.8× ROI",
      color: "#f87171",
      tags: ["Strategic Value", "Leadership", "Cross-system"],
      agent: "DataAggregatorAgent → PatternDetectionAgent → ReportGeneratorAgent"
    });

    const roadmap = [
      {
        name: "Foundation", timeline: "Month 1–2", color: "#4a9eff",
        items: ["Define agent scope & success metrics", "Audit data sources & quality", "Establish integration points", "Select pilot use case"]
      },
      {
        name: "Pilot", timeline: "Month 3–4", color: "#00c896",
        items: ["Deploy highest-ROI agent", "Run parallel testing", "Measure against baseline KPIs", "Gather user feedback"]
      },
      {
        name: "Scale", timeline: "Month 5–8", color: "#f5a623",
        items: ["Add 2–3 additional agents", "Connect agent orchestration layer", "Integrate legacy middleware", "Train internal champions"]
      },
      {
        name: "Optimise", timeline: "Month 9–12", color: "#c084fc",
        items: ["Full synthesis agent live", "Continuous monitoring active", "ROI reporting automated", "Client-facing version scoped"]
      }
    ];

    const summaryLines = `SYNTHESIS COMPLETE — ${clientName || "Client"} × ${industry}\n\nBottleneck signals detected: ${detected.length} critical indicators across workshop transcript.\n\nTop opportunity: ${opportunities[0].title} (${opportunities[0].roi})\nTotal agent opportunities identified: ${opportunities.length}\n\nIndustry benchmark gap: Manual processing rate ~3× above sector average.\nRecommended architecture: ${opportunities.length}-agent orchestrated system.\nEstimated implementation horizon: 9–12 months to full deployment.`;

    setResults({ opportunities, roadmap });
    setSummaryText(summaryLines);
    setAnalysing(false);
    setShowSummary(true);

    setTimeout(() => {
      setPhase("develop");
      resultsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 600);
    setTimeout(() => setCardsVisible(true), 800);
    setTimeout(() => setRoadmapVisible(true), 1200);
  };

  const reset = () => {
    setPhase("discover");
    setResults(null);
    setAnalysing(false);
    setAgentStep(0);
    setCardsVisible(false);
    setRoadmapVisible(false);
    setShowSummary(false);
    setIndustry("");
    setClientName("");
    setTranscript("");
    setContext("");
  };

  const industryLayer = agentSequence.filter(a => a.layer === "industry");
  const clientLayer = agentSequence.filter(a => a.layer === "client");
  const synthLayer = agentSequence.filter(a => a.layer === "synthesis");
  const globalStep = agentStep;
  const getAgentIndex = (key) => agentSequence.findIndex(a => a.key === key);

  return (
    <div style={{
      minHeight: "100vh", background: "#060e18",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      color: "#c8d8e4"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Space+Mono:wght@400;700&display=swap');
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(1.4)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .cursor { animation: pulse 0.8s infinite; display:inline-block; color:#4a9eff; }
        .diamond-tab { cursor:pointer; transition:all 0.3s ease; }
        .diamond-tab:hover { opacity:1 !important; }
        textarea:focus, select:focus, input:focus { outline:none; border-color:#4a9eff !important; box-shadow:0 0 0 2px #4a9eff22; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:#0a1520; }
        ::-webkit-scrollbar-thumb { background:#2a4060; border-radius:4px; }
        .btn-primary { cursor:pointer; border:none; background:linear-gradient(135deg,#1a6aff,#0047cc); color:white; padding:12px 28px; border-radius:8px; font-size:14px; font-weight:600; letter-spacing:0.04em; transition:all 0.2s ease; }
        .btn-primary:hover { transform:translateY(-2px); box-shadow:0 8px 24px #1a6aff33; }
        .btn-primary:disabled { opacity:0.4; cursor:not-allowed; transform:none; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #ffffff0e", padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: "linear-gradient(135deg, #1a6aff, #00c896)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16
          }}>⬡</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#f0f0f0", letterSpacing: "0.02em" }}>Agentic Requirements Diagnostic</div>
            <div style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase" }}>UX-AI Intelligence Platform · Netlife</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {PHASES.map((p) => (
            <div key={p.id} className="diamond-tab"
              onClick={() => phase !== "discover" || p.id === "discover" ? setPhase(p.id) : null}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                letterSpacing: "0.06em",
                background: phase === p.id ? "#1a2e40" : "transparent",
                border: `1px solid ${phase === p.id ? "#4a9eff55" : "#ffffff12"}`,
                color: phase === p.id ? "#4a9eff" : "#4a5a6a",
                opacity: (p.id !== "discover" && !results && !analysing) ? 0.4 : 1
              }}>
              {p.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 32px 80px" }}>

        {/* Phase: DISCOVER */}
        {phase === "discover" && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#4a9eff", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 01</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Discover</h1>
              <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8, maxWidth: 560 }}>Input your workshop data and client context. The system will orchestrate dual-layer intelligence agents to diagnose agentic opportunities.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Client / Organisation</label>
                <input value={clientName} onChange={e => setClientName(e.target.value)}
                  placeholder="e.g. DNV, Roche Pharma, Telenor…"
                  style={{ width: "100%", padding: "11px 14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Industry Vertical</label>
                <select value={industry} onChange={e => setIndustry(e.target.value)}
                  style={{ width: "100%", padding: "11px 14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: industry ? "#d0e0ea" : "#4a6a7a", fontSize: 13, boxSizing: "border-box" }}>
                  <option value="">Select industry…</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase" }}>Workshop Transcript / Interview Data</label>
                <button onClick={() => setTranscript(SAMPLE_TRANSCRIPT)}
                  style={{ fontSize: 11, color: "#4a9eff", background: "none", border: "1px solid #4a9eff44", borderRadius: 20, padding: "3px 12px", cursor: "pointer" }}>
                  Load sample transcript
                </button>
              </div>
              <textarea value={transcript} onChange={e => setTranscript(e.target.value)}
                rows={9} placeholder="Paste workshop transcripts, interview notes, or process observations here…"
                style={{ width: "100%", padding: "14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 12, lineHeight: 1.8, resize: "vertical", boxSizing: "border-box", fontFamily: "Space Mono, monospace" }} />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Additional Context (optional)</label>
              <textarea value={context} onChange={e => setContext(e.target.value)}
                rows={3} placeholder="Known constraints, existing systems, strategic priorities, previous initiatives…"
                style={{ width: "100%", padding: "14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 13, lineHeight: 1.7, resize: "vertical", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button className="btn-primary" onClick={runAnalysis} disabled={!industry || !transcript.trim()}>
                Run Diagnostic Analysis →
              </button>
              <span style={{ fontSize: 12, color: "#3a5a6a" }}>
                {!industry ? "Select an industry to continue" : !transcript.trim() ? "Add workshop data to continue" : `Ready to analyse ${industry} · ${transcript.split(" ").length} words`}
              </span>
            </div>
          </div>
        )}

        {/* Phase: DEFINE */}
        {(phase === "define" || analysing) && phase !== "develop" && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#00c896", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 02</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Define</h1>
              <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8 }}>Agent orchestration layer active — analysing {clientName || "client"} data against {industry} benchmarks.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "#0a1520", border: "1px solid #4a9eff22", borderRadius: 10, padding: "16px" }}>
                <div style={{ fontSize: 10, color: "#4a9eff", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Layer 1 · Industry Intelligence</div>
                {industryLayer.map((a) => {
                  const idx = getAgentIndex(a.key);
                  return <AgentPulse key={a.key} label={a.label} color={a.color} active={globalStep === idx + 1} done={globalStep > idx + 1} />;
                })}
              </div>
              <div style={{ background: "#0a1520", border: "1px solid #00c89622", borderRadius: 10, padding: "16px" }}>
                <div style={{ fontSize: 10, color: "#00c896", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Layer 2 · Client Intelligence</div>
                {clientLayer.map((a) => {
                  const idx = getAgentIndex(a.key);
                  return <AgentPulse key={a.key} label={a.label} color={a.color} active={globalStep === idx + 1} done={globalStep > idx + 1} />;
                })}
              </div>
              <div style={{ background: "#0a1520", border: "1px solid #f5a62322", borderRadius: 10, padding: "16px" }}>
                <div style={{ fontSize: 10, color: "#f5a623", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Core · Synthesis Intelligence</div>
                {synthLayer.map((a) => {
                  const idx = getAgentIndex(a.key);
                  return <AgentPulse key={a.key} label={a.label} color={a.color} active={globalStep === idx + 1} done={globalStep > idx + 1} />;
                })}
                <div style={{ marginTop: 14, padding: "10px 12px", background: "#060e18", borderRadius: 6 }}>
                  <div style={{ fontSize: 10, color: "#3a5060", marginBottom: 4 }}>Signals detected</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: globalStep > 6 ? "#f5a623" : "#1a3040", fontFamily: "Space Mono" }}>
                    {globalStep > 6 ? BOTTLENECK_KEYWORDS.filter(k => transcript.toLowerCase().includes(k)).length : "–"}
                  </div>
                  <div style={{ fontSize: 10, color: "#3a5060" }}>bottleneck indicators</div>
                </div>
              </div>
            </div>
            {showSummary && summaryText && (
              <div style={{ background: "#0c1822", border: "1px solid #f5a62330", borderRadius: 10, padding: "18px 20px", fontFamily: "Space Mono, monospace", fontSize: 12, color: "#8aa8b8", lineHeight: 1.9 }}>
                <div style={{ fontSize: 10, color: "#f5a623", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>Synthesis Output</div>
                <TypewriterText text={summaryText} speed={14} />
              </div>
            )}
          </div>
        )}

        {/* Phase: DEVELOP */}
        {phase === "develop" && results && (
          <div ref={resultsRef} style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#c084fc", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 03</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Develop</h1>
                  <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8 }}>Agent opportunities and implementation roadmap for {clientName || "client"} · {industry}</p>
                </div>
                <button onClick={reset} style={{ fontSize: 12, color: "#4a9eff", background: "none", border: "1px solid #4a9eff44", borderRadius: 20, padding: "6px 16px", cursor: "pointer" }}>
                  ← New Diagnostic
                </button>
              </div>
            </div>

            {/* KPI strip */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
              {[
                { label: "Opportunities", value: results.opportunities.length, unit: "agents", color: "#4a9eff" },
                { label: "Bottlenecks", value: BOTTLENECK_KEYWORDS.filter(k => transcript.toLowerCase().includes(k)).length, unit: "signals", color: "#f87171" },
                { label: "Top ROI", value: "4.1×", unit: "estimated", color: "#00c896" },
                { label: "Horizon", value: "9–12", unit: "months", color: "#c084fc" },
              ].map((kpi, i) => (
                <div key={i} style={{ background: "#0c1822", border: `1px solid ${kpi.color}25`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{kpi.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: kpi.color, fontFamily: "Space Mono", letterSpacing: "-0.02em" }}>{kpi.value}</div>
                  <div style={{ fontSize: 11, color: "#3a5060" }}>{kpi.unit}</div>
                </div>
              ))}
            </div>

            {/* Opportunities */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#8a9aaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                Top Agent Opportunities
                <div style={{ flex: 1, height: 1, background: "#1e3040" }} />
              </div>
              {results.opportunities.map((opp, i) => (
                <OpportunityCard key={i} opp={opp} index={i} visible={cardsVisible} />
              ))}
            </div>

            {/* Roadmap */}
            <div>
              <div style={{ fontSize: 11, color: "#8a9aaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                Implementation Roadmap
                <div style={{ flex: 1, height: 1, background: "#1e3040" }} />
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {results.roadmap.map((p, i) => (
                  <RoadmapPhase key={i} phase={p} visible={roadmapVisible} delay={i * 0.12} />
                ))}
              </div>
            </div>

            {/* Architecture hint */}
            <div style={{ marginTop: 24, padding: "16px 20px", background: "#0a1520", border: "1px solid #4a9eff22", borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: "#4a9eff", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Suggested Agent Architecture</div>
              <div style={{ fontFamily: "Space Mono, monospace", fontSize: 11, color: "#5a8090", lineHeight: 2 }}>
                InputLayer [Workshop + Industry Data]<br />
                &nbsp;&nbsp;→ IndustryAgents [Benchmark · Pattern · Trend]<br />
                &nbsp;&nbsp;→ ClientAgents &nbsp;[TaskAnalysis · Bottleneck · TimeValue]<br />
                &nbsp;&nbsp;&nbsp;&nbsp;↳ SynthesisAgent [Gap · Opportunity · ROI Estimator]<br />
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;↳ OrchestrationLayer → <span style={{ color: "#00c896" }}>HumanReadableOutput ✓</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
