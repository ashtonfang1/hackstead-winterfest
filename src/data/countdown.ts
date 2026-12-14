/* A 72-hour storm countdown. Tasks are anchored to the forecast onset, so the
   list becomes a real schedule instead of a generic checklist. */

export type CountdownPhaseId = 'd3' | 'd2' | 'd1' | 'h12' | 'h6' | 'arrive' | 'during' | 'after';

export interface CountdownPhase {
  id: CountdownPhaseId;
  label: string;
  short: string;
  offsetHours: number | null;
  blurb: string;
}

export interface CountdownTask {
  id: string;
  phase: CountdownPhaseId;
  title: string;
  detail: string;
  essential?: boolean;
  guide?: string;
}

export const COUNTDOWN_PHASES: CountdownPhase[] = [
  {
    id: 'd3',
    label: 'Three days out',
    short: '3 days',
    offsetHours: -72,
    blurb: 'The forecast is still uncertain. Use the time to close the big gaps.',
  },
  {
    id: 'd2',
    label: 'Two days out',
    short: '2 days',
    offsetHours: -48,
    blurb: 'This is the shopping day. Shelves empty as the storm gets closer.',
  },
  {
    id: 'd1',
    label: 'One day out',
    short: '1 day',
    offsetHours: -24,
    blurb: 'Set the house up. Charge, fill, freeze and confirm.',
  },
  {
    id: 'h12',
    label: 'Twelve hours out',
    short: '12 h',
    offsetHours: -12,
    blurb: 'The last practical window for errands and outdoor work.',
  },
  {
    id: 'h6',
    label: 'Six hours out',
    short: '6 h',
    offsetHours: -6,
    blurb: 'Stay home if you can. Move the household into storm mode.',
  },
  {
    id: 'arrive',
    label: 'When it arrives',
    short: 'Onset',
    offsetHours: 0,
    blurb: 'The first hours decide how the rest of the outage goes.',
  },
  {
    id: 'during',
    label: 'During the storm',
    short: 'During',
    offsetHours: 3,
    blurb: 'Watch the house, the cold and the food. Do not add new risks.',
  },
  {
    id: 'after',
    label: 'After the worst',
    short: 'After',
    offsetHours: 24,
    blurb: 'The storm passes, but vents, ice, lines and food are still dangerous.',
  },
];

export const COUNTDOWN_TASKS: CountdownTask[] = [
  {
    id: 'alerts',
    phase: 'd3',
    title: 'Turn on official weather alerts',
    detail: 'Sign up for local alerts and check the forecast twice a day. Frostline is a planning aid, not an official warning.',
    essential: true,
  },
  {
    id: 'water',
    phase: 'd3',
    title: 'Count your water',
    detail: 'Four litres per person per day for three days. Add water for pets. Buy or fill containers now.',
    essential: true,
    guide: 'food-safety-outage',
  },
  {
    id: 'food',
    phase: 'd3',
    title: 'Count your no-cook food',
    detail: 'Three days of food that needs no stove: cans, peanut butter, crackers, cereal, dried fruit. Add a manual can opener.',
    essential: true,
  },
  {
    id: 'meds',
    phase: 'd3',
    title: 'Check medicine and devices',
    detail: 'Refill what you can. Charge medical devices. Ask the pharmacist about refrigerated medicine.',
    essential: true,
    guide: 'medicines-and-devices',
  },
  {
    id: 'alarms',
    phase: 'd3',
    title: 'Test the smoke and CO alarms',
    detail: 'One CO alarm on every level. One smoke alarm on every level. Replace the batteries if needed.',
    essential: true,
    guide: 'generator-carbon-monoxide',
  },
  {
    id: 'neighbours',
    phase: 'd3',
    title: 'Check your check-in list',
    detail: 'Make sure every vulnerable neighbour is on the list and knows who will call them.',
    guide: 'family-communication-plan',
  },
  {
    id: 'shop',
    phase: 'd2',
    title: 'Do the main shop',
    detail: 'Water, no-cook food, batteries, pet food, baby supplies, a cooler and ice packs. Buy what you will actually eat.',
    essential: true,
  },
  {
    id: 'charge',
    phase: 'd2',
    title: 'Charge every battery',
    detail: 'Phones, power banks, flashlights, radios and medical devices. Test each cable.',
    essential: true,
    guide: 'phone-and-power',
  },
  {
    id: 'fuel',
    phase: 'd2',
    title: 'Fill the car and the generator fuel',
    detail: 'Keep the tank above half. Store generator fuel outside in an approved container. Never refuel a hot generator.',
    essential: true,
    guide: 'winter-driving',
  },
  {
    id: 'cash',
    phase: 'd2',
    title: 'Get small bills',
    detail: 'Card machines fail in an outage. Keep $100–$200 in small bills in the kit.',
  },
  {
    id: 'freeze',
    phase: 'd2',
    title: 'Freeze water bottles and gel packs',
    detail: 'Fill empty freezer space. These become the cooler ice that saves the fridge food.',
    guide: 'food-safety-outage',
  },
  {
    id: 'brief',
    phase: 'd2',
    title: 'Print the brief and the fridge card',
    detail: 'Put the contacts and outage steps on the fridge. Put a copy in the go-bag and the car.',
  },
  {
    id: 'pets',
    phase: 'd2',
    title: 'Pack the pet supplies',
    detail: 'Three days of food, water, medicine, a carrier and a blanket. Check which shelters take pets.',
    guide: 'pets-in-cold',
  },
  {
    id: 'containers',
    phase: 'd1',
    title: 'Fill clean water containers',
    detail: 'Fill food-grade containers and the bathtub for flushing water. Label them with the date.',
  },
  {
    id: 'fridge-cold',
    phase: 'd1',
    title: 'Turn the fridge and freezer colder',
    detail: 'Set the fridge to 4 °C and the freezer to −18 °C. Group food together. Do not open the doors during the storm.',
    guide: 'food-safety-outage',
  },
  {
    id: 'lights',
    phase: 'd1',
    title: 'Stage lights and the radio',
    detail: 'Put a flashlight in every room. Test the battery radio. Keep spare batteries with the radio, not in a drawer.',
  },
  {
    id: 'generator',
    phase: 'd1',
    title: 'Stage the generator outside',
    detail: 'Put it on a dry, level spot 6 m from every window, door and vent. Check the cord reaches. Never in the garage.',
    guide: 'generator-carbon-monoxide',
  },
  {
    id: 'ride',
    phase: 'd1',
    title: 'Confirm a ride if you have no vehicle',
    detail: 'Ask for a storm ride now and agree on a call time. Do not leave it to the morning of the storm.',
  },
  {
    id: 'gobag',
    phase: 'd1',
    title: 'Pack the go-bag',
    detail: 'Medicine, glasses, phone charger, warm layers, a blanket, documents and a copy of the brief.',
    guide: 'family-communication-plan',
  },
  {
    id: 'thermostat',
    phase: 'h12',
    title: 'Set the heat a little higher',
    detail: 'Raise the thermostat to 20–21 °C. Warm walls buy time if the power fails. Keep it at 20 °C while you are home.',
  },
  {
    id: 'drip',
    phase: 'h12',
    title: 'Drip the farthest faucet',
    detail: 'A pencil-thin stream. Open cabinet doors on outside walls. Keep the garage door closed.',
    guide: 'frozen-pipes',
  },
  {
    id: 'outside',
    phase: 'h12',
    title: 'Secure the outside',
    detail: 'Bring in or tie down furniture, bins and decorations. Clear the gutters if you still can. Do not go on the roof.',
  },
  {
    id: 'curtains',
    phase: 'h12',
    title: 'Close the curtains at sunset',
    detail: 'Open them in the sun, close them at night. Put rolled towels at the bottom of the coldest doors.',
    guide: 'stay-warm-without-heat',
  },
  {
    id: 'offline',
    phase: 'h12',
    title: 'Save the plan offline',
    detail: 'Download offline maps. Print the brief. Keep a paper list of numbers in your pocket.',
    guide: 'phone-and-power',
  },
  {
    id: 'checkin-time',
    phase: 'h12',
    title: 'Agree the check-in times',
    detail: 'Text your out-of-area contact and your neighbour. Agree on a morning and evening check-in.',
    guide: 'family-communication-plan',
  },
  {
    id: 'stay-home',
    phase: 'h6',
    title: 'Stay home',
    detail: 'Do not travel unless it is necessary. If you must go, tell someone your route and ETA, and take the car kit.',
    essential: true,
    guide: 'winter-driving',
  },
  {
    id: 'warm-room',
    phase: 'h6',
    title: 'Set up the warm room',
    detail: 'Choose one small room. Move water, snacks, medicine, lights, blankets and the phone charger into it. Close the doors of unused rooms.',
    essential: true,
    guide: 'stay-warm-without-heat',
  },
  {
    id: 'call-neighbours',
    phase: 'h6',
    title: 'Call the people who need a check',
    detail: 'Use the street list. Give them a time for the next call. If no one answers, go to the door when it is safe.',
  },
  {
    id: 'layers',
    phase: 'h6',
    title: 'Lay out dry layers for everyone',
    detail: 'Hats, gloves, warm socks and boots by the door. Change out of wet clothes at once.',
    guide: 'hypothermia-frostbite',
  },
  {
    id: 'fridge-closed',
    phase: 'h6',
    title: 'Keep the fridge closed',
    detail: 'Know what is inside. Do not open it to look. The fridge stays safe for about four hours, a full freezer for 48.',
    guide: 'food-safety-outage',
  },
  {
    id: 'report-outage',
    phase: 'arrive',
    title: 'Report the outage',
    detail: 'Call the utility. Do not assume a neighbour has reported it. Note the time in the log.',
    essential: true,
  },
  {
    id: 'unplug',
    phase: 'arrive',
    title: 'Unplug sensitive electronics',
    detail: 'Turn off and unplug computers, televisions and chargers you are not using. Leave one light on to know when power returns.',
  },
  {
    id: 'co-check',
    phase: 'arrive',
    title: 'Check the CO alarm and the heat source',
    detail: 'If you use a generator, it stays outside, 6 m away. Never use the oven or a grill for heat.',
    essential: true,
    guide: 'generator-carbon-monoxide',
  },
  {
    id: 'close-rooms',
    phase: 'arrive',
    title: 'Close interior doors',
    detail: 'Keep the warm room warm. Hang a blanket over the coldest window. Keep the basement door closed if the pipes are not there.',
    guide: 'stay-warm-without-heat',
  },
  {
    id: 'start-clock',
    phase: 'arrive',
    title: 'Start the outage clock',
    detail: 'Open During and start the timer. It tracks the four-hour fridge limit and the freezer window for you.',
    essential: true,
  },
  {
    id: 'temp-watch',
    phase: 'during',
    title: 'Check the indoor temperature',
    detail: 'Keep the warm room above 18 °C. Below our 12 °C planning line, leave for a warmer place. Check an older neighbour’s room too.',
    essential: true,
    guide: 'stay-warm-without-heat',
  },
  {
    id: 'food-watch',
    phase: 'during',
    title: 'Watch the food clock',
    detail: 'At four hours, move perishables to a cooler or throw them out. Never taste food to check it.',
    guide: 'food-safety-outage',
  },
  {
    id: 'vents-during',
    phase: 'during',
    title: 'Keep the vents clear',
    detail: 'Check the furnace, dryer and fireplace vents after every few hours of snow. A blocked vent is a CO risk.',
    guide: 'after-the-storm',
  },
  {
    id: 'shovel',
    phase: 'during',
    title: 'Shovel in short spells',
    detail: 'Push, do not lift. Rest every 10–15 minutes. Stop for chest pain or dizziness and call 911.',
    guide: 'shovelling-safely',
  },
  {
    id: 'log',
    phase: 'during',
    title: 'Write down what happens',
    detail: 'Note the outage time, the room temperature, food thrown out and calls made. The log helps with insurance and hand-off.',
  },
  {
    id: 'vents-after',
    phase: 'after',
    title: 'Clear the vents again',
    detail: 'Furnace, dryer and fireplace vents. Use a broom or shovel, never your hands near a running furnace.',
    essential: true,
    guide: 'after-the-storm',
  },
  {
    id: 'food-after',
    phase: 'after',
    title: 'Check the food',
    detail: 'Throw out anything above 4 °C for more than two hours. Take photos before you bin it.',
    guide: 'food-safety-outage',
  },
  {
    id: 'damage',
    phase: 'after',
    title: 'Document the damage',
    detail: 'Photos, receipts and a written list. Call your insurer before you repair. Do not climb on the roof.',
  },
  {
    id: 'restock',
    phase: 'after',
    title: 'Restock the kit',
    detail: 'Replace water, food, batteries and medicine you used. Refreeze the ice packs. Check the next forecast.',
  },
];

export function tasksForPhase(phase: CountdownPhaseId): CountdownTask[] {
  return COUNTDOWN_TASKS.filter((task) => task.phase === phase);
}
