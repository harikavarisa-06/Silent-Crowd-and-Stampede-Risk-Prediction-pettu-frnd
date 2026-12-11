export const scenarios = {
  low: {
    label: "LOW",
    subtitle: "Stable crowd",
    people: 842,
    density: 1.8,
    speed: 1.24,
    confidence: 96.2,
    congestion: "Clear",
    sway: "Normal",
    direction: "North-east",
    swayVariance: 0.05,
    directionConflict: 0.05,
    alert: null,
    action:
      "Continue routine observation. Keep all egress routes clear and staff at assigned posts.",
    color: "#41c993",
    densitySeries: [
      1.2, 1.3, 1.25, 1.4, 1.35, 1.5, 1.55, 1.48, 1.62, 1.66, 1.74, 1.8,
    ],
    speedSeries: [
      1.12, 1.15, 1.14, 1.16, 1.18, 1.17, 1.19, 1.21, 1.2, 1.22, 1.23, 1.24,
    ],
    riskDistribution: [68, 22, 8, 2],
  },
  moderate: {
    label: "MODERATE",
    subtitle: "Increasing congestion",
    people: 1264,
    density: 3.2,
    speed: 0.91,
    confidence: 88.4,
    congestion: "Building",
    sway: "Watch",
    direction: "East, converging",
    swayVariance: 0.3,
    directionConflict: 0.4,
    alert: {
      severity: "moderate",
      description:
        "Density rising near the east concourse. Monitor ingress flow.",
    },
    action:
      "Stage floor staff near East Concourse. Review directional signage and prepare to meter incoming flow.",
    color: "#e2bb57",
    densitySeries: [
      2.1, 2.2, 2.3, 2.4, 2.55, 2.7, 2.8, 2.95, 3, 3.08, 3.15, 3.2,
    ],
    speedSeries: [
      1.18, 1.16, 1.14, 1.11, 1.08, 1.05, 1.03, 1, 0.98, 0.95, 0.93, 0.91,
    ],
    riskDistribution: [24, 46, 22, 8],
  },
  high: {
    label: "HIGH",
    subtitle: "Abnormal movement",
    people: 1786,
    density: 4.7,
    speed: 0.48,
    confidence: 82.1,
    congestion: "Severe",
    sway: "Elevated",
    direction: "Conflicting vectors",
    swayVariance: 0.65,
    directionConflict: 0.85,
    alert: {
      severity: "high",
      description:
        "Abnormal lateral movement detected at the central junction.",
    },
    action:
      "Dispatch trained response staff to the central junction. Pause nearby inflow and communicate calmly with venue teams.",
    color: "#f18b53",
    densitySeries: [3.1, 3.2, 3.4, 3.5, 3.7, 3.9, 4, 4.2, 4.3, 4.5, 4.6, 4.7],
    speedSeries: [
      1.1, 1.02, 0.96, 0.89, 0.83, 0.76, 0.7, 0.64, 0.59, 0.55, 0.51, 0.48,
    ],
    riskDistribution: [12, 28, 44, 16],
  },
  critical: {
    label: "CRITICAL",
    subtitle: "Dangerous simulated conditions",
    people: 2310,
    density: 6.1,
    speed: 0.22,
    confidence: 78.6,
    congestion: "Critical",
    sway: "High variance",
    direction: "Unstable / opposing",
    swayVariance: 0.95,
    directionConflict: 1,
    alert: {
      severity: "critical",
      description:
        "Critical simulated instability at the main stage approach. Immediate operator review required.",
    },
    action:
      "Escalate to the venue incident lead. Coordinate a controlled pause in new arrivals and use trained staff to guide people toward verified clear routes.",
    color: "#e76565",
    densitySeries: [3.5, 3.7, 3.9, 4.1, 4.4, 4.7, 5, 5.3, 5.5, 5.8, 6, 6.1],
    speedSeries: [
      1.05, 0.96, 0.88, 0.79, 0.7, 0.61, 0.53, 0.45, 0.38, 0.32, 0.27, 0.22,
    ],
    riskDistribution: [5, 15, 30, 50],
  },
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function assessScenario(scenario) {
  const factors = [
    {
      key: "density",
      label: "Density",
      reading: `${scenario.density.toFixed(1)} ppl/m²`,
      points: clamp(scenario.density / 6.5) * 25,
      explanation: "Relative occupancy signal; capped at 25 of 100 points.",
    },
    {
      key: "movement",
      label: "Movement slowdown",
      reading: `${scenario.speed.toFixed(2)} m/s`,
      points: clamp((1.35 - scenario.speed) / 1.35) * 25,
      explanation:
        "Slower movement contributes more concern; capped at 25 points.",
    },
    {
      key: "sway",
      label: "Sway variance",
      reading: `${Math.round(scenario.swayVariance * 100)}% demo variance`,
      points: clamp(scenario.swayVariance) * 25,
      explanation: "Scenario-provided movement variance; capped at 25 points.",
    },
    {
      key: "direction",
      label: "Direction conflict",
      reading: scenario.direction,
      points: clamp(scenario.directionConflict) * 25,
      explanation:
        "Scenario-provided directional disagreement; capped at 25 points.",
    },
  ].map((factor) => ({
    ...factor,
    points: Math.round(factor.points * 10) / 10,
  }));
  const score = Math.round(
    factors.reduce((total, factor) => total + factor.points, 0),
  );
  const category =
    score < 25
      ? "LOW"
      : score < 50
        ? "MODERATE"
        : score < 75
          ? "HIGH"
          : "CRITICAL";
  return { score, category, confidence: scenario.confidence, factors };
}

export const cameras = [
  {
    id: "CAM-01",
    location: "North Entry",
    people: 214,
    online: true,
    imageUrl:
      "https://images.pexels.com/photos/167491/pexels-photo-167491.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "17%",
    y: "22%",
  },
  {
    id: "CAM-02",
    location: "East Concourse",
    people: 386,
    online: true,
    imageUrl:
      "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "79%",
    y: "31%",
  },
  {
    id: "CAM-03",
    location: "Central Junction",
    people: 428,
    online: true,
    imageUrl:
      "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "49%",
    y: "48%",
  },
  {
    id: "CAM-04",
    location: "Main Stage",
    people: 618,
    online: true,
    imageUrl:
      "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "51%",
    y: "79%",
  },
  {
    id: "CAM-05",
    location: "South Exit",
    people: 0,
    online: true,
    emptyScene: true,
    imageUrl:
      "https://images.pexels.com/photos/27348416/pexels-photo-27348416.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "83%",
    y: "82%",
  },
  {
    id: "CAM-06",
    location: "West Walkway",
    people: 198,
    online: true,
    imageUrl:
      "https://images.pexels.com/photos/2747449/pexels-photo-2747449.jpeg?auto=compress&cs=tinysrgb&w=900",
    x: "17%",
    y: "67%",
  },
];

export const initialAlerts = [
  {
    id: "ALT-2481",
    severity: "high",
    location: "Central Junction",
    time: "14:32:18",
    description: "Lateral movement variance exceeded the demo threshold.",
    action: "Verify with floor staff; monitor adjacent camera zones.",
    status: "Active",
    dedupeKey: "scenario:high",
    riskScore: 72,
    trigger: ["Movement slowdown", "Sway variance", "Direction conflict"],
  },
  {
    id: "ALT-2479",
    severity: "moderate",
    location: "East Concourse",
    time: "14:28:42",
    description: "Density increasing around the east approach.",
    action: "Stage staff and review incoming flow.",
    status: "Active",
    dedupeKey: "scenario:moderate",
    riskScore: 38,
    trigger: ["Movement slowdown"],
  },
  {
    id: "ALT-2475",
    severity: "low",
    location: "North Entry",
    time: "14:21:06",
    description: "Routine entry volume is trending upward.",
    action: "Continue routine observation.",
    status: "Acknowledged",
  },
];

export const incidents = [
  {
    id: "INC-0912",
    time: "Today, 14:32",
    severity: "high",
    location: "Central Junction",
    response: "Staff dispatched",
  },
  {
    id: "INC-0911",
    time: "Today, 13:48",
    severity: "moderate",
    location: "East Concourse",
    response: "Resolved",
  },
  {
    id: "INC-0910",
    time: "Today, 12:16",
    severity: "low",
    location: "North Entry",
    response: "Closed",
  },
  {
    id: "INC-0909",
    time: "Yesterday, 21:04",
    severity: "moderate",
    location: "South Exit",
    response: "Resolved",
  },
  {
    id: "INC-0908",
    time: "Yesterday, 19:37",
    severity: "high",
    location: "Main Stage",
    response: "Reviewed",
  },
];

export const chartTimes = [
  "13:35",
  "13:40",
  "13:45",
  "13:50",
  "13:55",
  "14:00",
  "14:05",
  "14:10",
  "14:15",
  "14:20",
  "14:25",
  "14:30",
];
