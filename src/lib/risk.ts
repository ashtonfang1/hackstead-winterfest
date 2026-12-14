import type { Action, Band, Factor, Household, HouseholdRisk } from './types';
import { bandFor, clamp, plural } from './format';

const ELECTRIC_HEAT = new Set(['electric', 'heatpump']);

export function assessHousehold(household: Household, ssi: number): HouseholdRisk {
  const h = household;
  const factors: Factor[] = [];
  const add = (label: string, points: number, why: string) => {
    if (points !== 0) factors.push({ label, points, why });
  };

  if (h.seniors > 0) {
    add(`${h.seniors} ${plural(h.seniors, 'person', 'people')} aged 65+`, h.seniors * 9, 'Older bodies lose heat faster and many take medicine that hides the cold.');
  }
  if (h.children > 0) {
    add(`${h.children} ${plural(h.children, 'child', 'children')} under 5`, h.children * 5, 'Young children cannot regulate body heat well and cannot self-evacuate.');
  }
  if (h.medicalPower) {
    add('Power-dependent medical equipment', 22, 'Oxygen, a pump or refrigerated medicine turns an outage into an emergency within hours.');
  }
  if (h.dailyMeds) {
    add('Daily prescription medicine', 5, 'A missed dose can be as dangerous as the cold, and pharmacies may close.');
  }
  if (h.refrigeratedMeds) {
    add('Refrigerated medicine', 8, 'Insulin and some other medicines need a cold chain that an outage breaks.');
  }
  if (h.hasGenerator) {
    add('Backup generator', -3, 'A safe outdoor generator protects the heat and the fridge. It also brings a CO risk if placed badly.');
  }
  if (h.mobility) {
    add('Mobility limitation', 9, 'Stairs, ice and a dark hallway make a fast exit hard.');
  }
  if (h.noVehicle) {
    add('No vehicle', 11, 'You cannot drive to a warming centre or a pharmacy on your own.');
  }
  if (ELECTRIC_HEAT.has(h.heat)) {
    add(h.heat === 'heatpump' ? 'Heat pump' : 'Electric heat', 15, 'When the grid fails, your heat fails at the same moment.');
  }
  if (h.building === 'mobile') {
    add('Mobile or manufactured home', 12, 'Thin walls and exposed plumbing lose heat fast.');
  } else if (h.building === 'house') {
    add('Detached house', 3, 'More exterior wall, more pipe to freeze.');
  }
  if (h.insulation === 'poor') {
    add('Poor insulation', 8, 'Indoor temperature falls roughly twice as fast.');
  }
  if (h.exposedPlumbing) {
    add('Pipes on exterior walls', 6, 'Those pipes freeze first.');
  }
  if (h.supplyDays < 3) {
    add('Under 3 days of supplies', 9, 'The first 72 hours are on you, not on a store that is closed.');
  }
  if (h.emsMinutes >= 12) {
    add(`${h.emsMinutes} min from EMS`, 5, 'A long response time raises the cost of every delay.');
  }
  if (h.pets > 0) {
    add(`${h.pets} ${plural(h.pets, 'pet')}`, 2, 'Pets need water, warmth and a carrier, and many shelters refuse them.');
  }
  if (h.hasCheckIn) {
    add('Has a check-in partner', -7, 'Somebody will notice if you go quiet.');
  } else {
    add('No check-in partner', 7, 'A silent household is the one nobody finds in time.');
  }

  const vulnerability = clamp(
    factors.reduce((sum, f) => sum + f.points, 0) + (ssi > 0 ? 4 : 0),
    0,
    100,
  );
  const score = Math.round(clamp(ssi * 0.45 + vulnerability * 0.55, 0, 100));
  const band: Band = bandFor(score);

  const actions: Action[] = [];
  const push = (a: Action) => actions.push(a);

  if (h.refrigeratedMeds) {
    push({
      id: 'cold-meds',
      title: 'Plan for refrigerated medicine',
      detail: 'Ask the pharmacist how long the medicine stays safe in a closed fridge and what to do in an outage. Pack a cooler and two ice packs. Do not throw away a life-saving medicine without advice.',
      when: 'now',
      priority: 94,
      why: 'A closed fridge holds cold for hours, not days. The pharmacy may be closed when you need the answer.',
    });
  }
  if (h.dailyMeds) {
    push({
      id: 'med-list',
      title: 'Pack 7 days of medicine and a written list',
      detail: 'Refill before the storm. Write down every medicine, the dose, allergies, the pharmacy and the doctor. Put a copy in the go-bag and on the fridge.',
      when: 'prep',
      priority: 88,
      why: 'A written list still works when the phone is dead, and a pharmacist can use it to help you.',
    });
  }
  if (h.hasGenerator) {
    push({
      id: 'generator-safe',
      title: 'Set the generator outside, 6 m away',
      detail: 'Put it on a dry, level spot outdoors, at least 6 m from windows, doors and vents. Never in the garage or basement. Check the CO alarm before you start it. Turn it off before refuelling.',
      when: 'prep',
      priority: 90,
      why: 'Portable generators cause about 100 carbon monoxide deaths a year, and most happen at home.',
    });
  }
  if (h.medicalPower) {
    push({
      id: 'medical-register',
      title: 'Get on the medical priority list',
      detail: 'Call your utility today and ask for the medical baseline or life-support registry. Ask how long a crew takes to reach you in a storm.',
      when: 'now',
      priority: 100,
      why: 'Priority restoration lists are usually opt-in. Nobody adds you automatically.',
    });
    push({
      id: 'medical-backup',
      title: 'Plan 72 hours of power for the equipment',
      detail: 'Charge every battery. Confirm the backup supply: generator, deep-cycle battery or a planned move to a powered address. Write the runtime on the machine.',
      when: 'prep',
      priority: 96,
      why: 'Most outages outlast a single charged device.',
    });
  }
  if (ELECTRIC_HEAT.has(h.heat)) {
    push({
      id: 'heat-plan',
      title: 'Choose your back-up heat now',
      detail: 'Pick one: a warming centre, a friend with gas heat, a hotel, or an indoor-rated heater on a generator. Never run a grill, camp stove or generator indoors.',
      when: 'now',
      priority: 92,
      why: 'Electric heat and the grid fail together, so the decision cannot wait for the outage.',
    });
  }
  if (h.noVehicle) {
    push({
      id: 'transport',
      title: 'Line up a ride before the storm',
      detail: 'Ask one person now for a storm ride. Agree on a call time and a meeting point. Do not leave this to the morning of.',
      when: 'now',
      priority: 86,
      why: 'Every seat is taken once the snow starts.',
    });
  }
  if (h.insulation === 'poor' || h.exposedPlumbing) {
    push({
      id: 'pipes',
      title: 'Protect the water line',
      detail: 'Find the main shut-off and test it. Open cabinet doors on exterior walls. Insulate or heat-tape exposed pipe. If heat fails, run a pencil-thin trickle on the farthest faucet.',
      when: 'prep',
      priority: 82,
      why: 'A burst pipe adds water damage to a storm you already cannot fix.',
    });
  }
  if (h.supplyDays < 3) {
    push({
      id: 'supplies',
      title: 'Build a 72-hour kit',
      detail: 'Water: 4 L per person per day. Food that needs no cooking. Batteries, a torch, a battery radio, a power bank, and any medicine. Buy it before the shelves empty.',
      when: 'prep',
      priority: 78,
      why: 'Help is measured in days, not hours. You are the first responder for the first 72.',
    });
  }
  if (h.seniors > 0 || h.children > 0) {
    push({
      id: 'gobag',
      title: 'Pack a warm go-bag',
      detail: 'Three days of medicine, a list of prescriptions, warm layers, a blanket, phone charger and a copy of this brief in each bag.',
      when: 'prep',
      priority: 74,
      why: 'The people you care for cannot carry their own kit.',
    });
  }
  if (!h.hasCheckIn) {
    push({
      id: 'checkin',
      title: 'Name one person who will call you',
      detail: 'Ask a neighbour or relative to call at storm onset and again after the peak. Give them a time and a fallback: "if I do not answer in 20 minutes, come to the door."',
      when: 'now',
      priority: 68,
      why: 'A plan without a witness is a plan nobody can act on.',
    });
  }
  push({
    id: 'charge',
    title: 'Charge every battery you own',
    detail: 'Phones, power banks, torches, medical devices and the car. Cold drains batteries faster than you expect, and a full battery is the cheapest heat you can carry.',
    when: 'prep',
    priority: 60,
    why: 'A dead phone takes your contacts, your light and your forecast with it.',
  });
  push({
    id: 'vents',
    title: 'Test the CO alarm and clear the vents',
    detail: 'Find the furnace, dryer and fireplace vents outside. Keep them clear of snow and ice, and test every carbon monoxide alarm.',
    when: 'prep',
    priority: 52,
    why: 'A blocked vent pushes carbon monoxide back into the house. It kills people in storms every year.',
  });
  push({
    id: 'fuel',
    title: 'Fuel the car and fill prescriptions',
    detail: 'Keep the tank above half. Refill medicine before the storm, not during it. Put an ice scraper, boots and a blanket in the car.',
    when: 'prep',
    priority: 64,
    why: 'A closed pharmacy and an empty tank both remove your exit.',
  });
  if (h.emsMinutes >= 12) {
    push({
      id: 'access',
      title: 'Make the door findable',
      detail: 'Shovel a 1.2 m path to the door. Put a reflective marker at the entrance. Clear the furnace and dryer vents.',
      when: 'onset',
      priority: 58,
      why: 'If a crew cannot find or reach you, the response time you already pay for grows.',
    });
  }
  push({
    id: 'numbers',
    title: 'Save the numbers you will need',
    detail: 'Utility outage line, warming centre address, nearest hospital, and one neighbour. Write them on paper, not only in your phone.',
    when: 'now',
    priority: 46,
    why: 'A dead phone battery removes your contact list with it.',
  });
  if (h.pets > 0) {
    push({
      id: 'pets',
      title: 'Pack for the animals',
      detail: 'Food, water, a carrier or leash, medicine and a blanket. Check that your planned shelter takes pets.',
      when: 'prep',
      priority: 36,
      why: 'Pets are left behind when the bag is packed late.',
    });
  }

  return {
    score,
    band,
    exposure: Math.round(ssi),
    vulnerability: Math.round(vulnerability),
    factors: factors.filter((f) => f.points !== 0).sort((a, b) => b.points - a.points),
    actions: actions.sort((a, b) => b.priority - a.priority),
  };
}

export function nearestNeighborOrder(
  points: { id: string; x: number; y: number }[],
): { order: string[]; distance: number } {
  const remaining = new Set(points.map((p) => p.id));
  const byId = new Map(points.map((p) => [p.id, p]));
  const order: string[] = [];
  let cursor = { x: 0, y: 0 };
  let distance = 0;

  while (remaining.size > 0) {
    let bestId: string | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const id of remaining) {
      const p = byId.get(id)!;
      const d = Math.hypot(p.x - cursor.x, p.y - cursor.y);
      if (d < bestDist) {
        bestDist = d;
        bestId = id;
      }
    }
    if (!bestId) break;
    remaining.delete(bestId);
    const p = byId.get(bestId)!;
    order.push(bestId);
    distance += bestDist;
    cursor = { x: p.x, y: p.y };
  }

  return { order, distance };
}
