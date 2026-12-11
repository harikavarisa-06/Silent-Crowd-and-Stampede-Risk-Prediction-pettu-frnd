import {
  Activity,
  ArrowRight,
  Bell,
  Camera,
  DoorOpen,
  Gauge,
  MoveRight,
  Shield,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { NavLink } from "react-router-dom";
import {
  AlertPreview,
  EmptyState,
  MetricCard,
  PageHeading,
  Panel,
  RiskPill,
  ScenarioStrip,
  TrendChart,
} from "../components/DashboardComponents.jsx";
import "./OverviewPage.css";

const riskColors = ["#41c993", "#e2bb57", "#f18b53", "#e76565"];
const riskNames = ["Low", "Moderate", "High", "Critical"];

export default function OverviewPage({
  scenario,
  scenarioKey,
  assessment,
  changeScenario,
  alerts,
  updateAlert,
  refreshSnapshot,
  lastUpdated,
}) {
  const distribution = riskNames.map((name, index) => ({
    name,
    value: scenario.riskDistribution[index],
    color: riskColors[index],
  }));
  const visibleAlerts = alerts
    .filter((alert) => alert.status !== "Resolved")
    .slice(0, 3);

  return (
    <div className="overview-page">
      <PageHeading
        eyebrow="COMMAND OVERVIEW · NORTHSTAR ARENA"
        title="Crowd safety overview"
        description="Operational awareness across monitored venue zones."
        actions={
          <>
            <span className="snapshot-label">
              <span className="live-dot" /> Snapshot ·{" "}
              {lastUpdated.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
            <button className="secondary-button" onClick={refreshSnapshot}>
              <Activity size={15} /> Refresh snapshot
            </button>
          </>
        }
      />

      <ScenarioStrip
        scenarioKey={scenarioKey}
        changeScenario={changeScenario}
        compact
      />

      <div className="metric-grid">
        <MetricCard
          label="People detected"
          value={scenario.people.toLocaleString()}
          icon={Users}
          trend={scenarioKey === "low" ? -2.4 : 8.6}
          trendLabel="vs. previous interval"
          tone="cyan"
        />
        <MetricCard
          label="Crowd density"
          value={scenario.density.toFixed(1)}
          unit=" ppl/m²"
          icon={Gauge}
          trend={scenarioKey === "low" ? -1.2 : 12.8}
          trendLabel="venue-wide estimate"
          tone="amber"
        />
        <MetricCard
          label="Avg. movement speed"
          value={scenario.speed.toFixed(2)}
          unit=" m/s"
          icon={MoveRight}
          trend={scenarioKey === "low" ? 1.8 : -8.2}
          trendLabel="directional flow estimate"
          tone="blue"
        />
        <MetricCard
          label="Active cameras"
          value="5"
          unit=" / 6"
          icon={Camera}
          trend={0}
          trendLabel="1 camera offline"
          tone="green"
        />
        <div className={`metric-card tone-risk risk-metric-${scenarioKey}`}>
          <div className="metric-top">
            <span>Current risk level</span>
            <div className="metric-icon">
              <ShieldAlert size={17} />
            </div>
          </div>
          <div className="risk-metric-main">
            <RiskPill level={assessment.category} />
          </div>
          <div className="metric-bottom">
            <span className="metric-trend neutral">
              <i />
              {scenario.confidence}%
            </span>
            <span>simulated confidence</span>
          </div>
        </div>
        <MetricCard
          label="Active alerts"
          value={String(
            alerts.filter((alert) => alert.status === "Active").length,
          ).padStart(2, "0")}
          icon={Bell}
          trend={0}
          trendLabel="operator review needed"
          tone="red"
        />
      </div>

      <div className="dashboard-grid dashboard-grid-main">
        <Panel
          title="Crowd density trend"
          subtitle="Estimated people per m² · last 60 minutes"
          action={
            <span className="chart-tag">
              <span className="legend-dot cyan" />
              People / m²
            </span>
          }
          className="chart-panel"
        >
          <TrendChart scenario={scenario} type="density" />
          <div className="chart-footnote">
            <span>
              <i className="legend-dot cyan" />
              Current <b>{scenario.density.toFixed(1)} ppl/m²</b>
            </span>
            <span>
              Threshold guide <b>4.0 ppl/m²</b>
            </span>
          </div>
        </Panel>
        <Panel
          title="Movement speed"
          subtitle="Aggregate directional movement · m/s"
          action={
            <span className="chart-tag">
              <span className="legend-dot blue" />
              Avg. velocity
            </span>
          }
          className="chart-panel"
        >
          <TrendChart scenario={scenario} type="speed" />
          <div className="chart-footnote">
            <span>
              <i className="legend-dot blue" />
              Current <b>{scenario.speed.toFixed(2)} m/s</b>
            </span>
            <span>Directional changes monitored</span>
          </div>
        </Panel>
      </div>

      <div className="dashboard-grid dashboard-grid-secondary">
        <Panel
          title="Risk distribution"
          subtitle="Current zone assessment"
          className="distribution-panel"
        >
          <div className="risk-chart-layout">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height={158}>
                <PieChart>
                  <Pie
                    data={distribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={49}
                    outerRadius={69}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {distribution.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#182125",
                      border: "1px solid #334249",
                      borderRadius: 6,
                      color: "#edf3f4",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <strong>{assessment.category}</strong>
                <small>overall</small>
              </div>
            </div>
            <div className="distribution-legend">
              {distribution.map((item) => (
                <div key={item.name}>
                  <span>
                    <i style={{ background: item.color }} />
                    {item.name}
                  </span>
                  <b>{item.value}%</b>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel
          title="Recent alert activity"
          subtitle="Operator review queue"
          action={
            <NavLink className="panel-link" to="/alerts">
              View all <ArrowRight size={13} />
            </NavLink>
          }
          className="alerts-preview-panel"
        >
          <div className="compact-alert-list">
            {visibleAlerts.length ? (
              visibleAlerts.map((alert) => (
                <AlertPreview
                  key={alert.id}
                  alert={alert}
                  updateAlert={updateAlert}
                />
              ))
            ) : (
              <EmptyState text="No active demo alerts" />
            )}
          </div>
        </Panel>

        <Panel
          title="Venue status"
          subtitle="Northstar Arena · event operations"
          action={
            <NavLink className="panel-link" to="/venue">
              Venue details <ArrowRight size={13} />
            </NavLink>
          }
          className="venue-preview-panel"
        >
          <div className="venue-status-row">
            <span className="venue-status-icon">
              <DoorOpen size={16} />
            </span>
            <span>
              <b>Entrances & exits</b>
              <small>8 points monitored</small>
            </span>
            <span className="status-ok">
              <i />
              Operational
            </span>
          </div>
          <div className="venue-status-row">
            <span className="venue-status-icon">
              <Camera size={16} />
            </span>
            <span>
              <b>Camera network</b>
              <small>5 online · 1 offline</small>
            </span>
            <span className="status-warn">
              <i />
              Attention
            </span>
          </div>
          <div className="venue-capacity">
            <div>
              <span>Estimated capacity</span>
              <b>
                {Math.round((scenario.people / 6200) * 100)}%{" "}
                <small>of 6,200</small>
              </b>
            </div>
            <div className="capacity-track">
              <i
                style={{
                  width: `${Math.min(96, (scenario.people / 6200) * 100)}%`,
                }}
              />
            </div>
          </div>
        </Panel>
      </div>
      <p className="disclaimer">
        <Shield size={13} /> DEMONSTRATION DATA ONLY · Density is one signal
        among many and is not, by itself, a reliable crowd-crush prediction.
      </p>
    </div>
  );
}
