/* Step-by-step actions for the first minutes of a winter emergency. These are
   deliberately short. In an emergency, people do not read long pages. */

export interface PlaybookStep {
  title: string;
  detail: string;
}

export interface Playbook {
  id: string;
  title: string;
  short: string;
  summary: string;
  tone: 'danger' | 'warn' | 'info';
  icon: 'power' | 'cold' | 'co' | 'pipe' | 'food' | 'car';
  first: string;
  steps: PlaybookStep[];
  dont: string[];
  emergency: string;
  guide: string;
}

export const PLAYBOOKS: Playbook[] = [
  {
    id: 'outage',
    title: 'The power is out',
    short: 'Power out',
    summary: 'The first hour sets up the next two days. Keep the cold in the fridge, the heat safe and the phone alive.',
    tone: 'warn',
    icon: 'power',
    first: 'Keep the fridge and freezer closed. Check on the person who lives alone.',
    steps: [
      {
        title: 'Report it and note the time',
        detail: 'Call the utility. Do not assume a neighbour has reported it. Start the outage clock in Frostline and write the time down.',
      },
      {
        title: 'Check the safe heat',
        detail: 'Use flashlights, not candles. A generator stays outside, 6 m from every opening. Never use the oven, a grill or a camp stove for heat.',
      },
      {
        title: 'Check the CO alarm',
        detail: 'If it beeps, get everyone outside and call 911. Do not test it by smell. Carbon monoxide has no smell.',
      },
      {
        title: 'Close the warm room',
        detail: 'Choose one small room. Close the doors of unused rooms. Put towels at the door gaps. Move water, medicine, lights and blankets in.',
      },
      {
        title: 'Check the people',
        detail: 'Call or knock on the doors of anyone who lives alone, is 65+, needs power for medical equipment or has no vehicle. Mark them in the street list.',
      },
      {
        title: 'Watch the temperature',
        detail: 'Keep the warm room above 18 °C. Below our 12 °C planning line, leave for a warmer place. Check the pipes when the outdoor temperature drops below −7 °C.',
      },
      {
        title: 'Protect the pipes',
        detail: 'Open cabinet doors on outside walls. Drip the farthest faucet. If the house drops below 5 °C, shut off the main water valve and drain the lines.',
      },
    ],
    dont: [
      'Do not open the fridge to look around.',
      'Do not run a generator or grill indoors.',
      'Do not use candles for light.',
      'Do not wait for the room to feel cold before you plan to leave.',
    ],
    emergency: 'Call 911 for chest pain, trouble breathing, confusion, a CO alarm or a fire.',
    guide: 'stay-warm-without-heat',
  },
  {
    id: 'cold',
    title: 'The house is getting cold',
    short: 'Getting cold',
    summary: 'One warm room, dry layers and a clear leave rule. Cold rooms harm older people and babies first.',
    tone: 'info',
    icon: 'cold',
    first: 'Move everyone into one small room. Put on a hat and dry socks.',
    steps: [
      {
        title: 'Make the warm room',
        detail: 'Pick a small room with sun and a door. Close the door. Hang a blanket over the window. Put a towel at the bottom of the door.',
      },
      {
        title: 'Layer up',
        detail: 'Thin base layer, warm middle layer, dry socks, hat and gloves. Change wet clothes at once. Wrap blankets around shoulders, not just the bed.',
      },
      {
        title: 'Eat and drink',
        detail: 'Eat regular meals and drink warm drinks. Do not use alcohol to warm up. It makes the body lose heat faster.',
      },
      {
        title: 'Measure the room',
        detail: 'Put a thermometer in the room. Above 18 °C is comfortable. Between 12 °C and 18 °C, add layers and plan to leave. Below our 12 °C planning line, leave if you can.',
      },
      {
        title: 'Check the vulnerable people',
        detail: 'Older adults, babies, pregnant people and anyone with heart or lung disease feel the cold first. Confusion and sleepiness are emergency signs.',
      },
      {
        title: 'Call for a warm place',
        detail: 'Call a warming centre, a friend or a neighbour. Pack medicine, charger, warm clothes and a blanket. Tell someone where you are going.',
      },
    ],
    dont: [
      'Do not use the oven or stove for heat.',
      'Do not give alcohol to a cold person.',
      'Do not rub numb skin.',
      'Do not stay to protect property.',
    ],
    emergency: 'Call 911 for confusion, fainting, slurred speech, severe shivering or cold, stiff skin.',
    guide: 'hypothermia-frostbite',
  },
  {
    id: 'co',
    title: 'I think there is carbon monoxide',
    short: 'CO alarm',
    summary: 'Carbon monoxide is colourless and odourless. Get out first, call from outside, and do not go back in.',
    tone: 'danger',
    icon: 'co',
    first: 'Get everyone outside now. Call 911 from outside. Do not go back in.',
    steps: [
      {
        title: 'Leave the building',
        detail: 'Take everyone, including pets, out the nearest door. Do not stop for belongings. Do not open windows and stay inside.',
      },
      {
        title: 'Call 911',
        detail: 'Call from outside or from a neighbour’s phone. Say that you think there is carbon monoxide and how many people are with you.',
      },
      {
        title: 'Check the people',
        detail: 'Headache, dizziness, nausea, weakness and confusion are signs. A person who is sleepy or unconscious needs an ambulance now.',
      },
      {
        title: 'Do not re-enter',
        detail: 'Stay out until the fire department says it is safe. Do not turn the furnace or generator back on to test it.',
      },
      {
        title: 'Find the source later',
        detail: 'A generator indoors, a blocked vent, a faulty furnace or a grill can cause it. A qualified technician must check the house before you use it again.',
      },
    ],
    dont: [
      'Do not stay inside to find the leak.',
      'Do not run a generator in the garage, even with the door open.',
      'Do not ignore a beeping CO alarm.',
      'Do not go back in for pets or belongings.',
    ],
    emergency: 'Call 911. In the US, Poison Control is 1-800-222-1222. Do not re-enter until the fire department says it is safe.',
    guide: 'generator-carbon-monoxide',
  },
  {
    id: 'pipes',
    title: 'A pipe is frozen or burst',
    short: 'Pipe trouble',
    summary: 'A frozen pipe can split. A burst pipe can flood the house. Shut the water off first.',
    tone: 'warn',
    icon: 'pipe',
    first: 'If water is running, shut the main valve now. If a pipe is frozen, open the faucet and warm it slowly.',
    steps: [
      {
        title: 'Shut the water off',
        detail: 'For a burst, close the main valve. Open all faucets to drain the lines. Turn off electricity to wet areas at the breaker only if you can reach it safely.',
      },
      {
        title: 'Warm a frozen pipe',
        detail: 'Turn the faucet on. Warm the pipe with a hair dryer, starting at the faucet end. Work toward the frozen spot. Never use a flame or boiling water.',
      },
      {
        title: 'Protect the area',
        detail: 'Move furniture and valuables away from water. Use towels and buckets. Do not use a wet vacuum near outlets.',
      },
      {
        title: 'Call for help',
        detail: 'Call a plumber for a burst or a pipe you cannot reach. Call your insurer and take photos before you clean up.',
      },
      {
        title: 'Prevent the next one',
        detail: 'Open cabinet doors. Drip the farthest faucet. Keep the heat at 20 °C. Insulate the pipe before the next cold night.',
      },
    ],
    dont: [
      'Do not use a torch or open flame.',
      'Do not pour boiling water on a pipe.',
      'Do not walk through water near outlets.',
      'Do not ignore a faucet that stops dripping.',
    ],
    emergency: 'Water near the electrical panel or a gas appliance: leave the house and call 911 or your utility.',
    guide: 'frozen-pipes',
  },
  {
    id: 'food',
    title: 'The fridge has been off for hours',
    short: 'Food safety',
    summary: 'Four hours for the fridge, 48 for a full freezer, 24 for a half-full one. When in doubt, throw it out.',
    tone: 'warn',
    icon: 'food',
    first: 'Do not taste the food. Check the clock, then check the temperature.',
    steps: [
      {
        title: 'Count the hours',
        detail: 'If the fridge was closed, food stays safe for about four hours. A full freezer holds 48 hours. A half-full freezer holds 24.',
      },
      {
        title: 'Check the temperature',
        detail: 'Use a fridge thermometer. Food above 4 °C (40 °F) for more than two hours should be thrown out.',
      },
      {
        title: 'Sort the food',
        detail: 'Throw out meat, poultry, fish, eggs, milk, soft cheese, leftovers, salads, gravy and opened canned meat after four hours.',
      },
      {
        title: 'Use the cooler',
        detail: 'If you have ice or gel packs, move the food that spoils first into a cooler at the four-hour mark. Add ice as it melts.',
      },
      {
        title: 'Record it',
        detail: 'Take a photo of what you throw out. Add a note to the log. It helps with insurance and food assistance.',
      },
    ],
    dont: [
      'Do not taste food to test it.',
      'Do not refreeze thawed food that warmed above 4 °C.',
      'Do not put food outside where animals can reach it.',
      'Do not open the fridge every hour.',
    ],
    emergency: 'Severe vomiting, dehydration or trouble breathing after eating: call 911.',
    guide: 'food-safety-outage',
  },
  {
    id: 'stranded',
    title: 'I am stranded in the car',
    short: 'Stranded',
    summary: 'Stay with the vehicle. It is easier to find and it blocks the wind. Run the engine only in short spells.',
    tone: 'info',
    icon: 'car',
    first: 'Stay in the car. Call 911 and give your location. Clear the tailpipe of snow.',
    steps: [
      {
        title: 'Call for help',
        detail: 'Call 911. Give the road, the direction you were driving and a landmark. Stay on the line if you can.',
      },
      {
        title: 'Stay with the vehicle',
        detail: 'Do not walk away unless you can see a building or help within about 100 m. The car is easier for rescuers to find.',
      },
      {
        title: 'Run the engine in short spells',
        detail: 'About 10 minutes each hour. Clear snow from the tailpipe first. Open a window slightly on the side away from the wind.',
      },
      {
        title: 'Stay warm and visible',
        detail: 'Put on hats, gloves and blankets. Move your arms and legs. Put a bright cloth on the antenna or in the window. Turn on the hazard lights.',
      },
      {
        title: 'Do not sleep with the engine running',
        detail: 'Carbon monoxide can build up if the tailpipe is blocked. If you must rest, turn the engine off first.',
      },
    ],
    dont: [
      'Do not leave the car in a whiteout.',
      'Do not run the engine with a blocked tailpipe.',
      'Do not walk on a road you cannot see.',
      'Do not leave a child or pet alone in the car.',
    ],
    emergency: 'Call 911. Tell them you are stranded, the road and whether anyone is cold, injured or short of medicine.',
    guide: 'winter-driving',
  },
];

export function findPlaybook(id: string): Playbook | undefined {
  return PLAYBOOKS.find((playbook) => playbook.id === id);
}
