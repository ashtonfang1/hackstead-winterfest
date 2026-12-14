import type { Household } from '../lib/types';

/* Emergency kit with quantities calculated from the household profile.
   Quantities follow Red Cross / Ready.gov / Canada.ca guidance where it
   exists. Where it does not (batteries, cash), the app shows a sensible
   planning figure and says so. */

export type KitGroup =
  | 'water'
  | 'power'
  | 'health'
  | 'warmth'
  | 'home'
  | 'papers'
  | 'car'
  | 'pets';

export interface KitContext {
  people: number;
  adults: number;
  children: number;
  seniors: number;
  pets: number;
  bedrooms: number;
  generator: boolean;
  vehicle: boolean;
}

export interface KitItem {
  id: string;
  group: KitGroup;
  label: string;
  qty: (c: KitContext) => string;
  why: string;
  essential?: boolean;
  when?: (c: KitContext) => boolean;
}

export const KIT_GROUPS: { id: KitGroup; label: string; blurb: string; icon: string }[] = [
  {
    id: 'water',
    label: 'Water & food',
    blurb: 'Three days for the go-bag. Two weeks at home if you have the space.',
    icon: 'droplets',
  },
  {
    id: 'power',
    label: 'Light & power',
    blurb: 'Light, news and a charged phone when the grid is down.',
    icon: 'battery',
  },
  {
    id: 'health',
    label: 'Health & hygiene',
    blurb: 'Medicine, first aid and the basics that keep a house clean.',
    icon: 'heart',
  },
  {
    id: 'warmth',
    label: 'Warmth',
    blurb: 'Dry layers for every person, and a way to sleep warm.',
    icon: 'flame',
  },
  {
    id: 'home',
    label: 'Home safety',
    blurb: 'Alarms, a shovel and the tools a winter house needs.',
    icon: 'home',
  },
  {
    id: 'papers',
    label: 'Papers & money',
    blurb: 'The documents you cannot replace with a phone call.',
    icon: 'file',
  },
  {
    id: 'car',
    label: 'Car kit',
    blurb: 'For the drive you did not plan to take.',
    icon: 'car',
  },
  {
    id: 'pets',
    label: 'Pets',
    blurb: 'Food, water, medicine and a carrier for the animals.',
    icon: 'paw',
  },
];

const peopleText = (c: KitContext, litres: number) =>
  `${litres} L total — 4 L per person per day × 3 days × ${c.people} ${c.people === 1 ? 'person' : 'people'}`;

export const KIT_ITEMS: KitItem[] = [
  // Water & food
  {
    id: 'water',
    group: 'water',
    label: 'Drinking water',
    qty: (c) => peopleText(c, c.people * 12),
    why: 'One gallon (about 4 L) per person per day covers drinking, cooking and basic hygiene. Three days is the minimum.',
    essential: true,
  },
  {
    id: 'water-home',
    group: 'water',
    label: 'Extra water at home',
    qty: (c) => `${c.people * 56} L for 14 days, if you have room`,
    why: 'A storm can close stores and boil-water advisories can last. Two weeks at home is the stronger target.',
  },
  {
    id: 'water-containers',
    group: 'water',
    label: 'Clean water containers',
    qty: () => '2 × 10 L, food-grade, with lids',
    why: 'Fill them before the storm. A bathtub holds water for flushing, not for drinking.',
  },
  {
    id: 'food',
    group: 'water',
    label: 'No-cook food',
    qty: (c) => `3 days for ${c.people} — about ${c.people * 9} meals`,
    why: 'Canned beans, tuna, soup, peanut butter, crackers, granola, dried fruit and instant coffee. You may have no stove.',
    essential: true,
  },
  {
    id: 'can-opener',
    group: 'water',
    label: 'Manual can opener',
    qty: () => '1',
    why: 'An electric opener does nothing in an outage.',
    essential: true,
  },
  {
    id: 'fridge-thermometer',
    group: 'water',
    label: 'Fridge and freezer thermometer',
    qty: () => '1 for the fridge, 1 for the freezer',
    why: 'Food safety depends on temperature, not on how cold the air feels. Fridge 4 °C, freezer −18 °C.',
  },
  {
    id: 'cooler',
    group: 'water',
    label: 'Cooler and ice packs',
    qty: () => '1 cooler, 4 frozen gel packs',
    why: 'Move milk, meat and leftovers into the cooler at the four-hour mark.',
  },
  {
    id: 'baby-food',
    group: 'water',
    label: 'Baby food and formula',
    qty: (c) => `3 days for ${c.children} ${c.children === 1 ? 'child' : 'children'} — formula, bottles and baby food`,
    why: 'Formula needs clean water. Pack ready-to-feed if you can.',
    when: (c) => c.children > 0,
  },
  {
    id: 'manual-grinder',
    group: 'water',
    label: 'Paper plates, cups and cutlery',
    qty: () => '3 days for the household',
    why: 'No dishwashing without water or power. Keep the dirty dishes out of the way.',
  },

  // Light & power
  {
    id: 'flashlights',
    group: 'power',
    label: 'Flashlights or headlamps',
    qty: (c) => `${c.people + 1} — one per person plus a spare`,
    why: 'Use flashlights, not candles. A headlamp keeps your hands free on the stairs.',
    essential: true,
  },
  {
    id: 'batteries',
    group: 'power',
    label: 'Spare batteries',
    qty: (c) => `AA × ${c.people * 6 + 6}, AAA × 6`,
    why: 'Check the size each device needs. Store batteries out of the device so they do not leak.',
  },
  {
    id: 'radio',
    group: 'power',
    label: 'Battery or hand-crank radio',
    qty: () => '1, with a NOAA weather band if you are in the US',
    why: 'Local radio still works when the internet and cell network are overloaded.',
    essential: true,
  },
  {
    id: 'power-bank',
    group: 'power',
    label: 'Charged power banks',
    qty: (c) => `${Math.max(1, c.adults)} — one per adult`,
    why: 'A 10,000 mAh bank gives most phones two full charges. Charge all of them before the storm.',
    essential: true,
  },
  {
    id: 'cables',
    group: 'power',
    label: 'Charging cables and a car charger',
    qty: () => '1 cable per phone, plus a 12 V car charger',
    why: 'Cables fail at the worst time. Test each one now.',
  },
  {
    id: 'battery-lamp',
    group: 'power',
    label: 'Battery lantern for the main room',
    qty: () => '1',
    why: 'One light for the room where everyone sleeps is safer than moving with a candle.',
  },

  // Health & hygiene
  {
    id: 'first-aid',
    group: 'health',
    label: 'First aid kit',
    qty: () => '1 home kit, 1 in the car',
    why: 'Bandages, gauze, tape, antiseptic, gloves, scissors, a thermometer and a CPR barrier.',
    essential: true,
  },
  {
    id: 'meds',
    group: 'health',
    label: 'Prescription medicine',
    qty: () => 'At least 7 days; 30 days is better in winter',
    why: 'Refill before the storm. Keep a written list of doses, allergies and the pharmacy.',
    essential: true,
  },
  {
    id: 'glasses',
    group: 'health',
    label: 'Spare glasses or contacts',
    qty: () => '1 spare pair per person who wears them',
    why: 'You cannot replace them in a storm.',
  },
  {
    id: 'hygiene',
    group: 'health',
    label: 'Hygiene kit',
    qty: () => 'Toothbrushes, soap, hand sanitizer, wipes, toilet paper for 3 days',
    why: 'Water may be off. Hand sanitizer and wipes bridge the gap.',
  },
  {
    id: 'garbage',
    group: 'health',
    label: 'Garbage bags and duct tape',
    qty: () => '10 heavy bags, 1 roll of duct tape',
    why: 'Sanitation, leak control and a quick repair. Bags also make a poncho.',
  },
  {
    id: 'masks',
    group: 'health',
    label: 'Dust masks',
    qty: (c) => `${c.people + 2}`,
    why: 'For smoke, dust and cleaning after a storm.',
  },
  {
    id: 'sanitation',
    group: 'health',
    label: 'Bucket and toilet bags',
    qty: () => '1 bucket with a lid, 10 bags',
    why: 'If the water is off, a lined bucket with cat litter or sawdust is a safe emergency toilet.',
  },

  // Warmth
  {
    id: 'blankets',
    group: 'warmth',
    label: 'Blankets',
    qty: (c) => `${c.people + 2} — one per person plus two`,
    why: 'Wool or fleece. Keep one in the car and one in the warm room.',
    essential: true,
  },
  {
    id: 'sleeping-bags',
    group: 'warmth',
    label: 'Sleeping bags',
    qty: (c) => `${c.people}`,
    why: 'A sleeping bag holds heat better than a stack of thin blankets.',
  },
  {
    id: 'hats',
    group: 'warmth',
    label: 'Hats, gloves and warm socks',
    qty: (c) => `${c.people} sets, plus 2 spare pairs of socks each`,
    why: 'Dry socks and a hat make a cold room much more bearable.',
    essential: true,
  },
  {
    id: 'boots',
    group: 'warmth',
    label: 'Winter boots',
    qty: (c) => `${c.people} pairs`,
    why: 'Keep them by the door. Wet feet lose heat fast.',
  },
  {
    id: 'hand-warmers',
    group: 'warmth',
    label: 'Hand and foot warmers',
    qty: (c) => `${c.people * 4} pairs`,
    why: 'Small, cheap and useful in a cold room or a stranded car.',
  },
  {
    id: 'mylar',
    group: 'warmth',
    label: 'Emergency blankets',
    qty: (c) => `${c.people + 1} — one per person plus a spare`,
    why: 'A thin foil blanket blocks wind and keeps a person warm while help comes.',
  },

  // Home safety
  {
    id: 'co-alarm',
    group: 'home',
    label: 'Carbon monoxide alarms',
    qty: () => '1 on every level, 1 near each sleeping area',
    why: 'CO has no smell. Replace the alarm every 5 years or as the maker says.',
    essential: true,
  },
  {
    id: 'smoke-alarm',
    group: 'home',
    label: 'Smoke alarms',
    qty: () => '1 on every level, 1 in each bedroom hallway',
    why: 'Test them before winter. Change the battery when you change the clocks.',
  },
  {
    id: 'extinguisher',
    group: 'home',
    label: 'Fire extinguisher',
    qty: () => '1 in the kitchen, 1 near the heat source',
    why: 'An ABC extinguisher covers wood, paper, grease and electrical fires.',
  },
  {
    id: 'shovel',
    group: 'home',
    label: 'Snow shovel and ice melt',
    qty: () => '1 shovel, 1 bag of sand or ice melt',
    why: 'Clear the door, the vents and a path for a stretcher. Salt the steps.',
  },
  {
    id: 'generator',
    group: 'home',
    label: 'Generator and outdoor cord',
    qty: () => '1 generator, 1 outdoor cord longer than 6 m',
    why: 'Run it outdoors, 6 m from every opening. Never in the garage. Never plug it into the house without a transfer switch.',
    when: (c) => c.generator,
  },
  {
    id: 'fuel',
    group: 'home',
    label: 'Fuel for the generator',
    qty: () => 'Enough for 24 hours, in an approved container',
    why: 'Store it outside, away from heat and children. Turn the generator off before refuelling.',
    when: (c) => c.generator,
  },
  {
    id: 'tools',
    group: 'home',
    label: 'Basic tools',
    qty: () => 'Wrench, pliers, screwdriver, utility knife, work gloves',
    why: 'You may need to shut off water or gas. Keep the wrench near the valve.',
  },
  {
    id: 'lights-out',
    group: 'home',
    label: 'Chem lights or battery lamps',
    qty: () => '4',
    why: 'Put one in each hallway. No open flame.',
  },

  // Papers & money
  {
    id: 'cash',
    group: 'papers',
    label: 'Cash in small bills',
    qty: () => '$100–$200, in $5 and $10 bills',
    why: 'Card machines and cash machines fail in an outage. This is a planning figure, not an official amount.',
  },
  {
    id: 'documents',
    group: 'papers',
    label: 'Copies of key documents',
    qty: () => '1 waterproof folder',
    why: 'ID, insurance, bank details, medical list, prescriptions and a photo of each family member.',
  },
  {
    id: 'contact-list',
    group: 'papers',
    label: 'Paper contact list',
    qty: () => '1 copy in every bag and on the fridge',
    why: 'Phone batteries die. Paper does not.',
  },
  {
    id: 'spare-keys',
    group: 'papers',
    label: 'Spare keys',
    qty: () => '1 set with a trusted neighbour',
    why: 'A neighbour may need to check the house or let in a crew.',
  },

  // Car kit
  {
    id: 'car-kit',
    group: 'car',
    label: 'Winter car kit',
    qty: () => '1 box or bag',
    why: 'Shovel, scraper, blanket, boots, gloves, hat, flashlight, jumper cables, sand or cat litter, tow rope, flares, snacks and water.',
    when: (c) => c.vehicle,
  },
  {
    id: 'car-fuel',
    group: 'car',
    label: 'Fuel above half a tank',
    qty: () => 'Half a tank minimum',
    why: 'A closed station or a long detour should not strand you.',
    when: (c) => c.vehicle,
  },
  {
    id: 'car-charger',
    group: 'car',
    label: 'Car phone charger',
    qty: () => '1',
    why: 'The car can charge a phone when the house cannot.',
    when: (c) => c.vehicle,
  },

  // Pets
  {
    id: 'pet-food',
    group: 'pets',
    label: 'Pet food and water',
    qty: (c) => `3 days for ${c.pets} ${c.pets === 1 ? 'pet' : 'pets'} · ${c.pets * 4} L of water`,
    why: 'Pets cannot eat snow in place of water.',
    when: (c) => c.pets > 0,
  },
  {
    id: 'pet-meds',
    group: 'pets',
    label: 'Pet medicine and records',
    qty: () => '7 days of medicine, vaccination record copy',
    why: 'Some shelters and hotels ask for records.',
    when: (c) => c.pets > 0,
  },
  {
    id: 'pet-carrier',
    group: 'pets',
    label: 'Carrier, leash and blanket',
    qty: (c) => `${c.pets} carriers or leashes`,
    why: 'A scared animal is easier to move in a carrier.',
    when: (c) => c.pets > 0,
  },
];

export function kitContext(household: Household): KitContext {
  const adults = household.adults;
  const seniors = household.seniors;
  const children = household.children;
  return {
    people: Math.max(1, adults + seniors + children),
    adults: Math.max(1, adults),
    children,
    seniors,
    pets: household.pets,
    bedrooms: Math.max(1, Math.ceil((adults + seniors + children) / 2)),
    generator: household.hasGenerator,
    vehicle: !household.noVehicle,
  };
}

export function kitItemsFor(household: Household): KitItem[] {
  const context = kitContext(household);
  return KIT_ITEMS.filter((item) => !item.when || item.when(context));
}
