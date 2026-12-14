/* Shared tab sets so the Prepare section never drifts out of sync. */
export const PREPARE_TABS = [
  { to: '/prepare', label: 'Readiness' },
  { to: '/plan', label: 'Plan & risk' },
  { to: '/prepare/kit', label: 'Emergency kit' },
  { to: '/prepare/home', label: 'Home check' },
  { to: '/prepare/countdown', label: '72-hour countdown' },
  { to: '/plan/household', label: 'Household' },
];

export function tabsWithActive(active: string) {
  return PREPARE_TABS.map((tab) => ({ ...tab, active: tab.to === active }));
}

export const STREET_TABS = [
  { to: '/network', label: 'Street & check-ins' },
  { to: '/network/call-tree', label: 'Call tree & sweep' },
];

export function streetTabs(active: string) {
  return STREET_TABS.map((tab) => ({ ...tab, active: tab.to === active }));
}

export const BRIEF_TABS = [
  { to: '/brief', label: 'Hand-off brief' },
  { to: '/brief/card', label: 'Fridge card' },
];

export function briefTabs(active: string) {
  return BRIEF_TABS.map((tab) => ({ ...tab, active: tab.to === active }));
}
