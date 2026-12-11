import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import { CircleCheck } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Sparkles } from "lucide-react";
import { chartTimes, scenarios } from "../data/demoData.js";

export function makeSeries(values) {
  return values.map((value, index) => ({ time: chartTimes[index], value }));
}

export function PageHeading({ eyebrow, title, description, actions }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="heading-actions">{actions}</div>}
    </div>
  );
}

export function Panel({ title, subtitle, action, className = "", children }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function RiskPill({ level }) {
  return (
    <span className={`risk-pill risk-${level.toLowerCase()}`}>
      <i />
      {level}
    </span>
  );
}

export function MetricCard({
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

export function TrendChart({ scenario, type = "density", compact = false }) {
  const isDensity = type === "density";
  const data = makeSeries(
    isDensity ? scenario.densitySeries : scenario.speedSeries,
  );
  const color = isDensity ? "#40c7d7" : "#7b9cff";
  return (
    <ResponsiveContainer width="100%" height={compact ? 180 : 230}>
      <AreaChart
        data={data}
        margin={{ top: 8, right: 4, bottom: 0, left: -18 }}
      >
        <defs>
          <linearGradient id={`fill-${type}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0.01} />
          </linearGradient>
        </defs>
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
          tickFormatter={(value) => Number(value).toFixed(isDensity ? 1 : 2)}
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
            `${Number(value).toFixed(2)} ${isDensity ? "ppl/m²" : "m/s"}`,
            isDensity ? "Density" : "Speed",
          ]}
          labelStyle={{ color: "#91a2a8" }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.2}
          fill={`url(#fill-${type})`}
          activeDot={{ r: 4, fill: color, stroke: "#162025", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ScenarioStrip({
  scenarioKey,
  changeScenario,
  compact = false,
}) {
  return (
    <section
      className={`scenario-strip ${compact ? "scenario-strip-compact" : ""}`}
    >
      <div className="scenario-strip-heading">
        <div>
          <span className="eyebrow">LIVE SCENARIO SIMULATOR</span>
          <strong>Set crowd conditions</strong>
        </div>
        <span className="demo-outline">
          <Sparkles size={12} /> DEMO INPUT
        </span>
      </div>
      <div className="scenario-options">
        {Object.keys(scenarios).map((key) => (
          <button
            key={key}
            className={`scenario-option ${scenarioKey === key ? "selected" : ""} scenario-option-${key}`}
            onClick={() => changeScenario(key)}
          >
            <span className="scenario-dot" />
            <span className="scenario-option-copy">
              <b>{scenarios[key].label}</b>
              <small>{scenarios[key].subtitle}</small>
            </span>
            {scenarioKey === key && (
              <Check size={15} className="scenario-check" />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}

export function AlertPreview({ alert, updateAlert }) {
  return (
    <div className="alert-preview">
      <span className={`severity-marker severity-${alert.severity}`} />
      <div className="alert-preview-copy">
        <div>
          <b>{alert.location}</b>
          <time>{alert.time}</time>
        </div>
        <p>{alert.description}</p>
      </div>
      <button
        className="quiet-icon"
        onClick={() => updateAlert(alert.id, "Acknowledged")}
        title="Acknowledge alert"
        aria-label={`Acknowledge ${alert.id}`}
      >
        <Check size={15} />
      </button>
    </div>
  );
}

export function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <CircleCheck size={17} />
      <span>{text}</span>
    </div>
  );
}
