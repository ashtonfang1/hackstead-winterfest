/* Plain-language winter safety guides. Each guide is written for a household,
   not for a responder. Numbers come from CDC, Ready.gov, Red Cross, CPSC,
   FDA/FoodSafety.gov, WHO and the American Heart Association. */

export type GuideCategory =
  | 'Warmth'
  | 'Water & food'
  | 'Power & heat'
  | 'Health'
  | 'Home'
  | 'Travel'
  | 'People';

export interface GuideSection {
  heading: string;
  body: string;
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  minutes: number;
  updated: string;
  key: string[];
  sections: GuideSection[];
  avoid: string[];
  emergency?: string;
  sources: { label: string; url: string }[];
}

const CDC_WINTER =
  'https://www.cdc.gov/winter-weather/safety/stay-safe-during-after-a-winter-storm-safety.html';
const READY_WINTER = 'https://www.ready.gov/winter-ready';
const RED_CROSS_WINTER =
  'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm.html';

export const GUIDES: Guide[] = [
  {
    slug: 'stay-warm-without-heat',
    title: 'Stay warm when the heat stops',
    summary:
      'Pick one room, layer up, and know the temperature at which staying home stops being safe.',
    category: 'Warmth',
    minutes: 4,
    updated: 'December 2026',
    key: [
      'Close off one small room and live in it. Heating the whole house with no heat source does not work.',
      'Wear loose layers, a hat and dry socks. Change out of damp clothes at once.',
      '18 °C (65 °F) is the lowest comfortable indoor temperature for most healthy adults. Our planning line is 12 °C (54 °F): below it, the risk rises fast for older adults, babies and people with heart or lung disease. 12 °C is a planning threshold, not an official limit.',
    ],
    sections: [
      {
        heading: 'Make one warm room',
        body: 'Choose a small room with a window that gets sun and a door you can close. Move water, snacks, medicine, a flashlight, a phone charger and blankets into it. Hang a blanket over the window at night. Put a rolled towel at the bottom of the door.',
        list: [
          'Close the doors of rooms you do not use.',
          'Open the curtains when the sun is out, and close them when it sets.',
          'Sleep in the same room as the rest of the household, if you can.',
          'Keep the room above 18 °C if possible. A thermometer costs little and removes the guesswork.',
        ],
      },
      {
        heading: 'Layer up, and stay dry',
        body: 'Wear a thin base layer, a warm middle layer such as fleece or wool, and a windproof outer layer if you go outside. A hat makes a real difference. So do dry socks and slippers. Wet clothes pull heat from your body, so change them at once.',
        list: [
          'Use blankets on your lap and shoulders, not just on the bed.',
          'Warm your hands and feet before they feel numb.',
          'Move every hour: stand up, walk around the room, make a warm drink.',
          'Eat regular meals. Your body makes heat from food.',
        ],
      },
      {
        heading: 'Use safe heat only',
        body: 'An electric space heater with a tip-over switch is safe if you keep it 1 m (3 ft) from anything that can burn and plug it straight into a wall outlet. A generator, barbecue, camp stove or fuel heater must never run indoors. Carbon monoxide kills people in storms every year.',
        list: [
          'Never use a gas oven or stove to heat a room.',
          'Never run a generator in a garage, basement or doorway.',
          'Keep a carbon monoxide alarm working on every level.',
          'Do not use candles for light. Use a flashlight or a battery lamp.',
        ],
      },
      {
        heading: 'Know when to leave',
        body: 'If the room cannot stay above our 12 °C planning line, or anyone in the household is older, very young, pregnant or unwell, go to a warm place. That can be a neighbour, a warming centre or a hotel. Do not wait until the room feels cold. A cold room can make an older person confused before they notice the danger.',
        list: [
          'Call a warming centre or your town office and ask if it is open.',
          'Pack medicine, phone, charger, warm clothes and a blanket.',
          'Tell someone where you are going and when you arrive.',
        ],
      },
    ],
    avoid: [
      'Do not use the oven, a grill or a camp stove for heat.',
      'Do not drink alcohol to warm up. It makes your body lose heat faster.',
      'Do not rub numb skin or put it directly on a radiator.',
      'Do not run a generator indoors, even with a door or window open.',
    ],
    emergency:
      'Call 911 if someone is very sleepy, confused, slurring words, shivering hard, or has cold, pale, stiff skin. These can be signs of hypothermia. Move them to a warm room and take off wet clothes while you wait.',
    sources: [
      { label: 'CDC — during and after a winter storm', url: CDC_WINTER },
      { label: 'WHO — Housing and Health Guidelines (18 °C guidance)', url: 'https://www.who.int/publications/i/item/9789241550376' },
      { label: 'Ready.gov — winter weather', url: READY_WINTER },
    ],
  },
  {
    slug: 'frozen-pipes',
    title: 'Stop pipes from freezing, and thaw them safely',
    summary:
      'A burst pipe adds a flood to a storm. A slow drip, open cabinet doors and the main shut-off prevent most damage.',
    category: 'Home',
    minutes: 4,
    updated: 'December 2026',
    key: [
      'When it is very cold, let one faucet drip a pencil-thin stream. Moving water freezes more slowly.',
      'Open the cabinet doors under sinks on outside walls so warm air reaches the pipes.',
      'Find the main water shut-off now, and tag it. In a burst, you have seconds, not minutes.',
    ],
    sections: [
      {
        heading: 'Before the cold',
        body: 'Walk around the house and find the pipes that sit on outside walls, in the garage, in the attic or under the house. Insulate them with foam sleeves. Disconnect garden hoses and close the inside valve for outside taps. Seal drafts near pipes with caulk or foam.',
        list: [
          'Find the main water shut-off. Test it once so you know it turns.',
          'Keep the house at 20 °C (68 °F) or warmer while you are home.',
          'If you leave, keep the thermostat at 13 °C (55 °F) or higher.',
          'Ask a neighbour to check the house if you are away.',
        ],
      },
      {
        heading: 'When the temperature drops',
        body: 'Open the cabinet doors under kitchen and bathroom sinks. Keep the garage door closed if a water line runs through it. Open interior doors so warm air moves between rooms. Run a slow drip from the faucet farthest from the main.',
        list: [
          'A pencil-thin stream is enough. You do not need to run it wide.',
          'If the faucet stops dripping, treat it as a frozen pipe.',
          'Check the pipes in the basement or crawlspace with your hand.',
        ],
      },
      {
        heading: 'Thaw a frozen pipe',
        body: 'Turn the faucet on. Warm the pipe with a hair dryer, starting at the faucet end and moving toward the frozen spot. You can also wrap the pipe in towels and pour warm water over them. Keep warming until water flows normally.',
        list: [
          'Never use an open flame, a blowtorch or a charcoal stove.',
          'Never pour boiling water on a pipe.',
          'Do not leave a hair dryer running unattended.',
          'If you cannot reach the pipe or water does not return, call a plumber.',
        ],
      },
      {
        heading: 'If a pipe bursts',
        body: 'Shut the main water valve at once. Open all faucets to drain the lines. Turn off electricity to any wet area at the breaker, but only if you can reach the panel without touching water. Call a plumber and your insurance company. Move furniture and valuables away from the water.',
        list: [
          'Take photos before you clean up, for the insurance claim.',
          'Use towels and buckets. Do not use a wet vacuum near outlets.',
          'If water is near the electrical panel, stay out of the room and call for help.',
        ],
      },
    ],
    avoid: [
      'Do not use a torch or open flame to thaw a pipe.',
      'Do not ignore a faucet that stops dripping.',
      'Do not turn the heat off completely when you leave in winter.',
      'Do not walk through standing water near electrical outlets.',
    ],
    emergency:
      'If water is near outlets, a breaker panel or a gas appliance, do not touch it. Leave the house and call your utility or 911.',
    sources: [
      { label: 'Red Cross — frozen pipes', url: 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm/frozen-pipes.html' },
      { label: 'Ready.gov — winter weather', url: READY_WINTER },
      { label: 'CDC — indoor safety during a winter storm', url: CDC_WINTER },
    ],
  },
  {
    slug: 'generator-carbon-monoxide',
    title: 'Run a generator without carbon monoxide poisoning',
    summary:
      'A generator keeps the lights on and can kill the household in one night. The exhaust must go outside, far from every opening.',
    category: 'Power & heat',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Run the generator outdoors only, at least 6 m (20 ft) from windows, doors and vents.',
      'Never run it in a garage, basement, porch or doorway — even with the door open.',
      'Carbon monoxide has no colour and no smell. A working alarm on every level is your only warning.',
    ],
    sections: [
      {
        heading: 'Place it correctly',
        body: 'Put the generator on a dry, level surface outside. Point the exhaust away from the house. Keep it away from windows, doors, vents and air intakes. Use a heavy outdoor extension cord long enough to keep the machine far from the house.',
        list: [
          'At least 6 m (20 ft) from every opening, and farther is better.',
          'Never below a window or near a bedroom.',
          'Keep it dry. Do not run it in rain or snow without a proper cover that does not block exhaust.',
          'Lock it or chain it so it does not walk away.',
        ],
      },
      {
        heading: 'Run it correctly',
        body: 'Read the manual. Add fuel only when the engine is off and cool. Never store fuel near a heater, pilot light or furnace. Do not connect the generator to your home wiring unless a qualified electrician has installed a transfer switch. Backfeeding can shock or kill a utility worker.',
        list: [
          'Use the right cord and do not overload the generator.',
          'Keep the generator outside while it runs, including overnight.',
          'Turn it off before you refuel.',
          'Store fuel in an approved container, away from living space.',
        ],
      },
      {
        heading: 'Know the signs of carbon monoxide',
        body: 'Early signs are headache, dizziness, weakness, nausea and confusion. Later signs include chest pain, fainting and seizures. Sleeping people can die without waking. If the alarm sounds or anyone feels ill, get everyone outside and call 911 from a phone away from the house.',
        list: [
          'Put a CO alarm on every level and near sleeping areas.',
          'Test the alarm before storm season and replace it on the manufacturer schedule.',
          'Never ignore a beeping CO alarm. Open the doors, leave, and call.',
          'Do not go back inside until the fire department says it is safe.',
        ],
      },
    ],
    avoid: [
      'Do not run a generator in a garage, even with the door open.',
      'Do not put a generator on a balcony or in a covered porch.',
      'Do not use a generator to heat a room.',
      'Do not refuel a hot generator.',
    ],
    emergency:
      'Get out of the house. Call 911. If you cannot leave, open windows and doors and call from a room away from the leak. In the US, Poison Control is 1-800-222-1222.',
    sources: [
      { label: 'CDC — carbon monoxide', url: 'https://www.cdc.gov/carbon-monoxide/about/index.html' },
      { label: 'CDC — power outage safety', url: 'https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html' },
      { label: 'CPSC — generator and heater safety', url: 'https://www.cpsc.gov/Newsroom/News-Releases/2024/Stay-Safe-While-Staying-Warm-This-Winter-CPSC-Warns-Consumers-to-be-Cautious-When-Using-Generators-Furnaces-and-Space-Heaters' },
    ],
  },
  {
    slug: 'space-heaters-and-fire',
    title: 'Use a space heater without starting a fire',
    summary: 'Keep 1 m of clear space, use a wall outlet, and turn it off when you sleep or leave.',
    category: 'Power & heat',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Keep every side of the heater at least 1 m (3 ft) from beds, curtains, clothes, paper and furniture.',
      'Plug it straight into a wall outlet. Never use a power strip or an extension cord.',
      'Turn it off when you sleep, leave the room, or leave the house.',
    ],
    sections: [
      {
        heading: 'Choose a safer heater',
        body: 'Look for a heater with a tip-over switch, an automatic shut-off and a non-glowing element. Place it on a hard, level floor. Keep children and pets away from it. Never dry clothes on or near a heater.',
        list: [
          'Do not cover the heater.',
          'Do not put it under a desk or behind a chair.',
          'Keep it away from water and wet floors.',
          'Check the cord for damage before you use it.',
        ],
      },
      {
        heading: 'Fuel heaters and fireplaces',
        body: 'Kerosene heaters are illegal in some places. Ask your fire department before you use one. Burn only the fuel the manual names. Refuel outside, with the heater off and cool. Have the chimney and furnace checked once a year. Keep a fire extinguisher near the kitchen and the heat source.',
        list: [
          'Open a window slightly if the manual says to.',
          'Never leave a fuel heater running while you sleep.',
          'Put ashes in a metal can, outside, away from the house.',
          'Keep a metal screen in front of a fireplace.',
        ],
      },
      {
        heading: 'If a fire starts',
        body: 'Get everyone out. Call 911 from outside. Close the door behind you if you can. Do not go back inside for things. If a small pan fire starts, cover it with a lid and turn off the heat. Never put water on a grease fire.',
        list: [
          'Test smoke alarms before winter.',
          'Plan two ways out of every bedroom.',
          'Pick an outside meeting place.',
          'Keep the hallway and exits clear.',
        ],
      },
    ],
    avoid: [
      'Never use the oven or stove to heat the home.',
      'Never plug a heater into a power strip.',
      'Never leave a heater on while you sleep.',
      'Never run a fuel heater in a closed room without the maker’s ventilation rules.',
    ],
    emergency: 'Fire: get out, stay out, call 911. Smoke alarm: treat it as real until you know it is not.',
    sources: [
      { label: 'CPSC — space heater safety', url: 'https://www.cpsc.gov/Newsroom/News-Releases/2024/Stay-Safe-While-Staying-Warm-This-Winter-CPSC-Warns-Consumers-to-be-Cautious-When-Using-Generators-Furnaces-and-Space-Heaters' },
      { label: 'Red Cross — winter storm safety', url: RED_CROSS_WINTER },
      { label: 'Ready.gov — power outages', url: 'https://www.ready.gov/power-outages' },
    ],
  },
  {
    slug: 'food-safety-outage',
    title: 'Keep food safe when the power fails',
    summary: 'The fridge holds cold for about 4 hours. The freezer holds 48 hours if it is full. After that, throw it out.',
    category: 'Water & food',
    minutes: 4,
    updated: 'December 2026',
    key: [
      'Keep the fridge and freezer doors closed. The fridge stays safe for about 4 hours; a full freezer for 48 hours; a half-full freezer for 24 hours.',
      'Throw out meat, poultry, fish, eggs, milk and leftovers after 4 hours without power or a cold source.',
      'Never taste food to check it. When in doubt, throw it out.',
    ],
    sections: [
      {
        heading: 'The first four hours',
        body: 'Do not open the door to look around. Every opening lets cold air out. Know what is inside without looking. If you have a cooler and ice or frozen gel packs, move the food that spoils first — meat, fish, milk, leftovers — into the cooler at the four-hour mark.',
        list: [
          'Keep a fridge thermometer inside. The fridge should be 4 °C (40 °F) or colder.',
          'Group food together to help it stay cold.',
          'Fill empty space in the freezer with frozen water bottles before a storm.',
          'Freeze water bottles now so you have ice later.',
        ],
      },
      {
        heading: 'After four hours',
        body: 'Discard perishable food that has been above 4 °C (40 °F) for more than 2 hours. That includes meat, poultry, seafood, eggs, milk, soft cheese, cooked leftovers, salads, gravy and opened canned meat. Hard cheese, butter, bread, jam and canned food usually last longer, but check each item.',
        list: [
          'Throw out anything with an unusual colour, smell or texture.',
          'Never taste it to decide.',
          'Do not refreeze food that has thawed and warmed above 4 °C.',
          'Take photos of what you throw out for insurance or food assistance.',
        ],
      },
      {
        heading: 'Use the cold outside — carefully',
        body: 'If it is below 4 °C outside, you can store sealed food in a cooler outdoors. Keep it away from animals and out of the sun. Do not put food directly in snow, and do not use the car as a fridge unless it stays cold. Bring food back inside before it warms.',
        list: [
          'Label the cooler with the date and time.',
          'Keep raw meat away from ready-to-eat food.',
          'Melted ice means the cooler is warming. Add more ice or cook the food.',
        ],
      },
      {
        heading: 'Medicine that needs the fridge',
        body: 'Some medicines, such as insulin, need to stay cold. Ask your pharmacist what to do before a storm. A closed fridge stays cold for hours. If the power will be out for a day or more, follow the label or your pharmacist’s advice. Do not throw away a life-saving medicine without advice.',
      },
    ],
    avoid: [
      'Do not open the fridge to check every hour.',
      'Do not taste food to see if it is safe.',
      'Do not refreeze thawed food that warmed above 4 °C.',
      'Do not store food outside where animals can reach it.',
    ],
    emergency: 'Food poisoning can cause severe illness. Call 911 for trouble breathing, fainting or signs of dehydration.',
    sources: [
      { label: 'CDC — keep food safe after an emergency', url: 'https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html' },
      { label: 'FoodSafety.gov — food safety during a power outage', url: 'https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage' },
      { label: 'FDA — food and water safety during outages', url: 'https://www.fda.gov/food/buy-store-serve-safe-food/food-and-water-safety-during-power-outages-and-floods' },
    ],
  },
  {
    slug: 'hypothermia-frostbite',
    title: 'Spot hypothermia and frostbite early',
    summary: 'Confusion and sleepiness are emergency signs. Warm the centre of the body and call 911.',
    category: 'Health',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Hypothermia signs: shivering, exhaustion, confusion, fumbling hands, memory loss, slurred speech and drowsiness. In babies: bright red, cold skin and very low energy.',
      'A body temperature below 35 °C (95 °F) is an emergency. Call 911.',
      'Frostbite signs: white or grey-yellow skin, skin that feels firm or waxy, and numbness.',
    ],
    sections: [
      {
        heading: 'Hypothermia: what to do',
        body: 'Move the person to a warm room. Take off wet clothes. Warm the centre of the body first: chest, neck, head and groin. Use dry blankets, skin-to-skin contact and warm drinks if the person is awake and can swallow. Do not give alcohol. Handle the person gently.',
        list: [
          'Call 911 for any confusion, fainting or severe shivering.',
          'Start CPR if the person is not breathing and has no pulse.',
          'Keep warming until help arrives.',
          'Do not put the person in a hot bath or shower.',
        ],
      },
      {
        heading: 'Frostbite: what to do',
        body: 'Get out of the cold. Remove wet clothes and jewellery near the frozen area. Warm the area in water that is warm to the touch — not hot — until the skin looks normal and feels warm. Cover it with a dry cloth. Do not rub or massage the skin.',
        list: [
          'Do not use a fireplace, radiator, heat lamp or boiling water.',
          'Do not walk on frostbitten feet unless you must.',
          'Do not break blisters.',
          'Get medical care for any serious frostbite.',
        ],
      },
      {
        heading: 'Wind chill and exposure',
        body: 'Wind chill is what the cold feels like on your skin. When it is very cold and windy, exposed skin can freeze in 10 to 30 minutes. Cover every part of the body. Shorten outdoor tasks. Go inside at the first sign of numbness or confusion.',
        list: [
          'Wear a hat, gloves and a scarf over your mouth.',
          'Change wet gloves and socks at once.',
          'Check on older neighbours and people who live alone.',
          'Do not ignore shivering. It is the first warning.',
        ],
      },
    ],
    avoid: [
      'Do not rub frostbitten skin with snow.',
      'Do not give alcohol to someone who is cold.',
      'Do not warm someone too fast with direct heat.',
      'Do not leave a confused person alone.',
    ],
    emergency: 'Call 911 for confusion, fainting, very low body temperature, severe frostbite or if someone is not breathing.',
    sources: [
      { label: 'CDC — winter weather safety', url: CDC_WINTER },
      { label: 'CDC — preventing frostbite', url: 'https://www.cdc.gov/winter-weather/prevention/preventing-frostbite.html' },
      { label: 'NOAA — wind chill', url: 'https://www.noaa.gov/jetstream/synoptic/wind-chill' },
    ],
  },
  {
    slug: 'shovelling-safely',
    title: 'Shovel snow without hurting your heart',
    summary: 'Snow shovelling is hard exercise. Push, do not lift, work in short spells, and stop for chest pain.',
    category: 'Health',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'People with heart disease, high blood pressure or a previous heart attack or stroke should not shovel snow.',
      'Push the snow instead of lifting it. Work in short spells and rest between them.',
      'Stop at once for chest pain, pressure, lightheadedness or a pounding heart. Call 911 if it does not pass.',
    ],
    sections: [
      {
        heading: 'Before you start',
        body: 'Warm up indoors for a few minutes. Wear layers you can remove and boots with grip. Do not shovel after a heavy meal or after drinking alcohol. If you are older, unfit or have a heart condition, ask someone else or hire help. A cleared path is not worth a heart attack.',
        list: [
          'Check the wind chill before you go out.',
          'Tell someone you are going outside.',
          'Take a phone with you.',
          'Stretch your arms and back first.',
        ],
      },
      {
        heading: 'Work in short spells',
        body: 'Push the snow to the side in small loads. Keep the shovel close to your body. Bend your knees and keep your back straight if you must lift. Take a rest every 10 to 15 minutes. Go inside if you feel tired or cold.',
        list: [
          'Shovel early, before snow turns to ice.',
          'Clear a path to the door, the vents and the mailbox.',
          'Do not throw snow over your shoulder.',
          'Drink water.',
        ],
      },
      {
        heading: 'Stop signs',
        body: 'Chest pain or pressure, pain in the arm, jaw or back, shortness of breath, lightheadedness, a cold sweat or a pounding heart are warning signs. Stop, sit down and call 911 if they do not pass in a few minutes. Do not drive yourself.',
        list: [
          'Do not “push through” the pain.',
          'Chew aspirin only if a doctor has told you to.',
          'Tell the dispatcher you were shovelling.',
          'Keep the phone by the door.',
        ],
      },
      {
        heading: 'Snowblowers',
        body: 'Keep hands and feet away from the auger and chute. Turn the machine off before you clear a clog. Never put your hand in the chute. Add fuel only when the engine is off and cool. Keep children and pets away while it runs.',
      },
    ],
    avoid: [
      'Do not shovel if you have heart symptoms or a heart condition.',
      'Do not lift heavy, wet snow with your back.',
      'Do not clear a snowblower chute with your hand.',
      'Do not drink alcohol before or during shovelling.',
    ],
    emergency: 'Chest pain, fainting or severe shortness of breath: call 911. Do not drive yourself to the hospital.',
    sources: [
      { label: 'American Heart Association — snow shovelling', url: 'https://newsroom.heart.org/news/snow-shoveling-can-be-hazardous-to-your-heart' },
      { label: 'CDC — winter weather safety', url: CDC_WINTER },
    ],
  },
  {
    slug: 'winter-driving',
    title: 'Drive in winter, and survive being stranded',
    summary: 'Clear the car, slow down, leave space, and if you get stuck, stay in the vehicle.',
    category: 'Travel',
    minutes: 4,
    updated: 'December 2026',
    key: [
      'Clear all snow and ice from the windows, roof, lights and mirrors before you move.',
      'Do not use cruise control. Leave 5 to 6 seconds of space, not 3 to 4.',
      'If you get stuck, stay in the car. Run the engine about 10 minutes each hour and keep the tailpipe clear of snow.',
    ],
    sections: [
      {
        heading: 'Before you leave',
        body: 'Check the forecast and the road conditions. Tell someone your route and when you expect to arrive. Keep the fuel tank above half. Carry a phone charger, blanket, boots, gloves, hat, shovel, scraper, jumper cables, sand or cat litter, a flashlight and snacks.',
        list: [
          'Clean the roof. Flying snow blinds the driver behind you.',
          'Check the tires, lights, washer fluid and antifreeze.',
          'Put a bright flag or a reflective vest in the car.',
          'Bring water and any medicine you need.',
        ],
      },
      {
        heading: 'On the road',
        body: 'Slow down and steer smoothly. Leave more space than usual, especially on bridges and overpasses, which freeze first. Do not pass a plow. Turn on your lights. If the weather is worse than you expected, turn around or stop somewhere safe.',
        list: [
          'No cruise control on wet, icy or snowy roads.',
          'Brake early and gently.',
          'Give snowplows room. They cannot see you.',
          'Do not drive through moving water or deep snow.',
        ],
      },
      {
        heading: 'If you get stranded',
        body: 'Stay in the vehicle. It is easier for rescuers to find, and it protects you from the wind. Call 911 and give your location. Run the engine and heater for about 10 minutes each hour. Clear snow from the tailpipe. Open a window slightly on the side away from the wind.',
        list: [
          'Put a bright cloth on the antenna or in the window.',
          'Move your arms and legs to stay warm.',
          'Do not sleep with the engine running in an enclosed space.',
          'Leave the car only if you can see help within about 100 yards (90 m).',
        ],
      },
      {
        heading: 'Do not leave pets or children in the car',
        body: 'A car loses heat fast. Never leave a child or a pet alone in a cold car, even for a short stop. If you must travel with a pet, bring a carrier, a blanket and water.',
      },
    ],
    avoid: [
      'Do not use cruise control in winter weather.',
      'Do not run the engine with the tailpipe blocked by snow.',
      'Do not leave the car in a whiteout unless you can see a building.',
      'Do not drive around a road-closed barrier.',
    ],
    emergency: 'Stranded or in a crash: call 911. Stay in the car, keep the tailpipe clear, and run the engine only about 10 minutes each hour.',
    sources: [
      { label: 'Ready.gov — car safety', url: 'https://www.ready.gov/car' },
      { label: 'Red Cross — winter storm safety', url: RED_CROSS_WINTER },
      { label: 'NWS — winter weather safety', url: 'https://www.weather.gov/wrn/winter_hazard_infographics' },
    ],
  },
  {
    slug: 'phone-and-power',
    title: 'Keep your phone working when the grid fails',
    summary: 'Charge early, carry a power bank, keep the phone warm, and write the important numbers on paper.',
    category: 'Power & heat',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Charge every phone and power bank before the storm. A power bank can give a phone two or three full charges.',
      'Text instead of calling when the network is busy. A text often gets through when a call does not.',
      'Keep a paper list of numbers: utility, warming centre, hospital, out-of-area contact.',
    ],
    sections: [
      {
        heading: 'Before the storm',
        body: 'Charge phones, tablets, power banks, medical devices and any battery radios. Test the cables. Put a charger in the car. Download offline maps and save the household plan and brief to the phone.',
        list: [
          'Turn on battery saver before the power fails, not after.',
          'Lower the screen brightness.',
          'Close apps you do not need.',
          'Keep the phone out of the cold. Cold drains the battery.',
        ],
      },
      {
        heading: 'During an outage',
        body: 'Use the phone for essential calls and messages. Send one message to your check-in person with your status and location. Charge from a power bank during the day, when you do not need the light. Do not drain the bank on games or video.',
        list: [
          'Text “safe” or “need help” to your contact list.',
          'Use the phone’s flashlight only in short bursts.',
          'If the network is down, try again later. Do not keep redialling.',
          'Write down times and events in the Frostline log.',
        ],
      },
      {
        heading: 'If the phone dies',
        body: 'A paper copy of your contacts and plan still works. Keep it in the same place as the flashlights. If you have a car charger, run the car outdoors for a short time to charge — never leave a car running in a closed garage.',
        list: [
          'Print the Frostline brief and fridge card.',
          'Keep a spare charging cable in the kit.',
          'Ask a neighbour with power for a short charge if it is safe.',
        ],
      },
    ],
    avoid: [
      'Do not call everyone at once. Text first.',
      'Do not leave a phone on a cold windowsill.',
      'Do not charge a phone from a generator indoors.',
      'Do not rely only on the phone for emergency numbers.',
    ],
    emergency: 'If someone is hurt, call 911 first. If the call fails, text 911 if your area supports it, or go to a neighbour or a main road for help.',
    sources: [
      { label: 'Ready.gov — build a kit', url: 'https://www.ready.gov/kit' },
      { label: 'FEMA — communication plan', url: 'https://www.ready.gov/plan' },
      { label: 'Red Cross — winter storm safety', url: RED_CROSS_WINTER },
    ],
  },
  {
    slug: 'pets-in-cold',
    title: 'Keep pets safe in a winter storm',
    summary: 'Bring them inside, give them unfrozen water, and pack their food and medicine in the go-bag.',
    category: 'People',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Bring pets inside. A doghouse is not enough in a severe storm.',
      'Check paws for ice, salt and antifreeze. Wipe them when they come in.',
      'Pack pet food, water, medicine, a leash or carrier and a blanket in the emergency kit.',
    ],
    sections: [
      {
        heading: 'In the cold',
        body: 'Short-haired, small, old or sick animals feel the cold first. Go outside with them and keep walks short. Never leave a pet in a car in cold weather. A car holds the cold like a fridge. Wipe paws after a walk so they do not lick off salt or antifreeze.',
        list: [
          'Give water, not snow. Snow does not replace drinking water.',
          'Keep antifreeze out of reach. It tastes sweet and is deadly.',
          'Make a warm, draft-free bed away from the floor.',
          'Check outdoor cats and animals after a storm.',
        ],
      },
      {
        heading: 'In an outage',
        body: 'Pets need water and warmth too. Keep them in the warm room with the household. A blanket and a covered carrier help. Do not use a space heater near a pet. If you go to a shelter, call first: many do not take pets. Have a plan for a pet-friendly hotel or a neighbour.',
        list: [
          'Pack three days of food in a sealed container.',
          'Bring bowls, a leash, a carrier and any medicine.',
          'Bring a copy of vaccination records if you may need a shelter.',
          'Never leave a pet behind without water and a way to stay warm.',
        ],
      },
    ],
    avoid: [
      'Do not leave a pet in a cold car.',
      'Do not let a pet drink from a frozen puddle or a street puddle.',
      'Do not shave a double-coated dog in winter.',
      'Do not assume a shelter takes pets. Call first.',
    ],
    emergency: 'A pet that is shivering hard, weak, confused or has cold ears and paws may have hypothermia. Call a vet now.',
    sources: [
      { label: 'Red Cross — pet disaster preparedness', url: 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/pet-disaster-preparedness.html' },
      { label: 'ASPCA — cold weather safety', url: 'https://www.aspca.org/pet-care/general-pet-care/cold-weather-safety-tips' },
    ],
  },
  {
    slug: 'medicines-and-devices',
    title: 'Keep medicine and medical devices running',
    summary: 'Refill early, keep a written list, and ask your utility and doctor about a priority plan.',
    category: 'Health',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Refill prescriptions before the storm. Aim for at least 7 days of medicine in the kit; a month is better in winter.',
      'Ask your utility about a medical priority or life-support registry. Most are opt-in.',
      'Know how long each device runs on battery, and what you will do when it runs out.',
    ],
    sections: [
      {
        heading: 'Before the storm',
        body: 'List every medicine, the dose, and the pharmacy. Put a copy in the go-bag and on the fridge. Refill what you can. Ask the pharmacist which medicines need refrigeration and what to do in an outage. Charge every medical device and spare battery.',
        list: [
          'Keep medicine in a waterproof bag.',
          'Include glasses, contacts and hearing-aid batteries.',
          'Write down allergies and the name of your doctor.',
          'Tell your check-in person where the medicine is kept.',
        ],
      },
      {
        heading: 'Power-dependent equipment',
        body: 'Oxygen concentrators, dialysis machines, infusion pumps and some beds need power. Call the utility and ask for the medical priority list. Ask your supplier for a backup and for the runtime. Plan a place to go with power if the outage will be long.',
        list: [
          'Write the device runtime on a card near the machine.',
          'Keep a charged backup battery if you have one.',
          'Ask your doctor or supplier for an emergency plan.',
          'Call 911 if the device fails and the person needs it to breathe.',
        ],
      },
      {
        heading: 'Refrigerated medicine',
        body: 'Insulin and some other medicines need cold storage. A closed fridge stays cold for hours. If the power is out for a day or more, follow the label or call your pharmacist. Do not throw away a life-saving medicine without advice. Use a cooler with ice packs if you must move it.',
      },
    ],
    avoid: [
      'Do not skip a refill because the storm “might miss”.',
      'Do not store medicine in a car or a freezing garage.',
      'Do not wait for the battery to die before you call for help.',
      'Do not assume the utility knows about your equipment.',
    ],
    emergency: 'Device failure or a medical emergency: call 911. Tell them the device and the power situation.',
    sources: [
      { label: 'Red Cross — survival kit supplies', url: 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html' },
      { label: 'CDC — power outage safety', url: 'https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html' },
    ],
  },
  {
    slug: 'after-the-storm',
    title: 'After the storm: the dangers do not end',
    summary: 'Clear vents, avoid downed lines, check food, and do not climb on a snowy roof.',
    category: 'Home',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Clear snow and ice from furnace, dryer and fireplace vents outside. A blocked vent sends carbon monoxide into the house.',
      'Stay at least 10 m (33 ft) away from downed power lines, and call the utility.',
      'Do not climb on a snowy roof. Ice dams and snow loads are dangerous.',
    ],
    sections: [
      {
        heading: 'Check the house from outside',
        body: 'Walk around the house and look at the vents, the roof, the gutters and the power line. Clear the vents with a broom or shovel, never with your hands near a running furnace. Look for ice dams: thick ice at the edge of the roof that pushes water inside.',
        list: [
          'Keep the furnace and dryer vents clear all winter.',
          'Knock snow off low bushes, not the roof.',
          'Do not stand under icicles.',
          'Call a professional for roof snow or ice dams.',
        ],
      },
      {
        heading: 'Power lines and generators',
        body: 'Treat every downed line as live. Stay back at least 10 m (33 ft) and keep children and pets away. Call the utility and 911 if it is sparking or blocking a road. Do not plug a generator into the house wiring without a transfer switch.',
        list: [
          'Do not drive over a downed line.',
          'Do not touch a line with a broom, branch or tool.',
          'Turn the generator off before you refuel.',
          'Keep the generator outside while it runs.',
        ],
      },
      {
        heading: 'Food, water and damage',
        body: 'Check the fridge and freezer temperatures. Throw out food that warmed above 4 °C (40 °F) for more than 2 hours. If the water utility issued a boil-water notice, follow it. Take photos of damage before you clean up, and call your insurer.',
        list: [
          'Do not drink tap water until the utility says it is safe.',
          'Boil water for one minute if told to.',
          'Document damage with photos and receipts.',
          'Check on neighbours, especially those who live alone.',
        ],
      },
    ],
    avoid: [
      'Do not climb on a snowy roof.',
      'Do not touch a downed power line.',
      'Do not run a generator indoors after the storm.',
      'Do not eat food you are unsure about.',
    ],
    emergency: 'Downed line, gas smell, fire or a medical emergency: call 911 and get away from the danger.',
    sources: [
      { label: 'CDC — after a winter storm', url: CDC_WINTER },
      { label: 'Ready.gov — winter weather', url: READY_WINTER },
      { label: 'Red Cross — winter storm safety', url: RED_CROSS_WINTER },
    ],
  },
  {
    slug: 'family-communication-plan',
    title: 'Make a family communication plan',
    summary: 'One out-of-area contact, two meeting places, and a paper copy of every number.',
    category: 'People',
    minutes: 3,
    updated: 'December 2026',
    key: [
      'Pick one person outside the area as the check-in contact. If local lines are busy, that call often gets through.',
      'Agree on two meeting places: one near home and one outside the neighbourhood.',
      'Keep a paper copy of names, numbers, medicines and insurance in every go-bag.',
    ],
    sections: [
      {
        heading: 'Who calls whom',
        body: 'Choose an out-of-area relative or friend. Everyone in the household sends that person one short message: safe, where, and what they need. The contact can then update everyone else. This keeps local lines free for emergencies.',
        list: [
          'Write the contact’s number on paper.',
          'Agree on a check-in time, morning and evening.',
          'Use text first when the network is busy.',
          'Tell children the plan in simple words.',
        ],
      },
      {
        heading: 'Where to meet',
        body: 'Pick a place near home, such as the front porch or a neighbour’s step, and a place outside the neighbourhood, such as a library or a community centre. If the roads are closed, the near place is the one that matters.',
        list: [
          'Draw the route on a paper map.',
          'Name a backup for each place.',
          'Tell everyone which place to use for which emergency.',
          'Practise once, in daylight.',
        ],
      },
      {
        heading: 'What to write down',
        body: 'Make a household card: names, birthdates, medicines, allergies, doctor, pharmacy, insurance, utility, school and work numbers. Put a copy in the kit, the car and the fridge. Give a copy to your check-in person.',
        list: [
          'Include the name of a neighbour with a key.',
          'Include pet details and the vet.',
          'Include any access needs: stairs, oxygen, hearing, language.',
          'Review it once a year.',
        ],
      },
    ],
    avoid: [
      'Do not rely on one phone for all numbers.',
      'Do not choose a contact inside the same storm area.',
      'Do not leave children without a simple written plan.',
      'Do not post your location publicly during an emergency.',
    ],
    sources: [
      { label: 'Ready.gov — make a plan', url: 'https://www.ready.gov/plan' },
      { label: 'FEMA — communication plan', url: 'https://www.ready.gov/plan' },
    ],
  },
  {
    slug: 'warming-centres',
    title: 'When to go to a warming centre',
    summary: 'If the house cannot stay warm, leave early. Bring medicine, chargers and a blanket.',
    category: 'People',
    minutes: 2,
    updated: 'December 2026',
    key: [
      'Go before the room drops below our 12 °C (54 °F) planning line, or sooner if someone is older, pregnant, very young or unwell.',
      'Call first if you can: opening times and pet rules change.',
      'Bring medicine, phone, charger, ID, warm clothes and a blanket.',
    ],
    sections: [
      {
        heading: 'Decide early',
        body: 'A warming centre is safer than a cold house. The trip is easier in daylight, before the roads freeze. If you have no vehicle, ask a neighbour or call the town. Do not wait for the room to become dangerous.',
        list: [
          'Find the nearest centre and save the address.',
          'Ask if it takes pets or has a pet plan.',
          'Tell your check-in person where you are going.',
          'Take a printed copy of your brief.',
        ],
      },
      {
        heading: 'What to bring',
        body: 'Pack for a day or two: medicine, phone and charger, ID, insurance card, cash, warm layers, a blanket, snacks, water and something to pass the time. Bring a mask if you may be in a crowded room.',
        list: [
          'Label your bags.',
          'Keep medicine with you, not in a checked bag.',
          'Bring a list of your medicines and allergies.',
          'Sign in when you arrive so your family can find you.',
        ],
      },
      {
        heading: 'At the centre',
        body: 'Tell staff about any medical need, mobility need or language need. Keep your phone charged. Check in with your out-of-area contact. Do not leave without telling someone where you are going.',
      },
    ],
    avoid: [
      'Do not stay in a cold house to protect property.',
      'Do not leave a vulnerable person alone at home.',
      'Do not bring a pet without checking the rules.',
      'Do not leave medicine in a cold car.',
    ],
    sources: [
      { label: 'Ready.gov — winter weather', url: READY_WINTER },
      { label: 'Red Cross — winter storm safety', url: RED_CROSS_WINTER },
    ],
  },
];

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Warmth',
  'Water & food',
  'Power & heat',
  'Health',
  'Home',
  'Travel',
  'People',
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
