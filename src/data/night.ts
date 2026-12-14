/* The 2 A.M. path. This is deliberately not a dashboard: one instruction per
   screen, short words, big targets. Every step is usable offline. */

export type NightPathId = 'fire' | 'medical' | 'outage' | 'cold' | 'unknown' | 'leave';

export type NightTone = 'danger' | 'warn' | 'info';

export type NightAction =
  | 'call-911'
  | 'call-utility'
  | 'call-checkin'
  | 'call-neighbor'
  | 'call-warming'
  | 'start-outage'
  | 'show-address'
  | 'show-neighbor';

export type NightLive = 'freezer' | 'indoor';

export type NightCondition = 'refrigeratedMeds' | 'medicalPower' | 'pets' | 'mobility';

export type NightScene =
  | 'house'
  | 'outside'
  | 'phone'
  | 'fridge'
  | 'thermometer'
  | 'neighbor'
  | 'bag'
  | 'light'
  | 'power'
  | 'pets'
  | 'warm'
  | 'layers'
  | 'water'
  | 'lock';

export interface NightStep {
  title: string;
  detail: string;
  action?: NightAction;
  live?: NightLive;
  onlyIf?: NightCondition;
  scene?: NightScene;
}

export interface NightPath {
  id: NightPathId;
  label: string;
  tone: NightTone;
  steps: NightStep[];
  endTitle: string;
  endNote: string;
}

export const NIGHT_PATHS: Record<NightPathId, NightPath> = {
  fire: {
    id: 'fire',
    label: 'Fire, smoke or CO alarm',
    tone: 'danger',
    steps: [
      {
        title: 'Get everyone outside.',
        detail: 'Stay low. Do not stop for bags or pets.',
      },
      {
        title: 'Call 911 from outside.',
        detail: 'Give the address. Say if anyone is inside.',
        action: 'call-911',
      },
      {
        title: 'Stay out.',
        detail: 'Wait for the fire service. Do not go back in.',
      },
      {
        title: 'Tell them where you are.',
        detail: 'Give the address and who is with you.',
        action: 'show-address',
      },
    ],
    endTitle: 'Get clear. Stay clear.',
    endNote: 'Wait for the fire service. Do not go back in.',
  },

  medical: {
    id: 'medical',
    label: 'Someone is very sick or hurt',
    tone: 'warn',
    steps: [
      {
        title: 'Call 911 now.',
        detail: 'Chest pain, trouble breathing, fainting or a bad fall.',
        action: 'call-911',
      },
      {
        title: 'Follow the dispatcher.',
        detail: 'Answer their questions. Stay on the line.',
      },
      {
        title: 'Make the door easy to find.',
        detail: 'Unlock the door. Turn on a light.',
      },
      {
        title: 'Take the medicine list.',
        detail: 'Have medicines and allergies ready.',
        action: 'show-address',
      },
    ],
    endTitle: 'Help is on the way.',
    endNote: 'Keep this screen open. Call 911 again if they get worse.',
  },

  outage: {
    id: 'outage',
    label: 'The power is out',
    tone: 'warn',
    steps: [
      {
        title: 'Check for danger first.',
        detail: 'Smoke, a CO alarm or a downed line? Get out. Call 911.',
      },
      {
        title: 'Report the outage.',
        detail: 'Call the utility. Say the street is dark.',
        action: 'call-utility',
      },
      {
        title: 'Note the time.',
        detail: 'Start the clock. It counts the food windows.',
        action: 'start-outage',
      },
      {
        title: 'Keep the cold in.',
        detail: 'Keep the doors shut. The clock below counts.',
        live: 'freezer',
      },
      {
        title: 'Move the cold medicine.',
        detail: 'Cooler and ice pack. Keep the fridge shut.',
        onlyIf: 'refrigeratedMeds',
      },
      {
        title: 'Check the medical equipment.',
        detail: 'Ask the supplier about battery life.',
        onlyIf: 'medicalPower',
      },
      {
        title: 'Bring the pets in.',
        detail: 'Warm room. Water. Away from the generator.',
        onlyIf: 'pets',
      },
      {
        title: 'Make light, not fire.',
        detail: 'Flashlight or phone. No candles.',
      },
      {
        title: 'Keep the generator outside.',
        detail: 'Outside. Six metres from doors and vents.',
      },
      {
        title: 'Close one warm room.',
        detail: 'Small room. Close the door. Move everyone in.',
        live: 'indoor',
      },
      {
        title: 'Check one neighbour.',
        detail: 'Start with the person who lives alone.',
        action: 'call-neighbor',
      },
    ],
    endTitle: 'The first ten minutes are done.',
    endNote: 'Keep the fridge shut. Watch the room temperature.',
  },

  cold: {
    id: 'cold',
    label: 'The house is getting cold',
    tone: 'info',
    steps: [
      {
        title: 'Put on dry layers.',
        detail: 'Hat, socks, gloves. Change wet clothes.',
      },
      {
        title: 'Make one warm room.',
        detail: 'Small room. Close the door. Block the gaps.',
      },
      {
        title: 'Measure the room.',
        detail: 'Below 18 °C? Add layers. Below 12 °C? Leave.',
        live: 'indoor',
      },
      {
        title: 'Feed and water everyone.',
        detail: 'Eat and drink. No alcohol.',
      },
      {
        title: 'Call your check-in person.',
        detail: 'Tell them your room temperature and plan.',
        action: 'call-checkin',
      },
      {
        title: 'Plan to leave before 12 °C.',
        detail: 'Pack medicine, charger and a blanket.',
      },
    ],
    endTitle: 'You have a warm plan.',
    endNote: 'Below 12 °C? Leave. Take medicine and a blanket.',
  },

  unknown: {
    id: 'unknown',
    label: 'I am not sure what is wrong',
    tone: 'info',
    steps: [
      {
        title: 'Look for smoke or a CO alarm.',
        detail: 'Smoke or a beeping alarm? Get out. Call 911.',
      },
      {
        title: 'Touch the door and the air.',
        detail: 'Hot door? Use another way out. Call 911.',
      },
      {
        title: 'Read the thermometer.',
        detail: 'Below 18 °C? Start the cold path.',
        live: 'indoor',
      },
      {
        title: 'Check the person who lives alone.',
        detail: 'Knock or call. Check on them.',
        action: 'show-neighbor',
      },
    ],
    endTitle: 'Start with the safest step.',
    endNote: 'Treat it as a power outage. Keep everyone warm.',
  },

  leave: {
    id: 'leave',
    label: 'We need to leave',
    tone: 'warn',
    steps: [
      {
        title: 'Take the medicine first.',
        detail: 'Seven days. Cooler and ice pack.',
      },
      {
        title: 'Take the go-bag.',
        detail: 'Phone, charger, ID, cash, layers.',
      },
      {
        title: 'Take the mobility aid.',
        detail: 'Cane, walker, wheelchair, charger.',
        onlyIf: 'mobility',
      },
      {
        title: 'Shut the water off.',
        detail: 'Only if the house will freeze.',
      },
      {
        title: 'Lock up and tell your contact.',
        detail: 'Say where you are going and when.',
        action: 'call-checkin',
      },
      {
        title: 'Go to the warm place.',
        detail: 'Do not drive on ice. Take a known route.',
        action: 'call-warming',
      },
    ],
    endTitle: 'Go now.',
    endNote: 'Do not return until the room is warm.',
  },
};

export const NIGHT_ORDER: NightPathId[] = ['fire', 'medical', 'outage', 'cold'];

/* Keep the illustration attached to the step, not to a step index. Conditional
   steps (pets, medicine, mobility) can drop out without shifting the art. */
const SCENE_BY_TITLE: Record<string, NightScene> = {
  'Get everyone outside.': 'outside',
  'Call 911 from outside.': 'phone',
  'Stay out.': 'house',
  'Tell them where you are.': 'house',
  'Call 911 now.': 'phone',
  'Follow the dispatcher.': 'phone',
  'Make the door easy to find.': 'house',
  'Take the medicine list.': 'bag',
  'Check for danger first.': 'house',
  'Report the outage.': 'phone',
  'Note the time.': 'house',
  'Keep the cold in.': 'fridge',
  'Move the cold medicine.': 'fridge',
  'Check the medical equipment.': 'power',
  'Bring the pets in.': 'pets',
  'Make light, not fire.': 'light',
  'Keep the generator outside.': 'power',
  'Close one warm room.': 'thermometer',
  'Check one neighbour.': 'neighbor',
  'Put on dry layers.': 'layers',
  'Make one warm room.': 'thermometer',
  'Measure the room.': 'thermometer',
  'Feed and water everyone.': 'house',
  'Call your check-in person.': 'phone',
  'Plan to leave before 12 °C.': 'bag',
  'Look for smoke or a CO alarm.': 'house',
  'Touch the door and the air.': 'outside',
  'Read the thermometer.': 'thermometer',
  'Check the person who lives alone.': 'neighbor',
  'Take the medicine first.': 'bag',
  'Take the go-bag.': 'bag',
  'Take the mobility aid.': 'bag',
  'Shut the water off.': 'water',
  'Lock up and tell your contact.': 'lock',
  'Go to the warm place.': 'warm',
};

for (const path of Object.values(NIGHT_PATHS)) {
  for (const step of path.steps) step.scene = SCENE_BY_TITLE[step.title] ?? 'house';
}
