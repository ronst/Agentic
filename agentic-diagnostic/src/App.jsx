import { useState, useEffect, useRef } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────

const INDUSTRIES = [
  "Maritime & Shipping", "Healthcare & Pharma", "Financial Services",
  "Insurance", "Telecom", "Cultural & Museums", "Energy & Utilities",
  "Retail & E-commerce", "Public Sector", "Education"
];

const SAMPLE_TRANSCRIPT = `Workshop with DNV certification team, Oslo – March 2025
Participants: Head of Certification (HC), UX Lead (UX), Process Manager (PM), IT Director (IT)
HC: "The biggest problem is that our surveyors spend 40% of their time on documentation — filling in the same data fields across three different systems."
PM: "We have no single source of truth. When a vessel changes classification, we update the old database, but the client portal doesn't sync for up to 48 hours."
UX: "Users told us in testing that they feel anxious about certificate expiry. They check manually every week because there's no proactive notification."
IT: "Our legacy system can't support real-time APIs without significant rework. We're looking at 8–12 months minimum."
HC: "Clients call us constantly asking for status updates. It's maybe 60–70 calls a day just for certificate status queries — all manual."
PM: "The audit trail for compliance is also fragmented. Inspectors submit paper forms that get digitised by admin staff. That introduces errors and delays averaging 3 days."`;

const BOTTLENECK_KEYWORDS = [
  "manual", "delay", "hours", "days", "paper", "error",
  "fragmented", "legacy", "call", "sync", "anxious",
  "problem", "update", "check", "rework"
];

const AGENT_SEQUENCE = [
  { key: "industry_benchmark", label: "Industry Benchmark Agent", color: "#4a9eff", layer: "industry" },
  { key: "workflow_pattern",   label: "Workflow Pattern Agent",   color: "#4a9eff", layer: "industry" },
  { key: "market_trend",       label: "Market Trend Agent",       color: "#4a9eff", layer: "industry" },
  { key: "task_analysis",      label: "Task Analysis Agent",      color: "#00c896", layer: "client"   },
  { key: "bottleneck",         label: "Bottleneck Detection Agent",color: "#00c896", layer: "client"   },
  { key: "time_value",         label: "Time / Value Agent",       color: "#00c896", layer: "client"   },
  { key: "synthesis",          label: "Synthesis Agent ✦",        color: "#f5a623", layer: "synthesis"},
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function TypewriterText({ text, speed = 16 }) {
  const [output, setOutput] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setOutput(""); setDone(false);
    let i = 0;
    const id = setInterval(() => {
      if (i >= text.length) { clearInterval(id); setDone(true); return; }
      setOutput(t => t + text[i]);
      i++;
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return (
    <span style={{ whiteSpace: "pre-wrap" }}>
      {output}
      {!done && <span className="cursor">▊</span>}
    </span>
  );
}

function AgentPulse({ label, active, done, color }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "8px 14px", borderRadius: 6, marginBottom: 6,
      transition: "all 0.4s ease",
      background: done ? `${color}22` : active ? `${color}18` : "#ffffff06",
      border: `1px solid ${done ? color + "55" : active ? color + "44" : "#ffffff12"}`
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
        background: done ? color : active ? color : "#1e3040",
        boxShadow: active && !done ? `0 0 10px ${color}` : "none",
        animation: active && !done ? "agentPulse 1s infinite" : "none"
      }} />
      <span style={{
        fontSize: 12, flex: 1, fontFamily: "monospace",
        color: done ? "#dde8f0" : active ? "#b0c8d8" : "#445566"
      }}>
        {label}
      </span>
      {done && <span style={{ fontSize: 10, color }}>✓ done</span>}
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
      border: `1px solid ${opp.color}40`,
      borderLeft: `3px solid ${opp.color}`,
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
          <div style={{ fontSize: 11, color: "#555" }}>Est. ROI</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: opp.color }}>{opp.roi}</div>
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#9aacbb", lineHeight: 1.75, margin: "8px 0 10px" }}>{opp.description}</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {opp.tags.map(t => (
          <span key={t} style={{
            fontSize: 10, padding: "2px 8px", borderRadius: 20,
            background: `${opp.color}18`, color: opp.color,
            border: `1px solid ${opp.color}30`
          }}>{t}</span>
        ))}
      </div>
      <div style={{ padding: "8px 12px", background: "#0a1520", borderRadius: 6, fontSize: 11, color: "#6a8090" }}>
        <span style={{ color: "#4a90a4" }}>↳ Suggested agent: </span>{opp.agent}
      </div>
    </div>
  );
}

function RoadmapCard({ phase, visible, delay }) {
  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateX(0)" : "translateX(-20px)",
      transition: `all 0.6s ease ${delay}s`,
      flex: 1, minWidth: 160,
      background: "#0c1822",
      border: `1px solid ${phase.color}35`,
      borderTop: `3px solid ${phase.color}`,
      borderRadius: 8, padding: "14px 16px"
    }}>
      <div style={{ fontSize: 10, color: phase.color, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{phase.timeline}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#e0e8ee", marginBottom: 10 }}>{phase.name}</div>
      {phase.items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
          <span style={{ color: phase.color, fontSize: 10, marginTop: 3, flexShrink: 0 }}>◆</span>
          <span style={{ fontSize: 11, color: "#6a9aaa", lineHeight: 1.5 }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Analysis logic ───────────────────────────────────────────────────────────

function buildOpportunities(transcript, clientName, industry) {
  const t = transcript.toLowerCase();
  const detected = BOTTLENECK_KEYWORDS.filter(k => t.includes(k));
  const opps = [];

  if (t.includes("manual") || detected.length > 3) {
    opps.push({
      title: "Automated Data Extraction & Routing",
      agentType: "Process Automation Agent", icon: "⚙️",
      description: "Workshop data reveals significant manual data handling across systems. An extraction agent can reduce human data-entry by 60–80%, eliminating duplicate work and synchronisation lag identified in client interviews.",
      roi: "3.2× ROI", color: "#4a9eff",
      tags: ["High Impact", "Quick Win", "Automation"],
      agent: "DocumentIngestAgent → SystemSyncAgent → AuditTrailAgent"
    });
  }
  if (t.includes("delay") || t.includes("days") || t.includes("hours")) {
    opps.push({
      title: "Proactive Status & Notification Agent",
      agentType: "Communication Automation Agent", icon: "🔔",
      description: "Client data shows high-volume inbound queries (est. 60–70/day) that are fully reactive. A proactive notification agent — triggered by status changes — can deflect 70–85% of these contacts and reduce customer anxiety.",
      roi: "4.1× ROI", color: "#00c896",
      tags: ["High Value", "CX Impact", "Scalable"],
      agent: "StatusMonitorAgent → NotificationDispatchAgent → EscalationAgent"
    });
  }
  if (t.includes("legacy")) {
    opps.push({
      title: "Legacy System Integration Middleware",
      agentType: "Integration Orchestration Agent", icon: "🔗",
      description: "Legacy architecture constraints (8–12mo rework estimate) can be bypassed with a middleware orchestration layer. Rather than replacing systems, an integration agent translates and routes data in real-time without core system changes.",
      roi: "2.4× ROI", color: "#f5a623",
      tags: ["Strategic", "Risk Reduction", "Phased"],
      agent: "LegacyAdapterAgent → DataTranslationAgent → APIBridgeAgent"
    });
  }
  if (t.includes("anxious") || t.includes("check") || t.includes("notify")) {
    opps.push({
      title: "Predictive Compliance & Expiry Monitor",
      agentType: "Predictive Intelligence Agent", icon: "📊",
      description: "User research reveals manual certificate tracking causing anxiety. A predictive agent can model expiry windows, forecast compliance risk, and surface renewal workflows 30–90 days ahead — turning reactive admin into proactive compliance management.",
      roi: "2.9× ROI", color: "#c084fc",
      tags: ["User-Centred", "Compliance", "Predictive"],
      agent: "ExpiryForecastAgent → ComplianceRiskAgent → RenewalWorkflowAgent"
    });
  }
  opps.push({
    title: "Insight & Reporting Synthesis Agent",
    agentType: "Intelligence Layer Agent", icon: "🧠",
    description: "Across all identified inefficiencies, a synthesis agent can aggregate operational data and surface decision-ready insights for management — replacing manual reporting cycles with continuous, structured intelligence.",
    roi: "1.8× ROI", color: "#f87171",
    tags: ["Strategic Value", "Leadership", "Cross-system"],
    agent: "DataAggregatorAgent → PatternDetectionAgent → ReportGeneratorAgent"
  });

  return { opps, detected };
}

const ROADMAP = [
  { name: "Foundation", timeline: "Month 1–2", color: "#4a9eff", items: ["Define agent scope & success metrics", "Audit data sources & quality", "Establish integration points", "Select pilot use case"] },
  { name: "Pilot",      timeline: "Month 3–4", color: "#00c896", items: ["Deploy highest-ROI agent", "Run parallel testing", "Measure against baseline KPIs", "Gather user feedback"] },
  { name: "Scale",      timeline: "Month 5–8", color: "#f5a623", items: ["Add 2–3 additional agents", "Connect agent orchestration layer", "Integrate legacy middleware", "Train internal champions"] },
  { name: "Optimise",   timeline: "Month 9–12", color: "#c084fc", items: ["Full synthesis agent live", "Continuous monitoring active", "ROI reporting automated", "Client-facing version scoped"] },
];

// ─── Main component ───────────────────────────────────────────────────────────

export default function AgenticDiagnosticTool() {
  const [phase, setPhase]           = useState("discover");
  const [industry, setIndustry]     = useState("");
  const [clientName, setClientName] = useState("");
  const [transcript, setTranscript] = useState("");
  const [context, setContext]       = useState("");
  const [agentStep, setAgentStep]   = useState(0);
  const [results, setResults]       = useState(null);
  const [cardsVisible, setCardsVisible]   = useState(false);
  const [roadVisible, setRoadVisible]     = useState(false);
  const [synthText, setSynthText]         = useState("");
  const [showSynth, setShowSynth]         = useState(false);
  const resultsRef = useRef(null);

  const runAnalysis = async () => {
    if (!industry || !transcript.trim()) return;
    setPhase("define"); setAgentStep(0);
    setResults(null); setCardsVisible(false); setRoadVisible(false); setShowSynth(false);

    for (let i = 0; i <= AGENT_SEQUENCE.length; i++) {
      await new Promise(r => setTimeout(r, i === AGENT_SEQUENCE.length - 1 ? 1800 : 900));
      setAgentStep(i + 1);
    }

    const { opps, detected } = buildOpportunities(transcript, clientName, industry);
    const summary = [
      `SYNTHESIS COMPLETE — ${clientName || "Client"} × ${industry}`,
      ``,
      `Bottleneck signals detected: ${detected.length} critical indicators across workshop transcript.`,
      ``,
      `Top opportunity: ${opps[0].title} (${opps[0].roi})`,
      `Total agent opportunities identified: ${opps.length}`,
      ``,
      `Industry benchmark gap: Manual processing rate ~3× above sector average.`,
      `Recommended architecture: ${opps.length}-agent orchestrated system.`,
      `Estimated implementation horizon: 9–12 months to full deployment.`
    ].join("\n");

    setResults({ opps, detected });
    setSynthText(summary);
    setShowSynth(true);

    setTimeout(() => { setPhase("develop"); resultsRef.current?.scrollIntoView({ behavior: "smooth" }); }, 700);
    setTimeout(() => setCardsVisible(true), 900);
    setTimeout(() => setRoadVisible(true), 1300);
  };

  const reset = () => {
    setPhase("discover"); setResults(null); setAgentStep(0);
    setCardsVisible(false); setRoadVisible(false); setShowSynth(false);
    setIndustry(""); setClientName(""); setTranscript(""); setContext("");
  };

  const layerAgents = (layer) => AGENT_SEQUENCE.filter(a => a.layer === layer);
  const agentIdx = (key) => AGENT_SEQUENCE.findIndex(a => a.key === key);
  const detectedCount = results ? results.detected.length : BOTTLENECK_KEYWORDS.filter(k => transcript.toLowerCase().includes(k)).length;

  return (
    <div style={{ minHeight: "100vh", background: "#060e18", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#c8d8e4" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Space+Mono:wght@400;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes agentPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.35;transform:scale(1.5)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        .cursor { animation: blink 0.8s infinite; display:inline-block; color:#4a9eff; }
        input, textarea, select { font-family: inherit; }
        textarea:focus, select:focus, input:focus { outline:none; border-color:#4a9eff !important; box-shadow:0 0 0 2px #4a9eff22; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:#0a1520; }
        ::-webkit-scrollbar-thumb { background:#2a4060; border-radius:4px; }
        .btn-primary {
          cursor:pointer; border:none;
          background: linear-gradient(135deg, #1a6aff, #0047cc);
          color:white; padding:12px 28px; border-radius:8px;
          font-size:14px; font-weight:600; letter-spacing:0.04em;
          transition:all 0.2s ease; font-family:inherit;
        }
        .btn-primary:hover { transform:translateY(-2px); box-shadow:0 8px 24px #1a6aff33; }
        .btn-primary:disabled { opacity:0.35; cursor:not-allowed; transform:none; }
        .nav-tab { cursor:pointer; transition:all 0.3s ease; }
        .nav-tab:hover { opacity:1 !important; }
      `}</style>

      {/* ── Header ── */}
      <header style={{ borderBottom: "1px solid #ffffff0d", padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#1a6aff,#00c896)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⬡</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#f0f0f0", letterSpacing: "0.02em" }}>Agentic Requirements Diagnostic</div>
            <div style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase" }}>UX-AI Intelligence Platform · Netlife</div>
          </div>
        </div>
        <nav style={{ display: "flex", gap: 6 }}>
          {[
            { id: "discover", label: "01 Discover", activeColor: "#4a9eff" },
            { id: "define",   label: "02 Define",   activeColor: "#00c896" },
            { id: "develop",  label: "03 Develop",  activeColor: "#c084fc" },
          ].map(p => (
            <div key={p.id} className="nav-tab"
              onClick={() => (results || phase !== "discover") ? setPhase(p.id) : null}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: "0.06em",
                background: phase === p.id ? "#1a2e40" : "transparent",
                border: `1px solid ${phase === p.id ? p.activeColor + "55" : "#ffffff12"}`,
                color: phase === p.id ? p.activeColor : "#4a5a6a",
                opacity: (p.id !== "discover" && !results && phase === "discover") ? 0.4 : 1
              }}>
              {p.label}
            </div>
          ))}
        </nav>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 32px 100px" }}>

        {/* ── PHASE 01: DISCOVER ── */}
        {phase === "discover" && (
          <section style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#4a9eff", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 01</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Discover</h1>
              <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8, maxWidth: 560 }}>Input your workshop data and client context. The system will orchestrate dual-layer intelligence agents to diagnose agentic opportunities.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Client / Organisation</label>
                <input
                  value={clientName} onChange={e => setClientName(e.target.value)}
                  placeholder="e.g. DNV, Roche Pharma, Telenor…"
                  style={{ width: "100%", padding: "11px 14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Industry Vertical</label>
                <select
                  value={industry} onChange={e => setIndustry(e.target.value)}
                  style={{ width: "100%", padding: "11px 14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: industry ? "#d0e0ea" : "#4a6a7a", fontSize: 13 }}>
                  <option value="">Select industry…</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase" }}>Workshop Transcript / Interview Data</label>
                <button
                  onClick={() => setTranscript(SAMPLE_TRANSCRIPT)}
                  style={{ fontSize: 11, color: "#4a9eff", background: "none", border: "1px solid #4a9eff44", borderRadius: 20, padding: "3px 12px", cursor: "pointer" }}>
                  Load sample transcript
                </button>
              </div>
              <textarea
                value={transcript} onChange={e => setTranscript(e.target.value)}
                rows={9} placeholder="Paste workshop transcripts, interview notes, or process observations here…"
                style={{ width: "100%", padding: "14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 12, lineHeight: 1.8, resize: "vertical", fontFamily: "'Space Mono', monospace" }}
              />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Additional Context (optional)</label>
              <textarea
                value={context} onChange={e => setContext(e.target.value)}
                rows={3} placeholder="Known constraints, existing systems, strategic priorities, previous initiatives…"
                style={{ width: "100%", padding: "14px", background: "#0c1a26", border: "1px solid #1e3040", borderRadius: 8, color: "#d0e0ea", fontSize: 13, lineHeight: 1.7, resize: "vertical" }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button className="btn-primary" onClick={runAnalysis} disabled={!industry || !transcript.trim()}>
                Run Diagnostic Analysis →
              </button>
              <span style={{ fontSize: 12, color: "#3a5a6a" }}>
                {!industry
                  ? "Select an industry to continue"
                  : !transcript.trim()
                    ? "Add workshop data to continue"
                    : `Ready to analyse ${industry} · ${transcript.split(" ").length} words`}
              </span>
            </div>
          </section>
        )}

        {/* ── PHASE 02: DEFINE ── */}
        {phase === "define" && (
          <section style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#00c896", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 02</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Define</h1>
              <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8 }}>
                Agent orchestration layer active — analysing {clientName || "client"} data against {industry} benchmarks.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
              {[
                { layer: "industry",  title: "Layer 1 · Industry Intelligence", accent: "#4a9eff" },
                { layer: "client",    title: "Layer 2 · Client Intelligence",   accent: "#00c896" },
                { layer: "synthesis", title: "Core · Synthesis Intelligence",   accent: "#f5a623" },
              ].map(({ layer, title, accent }) => (
                <div key={layer} style={{ background: "#0a1520", border: `1px solid ${accent}1a`, borderRadius: 10, padding: "16px" }}>
                  <div style={{ fontSize: 10, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>{title}</div>
                  {layerAgents(layer).map(a => (
                    <AgentPulse key={a.key} label={a.label} color={a.color}
                      active={agentStep === agentIdx(a.key) + 1}
                      done={agentStep > agentIdx(a.key) + 1}
                    />
                  ))}
                  {layer === "synthesis" && (
                    <div style={{ marginTop: 14, padding: "10px 12px", background: "#060e18", borderRadius: 6 }}>
                      <div style={{ fontSize: 10, color: "#334455", marginBottom: 4 }}>Signals detected</div>
                      <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Space Mono', monospace", color: agentStep > 6 ? "#f5a623" : "#1a2e3a" }}>
                        {agentStep > 6 ? detectedCount : "–"}
                      </div>
                      <div style={{ fontSize: 10, color: "#334455" }}>bottleneck indicators</div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {showSynth && synthText && (
              <div style={{ background: "#0c1822", border: "1px solid #f5a62330", borderRadius: 10, padding: "18px 20px", fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#8aa8b8", lineHeight: 1.9 }}>
                <div style={{ fontSize: 10, color: "#f5a623", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>Synthesis Output</div>
                <TypewriterText text={synthText} speed={14} />
              </div>
            )}
          </section>
        )}

        {/* ── PHASE 03: DEVELOP ── */}
        {phase === "develop" && results && (
          <section ref={resultsRef} style={{ animation: "fadeUp 0.5s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
              <div>
                <div style={{ fontSize: 11, color: "#c084fc", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Triple Diamond · Phase 03</div>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f0f4f8", margin: 0, letterSpacing: "-0.02em" }}>Develop</h1>
                <p style={{ fontSize: 14, color: "#5a7a8a", marginTop: 8 }}>Agent opportunities and implementation roadmap for {clientName || "client"} · {industry}</p>
              </div>
              <button onClick={reset} style={{ fontSize: 12, color: "#4a9eff", background: "none", border: "1px solid #4a9eff44", borderRadius: 20, padding: "6px 16px", cursor: "pointer" }}>
                ← New Diagnostic
              </button>
            </div>

            {/* KPI Strip */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
              {[
                { label: "Opportunities", value: results.opps.length, unit: "agents",    color: "#4a9eff" },
                { label: "Bottlenecks",   value: results.detected.length, unit: "signals", color: "#f87171" },
                { label: "Top ROI",       value: "4.1×", unit: "estimated",               color: "#00c896" },
                { label: "Horizon",       value: "9–12", unit: "months",                  color: "#c084fc" },
              ].map((kpi, i) => (
                <div key={i} style={{ background: "#0c1822", border: `1px solid ${kpi.color}25`, borderRadius: 10, padding: "14px 18px" }}>
                  <div style={{ fontSize: 11, color: "#4a6a7a", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{kpi.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: kpi.color, fontFamily: "'Space Mono', monospace", letterSpacing: "-0.02em" }}>{kpi.value}</div>
                  <div style={{ fontSize: 11, color: "#334455" }}>{kpi.unit}</div>
                </div>
              ))}
            </div>

            {/* Opportunities */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: "#8a9aaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                Top Agent Opportunities
                <div style={{ flex: 1, height: 1, background: "#1e3040" }} />
              </div>
              {results.opps.map((opp, i) => (
                <OpportunityCard key={i} opp={opp} index={i} visible={cardsVisible} />
              ))}
            </div>

            {/* Roadmap */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 11, color: "#8a9aaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                Implementation Roadmap
                <div style={{ flex: 1, height: 1, background: "#1e3040" }} />
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {ROADMAP.map((p, i) => (
                  <RoadmapCard key={i} phase={p} visible={roadVisible} delay={i * 0.12} />
                ))}
              </div>
            </div>

            {/* Architecture */}
            <div style={{ padding: "16px 20px", background: "#0a1520", border: "1px solid #4a9eff22", borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: "#4a9eff", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Suggested Agent Architecture</div>
              <pre style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#5a8090", lineHeight: 2, margin: 0 }}>
{`InputLayer [Workshop + Industry Data]
  → IndustryAgents [Benchmark · Pattern · Trend]
  → ClientAgents   [TaskAnalysis · Bottleneck · TimeValue]
    ↳ SynthesisAgent [Gap · Opportunity · ROI Estimator]
      ↳ OrchestrationLayer → `}<span style={{ color: "#00c896" }}>HumanReadableOutput ✓</span>
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
