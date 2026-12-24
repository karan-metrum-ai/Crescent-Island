/* Copyright (c) 2026 Metrum AI. All rights reserved. */
/**
 * Everything the site says, taken from the "Self-healing 5G core on R9810" deck of 21 Dec 2026.
 * Numbers are either measured (21 Dec 2026, one site, 60% GPU-memory cap) or marked as design.
 */
export type Evidence = 'measured' | 'partly' | 'design'

/** The parts of a mobile network drawn on the core map. */
export type NodeId = 'phones' | 'tower' | 'amf' | 'ausf' | 'udm' | 'smf' | 'upf' | 'internet'

export interface NetworkPart {
  name: string
  telecom: string
  like: string
  does: string
}

export const NETWORK: Record<NodeId, NetworkPart> = {
  phones: { name: 'Phones', telecom: 'UE', like: 'A client device', does: 'Simulated phones that sign in, open a session and send traffic. The first run used three.' },
  tower: { name: 'Tower', telecom: 'gNB', like: 'An edge gateway', does: 'Carries radio traffic in from phones. Sends sign-ins one way and user data the other.' },
  amf: { name: 'Front door', telecom: 'AMF', like: 'An API gateway', does: 'Receives every sign-in and keeps track of who is connected.' },
  ausf: { name: 'Identity check', telecom: 'AUSF', like: 'An identity provider', does: 'Decides whether a phone is who it says it is.' },
  udm: { name: 'User records', telecom: 'UDM', like: 'A user database', does: 'Holds each user’s sign-in keys, read from MongoDB.' },
  smf: { name: 'Session manager', telecom: 'SMF', like: 'A connection manager', does: 'Hands out IP addresses and sets up the path for user data.' },
  upf: { name: 'Data router', telecom: 'UPF', like: 'A router', does: 'All user traffic passes through here on its way to the internet.' },
  internet: { name: 'Internet', telecom: 'DN', like: 'The outside world', does: 'Where the traffic is going.' },
}

export const HARDWARE = {
  xeon: { name: 'Intel Xeon 7', short: 'Xeon 7' },
  gpu: { name: 'Intel Crescent Island', short: 'Crescent Island' },
} as const
export type Chip = keyof typeof HARDWARE

export interface Check {
  agent: string
  finds: string
}
export interface Step {
  title: string
  agent: string
  text: string
  chips: Chip[]
  /** How the map looks during this step. */
  state: 'fault' | 'checking' | 'fixing' | 'good'
  checks?: Check[]
}
export interface Scenario {
  id: string
  title: string
  people: string
  cause: string
  fault: NodeId[]
  evidence: Evidence
  status: string
  steps: Step[]
}

interface Story {
  breaks: string
  spots: string
  packet: string
  capacity: string
  knowledge: string
  fixer: string
  fix: string
  verify: string
}

const stepsOf = (s: Story): Step[] => [
  { title: 'The site breaks', agent: 'One of the sites', text: s.breaks, chips: ['xeon'], state: 'fault' },
  { title: 'Spot it', agent: 'NOC Analyst', text: s.spots, chips: ['xeon', 'gpu'], state: 'fault' },
  {
    title: 'Check three things',
    agent: 'Operations Manager',
    text: 'Three agents take a look. They only read, so nothing can get worse.',
    chips: ['xeon', 'gpu'],
    state: 'checking',
    checks: [
      { agent: 'Packet Core', finds: s.packet },
      { agent: 'Capacity Planning', finds: s.capacity },
      { agent: 'Knowledge', finds: s.knowledge },
    ],
  },
  { title: 'Make one fix', agent: s.fixer, text: s.fix, chips: ['gpu', 'xeon'], state: 'fixing' },
  { title: 'Prove it worked', agent: 'NOC Analyst', text: s.verify, chips: ['xeon', 'gpu'], state: 'good' },
  { title: 'Write it down', agent: 'Reporting', text: 'A report and a ServiceNow ticket are filed. The case is saved, so the next one starts with an answer.', chips: ['gpu', 'xeon'], state: 'good' },
]

export const SCENARIOS: Scenario[] = [
  {
    id: 'sign-in',
    title: 'One phone can’t sign in',
    people: 'One customer has no service.',
    cause: 'Their sign-in keys were corrupted in the user records.',
    fault: ['udm'],
    evidence: 'partly',
    status: 'The diagnosis ran on 21 December 2026, with agents working one at a time. It named the user and all three bad fields. Checking in parallel is the design.',
    steps: stepsOf({
      breaks: 'One user’s sign-in keys are corrupted. Their phone tries to join the network and is refused.',
      spots: 'Sign-in failures rise at the front door. The logs point to a single subscriber.',
      packet: 'Reads the user’s record and compares its keys',
      capacity: 'Confirms the sign-in services are healthy',
      knowledge: 'Looks up 5G sign-in rules and past cases',
      fixer: 'Packet Core',
      fix: 'Puts the last known-good keys back and asks the phone to register again.',
      verify: 'The phone signs in again.',
    }),
  },
  {
    id: 'router',
    title: 'Everyone’s data slows down',
    people: 'Every user on the site feels it.',
    cause: 'The data router has run out of CPU.',
    fault: ['upf'],
    evidence: 'partly',
    status: 'The diagnosis ran on 21 December 2026 but ended “not resolved”, because the tool that scales the router is not built yet.',
    steps: stepsOf({
      breaks: 'Real traffic pushes the data router past about 80% of the CPU it was given.',
      spots: 'Router CPU, packet rate and latency move away from normal together.',
      packet: 'Reads sessions on the session manager and router',
      capacity: 'Reads CPU use and the number of copies running',
      knowledge: 'Looks up past router incidents',
      fixer: 'Capacity Planning',
      fix: 'Scales the data router from one copy to four.',
      verify: 'CPU and latency are back to normal.',
    }),
  },
  {
    id: 'storm',
    title: 'Thousands sign in at once',
    people: 'Whole sites stay offline after an outage.',
    cause: 'Every phone comes back at the same moment.',
    fault: ['amf', 'ausf', 'udm'],
    evidence: 'design',
    status: 'This scenario is designed but not built. The fix still has to be validated.',
    steps: stepsOf({
      breaks: 'Towers restart on several sites. Thousands of phones try to sign in together.',
      spots: 'Registrations and failures climb, and the identity services run hot.',
      packet: 'Reads why registrations are being rejected',
      capacity: 'Reads CPU on the three sign-in services',
      knowledge: 'Looks up how 5G handles congestion',
      fixer: 'Capacity Planning',
      fix: 'Raises the limits and staggers the sign-ins.',
      verify: 'Sign-ins are back on every site.',
    }),
  },
  {
    id: 'slice',
    title: 'One service tier disappears',
    people: 'Users on that tier lose service.',
    cause: 'A configuration change removed their network slice.',
    fault: ['amf'],
    evidence: 'design',
    status: 'This is a stretch scenario. It is designed but not built.',
    steps: stepsOf({
      breaks: 'Someone removes a network slice from the front door’s configuration.',
      spots: 'Sessions fail on one slice while the others stay healthy.',
      packet: 'Compares the configured slices with what users need',
      capacity: 'Rules out load as the cause',
      knowledge: 'Finds the change in the log and the 3GPP rule',
      fixer: 'Packet Core',
      fix: 'Restores the slice list.',
      verify: 'All three slices carry traffic.',
    }),
  },
]

export const EVIDENCE: Record<Evidence, string> = {
  measured: 'Measured 21 December 2026',
  partly: 'Diagnosis tested, full repair is the design',
  design: 'Design, not built yet',
}

export const TODAY = [
  { value: '2–3%', label: 'of 192 Xeon 7 cores were busy', next: 'Run many sites on the same processor' },
  { value: '4.6%', label: 'of the GPU’s 2.2M-token cache was used at its peak', next: 'Send every site’s questions to one card' },
  { value: '125 W', label: 'was the card’s peak draw, out of 350 W', next: 'Keep it working on a steady batch' },
  { value: '5.1 min', label: 'to diagnose one sign-in failure, one agent at a time', next: 'Run the checks side by side' },
]

export interface Agent {
  name: string
  role: string
  gives: string
  /** `planned` marks a tool the 21 December run needed and did not have. */
  tools: { id: string; fixes?: boolean; planned?: boolean }[]
}
export const AGENTS: Agent[] = [
  { name: 'NOC Analyst', role: 'One per site. Watches logs, metrics and connected phones.', gives: 'What kind of incident, which site, which symptoms', tools: [{ id: 'get_logs_noc' }, { id: 'get_container_metrics_noc' }, { id: 'get_ue_inventory' }] },
  { name: 'Operations Manager', role: 'Runs the incident. Starts the checks and decides on the fix.', gives: 'The decision, and who applies it', tools: [{ id: 'task' }, { id: 'save_analysis' }] },
  { name: 'Packet Core', role: 'Knows the 5G core: users, sessions and configuration.', gives: 'The root cause', tools: [{ id: 'pc_db_query' }, { id: 'get_affected_subscribers' }, { id: 'nf_get_state' }, { id: 'nf_get_config' }, { id: 'amf_update_slices', fixes: true }] },
  { name: 'Capacity Planning', role: 'Knows load: CPU, limits and copies.', gives: 'A load finding and a scaling plan', tools: [{ id: 'container_get_metadata' }, { id: 'get_container_metrics_noc' }, { id: 'scale_NF_pod', fixes: true, planned: true }, { id: 'container_patch_resources', fixes: true }] },
  { name: 'Knowledge', role: 'Searches the standards, runbooks and past incidents.', gives: 'The best matches, with sources', tools: [{ id: 'rag_search' }] },
  { name: 'Reporting', role: 'Writes up what happened.', gives: 'A report and a ServiceNow ticket', tools: [{ id: 'generate_incident_report_from_correlation_id' }, { id: 'report_generate_markdown' }, { id: 'servicenow_create_ticket' }] },
]

export const LAYERS = [
  { name: 'Dashboard', parts: 'Issues per site, live agent trace, cores and GPU in use', chip: 'xeon' },
  { name: 'Operations API', parts: 'FastAPI: incidents, flows and reports', chip: 'xeon' },
  { name: 'Agents', parts: 'Deep Agents with MCP tools and agent-to-agent hand-offs', chip: 'xeon' },
  { name: 'Network', parts: 'Open5GS 2.8 per site, gNBSim for phones and towers', chip: 'xeon' },
  { name: 'Signals', parts: 'Vector, GreptimeDB, Prometheus and xpumd', chip: 'xeon' },
  { name: 'Knowledge', parts: 'OpenVINO embeddings on Intel AMX, stored in PgVector', chip: 'xeon' },
  { name: 'Reasoning', parts: 'Qwen4-35B-A3B-FP8, served by vLLM XPU', chip: 'gpu' },
] as const

export const LOOP = [
  { title: 'Break one thing', text: 'A fault injector changes one part of one site and logs exactly what it did.' },
  { title: 'Collect the signals', text: 'Logs, metrics and the list of connected phones are gathered from every function.' },
  { title: 'Reason about them', text: 'Agents ask the model on Crescent Island and look up past cases on Xeon 7.' },
  { title: 'Send the fix back', text: 'One change goes to the site. The same signals show whether it worked.' },
]

/**
 * From slides that are hidden in the deck, apart from the 142 tokens a second, which is also on a visible one.
 * CoreBudget and the throughput chart on the How it works tab use it, and ManySites uses the first and last rates.
 */
export const HIDDEN_SLIDES = {
  coreBudget: [
    { cores: 59, use: '5G sites and their databases' },
    { cores: 47, use: 'Knowledge search on Intel AMX' },
    { cores: 24, use: 'Logs and metrics' },
    { cores: 21, use: 'Simulated phones and towers' },
    { cores: 16, use: 'Host for the model server' },
    { cores: 15, use: 'Agents and their tools' },
    { cores: 10, use: 'Kept free' },
  ],
  throughput: [
    { requests: 1, rate: 14.4 },
    { requests: 4, rate: 52.4 },
    { requests: 8, rate: 88.4 },
    { requests: 16, rate: 142.1 },
  ],
}
