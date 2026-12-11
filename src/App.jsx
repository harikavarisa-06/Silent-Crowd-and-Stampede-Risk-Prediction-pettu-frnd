import { useEffect, useMemo, useRef, useState } from "react";
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock3,
  Command,
  DoorOpen,
  Download,
  Eye,
  EyeOff,
  Filter,
  Gauge,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  LockKeyhole,
  Mail,
  Map,
  Menu,
  MoreHorizontal,
  MoveRight,
  Play,
  Radio,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Siren,
  SlidersHorizontal,
  Sparkles,
  Users,
  UserRound,
  Video,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  cameras,
  assessScenario,
  incidents,
  initialAlerts,
  scenarios,
} from "./data/demoData.js";
import {
  makeSeries,
  PageHeading,
  Panel,
  RiskPill,
  ScenarioStrip,
} from "./components/DashboardComponents.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";

const navigation = [
  { label: "Overview", path: "/overview", icon: LayoutDashboard },
  { label: "Live Monitoring", path: "/monitoring", icon: Video },
  { label: "Crowd Intelligence", path: "/intelligence", icon: Map },
  { label: "Risk Prediction", path: "/risk", icon: Activity },
  { label: "Silent Alert Center", path: "/alerts", icon: Bell, count: 2 },
  { label: "Venue Management", path: "/venue", icon: Building2 },
  { label: "Incident History", path: "/incidents", icon: Clock3 },
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "About CrowdGuard", path: "/about", icon: Info },
];

const routeTitles = {
  ...Object.fromEntries(navigation.map(({ path, label }) => [path, label])),
  "/": "Welcome",
  "/home": "Welcome",
};
const scenarioKeys = ["low", "moderate", "high", "critical"];
const presentationSteps = [
  {
    path: "/overview",
    scenario: "moderate",
    title: "Operational overview",
    detail:
      "Start with venue-wide occupancy, density, movement, camera health, and the active review queue.",
  },
  {
    path: "/intelligence",
    scenario: "moderate",
    title: "Spatial awareness",
    detail:
      "Select a heatmap zone to inspect its simulated flow, density, and nearby camera coverage.",
  },
  {
    path: "/risk",
    scenario: "high",
    title: "Explainable risk assessment",
    detail:
      "Compare the four simulated signals and inspect how each contributes to the demo score.",
  },
  {
    path: "/alerts",
    scenario: "high",
    title: "Operator alert workflow",
    detail:
      "Review the generated cue, acknowledge it, and resolve it when the demo scenario is cleared.",
  },
  {
    path: "/monitoring",
    scenario: "critical",
    title: "Camera network",
    detail:
      "Inspect the illustrative feeds and verify online/offline status without implying real CCTV access.",
  },
  {
    path: "/venue",
    scenario: "critical",
    title: "Venue response planning",
    detail:
      "Review staff staging and route recommendations. No physical gate controls are connected.",
  },
  {
    path: "/incidents",
    scenario: "critical",
    title: "Audit trail",
    detail:
      "Search the sample incident records and export the visible demo rows as CSV.",
  },
];

function getOperatorInitials(name) {
  const firstTwoCharacters = name.trim().slice(0, 2).toUpperCase();
  return firstTwoCharacters || "DO";
}

function App({ operatorName, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const operatorInitials = getOperatorInitials(operatorName);
  const alertDedupeKeys = useRef(
    new Set(initialAlerts.map((alert) => alert.dedupeKey).filter(Boolean)),
  );
  const alertSequence = useRef(2481);
  const operatorMenuRef = useRef(null);
  const workspaceMenuRef = useRef(null);
  const [scenarioKey, setScenarioKey] = useState("moderate");
  const [alerts, setAlerts] = useState(initialAlerts);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [operatorMenuOpen, setOperatorMenuOpen] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState("CAM-03");
  const [cameraLayout, setCameraLayout] = useState("grid");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [clock, setClock] = useState(new Date());
  const [preferences, setPreferences] = useState({
    discreet: true,
    updates: true,
    compact: false,
  });
  const [theme, setTheme] = useState("dark");
  const [presentationOpen, setPresentationOpen] = useState(false);
  const [presentationStep, setPresentationStep] = useState(0);
  const [toast, setToast] = useState("");
  const [hotspot, setHotspot] = useState("Central Junction");
  const scenario = scenarios[scenarioKey];
  const assessment = assessScenario(scenario);
  const activeAlerts = alerts.filter(
    (alert) => alert.status === "Active",
  ).length;

  useEffect(() => {
    if (!preferences.updates) return undefined;
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [preferences.updates]);

  useEffect(() => {
    if (!operatorMenuOpen) return undefined;
    function dismissMenu(event) {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (
        event.type === "pointerdown" &&
        operatorMenuRef.current?.contains(event.target)
      )
        return;
      setOperatorMenuOpen(false);
    }
    document.addEventListener("pointerdown", dismissMenu);
    document.addEventListener("keydown", dismissMenu);
    return () => {
      document.removeEventListener("pointerdown", dismissMenu);
      document.removeEventListener("keydown", dismissMenu);
    };
  }, [operatorMenuOpen]);

  useEffect(() => {
    if (!workspaceMenuOpen) return undefined;
    function dismissWorkspaceMenu(event) {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (
        event.type === "pointerdown" &&
        workspaceMenuRef.current?.contains(event.target)
      )
        return;
      setWorkspaceMenuOpen(false);
    }
    document.addEventListener("pointerdown", dismissWorkspaceMenu);
    document.addEventListener("keydown", dismissWorkspaceMenu);
    return () => {
      document.removeEventListener("pointerdown", dismissWorkspaceMenu);
      document.removeEventListener("keydown", dismissWorkspaceMenu);
    };
  }, [workspaceMenuOpen]);

  function notify(message) {
    if (!preferences.discreet) return;
    setToast(message);
    window.clearTimeout(notify.timeout);
    notify.timeout = window.setTimeout(() => setToast(""), 2800);
  }

  function changeScenario(key) {
    if (key === scenarioKey) return;
    setScenarioKey(key);
    setLastUpdated(new Date());
    const nextScenario = scenarios[key];
    const nextAssessment = assessScenario(nextScenario);
    const dedupeKey = `scenario:${key}`;
    if (nextAssessment.score >= 35 && !alertDedupeKeys.current.has(dedupeKey)) {
      alertDedupeKeys.current.add(dedupeKey);
      const newAlert = {
        id: `ALT-${++alertSequence.current}`,
        severity: key,
        location:
          key === "critical"
            ? "Main Stage Approach"
            : key === "high"
              ? "Central Junction"
              : "East Concourse",
        time: new Date().toLocaleTimeString("en-GB", { hour12: false }),
        description: `${nextAssessment.category} demo warning · ${nextAssessment.score}/100. Strongest signals: ${nextAssessment.factors
          .slice()
          .sort((a, b) => b.points - a.points)
          .slice(0, 2)
          .map((factor) => factor.label.toLowerCase())
          .join(" and ")}.`,
        action: nextScenario.action,
        status: "Active",
        dedupeKey,
        riskScore: nextAssessment.score,
        trigger: nextAssessment.factors
          .filter((factor) => factor.points >= 7.5)
          .map((factor) => factor.label),
      };
      setAlerts((current) => [newAlert, ...current]);
      notify(`${key.toUpperCase()} demo alert generated`);
    } else if (nextAssessment.score >= 35) {
      notify(`${key.toUpperCase()} demo cue is already in the alert queue`);
    } else {
      notify("Stable crowd scenario loaded");
    }
  }

  function updateAlert(id, status) {
    const updated = alerts.find((alert) => alert.id === id);
    if (status === "Resolved" && updated?.dedupeKey) {
      alertDedupeKeys.current.delete(updated.dedupeKey);
    }
    setAlerts((current) =>
      current.map((alert) => (alert.id === id ? { ...alert, status } : alert)),
    );
    notify(`${id} ${status.toLowerCase()}`);
  }

  function refreshSnapshot() {
    setLastUpdated(new Date());
    notify("Demo snapshot refreshed");
  }

  function resetDemoState() {
    alertDedupeKeys.current = new Set(
      initialAlerts.map((alert) => alert.dedupeKey).filter(Boolean),
    );
    alertSequence.current = 2481;
    setScenarioKey("moderate");
    setAlerts(initialAlerts);
    setSelectedCamera("CAM-03");
    setCameraLayout("grid");
    setHotspot("Central Junction");
    setLastUpdated(new Date());
  }

  function resetDemo() {
    resetDemoState();
    setPresentationOpen(false);
    setPresentationStep(0);
    navigate("/overview");
    notify("Demo reset to the opening scenario");
  }

  function startPresentation() {
    resetDemoState();
    setPresentationStep(0);
    setPresentationOpen(true);
    navigate(presentationSteps[0].path);
  }

  function goToPresentationStep(index) {
    if (index < 0 || index >= presentationSteps.length) return;
    const step = presentationSteps[index];
    if (step.scenario !== scenarioKey) changeScenario(step.scenario);
    setPresentationStep(index);
    navigate(step.path);
  }

  return (
    <div
      className={`app-shell theme-${theme} ${sidebarCollapsed ? "sidebar-is-collapsed" : ""} ${preferences.compact ? "compact-tables" : ""}`}
    >
      <aside className={`sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">
            <Command size={19} strokeWidth={2.2} />
          </div>
          <div className="brand-copy">
            <strong>
              CROWDGUARD
            </strong>
            <small>TURNING INTELLIGENCE INTO PROTECTION</small>
          </div>
          <button
            className="icon-button sidebar-collapse"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <PanelIcon collapsed={sidebarCollapsed} />
          </button>
        </div>
        <div className="workspace-menu-wrap" ref={workspaceMenuRef}>
          <button
            className="workspace-chip"
            onClick={() => setWorkspaceMenuOpen((isOpen) => !isOpen)}
            aria-haspopup="menu"
            aria-expanded={workspaceMenuOpen}
            aria-label="Select venue"
          >
            <span className="workspace-dot" />
            <span>Northstar Arena</span>
            <ChevronDown size={14} />
          </button>
          {workspaceMenuOpen && (
            <div
              className="workspace-popover"
              role="menu"
              aria-label="Venue selector"
            >
              <div className="workspace-current">
                <span>CURRENT DEMO VENUE</span>
                <strong>Northstar Arena</strong>
                <small>1 configured venue · 6 camera positions</small>
              </div>
              <div
                className="workspace-selected"
                role="menuitemradio"
                aria-checked="true"
              >
                <span className="workspace-dot" />
                <span>
                  <b>Northstar Arena</b>
                  <small>Active venue</small>
                </span>
                <Check size={15} />
              </div>
              <button
                className="workspace-manage"
                role="menuitem"
                onClick={() => {
                  setWorkspaceMenuOpen(false);
                  navigate("/venue");
                }}
              >
                <Building2 size={15} /> Manage venue <ArrowRight size={13} />
              </button>
            </div>
          )}
        </div>
        <div className="nav-caption">COMMAND</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon, count }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={() => setMobileNavOpen(false)}
              title={label}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span className="nav-label">{label}</span>
              {count && activeAlerts > 0 && (
                <span className="nav-count">{activeAlerts}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-health">
            <div className="health-icon">
              <Shield size={16} />
            </div>
            <div>
              <strong>Demo environment ready</strong>
              <small>Local simulation · no backend</small>
            </div>
            <span className="health-pulse" />
          </div>
          <div className="operator-menu-wrap" ref={operatorMenuRef}>
            <button
              className="operator-profile"
              onClick={() => setOperatorMenuOpen((isOpen) => !isOpen)}
              aria-haspopup="menu"
              aria-expanded={operatorMenuOpen}
              title="Open operator menu"
            >
              <div className="avatar">{operatorInitials}</div>
              <div className="operator-copy">
                <strong>{operatorName}</strong>
                <small>Safety operator</small>
              </div>
              <MoreHorizontal size={17} />
            </button>
            {operatorMenuOpen && (
              <div
                className="operator-popover"
                role="menu"
                aria-label="Operator account"
              >
                <div className="operator-popover-heading">
                  <div className="avatar">{operatorInitials}</div>
                  <div>
                    <strong>{operatorName}</strong>
                    <small>Safety operator</small>
                  </div>
                </div>
                <div className="operator-popover-status">
                  <span /> Demo access · local only
                </div>
                <button
                  className="operator-logout"
                  role="menuitem"
                  onClick={() => {
                    setOperatorMenuOpen(false);
                    onLogout?.();
                  }}
                >
                  <LogOut size={15} /> Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div className="breadcrumb">
              <span>Command</span>
              <ChevronRight size={14} />
              <strong>{routeTitles[location.pathname] || "Overview"}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="live-indicator">
              <span className="live-dot" />
              SIMULATION ACTIVE
            </div>
            <span className="topbar-divider" />
            <button
              className="presentation-button"
              onClick={startPresentation}
              title="Start the judge demo walkthrough"
            >
              <Play size={13} /> <span>Demo tour</span>
            </button>
            <button
              className="demo-chip"
              onClick={() =>
                notify("All metrics and camera tiles are simulated demo data")
              }
            >
              <span /> DEMO MODE
            </button>
            <button
              className="icon-button notification-button"
              onClick={() => navigate("/alerts")}
              title="Open alert center"
              aria-label={`Open alert center, ${activeAlerts} active alerts`}
            >
              <Bell size={18} />
              {activeAlerts > 0 && <i>{activeAlerts}</i>}
            </button>
            <div className="topbar-time">
              <Clock3 size={14} />
              {clock.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </div>
          </div>
        </header>
        <div className="content-wrap">
          <Routes>
            <Route path="/" element={<LandingPage navigate={navigate} />} />
            <Route path="/home" element={<LandingPage navigate={navigate} />} />
            <Route path="/about" element={<AboutPage navigate={navigate} />} />
            <Route
              path="/overview"
              element={
                <OverviewPage
                  scenario={scenario}
                  scenarioKey={scenarioKey}
                  assessment={assessment}
                  changeScenario={changeScenario}
                  alerts={alerts}
                  updateAlert={updateAlert}
                  refreshSnapshot={refreshSnapshot}
                  lastUpdated={lastUpdated}
                />
              }
            />
            <Route
              path="/monitoring"
              element={
                <Monitoring
                  selectedCamera={selectedCamera}
                  setSelectedCamera={setSelectedCamera}
                  cameraLayout={cameraLayout}
                  setCameraLayout={setCameraLayout}
                  scenario={scenario}
                />
              }
            />
            <Route
              path="/intelligence"
              element={
                <Intelligence
                  scenarioKey={scenarioKey}
                  hotspot={hotspot}
                  setHotspot={setHotspot}
                />
              }
            />
            <Route
              path="/risk"
              element={
                <RiskPrediction
                  scenario={scenario}
                  scenarioKey={scenarioKey}
                  assessment={assessment}
                  changeScenario={changeScenario}
                />
              }
            />
            <Route
              path="/alerts"
              element={
                <AlertCenter alerts={alerts} updateAlert={updateAlert} />
              }
            />
            <Route path="/venue" element={<Venue scenario={scenario} />} />
            <Route
              path="/incidents"
              element={<IncidentHistory notify={notify} />}
            />
            <Route
              path="/settings"
              element={
                <SettingsPage
                  notify={notify}
                  refreshSnapshot={refreshSnapshot}
                  preferences={preferences}
                  setPreferences={setPreferences}
                  theme={theme}
                  setTheme={setTheme}
                  resetDemo={resetDemo}
                />
              }
            />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </div>
      </main>
      {toast && (
        <div className="toast-message">
          <CircleCheck size={17} />
          {toast}
        </div>
      )}
      {presentationOpen && (
        <PresentationGuide
          steps={presentationSteps}
          activeStep={presentationStep}
          onStep={goToPresentationStep}
          onClose={() => setPresentationOpen(false)}
          onReset={resetDemo}
        />
      )}
    </div>
  );
}

function PanelIcon({ collapsed }) {
  return collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />;
}

function LandingPage({ navigate }) {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="brand-mark">
          <Command size={19} />
        </div>
        <div className="brand-copy">
          <strong>
            CROWDGUARD
          </strong>
          <small>TURNING INTELLIGENCE INTO PROTECTION</small>
        </div>
        <div className="landing-auth-links">
          <button className="text-button" onClick={() => navigate("/login")}>
            Sign in
          </button>
          <button
            className="auth-header-register"
            onClick={() => navigate("/register")}
          >
            Create profile
          </button>
        </div>
      </header>
      <section className="landing-hero">
        <div className="landing-copy">
          <div className="eyebrow">A HUMAN-LED SAFETY CONCEPT</div>
          <h1>
            See the crowd.
            <br />
            <span>Read the movement.</span>
          </h1>
          <p>
            CrowdGuard brings venue status, simulated crowd signals, and operator
            response into one clear command view. Built to make emerging
            concerns easier to review, not to replace trained judgement.
          </p>
          <div className="landing-actions">
            <button
              className="primary-button"
              onClick={() => navigate("/overview")}
            >
              Open command center <ArrowRight size={16} />
            </button>
            <button
              className="secondary-button"
              onClick={() => navigate("/about")}
            >
              About this demo <Info size={15} />
            </button>
          </div>
          <div className="landing-footnote">
            <Shield size={14} /> SIMULATED DATA · NOT FOR OPERATIONAL SAFETY USE
          </div>
        </div>
        <div
          className="landing-console"
          aria-label="Illustrative command snapshot"
        >
          <div className="landing-console-top">
            <span>
              <i className="live-dot" /> NORTHSTAR ARENA
            </span>
            <span className="mono-label">DEMO FEED</span>
          </div>
          <div className="landing-score">
            <span>SCENARIO SCORE</span>
            <strong>
              38<small>/100</small>
            </strong>
            <RiskPill level="MODERATE" />
          </div>
          <div className="landing-signal">
            <span>Density signal</span>
            <b>3.2 ppl/m²</b>
            <i>
              <em style={{ width: "48%" }} />
            </i>
          </div>
          <div className="landing-signal">
            <span>Movement slowdown</span>
            <b>0.91 m/s</b>
            <i>
              <em style={{ width: "34%" }} />
            </i>
          </div>
          <div className="landing-signal">
            <span>Sway variance</span>
            <b>Demo input · 30%</b>
            <i>
              <em style={{ width: "30%" }} />
            </i>
          </div>
          <div className="landing-signal">
            <span>Direction conflict</span>
            <b>Demo input · 40%</b>
            <i>
              <em style={{ width: "40%" }} />
            </i>
          </div>
          <div className="landing-console-bottom">
            <span>
              <Camera size={13} /> 5 / 6 cameras online
            </span>
            <span>
              <Bell size={13} /> Operator review enabled
            </span>
          </div>
        </div>
      </section>
      <section className="landing-principles">
        <div>
          <span>01</span>
          <b>Signals, in context</b>
          <p>
            Density is only one part of a scenario. Movement and direction add
            context to the demo score.
          </p>
        </div>
        <div>
          <span>02</span>
          <b>Human-led response</b>
          <p>
            Recommendations support operator review; they never actuate venue
            equipment.
          </p>
        </div>
        <div>
          <span>03</span>
          <b>Transparent limits</b>
          <p>
            Feeds, alerts, scores, and confidence values are simulated and
            unvalidated.
          </p>
        </div>
      </section>
      <footer className="landing-footer">
        <span>CROWDGUARD · HACKATHON DEMONSTRATION</span>
        <button className="text-button" onClick={() => navigate("/about")}>
          About CrowdGuard <ArrowRight size={13} />
        </button>
      </footer>
    </div>
  );
}

function AboutPage({ navigate }) {
  return (
    <>
      <PageHeading
        eyebrow="PROJECT NOTES · CROWDGUARD"
        title="About this demonstration"
        description="A human-led crowd-safety interface concept for exploring signals, review, and response workflows."
        actions={
          <button className="secondary-button" onClick={() => navigate("/")}>
            <Home size={14} /> Welcome
          </button>
        }
      />
      <div className="about-layout">
        <Panel
          title="Purpose"
          subtitle="Operational awareness, not automated authority"
        >
          <p className="about-copy">
            CrowdGuard demonstrates how a venue operations team might review
            crowd density, movement patterns, camera availability, and emerging
            alerts from a shared command center. Its interface is designed
            around legible signals and human review.
          </p>
        </Panel>
        <Panel
          title="What is simulated"
          subtitle="No venue systems are connected"
        >
          <div className="about-list">
            <div>
              <Camera size={15} />
              <span>
                <b>Camera tiles</b>
                <small>Illustrative placeholders, not actual CCTV.</small>
              </span>
            </div>
            <div>
              <Activity size={15} />
              <span>
                <b>Risk score and confidence</b>
                <small>Rule-based demo values, not a validated model.</small>
              </span>
            </div>
            <div>
              <Bell size={15} />
              <span>
                <b>Alerts and incidents</b>
                <small>Local browser state, not external dispatch.</small>
              </span>
            </div>
            <div>
              <Building2 size={15} />
              <span>
                <b>Venue plan and recommendations</b>
                <small>Illustrative only, with no physical gate control.</small>
              </span>
            </div>
          </div>
        </Panel>
        <div className="model-caveat about-caveat">
          <AlertTriangle size={15} />
          <p>
            <strong>Safety limitation:</strong> Crowd density alone is not a
            reliable crowd-crush predictor. This demo must not be used for
            real-world safety decisions. Operational use requires validated
            multi-signal models, verified sensor data, trained human review, and
            venue-approved procedures.
          </p>
        </div>
        <Panel
          title="Designed for integration"
          subtitle="The current experience uses local demo data"
        >
          <p className="about-copy">
            Scenario and venue samples live in <code>src/data/demoData.js</code>
            . A future implementation could replace this adapter boundary with
            validated APIs and WebSocket updates, while retaining explicit
            source, health, and model-validation indicators.
          </p>
          <button
            className="primary-button"
            onClick={() => navigate("/overview")}
          >
            Explore the command center <ArrowRight size={15} />
          </button>
        </Panel>
      </div>
    </>
  );
}

function PresentationGuide({ steps, activeStep, onStep, onClose, onReset }) {
  const step = steps[activeStep];
  return (
    <div className="presentation-layer">
      <section
        className="presentation-guide"
        role="region"
        aria-label="Judge walkthrough"
        aria-labelledby="presentation-title"
      >
        <div className="presentation-guide-top">
          <span>
            <Play size={13} /> JUDGE WALKTHROUGH
          </span>
          <button
            className="quiet-icon"
            onClick={onClose}
            aria-label="Close walkthrough"
          >
            <X size={16} />
          </button>
        </div>
        <div className="presentation-progress">
          {steps.map((item, index) => (
            <button
              key={item.path}
              className={
                index === activeStep
                  ? "active"
                  : index < activeStep
                    ? "complete"
                    : ""
              }
              onClick={() => onStep(index)}
              aria-label={`Go to step ${index + 1}: ${item.title}`}
            />
          ))}
        </div>
        <div className="presentation-step-count">
          STEP {String(activeStep + 1).padStart(2, "0")} /{" "}
          {String(steps.length).padStart(2, "0")}
        </div>
        <h2 id="presentation-title">{step.title}</h2>
        <p>{step.detail}</p>
        <div className="presentation-guide-actions">
          <button className="text-button" onClick={onReset}>
            <RotateCcw size={14} /> Reset demo
          </button>
          <div>
            <button
              className="quiet-icon"
              onClick={() => onStep(activeStep - 1)}
              disabled={activeStep === 0}
              aria-label="Previous step"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              className="primary-button"
              onClick={() =>
                activeStep === steps.length - 1
                  ? onClose()
                  : onStep(activeStep + 1)
              }
            >
              {activeStep === steps.length - 1 ? "Finish" : "Next"}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  trendLabel,
  tone = "cyan",
  footnote,
}) {
  return (
    <div className={`metric-card tone-${tone}`}>
      <div className="metric-top">
        <span>{label}</span>
        <div className="metric-icon">
          <Icon size={17} />
        </div>
      </div>
      <div className="metric-value">
        {value}
        <small>{unit}</small>
      </div>
      <div className="metric-bottom">
        {trend !== undefined ? (
          <span className={`metric-trend ${trend >= 0 ? "up" : "down"}`}>
            {trend >= 0 ? (
              <ArrowUpRight size={13} />
            ) : (
              <ArrowDownRight size={13} />
            )}
            {Math.abs(trend)}%
          </span>
        ) : (
          <span className="metric-trend neutral">
            <i />
            Live
          </span>
        )}
        <span>{trendLabel || footnote}</span>
      </div>
    </div>
  );
}

function CrowdIllustration({ people }) {
  const figureCount = Math.min(14, Math.ceil(people / 70));

  return (
    <svg
      className="simulated-crowd-art"
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      {Array.from({ length: figureCount }, (_, index) => {
        const x = 35 + ((index * 47) % 250);
        const y = 154 - (index % 3) * 9;
        const scale = 0.72 + ((index * 13) % 4) * 0.08;

        return (
          <g
            key={index}
            transform={`translate(${x} ${y}) scale(${scale})`}
            className="simulated-person"
          >
            <circle cy="-34" r="7" />
            <path d="M-10-24 Q0-31 10-24 L14 0 H-14 Z" />
            <path d="M-9-2 L-12 15 M9-2 L12 15" />
          </g>
        );
      })}
    </svg>
  );
}

function Monitoring({
  selectedCamera,
  setSelectedCamera,
  cameraLayout,
  setCameraLayout,
  scenario,
}) {
  const selected =
    cameras.find((camera) => camera.id === selectedCamera) || cameras[0];
  const onlineCameraCount = cameras.filter((camera) => camera.online).length;
  return (
    <>
      <PageHeading
        eyebrow={`CAMERA NETWORK · ${onlineCameraCount} ONLINE`}
        title="Live monitoring"
        description="Illustrative camera tiles for interface demonstration. No CCTV feeds are connected."
        actions={
          <>
            <button
              className={`view-toggle ${cameraLayout === "grid" ? "selected" : ""}`}
              onClick={() => setCameraLayout("grid")}
              title="Grid layout"
            >
              <LayoutDashboard size={16} />
            </button>
            <button
              className={`view-toggle ${cameraLayout === "list" ? "selected" : ""}`}
              onClick={() => setCameraLayout("list")}
              title="List layout"
            >
              <Menu size={16} />
            </button>
          </>
        }
      />
      <div className="monitoring-banner">
        <div className="banner-icon">
          <Eye size={16} />
        </div>
        <div>
          <strong>SIMULATED FEEDS</strong>
          <span>
            Static event and empty-venue photos illustrate demo activity only;
            they are not live camera feeds or surveillance.
          </span>
        </div>
        <span className="feed-time">
          <span className="live-dot" />
          DEMO
        </span>
      </div>
      <div className="monitoring-layout">
        <div
          className={`camera-grid ${cameraLayout === "list" ? "camera-list" : ""}`}
        >
          {cameras.map((camera, index) => {
            const simulatedPeople = Math.round(
              (camera.people * scenario.people) / 1264,
            );
            const crowdDetected = camera.online && simulatedPeople > 0;

            return (
              <button
                key={camera.id}
                className={`camera-tile ${selectedCamera === camera.id ? "camera-selected" : ""} ${!camera.online ? "camera-offline" : ""}`}
                onClick={() => setSelectedCamera(camera.id)}
              >
                  <div className={`camera-art camera-art-${index + 1}`}>
                    <div className="feed-grid-lines" />
                    <div className="feed-schematic">
                      <span className="schematic-building" />
                      <span className="schematic-path" />
                    </div>
                    {camera.online && (
                      <CrowdIllustration people={simulatedPeople} />
                    )}
                    {camera.imageUrl &&
                      (!camera.online ||
                        crowdDetected ||
                        camera.emptyScene) && (
                        <img
                          className="camera-feed-image"
                          src={camera.imageUrl}
                          alt=""
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    <span className="feed-overlay-label">SIMULATED FEED</span>
                    <span className="feed-corner top-left" />
                    <span className="feed-corner top-right" />
                    <span className="feed-corner bottom-left" />
                    <span className="feed-corner bottom-right" />
                    <div className="feed-status">
                      {crowdDetected ? (
                        <>
                          <span className="live-dot" />
                          CROWD DETECTED · DEMO
                        </>
                      ) : camera.online || camera.imageUrl ? (
                        <>
                          <span className="live-dot" />
                          {camera.online
                            ? "NO CROWD · DEMO"
                            : "NO CROWD · SAMPLE"}
                        </>
                      ) : (
                        <>
                          <WifiOff size={12} />
                          SIGNAL LOST
                        </>
                      )}
                    </div>
                    {crowdDetected && (
                      <span className="feed-person-count">
                        <Users size={12} />
                        {simulatedPeople}
                      </span>
                    )}
                </div>
                  <div className="camera-meta">
                    <div>
                      <b>{camera.id}</b>
                      <span>{camera.location}</span>
                    </div>
                    <span
                      className={
                        camera.online ? "camera-online" : "camera-status-offline"
                      }
                    >
                      {camera.online ? (
                        <>
                          <Wifi size={13} />
                          Online
                        </>
                      ) : (
                        <>
                          <WifiOff size={13} />
                          Offline
                        </>
                      )}
                    </span>
                  </div>
              </button>
            );
          })}
        </div>
        <aside className="panel selected-camera-panel">
          <div className="panel-heading">
            <div>
              <h2>Camera details</h2>
              <p>Selected source</p>
            </div>
            <MoreHorizontal size={17} />
          </div>
          <div className="selected-camera-id">
            <div className="selected-camera-icon">
              <Camera size={19} />
            </div>
            <div>
              <strong>{selected.id}</strong>
              <span>{selected.location}</span>
            </div>
          </div>
          <div className="detail-list">
            <div>
              <span>Connection</span>
              <b
                className={selected.online ? "detail-online" : "detail-offline"}
              >
                <i />
                {selected.online ? "Online" : "Offline"}
              </b>
            </div>
            <div>
              <span>Estimated people</span>
              <b>
                {selected.online
                  ? Math.round((selected.people * scenario.people) / 1264)
                  : "—"}
              </b>
            </div>
            <div>
              <span>Feed source</span>
              <b>Illustrative</b>
            </div>
            <div>
              <span>Last frame</span>
              <b>{selected.online ? "Now" : "Unavailable"}</b>
            </div>
          </div>
          <div className="camera-note">
            <CircleAlert size={14} />
            Select a camera tile to inspect its demo status.
          </div>
          <button
            className="secondary-button full-width"
            onClick={() =>
              setSelectedCamera(
                cameras.find((camera) => camera.online)?.id || cameras[0].id,
              )
            }
          >
            <CrosshairFallback /> Focus first online camera
          </button>
        </aside>
      </div>
      <div className="disclaimer monitoring-disclaimer">
        <Shield size={13} /> No live feeds or camera controls are connected in
        this demo.
      </div>
    </>
  );
}

function CrosshairFallback() {
  return <Eye size={15} />;
}

const heatZones = [
  { name: "North Entry", level: 0, x: "15%", y: "15%", zone: "entry" },
  { name: "East Concourse", level: 1, x: "72%", y: "25%", zone: "east" },
  { name: "Central Junction", level: 2, x: "48%", y: "48%", zone: "center" },
  { name: "Main Stage", level: 3, x: "47%", y: "75%", zone: "stage" },
  { name: "South Exit", level: 0, x: "78%", y: "83%", zone: "exit" },
  { name: "West Walkway", level: 1, x: "15%", y: "64%", zone: "west" },
];

function Intelligence({ scenarioKey, hotspot, setHotspot }) {
  const intensity = { low: 0, moderate: 1, high: 2, critical: 3 }[scenarioKey];
  const hot = heatZones.find((zone) => zone.name === hotspot) || heatZones[2];
  return (
    <>
      <PageHeading
        eyebrow="SPATIAL AWARENESS · NORTHSTAR ARENA"
        title="Crowd intelligence"
        description="Illustrative venue plan with scenario-responsive density zones and camera positions."
      />
      <div className="intelligence-layout">
        <Panel
          title="Venue density map"
          subtitle="Select a zone to inspect its current simulated reading"
          className="floorplan-panel"
        >
          <div className={`floorplan floorplan-${scenarioKey}`}>
            <div className="plan-grid" />
            <div className="venue-outline">
              <div className="plan-stage">
                <span>MAIN STAGE</span>
                <div className="stage-bars">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="plan-bowl">
                <span className="bowl-label">GENERAL ADMISSION</span>
                <span className="bowl-inner" />
                <span className="bowl-core" />
              </div>
              <div className="plan-concourse">
                <span className="concourse-label">EAST CONCOURSE</span>
                <span className="concourse-path" />
              </div>
              <div className="plan-west">
                <span>WEST WALKWAY</span>
              </div>
              <div className="plan-entry entry-north">
                <DoorOpen size={12} />
                NORTH ENTRY
              </div>
              <div className="plan-entry entry-south">
                <DoorOpen size={12} />
                SOUTH EXIT
              </div>
              {heatZones.map((zone) => {
                const level = Math.min(3, zone.level + intensity);
                return (
                  <button
                    key={zone.name}
                    className={`heat-zone heat-level-${level} ${hotspot === zone.name ? "zone-selected" : ""}`}
                    style={{ left: zone.x, top: zone.y }}
                    onClick={() => setHotspot(zone.name)}
                    aria-label={`${zone.name}, ${["Low", "Moderate", "High", "Critical"][level]} simulated density`}
                  >
                    <span />
                    <small>{zone.name}</small>
                  </button>
                );
              })}
              <div className="flow-arrow flow-one">
                <ArrowRight size={19} />
              </div>
              <div className="flow-arrow flow-two">
                <ArrowRight size={19} />
              </div>
              <div className="flow-arrow flow-three">
                <ArrowRight size={19} />
              </div>
              {cameras.slice(0, 5).map((camera) => (
                <div
                  key={camera.id}
                  className="plan-camera"
                  style={{ left: camera.x, top: camera.y }}
                  title={camera.id}
                >
                  <Camera size={11} />
                </div>
              ))}
            </div>
          </div>
          <div className="floorplan-footer">
            <span>
              <i className="map-camera-dot">
                <Camera size={10} />
              </i>{" "}
              Camera
            </span>
            <span>
              <i className="map-flow-dot">
                <ArrowRight size={11} />
              </i>{" "}
              Movement direction
            </span>
            <span>
              <i className="map-entry-dot" />
              Entry / exit
            </span>
          </div>
        </Panel>
        <div className="intelligence-side">
          <Panel title="Zone intelligence" subtitle="Selected location">
            <div className="selected-zone-name">
              <span
                className={`zone-icon heat-level-${Math.min(3, hot.level + intensity)}`}
              >
                <Map size={17} />
              </span>
              <div>
                <strong>{hot.name}</strong>
                <small>
                  Zone {String(heatZones.indexOf(hot) + 1).padStart(2, "0")} ·
                  Camera coverage active
                </small>
              </div>
            </div>
            <div className="zone-reading">
              <span>Simulated density</span>
              <b>
                {(1.2 + Math.min(3, hot.level + intensity) * 1.25).toFixed(1)}{" "}
                <small>ppl/m²</small>
              </b>
            </div>
            <div className="zone-reading">
              <span>Flow direction</span>
              <b className="flow-direction">
                <ArrowRight size={14} />
                {hot.name.includes("Entry")
                  ? "Entering"
                  : hot.name.includes("Exit")
                    ? "Exiting"
                    : "North-east"}
              </b>
            </div>
            <div className="zone-reading">
              <span>Movement status</span>
              <b
                className={`zone-status status-${Math.min(3, hot.level + intensity)}`}
              >
                {
                  ["Stable", "Building", "Congested", "Critical"][
                    Math.min(3, hot.level + intensity)
                  ]
                }
              </b>
            </div>
            <div className="zone-insight">
              <Sparkles size={14} />
              <p>
                {
                  [
                    "Flow is within the simulated baseline. Continue routine observation.",
                    "Density is trending upward in this zone. Watch adjacent entry flow.",
                    "Congestion conditions are elevated. Consider staging staff nearby.",
                    "High simulated strain. Escalate for operator review and verify safe routes.",
                  ][Math.min(3, hot.level + intensity)]
                }
              </p>
            </div>
          </Panel>
          <Panel
            title="Density legend"
            subtitle="Estimated people per square meter"
          >
            <div className="heat-legend">
              <div>
                <i className="heat-swatch heat-level-0" />
                <span>Low</span>
                <small>&lt; 2.0</small>
              </div>
              <div>
                <i className="heat-swatch heat-level-1" />
                <span>Moderate</span>
                <small>2.0 – 3.9</small>
              </div>
              <div>
                <i className="heat-swatch heat-level-2" />
                <span>High</span>
                <small>4.0 – 5.4</small>
              </div>
              <div>
                <i className="heat-swatch heat-level-3" />
                <span>Critical</span>
                <small>≥ 5.5</small>
              </div>
            </div>
          </Panel>
        </div>
      </div>
      <div className="disclaimer">
        <Shield size={13} /> Floor plan and density readings are illustrative
        demo data. Density alone is not a reliable crowd-crush prediction.
      </div>
    </>
  );
}

function RiskPrediction({ scenario, scenarioKey, assessment, changeScenario }) {
  const navigate = useNavigate();
  const densityData = useMemo(
    () => makeSeries(scenario.densitySeries),
    [scenario],
  );
  const speedData = useMemo(() => makeSeries(scenario.speedSeries), [scenario]);
  return (
    <>
      <PageHeading
        eyebrow="PREDICTIVE ANALYTICS · DEMO MODEL"
        title="Risk prediction"
        description="Explore how simulated signals change with crowd conditions."
        actions={
          <span className="model-chip">
            <Sparkles size={13} /> SIMULATION MODEL · NOT VALIDATED
          </span>
        }
      />
      <ScenarioStrip
        scenarioKey={scenarioKey}
        changeScenario={changeScenario}
      />
      <div className={`risk-summary risk-summary-${scenarioKey}`}>
        <div className="risk-orb">
          <ShieldAlert size={23} />
        </div>
        <div className="risk-summary-copy">
          <span>CALCULATED DEMO SCORE</span>
          <strong>{assessment.category}</strong>
          <small>
            {assessment.score}/100 · {scenario.subtitle}
          </small>
        </div>
        <div className="risk-summary-divider" />
        <div className="confidence-block">
          <span>SCENARIO CONFIDENCE · SIMULATED</span>
          <strong>
            {scenario.confidence}
            <small>%</small>
          </strong>
          <div className="confidence-bar">
            <i style={{ width: `${scenario.confidence}%` }} />
          </div>
        </div>
        <div className="risk-summary-badge">
          <AlertTriangle size={15} />
          SIMULATED SCORING RULE
        </div>
      </div>
      <div className="signal-grid">
        <SignalCard
          label="Crowd density"
          value={`${scenario.density.toFixed(1)} ppl/m²`}
          detail="People per area estimate"
          level={
            scenario.density >= 5
              ? "critical"
              : scenario.density >= 4
                ? "high"
                : scenario.density >= 2.5
                  ? "moderate"
                  : "low"
          }
          icon={Users}
        />
        <SignalCard
          label="Movement speed"
          value={`${scenario.speed.toFixed(2)} m/s`}
          detail="Aggregate directional velocity"
          level={
            scenario.speed < 0.3
              ? "critical"
              : scenario.speed < 0.6
                ? "high"
                : scenario.speed < 1
                  ? "moderate"
                  : "low"
          }
          icon={MoveRight}
        />
        <SignalCard
          label="Movement direction"
          value={scenario.direction}
          detail="Directional consistency check"
          level={
            scenarioKey === "high" || scenarioKey === "critical"
              ? "high"
              : "low"
          }
          icon={ArrowRight}
        />
        <SignalCard
          label="Unusual swaying"
          value={scenario.sway}
          detail="Illustrative variance indicator"
          level={
            scenarioKey === "critical"
              ? "critical"
              : scenarioKey === "high"
                ? "high"
                : scenarioKey === "moderate"
                  ? "moderate"
                  : "low"
          }
          icon={Activity}
        />
        <SignalCard
          label="Congestion level"
          value={scenario.congestion}
          detail="Multi-signal demo classification"
          level={scenarioKey}
          icon={Gauge}
        />
      </div>
      <Panel
        title="Why this scenario is scored this way"
        subtitle={`Demo score ${assessment.score}/100 · four equal-weight signals · not a validated model`}
        className="factor-panel"
      >
        <div className="factor-list">
          {assessment.factors.map((factor) => (
            <div className="factor-row" key={factor.key}>
              <div className="factor-row-heading">
                <span>{factor.label}</span>
                <b>{factor.reading}</b>
                <strong>{factor.points.toFixed(1)} / 25</strong>
              </div>
              <div className="factor-track">
                <i style={{ width: `${factor.points * 4}%` }} />
              </div>
              <small>{factor.explanation}</small>
            </div>
          ))}
        </div>
        <div className="cue-rule">
          <CircleAlert size={14} />
          <span>
            Demo cue rule: score ≥ 35/100 creates one alert per scenario;
            resolving the alert allows a new cue if that scenario is replayed.
          </span>
        </div>
      </Panel>
      <div className="dashboard-grid risk-chart-grid">
        <Panel
          title="Density signal"
          subtitle="Simulated trend · people per square meter"
        >
          <RiskSignalChart data={densityData} color="#40c7d7" unit="ppl/m²" />
        </Panel>
        <Panel
          title="Movement velocity"
          subtitle="Simulated trend · meters per second"
        >
          <RiskSignalChart data={speedData} color="#7b9cff" unit="m/s" />
        </Panel>
      </div>
      <Panel
        title="Recommended operator action"
        subtitle="Illustrative guidance only · follow venue emergency procedures"
      >
        <div className="recommendation-content">
          <div className={`recommendation-icon recommendation-${scenarioKey}`}>
            <Siren size={20} />
          </div>
          <div>
            <div className="recommendation-title">
              {scenarioKey === "low"
                ? "Maintain routine observation"
                : scenarioKey === "moderate"
                  ? "Prepare for local flow management"
                  : scenarioKey === "high"
                    ? "Coordinate a targeted response"
                    : "Escalate to incident leadership"}
            </div>
            <p>{scenario.action}</p>
          </div>
          <button
            className="secondary-button"
            onClick={() => navigate("/venue")}
          >
            Review venue plan <ArrowRight size={14} />
          </button>
        </div>
      </Panel>
      <div className="model-caveat">
        <AlertTriangle size={15} />
        <p>
          <strong>Model limitation:</strong> Risk category and confidence are
          simulated for demonstration and have not been validated against
          operational data. Crowd safety decisions must never rely on density
          alone; trained personnel, context, movement patterns, and verified
          venue procedures remain essential.
        </p>
      </div>
    </>
  );
}

function SignalCard({ label, value, detail, level, icon: Icon }) {
  return (
    <div className={`signal-card signal-${level}`}>
      <div className="signal-card-top">
        <Icon size={16} />
        <span className={`signal-level level-${level}`}>{level}</span>
      </div>
      <span className="signal-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function RiskSignalChart({ data, color, unit }) {
  return (
    <ResponsiveContainer width="100%" height={185}>
      <LineChart
        data={data}
        margin={{ top: 8, right: 5, bottom: 0, left: -18 }}
      >
        <CartesianGrid
          stroke="#273238"
          strokeDasharray="3 5"
          vertical={false}
        />
        <XAxis
          dataKey="time"
          tick={{ fill: "#77878d", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval={2}
        />
        <YAxis
          tick={{ fill: "#77878d", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value) => Number(value).toFixed(1)}
        />
        <Tooltip
          contentStyle={{
            background: "#182125",
            border: "1px solid #334249",
            borderRadius: 6,
            color: "#edf3f4",
            fontSize: 12,
          }}
          formatter={(value) => [
            `${Number(value).toFixed(2)} ${unit}`,
            "Reading",
          ]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function AlertCenter({ alerts, updateAlert }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const filtered = alerts.filter(
    (alert) =>
      (filter === "All" || alert.status === filter) &&
      `${alert.id} ${alert.location} ${alert.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="DISCREET OPERATOR NOTIFICATIONS"
        title="Silent alert center"
        description="Review, acknowledge, and resolve simulated safety alerts."
        actions={
          <span className="alert-count">
            <span className="live-dot" />
            {alerts.filter((alert) => alert.status === "Active").length} active
          </span>
        }
      />
      <div className="alert-toolbar">
        <div className="segmented-control">
          {["All", "Active", "Acknowledged", "Resolved"].map((status) => (
            <button
              key={status}
              className={filter === status ? "selected" : ""}
              onClick={() => setFilter(status)}
            >
              {status}
              <span>
                {status === "All"
                  ? alerts.length
                  : alerts.filter((alert) => alert.status === status).length}
              </span>
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search alerts"
          />
          <kbd>/</kbd>
        </label>
      </div>
      <div className="alert-table-wrap">
        <table className="data-table alert-table">
          <thead>
            <tr>
              <th>Alert</th>
              <th>Severity</th>
              <th>Location</th>
              <th>Time</th>
              <th>Description & recommended action</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((alert) => (
              <tr key={alert.id}>
                <td className="mono-cell">{alert.id}</td>
                <td>
                  <RiskPill level={alert.severity.toUpperCase()} />
                </td>
                <td>
                  <b>{alert.location}</b>
                </td>
                <td className="mono-cell muted-cell">{alert.time}</td>
                <td>
                  <div className="table-description">
                    <b>{alert.description}</b>
                    <small>{alert.action}</small>
                    {alert.riskScore !== undefined && (
                      <small>
                        Demo score {alert.riskScore}/100 · Signals:{" "}
                        {alert.trigger.join(", ")}
                      </small>
                    )}
                  </div>
                </td>
                <td>
                  <span
                    className={`alert-status alert-status-${alert.status.toLowerCase()}`}
                  >
                    <i />
                    {alert.status}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    {alert.status === "Active" && (
                      <button
                        className="table-action"
                        onClick={() => updateAlert(alert.id, "Acknowledged")}
                        title="Acknowledge alert"
                      >
                        <Check size={15} />
                        <span>Acknowledge</span>
                      </button>
                    )}
                    {alert.status !== "Resolved" && (
                      <button
                        className="table-action resolve-action"
                        onClick={() => updateAlert(alert.id, "Resolved")}
                        title="Resolve alert"
                      >
                        <CheckCheck size={15} />
                        <span>Resolve</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <EmptyState text="No alerts match this view" />
        )}
      </div>
      <div className="disclaimer">
        <Bell size={13} /> Alerts are visual-only demo notifications. No audible
        alarms or external dispatch are connected.
      </div>
    </>
  );
}

function Venue({ scenario }) {
  const [reviewed, setReviewed] = useState([]);
  const recommendations = [
    {
      title: "Stage staff at East Concourse",
      detail: "Position two trained stewards near the concourse approach.",
      location: "East Concourse",
      icon: Users,
    },
    {
      title: "Prepare west walkway as alternate route",
      detail: "Confirm the route is clear and signage is visible before use.",
      location: "West Walkway",
      icon: RouteIcon,
    },
    {
      title: "Verify south exit availability",
      detail: "Confirm exit status with the venue operations team.",
      location: "South Exit",
      icon: DoorOpen,
    },
  ];
  function toggleReview(title) {
    setReviewed((current) =>
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title],
    );
  }
  return (
    <>
      <PageHeading
        eyebrow="SITE OPERATIONS · NORTHSTAR ARENA"
        title="Venue management"
        description="Venue readiness, access points, and illustrative response guidance."
        actions={
          <span className="venue-live-tag">
            <span className="live-dot" />
            EVENT IN PROGRESS
          </span>
        }
      />
      <div className="venue-hero">
        <div className="venue-monogram">NA</div>
        <div className="venue-hero-copy">
          <span>VENUE PROFILE</span>
          <h2>Northstar Arena</h2>
          <p>Indoor event venue · Seattle, WA · Configuration v2.4</p>
        </div>
        <div className="venue-hero-status">
          <span className="status-ok">
            <i />
            Operations active
          </span>
          <small>Event capacity · 6,200</small>
        </div>
      </div>
      <div className="metric-grid venue-metrics">
        <MetricCard
          label="Entrances"
          value="4"
          icon={DoorOpen}
          trend={0}
          trendLabel="all monitored"
          tone="cyan"
        />
        <MetricCard
          label="Exits"
          value="4"
          icon={ArrowRight}
          trend={0}
          trendLabel="all verified"
          tone="green"
        />
        <MetricCard
          label="Camera network"
          value="5"
          unit=" / 6"
          icon={Camera}
          trend={0}
          trendLabel="1 requires attention"
          tone="amber"
        />
        <MetricCard
          label="Estimated attendance"
          value={scenario.people.toLocaleString()}
          unit=" / 6,200"
          icon={Users}
          trend={3.2}
          trendLabel="simulated occupancy"
          tone="blue"
        />
      </div>
      <div className="venue-grid">
        <Panel
          title="Access point status"
          subtitle="Illustrative gate and route status"
          className="access-panel"
        >
          <div className="access-list">
            {[
              {
                name: "North Entry A",
                type: "Entry · monitored",
                state: "Open",
              },
              {
                name: "North Entry B",
                type: "Entry · monitored",
                state: "Open",
              },
              {
                name: "East Gate",
                type: "Entry · metered recommendation",
                state: "Review",
              },
              { name: "West Gate", type: "Entry · monitored", state: "Open" },
              {
                name: "South Exit A",
                type: "Exit · monitored",
                state: "Clear",
              },
              {
                name: "South Exit B",
                type: "Exit · monitored",
                state: "Clear",
              },
            ].map((gate) => (
              <div className="access-row" key={gate.name}>
                <div className="access-gate-icon">
                  <DoorOpen size={15} />
                </div>
                <span>
                  <b>{gate.name}</b>
                  <small>{gate.type}</small>
                </span>
                <span className={`gate-state gate-${gate.state.toLowerCase()}`}>
                  <i />
                  {gate.state}
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title="Operational recommendations"
          subtitle="Illustrative only · not physical gate controls"
          className="recommendations-panel"
        >
          <div className="recommendation-list">
            {recommendations.map(({ title, detail, location, icon: Icon }) => (
              <div className="venue-recommendation" key={title}>
                <div className="recommendation-line-icon">
                  <Icon size={16} />
                </div>
                <div>
                  <b>{title}</b>
                  <small>
                    {location} · {detail}
                  </small>
                </div>
                <button
                  className={`review-button ${reviewed.includes(title) ? "reviewed" : ""}`}
                  onClick={() => toggleReview(title)}
                >
                  {reviewed.includes(title) ? (
                    <>
                      <Check size={14} /> Reviewed
                    </>
                  ) : (
                    "Mark reviewed"
                  )}
                </button>
              </div>
            ))}
          </div>
          <div className="venue-action-note">
            <AlertTriangle size={14} />
            No physical gate, access, or routing controls are connected.
          </div>
        </Panel>
      </div>
      <div className="disclaimer">
        <Shield size={13} /> Recommendations are illustrative. Verify every
        route and access point with venue staff before any operational action.
      </div>
    </>
  );
}

function RouteIcon() {
  return <MoveRight size={16} />;
}

function IncidentHistory({ notify }) {
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("All severities");
  const filtered = incidents.filter(
    (incident) =>
      (severity === "All severities" ||
        incident.severity === severity.toLowerCase()) &&
      `${incident.id} ${incident.location} ${incident.response} ${incident.time}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const reviewedCount = incidents.filter((incident) =>
    ["Resolved", "Closed", "Reviewed"].includes(incident.response),
  ).length;
  const reviewPercent = Math.round((reviewedCount / incidents.length) * 100);
  const openReviewCount = incidents.length - reviewedCount;
  return (
    <>
      <PageHeading
        eyebrow="REVIEW & AUDIT · DEMO RECORDS"
        title="Incident history"
        description="Searchable record of prior simulated alerts and response states."
        actions={
          <button
            className="secondary-button"
            onClick={() => downloadIncidents(filtered)}
          >
            <Download size={15} /> Export CSV
          </button>
        }
      />
      <div className="incident-summary">
        <div>
          <span>Total incidents</span>
          <b>{incidents.length}</b>
          <small>Visible demo sample</small>
        </div>
        <div>
          <span>Response reviewed</span>
          <b>{reviewPercent}%</b>
          <small>
            {reviewedCount} of {incidents.length} records
          </small>
        </div>
        <div>
          <span>Median acknowledgement</span>
          <b>00:42</b>
          <small>Illustrative response time</small>
        </div>
        <div>
          <span>Open review items</span>
          <b>{String(openReviewCount).padStart(2, "0")}</b>
          <small>Require operator follow-up</small>
        </div>
      </div>
      <div className="history-toolbar">
        <label className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ID, venue, or response"
          />
        </label>
        <label className="select-field">
          <Filter size={15} />
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
          >
            <option>All severities</option>
            <option>Low</option>
            <option>Moderate</option>
            <option>High</option>
            <option>Critical</option>
          </select>
          <ChevronDown size={14} />
        </label>
        <span className="record-count">
          Showing {filtered.length} of {incidents.length} demo records
        </span>
      </div>
      <div className="alert-table-wrap">
        <table className="data-table incident-table">
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Timestamp</th>
              <th>Severity</th>
              <th>Venue location</th>
              <th>Response status</th>
              <th>Record</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((incident) => (
              <tr key={incident.id}>
                <td className="mono-cell">{incident.id}</td>
                <td>{incident.time}</td>
                <td>
                  <RiskPill level={incident.severity.toUpperCase()} />
                </td>
                <td>
                  <b>{incident.location}</b>
                </td>
                <td>
                  <span
                    className={`response-state response-${incident.response.toLowerCase().replace(" ", "-")}`}
                  >
                    <i />
                    {incident.response}
                  </span>
                </td>
                <td>
                  <button
                    className="quiet-icon"
                    title="View incident details"
                    aria-label={`View ${incident.id} details`}
                    onClick={() =>
                      notify(
                        `${incident.id} · ${incident.time} · ${incident.location} · ${incident.response}`,
                      )
                    }
                  >
                    <Eye size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <EmptyState text="No incidents match the selected filters" />
        )}
      </div>
      <div className="disclaimer">
        <Shield size={13} /> History shown is a small illustrative sample.
        Export includes only the visible sample records.
      </div>
    </>
  );
}

function downloadIncidents(rows) {
  const columns = [
    "Incident ID",
    "Timestamp",
    "Severity",
    "Venue location",
    "Response status",
  ];
  const csv = [
    columns.join(","),
    ...rows.map((row) =>
      [row.id, row.time, row.severity, row.location, row.response]
        .map((value) => `"${value.replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const link = document.createElement("a");
  const downloadUrl = URL.createObjectURL(
    new Blob([csv], { type: "text/csv" }),
  );
  link.href = downloadUrl;
  link.download = "crowdguard-demo-incidents.csv";
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

function SettingsPage({
  notify,
  refreshSnapshot,
  preferences,
  setPreferences,
  theme,
  setTheme,
  resetDemo,
}) {
  function toggle(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }
  return (
    <>
      <PageHeading
        eyebrow="OPERATOR PREFERENCES"
        title="Settings"
        description="Manage local demo preferences and interface behavior."
      />
      <div className="settings-layout">
        <Panel
          title="Appearance"
          subtitle="Choose the command-center color theme"
        >
          <div className="theme-control" role="group" aria-label="Color theme">
            <button
              className={theme === "dark" ? "selected" : ""}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme("dark")}
            >
              <span className="theme-swatch theme-swatch-dark" />
              Dark
            </button>
            <button
              className={theme === "light" ? "selected" : ""}
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
            >
              <span className="theme-swatch theme-swatch-light" />
              Light
            </button>
          </div>
        </Panel>
        <Panel
          title="Display preferences"
          subtitle="Stored for this browser session"
        >
          <SettingRow
            title="Discreet notifications"
            detail="Show quiet in-app confirmation banners for operator actions."
            value={preferences.discreet}
            onChange={() => toggle("discreet")}
          />
          <SettingRow
            title="Live demo updates"
            detail="Update the command-center clock once per second."
            value={preferences.updates}
            onChange={() => toggle("updates")}
          />
          <SettingRow
            title="Compact data tables"
            detail="Reduce row spacing in alert and incident lists."
            value={preferences.compact}
            onChange={() => toggle("compact")}
          />
        </Panel>
        <Panel
          title="Demo environment"
          subtitle="Local simulated data · no backend connected"
        >
          <div className="settings-info-row">
            <div>
              <span>Environment</span>
              <b>
                <span className="demo-status-dot" /> DEMO MODE
              </b>
            </div>
            <div>
              <span>Data source</span>
              <b>Local static simulation</b>
            </div>
            <div>
              <span>Streaming</span>
              <b>Not connected</b>
            </div>
            <div>
              <span>Model validation</span>
              <b>Not validated</b>
            </div>
          </div>
          <div className="settings-actions">
            <button
              className="secondary-button"
              onClick={() => {
                refreshSnapshot();
                notify("Demo environment is ready");
              }}
            >
              <Activity size={15} /> Refresh demo
            </button>
            <button
              className="secondary-button"
              onClick={() => notify("No external services are connected")}
            >
              <WifiOff size={15} /> Check connections
            </button>
            <button className="secondary-button" onClick={resetDemo}>
              <RotateCcw size={15} /> Reset demo data
            </button>
          </div>
        </Panel>
        <Panel title="Operator profile" subtitle="Current local session">
          <div className="profile-settings">
            <div className="avatar avatar-large">{operatorInitials}</div>
            <div>
              <b>{operatorName}</b>
              <span>Safety operator · Northstar Arena</span>
            </div>
            <span className="profile-active">
              <i />
              Active session
            </span>
          </div>
        </Panel>
      </div>
      <div className="disclaimer">
        <Shield size={13} /> Preferences are temporary and reset when this demo
        is reloaded.
      </div>
    </>
  );
}

function SettingRow({ title, detail, value, onChange }) {
  return (
    <div className="setting-row">
      <div>
        <b>{title}</b>
        <small>{detail}</small>
      </div>
      <button
        className={`switch ${value ? "switch-on" : ""}`}
        role="switch"
        aria-checked={value}
        onClick={onChange}
      >
        <i />
      </button>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <CircleCheck size={17} />
      <span>{text}</span>
    </div>
  );
}

export default App;
