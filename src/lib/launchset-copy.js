// launchset-copy.js: deterministic screenshot-copy engine for Launchset.
// No imports, no network, no randomness. Build: node build.mjs (source in src/).
// Launchset copy engine: project vocabulary for the twelve categories the app sorts by.

const CATEGORIES = {
  finance: {
    plural: 'bills', sing: 'bill', verb: 'split', act: 'Split', place: 'one list',
    crowd: 'shared bills', tone: 'plain',
    places: ['one list', 'one tab', 'one place'],
    words: ['the total', 'who owes what', 'the balance', 'each share', 'the receipt']
  },
  fitness: {
    plural: 'workouts', sing: 'workout', verb: 'track', act: 'Start', place: 'one log',
    crowd: 'missed sessions', tone: 'direct',
    places: ['one log', 'one screen', 'the same log'],
    words: ['this week', 'your streak', 'the pace', 'each set', 'the recovery']
  },
  social: {
    plural: 'messages', sing: 'message', verb: 'keep', act: 'Reply', place: 'one inbox',
    crowd: 'noisy groups', tone: 'plain',
    places: ['one inbox', 'one thread', 'one list'],
    words: ['the thread', 'who replied', 'the group', 'each ping', 'the unread']
  },
  photos: {
    plural: 'photos', sing: 'photo', verb: 'sort', act: 'Open', place: 'one album',
    crowd: 'a full camera roll', tone: 'warm',
    places: ['one album', 'one screen', 'one roll'],
    words: ['the roll', 'the album', 'each shot', 'the edit', 'the light']
  },
  productivity: {
    plural: 'projects', sing: 'project', verb: 'run', act: 'Open', place: 'one board',
    crowd: 'too many tabs', tone: 'direct',
    places: ['one board', 'one list', 'one screen'],
    words: ['the board', 'what is due', 'the sprint', 'each task', 'the handoff']
  },
  travel: {
    plural: 'trips', sing: 'trip', verb: 'plan', act: 'Plan', place: 'one plan',
    crowd: 'scattered bookings', tone: 'warm',
    places: ['one plan', 'one list', 'one screen'],
    words: ['the route', 'the booking', 'each stop', 'the itinerary', 'the gate']
  },
  shopping: {
    plural: 'orders', sing: 'order', verb: 'track', act: 'Shop', place: 'one cart',
    crowd: 'half-filled carts', tone: 'plain',
    places: ['one cart', 'one list', 'one screen'],
    words: ['the cart', 'the price', 'each order', 'the delivery', 'the deal']
  },
  food: {
    plural: 'recipes', sing: 'recipe', verb: 'cook', act: 'Cook', place: 'one list',
    crowd: 'weeknight dinners', tone: 'warm',
    places: ['one list', 'one screen', 'one plan'],
    words: ['the recipe', 'the oven', 'each ingredient', 'the table', 'the prep']
  },
  music: {
    plural: 'playlists', sing: 'playlist', verb: 'play', act: 'Listen', place: 'one queue',
    crowd: 'long commutes', tone: 'quiet',
    places: ['one queue', 'one list', 'one screen'],
    words: ['the queue', 'the track', 'each mix', 'the chorus', 'the volume']
  },
  education: {
    plural: 'lessons', sing: 'lesson', verb: 'learn', act: 'Study', place: 'one course',
    crowd: 'half-read chapters', tone: 'direct',
    places: ['one course', 'one list', 'one screen'],
    words: ['the lesson', 'the quiz', 'each chapter', 'the review', 'the score']
  },
  utilities: {
    plural: 'files', sing: 'file', verb: 'keep', act: 'Back up', place: 'one place',
    crowd: 'too many files', tone: 'calm',
    places: ['one place', 'one folder', 'one screen'],
    words: ['the file', 'the backup', 'each folder', 'the search', 'the restore']
  },
  games: {
    plural: 'matches', sing: 'match', verb: 'play', act: 'Play', place: 'one squad',
    crowd: 'a lobby wait', tone: 'bold',
    places: ['one squad', 'one lobby', 'one screen'],
    words: ['the squad', 'the match', 'each round', 'the loadout', 'the rank']
  }
};

// Words that point at a category when they appear in the name or on screen.
const CATEGORY_KEYWORDS = {
  finance: ['split', 'bill', 'settle', 'expense', 'owes', 'owed', 'pay', 'wallet', 'budget', 'invoice', 'bank', 'money', 'cash', 'tax', 'receipt', 'balance'],
  fitness: ['workout', 'run', 'step', 'gym', 'training', 'calorie', 'rep', 'lift', 'streak', 'sleep', 'focus', 'meditat', 'breathe', 'health', 'dose', 'heart', 'pace', 'recovery'],
  social: ['chat', 'message', 'inbox', 'conversation', 'reply', 'mute', 'call', 'friend', 'group', 'story', 'follow', 'post', 'feed'],
  photos: ['photo', 'camera', 'album', 'gallery', 'edit', 'filter', 'memories', 'roll', 'video', 'clip', 'reel', 'shot'],
  productivity: ['project', 'team', 'board', 'kanban', 'schedule', 'meeting', 'task', 'due', 'note', 'notes', 'list', 'todo', 'write', 'journal', 'plan'],
  travel: ['trip', 'flight', 'hotel', 'itinerary', 'booking', 'map', 'travel', 'route', 'gate', 'stay', 'pack'],
  shopping: ['cart', 'shop', 'order', 'price', 'deal', 'wishlist', 'checkout', 'store', 'delivery', 'buy', 'sale'],
  food: ['recipe', 'cook', 'meal', 'order', 'delivery', 'restaurant', 'menu', 'dinner', 'kitchen', 'ingredient', 'grocer'],
  music: ['playlist', 'song', 'track', 'listen', 'podcast', 'audio', 'queue', 'mix', 'album', 'artist'],
  education: ['course', 'lesson', 'learn', 'quiz', 'study', 'flashcard', 'exam', 'chapter', 'class', 'tutor', 'score'],
  utilities: ['vault', 'file', 'files', 'backup', 'document', 'passport', 'insurance', 'warranty', 'storage', 'folder', 'encrypt', 'restore', 'pdf', 'clean', 'battery', 'wifi'],
  games: ['game', 'match', 'squad', 'lobby', 'player', 'level', 'score', 'battle', 'rank', 'quest', 'loadout', 'arena']
};

// Words that mark a screenshot line as app chrome, not a feature.
const CHROME_WORDS = new Set(('home files backup settings groups add activity you tonight focus sounds ' +
  'search menu profile account help about share edit delete cancel done save next back close skip continue ' +
  'log in sign up sign in get started learn more see all view all open now new try play pause start stop ' +
  'am pm notifications privacy terms support upgrade pro free premium subscription restore purchase ' +
  'tab bar status bar wifi battery cellular signal').split(' '));

const CHROME_PATTERNS = [
  /^\d{1,2}:\d{2}\s*(am|pm)?$/i,
  /^\d{1,3}\s*%$/,
  /^[^a-z0-9]+$/i,
  /^[\d.,\s₹$€£]+$/,
  /^(lte|5g|4g|3g|wi-?fi)$/i,
  /^[a-z]{1,3}$/i
];

const FEATURE_STOP = new Set(('all everything more less none yes no on off ok okay ' +
  'this that these those here there today tomorrow yesterday now later soon').split(' '));

// Neutral feature lines per category, used only when the screenshots support no real label.
const FALLBACK_FEATURES = {
  finance: ['Split any bill between friends', 'See who still owes what', 'Settle up without the maths', 'Keep every group in one list', 'Read the total off a receipt', 'Add a bill in two taps'],
  fitness: ['Log a workout in two taps', 'See the week at a glance', 'Keep a streak going', 'Compare this month to last', 'Add a set without leaving the gym', 'See your best so far'],
  social: ['Keep every conversation in one list', 'Mute a group without leaving it', 'Find an old message fast', 'Reply from the lock screen', 'Pin the people you answer', 'Search a thread by a word'],
  photos: ['Sort a camera roll fast', 'Keep albums you actually open', 'Find a photo by what is in it', 'Free up space without losing shots', 'Share a set in one link', 'Hide the shots you keep private'],
  productivity: ['Keep every project on one board', 'See what is due this week', 'Assign without a meeting', 'Close the tab and pick it up later', 'Move a card with one hand', 'Filter to just your work'],
  travel: ['Keep every booking in one plan', 'See the day at a glance', 'Save places before you go', 'Share the plan with who is coming', 'Add a booking from an email', 'Keep the times in your own zone'],
  shopping: ['Track every order in one place', 'Keep a list for later', 'Compare before you buy', 'Reorder what you buy often', 'Save a link and come back', 'See what arrives this week'],
  food: ['Keep the recipes you cook', 'Plan the week in one list', 'Scale a recipe for the table', 'Shop straight from the list', 'Save a recipe from a link', 'Tick off what you already have'],
  music: ['Keep a queue ready', 'Save what you find', 'Pick up where you stopped', 'Play without the screen on', 'Build a list for the drive', 'Skip without unlocking'],
  education: ['Study in short sessions', 'Keep every lesson in one place', 'Test yourself as you go', 'Pick up where you left off', 'Save a card for later', 'See what is due next'],
  utilities: ['Keep every file together', 'Search by name or date', 'Back up on your own schedule', 'Restore anything you deleted', 'Add a file from any app', 'See what changed and when'],
  games: ['Jump into a match fast', 'Keep your squad in one list', 'See what changed since last season', 'Track every round you play', 'Check the lobby before you join', 'Keep your loadout ready']
};

// Calls to action. Short, no hype, nothing the screenshots cannot keep.
const CTA_BY_CATEGORY = {
  finance: ['Split a bill', 'Settle up', 'Start a group'],
  fitness: ['Start a workout', 'Log today', 'See your week'],
  social: ['Open the inbox', 'Reply faster', 'Mute the noise'],
  photos: ['Open the roll', 'Sort your photos', 'Make an album'],
  productivity: ['Open the board', 'Plan the week', 'Start a project'],
  travel: ['Plan the trip', 'Save the booking', 'Open the plan'],
  shopping: ['Track the order', 'Save for later', 'Start the list'],
  food: ['Cook tonight', 'Save the recipe', 'Plan the week'],
  music: ['Play something', 'Start the queue', 'Listen now'],
  education: ['Start a lesson', 'Pick up the course', 'Study today'],
  utilities: ['Back up now', 'Keep it safe', 'Open the vault'],
  games: ['Play a match', 'Check the squad', 'Join the lobby']
};

// Copy voices. Each voice is one way of writing five slides about the same app.
// Placeholders: {N} project name, {c} category plural, {c1} singular, {v} verb,
// {p} place phrase, {cr} the crowd it is for, {f} a real feature label from the shots.
// Rules: no em dashes, no exclamation marks, no hype verbs. Every string here is a
// headline candidate; the engine clamps it to the template's word and character budget.

const VOICES = {
  statement: {
    hook:    ['All your {c}, together', '{N} keeps your {c} in {p}', 'Your {c}, in {p}'],
    feature: ['{F}, one tap away', 'Every {c1} has a home', 'The small things are handled'],
    flow:    ['Open it, it is there', 'Drop it in and forget it', 'Nothing to set up'],
    proof:   ['Made for one job', 'Nothing extra to learn', 'Quiet by design'],
    close:   ['{N} on your phone', 'Start with one {c1}', 'Keep your {c} together']
  },
  verb: {
    hook:    ['{V} every {c1} in {p}', 'Keep the {c} you need', '{V} it once, keep it'],
    feature: ['Save from any screen', 'Find a {c1} by name', 'Hand it off in a tap'],
    flow:    ['Pick it, {v} it, done', 'Two taps and it is saved', 'Open, choose, go'],
    proof:   ['Built for daily use', 'No manual needed', 'Works the way you think'],
    close:   ['{V} your first {c1}', 'Try it on one {c1}', 'Get started in a minute']
  },
  beat: {
    hook:    ['Set it once. Keep it.', 'Add a {c1}. Done.', 'One place. Every {c1}.'],
    feature: ['Tap once. It stays.', 'Save it. Find it.', 'Open. Choose. Done.'],
    flow:    ['Start. Stop. Pick up.', 'In. Out. Saved.', 'Add. Sort. Forget.'],
    proof:   ['Small app. No noise.', 'Few screens. Clear jobs.', 'Fast. Quiet. Yours.'],
    close:   ['Open it. Try it.', 'One {c1}. One minute.', 'Start small. Stay.']
  },
  question: {
    hook:    ['Where did that {c1} go?', 'Tired of losing {c}?', 'Why is it always three apps?'],
    feature: ['Need it on the train?', 'What did you save last week?', 'Can you find it in a search?'],
    flow:    ['What if it took one tap?', 'Why is it always three apps?', 'Who has the latest copy?'],
    proof:   ['What would you drop?', 'Which app does one thing well?', 'Does it work offline?'],
    close:   ['Ready to try it?', 'Want it in {p}?', 'Shall we start with one {c1}?']
  },
  count: {
    hook:    ['One app. Every {c1}.', 'Three taps. That is it.', 'One screen. That is it.'],
    feature: ['One screen, every {c1}', 'Two taps to save', 'One search for all of it'],
    flow:    ['One {c1} in. One answer out.', 'From open to saved in a tap', 'One {c1} list, shared'],
    proof:   ['One job, done well', 'One app instead of four', 'One place to look'],
    close:   ['Start with one {c1}', 'One minute to set up', 'Try one {c1} today']
  },
  audience: {
    hook:    ['For people with {cr}', 'Made for {cr}', 'If you have {cr}, this is for you'],
    feature: ['For the {c} you keep putting off', 'Built for {cr}', 'For anyone with {cr}'],
    flow:    ['For the days it all piles up', 'For when {c} get away from you', 'For the end of a long week'],
    proof:   ['Small app, clear job', 'Built for one hand', 'Your {c}, your phone'],
    close:   ['{N} is for you', 'Give it one week', 'Start with the {c} you have']
  },
  outcome: {
    hook:    ['Never lose a {c1} again', 'Every {c1}, one tap away', 'Know where your {c} are'],
    feature: ['Find a {c1} without scrolling', 'Share a {c1} in a tap', 'Open it from a search'],
    flow:    ['From messy to sorted', 'From camera to {c1} in a tap', 'From four apps to one'],
    proof:   ['Fewer taps, fewer mistakes', 'Nothing to remember', 'No spreadsheet required'],
    close:   ['Get your {c} in order', 'Start with today', 'Take the first step']
  },
  minimal: {
    hook:    ['All {c}.', 'Just {c}.', 'Your {c}, kept.'],
    feature: ['{F} is one tap', 'One tap.', 'Search in one tap'],
    flow:    ['In. Kept.', 'Open. Done.', 'Tap. Saved.'],
    proof:   ['No clutter.', 'No extras.', 'No noise.'],
    close:   ['Get {N}', 'Try it.', 'Open {N}.']
  },
  noun: {
    hook:    ['The quiet way to {v} {c}', 'A home for your {c}', 'The short path to {p}'],
    feature: ['A search that finds your {c}', 'A {c1} list you can trust', 'A screen for your {c}'],
    flow:    ['A week of {c}, handled', 'A habit, not a chore', 'A system that stays out of the way'],
    proof:   ['A small app with one job', 'A tool, not a platform', 'A clean set of screens'],
    close:   ['A better place for {c}', 'A start on your {c}', 'A minute with {N}']
  },
  contrast: {
    hook:    ['Less searching. More finding.', 'Fewer apps. More done.', 'Less mess. Same {c}.'],
    feature: ['Less tapping, more saving', 'Fewer steps to a {c1}', 'Less scrolling, more finding'],
    flow:    ['Less setup, more use', 'Fewer places to look', 'Less time in settings'],
    proof:   ['Less noise, more signal', 'Fewer screens, clearer jobs', 'Less to learn'],
    close:   ['Less work, starting now', 'Fewer taps from here', 'Try the shorter way']
  },
  address: {
    hook:    ['Your {c}, your phone', 'Your {c}, in one app', 'Your {c}, your rules'],
    feature: ['Your {c1}, one tap away', 'Your {c}, searchable', 'Your {c}, on your terms'],
    flow:    ['You add it, you own it', 'You choose what stays', 'You decide what goes'],
    proof:   ['Your {c}, in your hand', 'One place you control', 'Nothing extra attached'],
    close:   ['Put your {c} in order', 'Start with your {c}', 'Start with what you have']
  },
  process: {
    hook:    ['Drop it in. It is kept.', 'Take a photo. It is filed.', 'Add it once. Find it later.'],
    feature: ['Add it once, keep it', 'One tap to save it', 'It is ready when you are'],
    flow:    ['Open, add, done', 'Choose, add, save', 'Pick, tap, done'],
    proof:   ['No folder tree to learn', 'No settings to tune', 'Nothing to set up first'],
    close:   ['Add your first {c1}', 'Try the whole flow', 'Start with one {c1}']
  },
  category: {
    hook:    ['A {c1} app that stays out of the way', 'The {c1} app for your phone', 'A {c1} tool you will keep'],
    feature: ['A {c1} app with one job', 'A {c1} app you open daily', 'A {c1} app with a search'],
    flow:    ['Built around the {c1}, not the settings', 'Made for the way {c} pile up', 'Small on purpose'],
    proof:   ['One app, one job', 'A {c1} app, not a platform', 'Made to be opened daily'],
    close:   ['Try the {c1} app', 'Open {N}', 'Start with {N}']
  }
};

// Supporting lines, chosen per slide role. Short, plain, no claims.
// Supporting lines. Every one carries a project token: the name, a label read off the
// screenshots, or a word from the category vocabulary. A line with nothing project
// specific in it is a bug, not a fallback, so there is no neutral pool here.
const SUB_PATTERNS = {
  hook: [
    '{c} in {p}', 'Your {c}, all in {p}', 'Every {c1} in {p}', 'A {c1} app for {cr}',
    '{V} your {c} in {p}', 'Your {c}, {v} in {p}', '{F}, and every {c1}', 'Your {c} and {F}',
    'Every {c1}, {w}', '{c} first, {w} next', 'A home for every {c1}', '{N} keeps your {c} in {p}'
  ],
  featureA: [
    '{F}, one tap from {p}', '{F} in {p}', 'Your {c}, {F}', '{F}, every {c1}',
    '{F} from the {c1} screen', '{F}, built into {p}', '{F}, on the {c1} list', '{F}, kept with your {c}',
    '{F}, without leaving {p}', 'Your {c1}, {F}', '{F}, one {c1} at a time', '{F}, {w} included'
  ],
  featureB: [
    '{F}, {p}', '{F}, your {c}', '{F}, one {c1} at a time', '{F} on the {c1} screen',
    '{F}, from {p}', '{F}, the whole {c1}', '{F} in the {c1} list', '{F}, again and again',
    '{F}, sorted with your {c}', '{F}, {c1} after {c1}', '{F}, {w} and all', '{F}, every {c1} you keep'
  ],
  featureC: [
    '{F}, all your {c}', '{F} in one {c1}', '{F}, {c1} by {c1}', '{F} on every {c1}',
    '{F} across {p}', '{F}, your {c} again', '{F}, from {p} to {p}', '{F}, and the next {c1}',
    '{F}, {cr} and all', '{F}, on your {c}', '{F}, {w} included', '{F}, every {c1} in {p}'
  ],
  flow: [
    '{V} a {c1}, find it in {p}', 'From a {c1} to {p}', '{c1} in, {p} out', '{V} once, find it again',
    'One {c1}, then {p}', 'Open {p}, {v} a {c1}', '{c1} first, {p} next', '{F}, then {p}',
    '{V} the {c1}, {N} keeps it', 'A {c1}, a tap, {p}', 'From {F} to {p}', 'Two taps to {p}'
  ],
  proof: [
    '{N} is built around {c}', 'Every {c1} in {p}, nothing else', '{c} first, settings last',
    '{N} keeps {c} and {p}', '{c1} by {c1}, in {p}', 'Made for {c}, not settings',
    '{F}, and nothing else', '{F}, {p}, no detour', '{c} in {p}, nothing else',
    'Your {c1}, {p}, kept', '{cr} included, {p}', '{N} keeps it to {c}'
  ],
  close: [
    'Start with one {c1}', 'Open {N} and add a {c1}', 'Your {c}, in {p}', 'Add your first {c1}',
    '{N} is ready for your {c}', 'One {c1} to start', 'Open {N}, {v} a {c1}', 'Begin with your {c}',
    'Start with {N} and one {c1}', 'Your {c}, {p}, today', 'Get {N} and start your {c}', 'One {c1}, one {p}'
  ],
  // The one neutral line a template may use, on the end card only.
  neutralClose: ['Open it and go', 'On your phone, in a minute', 'Start with what you already have']
};

// Launchset copy engine: templates, project reading, shared checks.




// ---------------------------------------------------------------- templates
// The gallery's 26 templates in gallery order. The rhythm decides what each of the five
// slides is for, so slide 3 of an Escalate set and slide 3 of a Descend set are never
// the same job. hw/hc: headline words and characters. sc: sub characters. feat: feature
// lines per slide. cta: end card only.
const RHYTHMS = {
  Alternate: ['hook', 'featureA', 'proof', 'featureB', 'close'],
  Editorial: ['hook', 'proof', 'featureA', 'flow', 'close'],
  Escalate:  ['hook', 'featureA', 'featureB', 'flow', 'close'],
  Tiles:     ['hook', 'featureA', 'featureB', 'featureC', 'close'],
  Descend:   ['hook', 'flow', 'featureA', 'proof', 'close'],
  Film:      ['hook', 'flow', 'proof', 'featureA', 'close']
};

const TEMPLATES = [
  { id: 'atlas',    name: 'Atlas',    rhythm: 'Alternate', hw: 4, hc: 26, sc: 40, feat: 0, cta: 1, voices: ['minimal', 'beat'] },
  { id: 'bloom',    name: 'Bloom',    rhythm: 'Editorial', hw: 6, hc: 48, sc: 64, feat: 0, cta: 0, voices: ['noun', 'address'] },
  { id: 'tandem',   name: 'Tandem',   rhythm: 'Escalate',  hw: 5, hc: 34, sc: 52, feat: 0, cta: 1, voices: ['statement', 'beat'] },
  { id: 'ledger',   name: 'Ledger',   rhythm: 'Tiles',     hw: 4, hc: 30, sc: 48, feat: 3, cta: 1, voices: ['count', 'statement'] },
  { id: 'halo',     name: 'Halo',     rhythm: 'Descend',   hw: 5, hc: 36, sc: 52, feat: 0, cta: 1, voices: ['statement', 'process'] },
  { id: 'monolith', name: 'Monolith', rhythm: 'Alternate', hw: 3, hc: 22, sc: 40, feat: 0, cta: 0, voices: ['minimal', 'beat'] },
  { id: 'stack',    name: 'Stack',    rhythm: 'Escalate',  hw: 4, hc: 30, sc: 46, feat: 0, cta: 1, voices: ['verb', 'process'] },
  { id: 'frame',    name: 'Frame',    rhythm: 'Editorial', hw: 5, hc: 38, sc: 56, feat: 0, cta: 1, voices: ['noun', 'statement'] },
  { id: 'orbit',    name: 'Orbit',    rhythm: 'Film',      hw: 4, hc: 30, sc: 48, feat: 0, cta: 1, voices: ['outcome', 'address'] },
  { id: 'column',   name: 'Column',   rhythm: 'Descend',   hw: 6, hc: 46, sc: 60, feat: 0, cta: 1, voices: ['question', 'process'] },
  { id: 'quarry',   name: 'Quarry',   rhythm: 'Tiles',     hw: 5, hc: 36, sc: 52, feat: 3, cta: 1, voices: ['count', 'statement'] },
  { id: 'drift',    name: 'Drift',    rhythm: 'Escalate',  hw: 4, hc: 32, sc: 50, feat: 0, cta: 1, voices: ['outcome', 'beat'] },
  { id: 'poster',   name: 'Poster',   rhythm: 'Editorial', hw: 4, hc: 28, sc: 44, feat: 0, cta: 0, voices: ['address', 'minimal'] },
  { id: 'relay',    name: 'Relay',    rhythm: 'Film',      hw: 5, hc: 38, sc: 54, feat: 0, cta: 1, voices: ['process', 'count'] },
  { id: 'chorus',   name: 'Chorus',   rhythm: 'Escalate',  hw: 5, hc: 36, sc: 52, feat: 0, cta: 1, voices: ['statement', 'count'] },
  { id: 'meridian', name: 'Meridian', rhythm: 'Alternate', hw: 6, hc: 46, sc: 60, feat: 0, cta: 0, voices: ['statement', 'noun'] },
  { id: 'loom',     name: 'Loom',     rhythm: 'Descend',   hw: 4, hc: 30, sc: 46, feat: 0, cta: 1, voices: ['contrast', 'address'] },
  { id: 'foundry',  name: 'Foundry',  rhythm: 'Alternate', hw: 5, hc: 38, sc: 56, feat: 0, cta: 1, voices: ['statement', 'count'] },
  { id: 'mosaic',   name: 'Mosaic',   rhythm: 'Tiles',     hw: 4, hc: 30, sc: 48, feat: 3, cta: 0, voices: ['count', 'minimal'] },
  { id: 'signal',   name: 'Signal',   rhythm: 'Editorial', hw: 5, hc: 36, sc: 50, feat: 0, cta: 1, voices: ['address', 'noun'] },
  { id: 'terrace',  name: 'Terrace',  rhythm: 'Descend',   hw: 5, hc: 36, sc: 52, feat: 0, cta: 1, voices: ['count', 'statement'] },
  { id: 'patch',    name: 'Patch',    rhythm: 'Film',      hw: 4, hc: 30, sc: 44, feat: 0, cta: 1, voices: ['beat', 'contrast'] },
  { id: 'pulse',    name: 'Pulse',    rhythm: 'Tiles',     hw: 5, hc: 38, sc: 56, feat: 3, cta: 1, voices: ['audience', 'noun'] },
  { id: 'veil',     name: 'Veil',     rhythm: 'Escalate',  hw: 3, hc: 24, sc: 44, feat: 0, cta: 1, voices: ['noun', 'minimal'] },
  { id: 'atelier',  name: 'Atelier',  rhythm: 'Editorial', hw: 6, hc: 48, sc: 64, feat: 0, cta: 0, voices: ['noun', 'address'] },
  { id: 'cascade',  name: 'Cascade',  rhythm: 'Alternate', hw: 5, hc: 38, sc: 56, feat: 3, cta: 1, voices: ['statement', 'count'] }
];

const ROLES = ['hook', 'featureA', 'featureB', 'featureC', 'flow', 'proof', 'close'];

const BANNED = ['elevate', 'seamless', 'seamlessly', 'unlock', 'empower', 'supercharge', 'revolutioni', 'transform',
  'effortless', 'game-chang', 'next-level', 'cutting-edge', 'delve', 'harness', 'leverage', 'synergy', 'ultimate',
  'world-class', 'reimagine', 'unleash', 'say goodbye', 'look no further', 'in today\u2019s', 'in today\'s', 'whether you'];

// ---------------------------------------------------------------- helpers
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'project';
}

function titleCase(s) {
  return s.replace(/\b[a-z]/g, c => c.toUpperCase());
}

function words(s) {
  return String(s).trim().split(/\s+/).filter(Boolean);
}

function clean(s) {
  return String(s).replace(/\s+/g, ' ').replace(/\u2014|\u2013/g, ',').replace(/!+/g, '.').trim();
}

function clamp(text, maxWords, maxChars) {
  let out = clean(text);
  const w = words(out);
  let cut = false;
  if (w.length > maxWords) { out = w.slice(0, maxWords).join(' '); cut = true; }
  if (out.length > maxChars) {
    const head = out.slice(0, maxChars);
    out = head.slice(0, Math.max(head.lastIndexOf(' '), 0)) || head;
    cut = true;
  }
  return out.replace(cut ? /[\s.,;:]+$/ : /[\s,;:]+$/, '');
}

function fits(text, maxWords, maxChars) {
  const t = clean(text).replace(/[\s,;:]+$/, '');
  return clamp(t, maxWords, maxChars) === t;
}

function problems(text, maxWords, maxChars) {
  const out = [];
  if (!text || !text.trim()) out.push('empty');
  if (words(text).length > maxWords) out.push(`over ${maxWords} words`);
  if (text.length > maxChars) out.push(`over ${maxChars} chars`);
  if (/!/.test(text)) out.push('exclamation');
  if (/\u2014/.test(text)) out.push('em dash');
  const low = text.toLowerCase();
  for (const b of BANNED) if (low.includes(b)) out.push(`banned: ${b}`);
  if (/\blorem\b/i.test(text)) out.push('lorem');
  return out;
}

// ---------------------------------------------------------------- project read
function analyzeProject({ projectName = '', lines = [] }) {
  const typed = String(projectName).trim();
  const raw = [];
  lines.forEach((block, imageIndex) => {
    String(block || '').split(/\r?\n/).forEach(line => {
      const t = line
        .replace(/^[^\p{L}\p{N}]+/u, '')
        .replace(/^[A-Z0-9]{1,2}[)\].,:;]\s+/, '')
        .replace(/\s+/g, ' ')
        .replace(/\s+[.,;:]+$/, '')
        .trim();
      if (t.length >= 2 && t.length <= 60) raw.push({ t, imageIndex });
    });
  });

  const useful = raw.filter(({ t }) => {
    if (CHROME_PATTERNS.some(re => re.test(t))) return false;
    const w = words(t.toLowerCase());
    if (w.length === 1 && CHROME_WORDS.has(w[0])) return false;
    if (/^[a-z]{1,3}$/i.test(t)) return false;
    return true;
  });

  const nameKey = typed.toLowerCase().replace(/[^a-z0-9]/g, '');
  let name = typed || 'Untitled app';
  let nameFromOcr = false;
  const named = useful.find(({ t }) => t.toLowerCase().replace(/[^a-z0-9]/g, '') === nameKey && nameKey.length > 2);
  if (named) { name = typed; nameFromOcr = true; }
  else if (!typed) {
    const head = useful.find(({ t, imageIndex }) => imageIndex === 0 &&
      words(t).length <= 2 && /^[A-Z]/.test(t) && !CHROME_WORDS.has(t.toLowerCase()) && !/\d/.test(t) && t.length <= 18);
    if (head) { name = head.t; nameFromOcr = true; }
  }

  const features = [];
  for (const { t } of useful) {
    if (t.toLowerCase().replace(/[^a-z0-9]/g, '') === name.toLowerCase().replace(/[^a-z0-9]/g, '')) continue;
    const w = words(t);
    if (w.length < 2 || w.length > 3) continue;
    if (t.length > 24) continue;
    if (/\d/.test(t)) continue;
    if (/[.!?]/.test(t)) continue;
    if (/,/.test(t)) continue;
    if (/\b(and|or|with|for|from)\b/i.test(t)) continue;
    if (/[)|\][{}<>]/.test(t)) continue;
    if (/^[A-Z]\s/.test(t)) continue;
    if (/[a-z]\s[A-Z]/.test(t)) continue;
    if (/\s[a-z]{1,2}$/.test(t)) continue;
    if (FEATURE_STOP.has(w[0].toLowerCase())) continue;
    if (/^[a-z]/.test(t)) continue;
    const key = t.toLowerCase();
    if (features.some(f => f.toLowerCase() === key)) continue;
    features.push(t);
    if (features.length >= 6) break;
  }

  const hay = (typed + ' ' + useful.map(u => u.t).join(' ')).toLowerCase();
  let best = 'utility', bestScore = 0;
  for (const [cat, keys] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const k of keys) {
      if (hay.includes(k)) score += k.length > 4 ? 2 : 1;
      if (typed.toLowerCase().includes(k)) score += 3;
    }
    if (score > bestScore) { bestScore = score; best = cat; }
  }
  const category = bestScore >= 2 ? best : 'utility';
  const cat = CATEGORIES[category];
  const key = slug(name) + '|' + category + '|' + slug(features.join(','));

  return {
    name, typedName: typed, nameFromOcr, category, cat, features, key, screenLines: useful.map(u => u.t),
    source: features.length ? (nameFromOcr ? 'screens + name' : 'screens') : 'name only',
    linesRead: raw.length
  };
}

// ---------------------------------------------------------------- name integrity
// The project name is a literal token: copied, never assembled, inflected or passed
// through anything that could change it. This catches a line where it came out altered.
function edit1(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return 2;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  if (i < a.length || j < b.length) edits++;
  return edits;
}

function nameIntegrity(line, p) {
  const out = [];
  const text = String(line || '');
  const low = text.toLowerCase();
  const name = String(p.name || '').trim();
  if (!name) return out;
  const nameWords = name.split(/\s+/).filter(w => w.length >= 4);

  // 1. If the name is in the line, it has to be there character for character.
  const at = low.indexOf(name.toLowerCase());
  if (at >= 0 && text.slice(at, at + name.length).toLowerCase() !== name.toLowerCase()) {
    out.push('name altered in place');
  }

  // 2. No word in the line may be one edit away from a word of the name.
  const words = text.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  for (const w of words) {
    for (const nw of nameWords.map(x => x.toLowerCase())) {
      if (w === nw) continue;
      if (w[0] !== nw[0]) continue;
      if (Math.abs(w.length - nw.length) > 1) continue;
      if (edit1(w, nw) === 1) out.push(`near miss on the name: ${w} for ${nw}`);
    }
  }

  // 3. Same for a label read off the screenshots. Exact copies are removed first, so
  // only a genuinely altered label can trip this.
  for (const label of p.features || []) {
    const l = label.toLowerCase();
    if (l.length < 8) continue;
    let rest = low.split(l).join(' ');
    for (let i = 0; i + l.length - 1 <= rest.length; i++) {
      let hit = false;
      for (const len of [l.length - 1, l.length, l.length + 1]) {
        const win = rest.slice(i, i + len).trim();
        if (!win || win.length < l.length - 1) continue;
        if (win === l) continue;
        // A plural or verb ending is grammar, not a mangled label.
        if (win.replace(/s/g, '') === l.replace(/s/g, '')) continue;
        if (edit1(win, l) === 1) { out.push(`near miss on a label: ${win} for ${l}`); hit = true; break; }
      }
      if (hit) break;
    }
  }
  return out;
}

// ---------------------------------------------------------------- grammar
// A line has to read like something a copywriter would sign off. These rules catch the
// failures we actually produce: a name wedged into a slot it does not fit, a comma
// apposition with no verb, a dangling preposition.
const VERBS = new Set(('is are keeps keep holds hold runs run tracks track splits split plans plan plays play ' +
  'stores store lists list finds find sorts sort backs back logs log captures capture starts start ' +
  'opens open gets get tries try makes make puts put shows show brings bring turns turn sends send ' +
  'adds add saves save shares share scans scan tags tag keeps settles settle pays pay books book ' +
  'cooks cook listens listen studies study writes write fixes fix cleans clean reads read begins begin ' +
  'splits split sends send shows show asks ask tells tell takes take gives give').split(' '));
const LEAD_VERBS = new Set(('open get try add start begin join keep play plan split track log capture ' +
  'write cook study listen back settle send share find save').split(' '));
const DETERMINERS = new Set(('one two three four five a an the every each your my our their its any no this that ' +
  'these those some all both another other such').split(' '));
const PREPS = new Set(('in on at for from with to into across around after before under over by without between through during against about inside outside behind beyond toward towards per since until').split(' '));

// A comma tail has to rename or define what comes before it: "Your files, one place"
// works because a place is another way of saying where the files are; "Your file, the
// restore" does not, because a restore is a different thing sitting beside a file. The
// test is narrow on purpose. The tail is judged only when it is not a clause, and its
// head noun has to be a category, a location, a quantity or a state the first half can
// be, and not a repeat of the first half's own noun.
const STATE_WORDS = new Set(('kept sorted listed saved ready done open together first whole clean shared ' +
  'synced backed tagged planned found included covered handled free quiet small fast plain clear yours ' +
  'intact closed packed ordered tracked counted').split(' '));
const PLACE_WORDS = new Set(('place list screen board folder home inbox queue tab cart log album plan shelf ' +
  'page view stack roll feed grid shelf bin box case file note card phone device pocket tablet').split(' '));
const QUANTITY_WORDS = new Set(('one two three four five six every all half each pair both').split(' '));
const TAIL_FUNC = new Set(('the a an your my our their its in on at for from with and or to of by next after ' +
  'when you it is that this these those as but so then once').split(' '));

function appositionProblems(line, p) {
  const t = String(line || '').trim();
  if (!t.includes(',')) return [];
  const parts = t.split(',');
  const head = parts[0].toLowerCase();
  const tails = parts.slice(1).map(x => x.trim().replace(/[.!?]+$/, '')).filter(Boolean);
  if (!tails.length) return ['comma tail is empty'];
  const FUNC = TAIL_FUNC;
  const singular = w => w.replace(/ies$/, 'y').replace(/(ses|xes|ches|shes)$/, '').replace(/s$/, '');
  const wordsOf = x => x.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  const firstWords = wordsOf(head).filter(x => !FUNC.has(x));
  const firstNoun = firstWords.length ? firstWords[firstWords.length - 1] : '';
  const cat = (p && p.cat) || {};
  const catWords = new Set([cat.plural, cat.sing, ...(cat.places || []).flatMap(w => String(w).split(/\s+/))]
    .filter(Boolean).map(x => String(x).toLowerCase()));
  const allowed = w => catWords.has(w) || STATE_WORDS.has(w) || PLACE_WORDS.has(w) || QUANTITY_WORDS.has(w);
  const nm = String((p && p.name) || '').trim().toLowerCase();

  for (const raw of tails) {
    let tail = raw;
    // "and a search that finds it": a conjunction only opens a clause when a verb follows.
    const andStripped = tail.replace(/^(and|then|so|but|because|which|that)\s+/i, '');
    const words = wordsOf(andStripped);
    if (!words.length) continue;
    if (words.some(x => VERBS.has(x))) continue;                    // a clause, not an apposition
    if (/^(with|without|from|in|on|at|for|by|inside|outside|across|through|after|before|not|never|instead)\b/i.test(andStripped)) continue;
    if (nm && andStripped.toLowerCase().includes(nm)) continue;      // the name is a proper-noun apposition
    const content = words.filter(x => !FUNC.has(x));
    if (!content.length) continue;
    if (firstNoun && content.some(w => singular(w) === singular(firstNoun))) return ['comma tail repeats the first half'];
    // The word the tail opens on is the one being put beside the first half: "the sprint"
    // in "the sprint first". If that is not a category, a place, a quantity or a state the
    // first half can be, the line is not an apposition however it ends.
    if (!allowed(content[0])) return ['comma tail is not an apposition'];
  }
  return [];
}

function grammarProblems(line, p) {
  const out = [];
  const text = String(line || '').trim();
  if (!text) return ['empty'];
  if (/\s{2,}/.test(text)) out.push('double space');
  if (/\s[,.;:]/.test(text)) out.push('space before punctuation');
  if (/\b(\w+)\s+\1\b/i.test(text)) out.push('repeated word');
  const w = text.replace(/[.,;:]+$/, '').split(/\s+/).filter(Boolean);
  const last = (w[w.length - 1] || '').toLowerCase();
  if (PREPS.has(last)) out.push('dangling preposition');
  if (DETERMINERS.has(last)) out.push('dangling determiner');
  // "{plural} by {plural}" should be singular: "Messages by messages".
  if (/\b(\w+)\s+by\s+\1\b/i.test(text)) out.push('plural repeated with by');

  // A comma tail that is a bare place phrase: "Your bills, one place". Poster fragments
  // like "Your bills, kept." or "A habit, not a chore" are fine and stay.
  const comma = text.indexOf(',');
  if (comma > 0) {
    const tail = text.slice(comma + 1).trim().replace(/[.!?]$/, '').toLowerCase();
    if (/^(one|the)\s+(place|list|tab|screen|board|inbox|queue|cart|log|album|plan|squad|folder|roll|thread|course|week)$/.test(tail)) {
      out.push('comma tail is a bare place phrase');
    }
  }

  // Two verbs fighting for the same subject: "Reads the total is one tap". A line that
  // opens on a verb cannot then take a finite "is" before any comma.
  const w0 = (w[0] || '').toLowerCase();
  const commaAt = text.indexOf(',');
  const isAt = text.toLowerCase().indexOf(' is ');
  if (VERBS.has(w0) && isAt > 0 && (commaAt < 0 || isAt < commaAt)) out.push('two verbs before the comma');

  if (VERBS.has(w0) && /s$/.test(w0) && !LEAD_VERBS.has(w0) && w0 !== 'is') out.push('verb opening with no subject');
  // A determiner that takes a singular cannot take the plural category: "One bills".
  const catPlural = (p && p.cat && p.cat.plural) ? String(p.cat.plural).toLowerCase() : '';
  if (catPlural && /^(one|every|each|a|an|this|another)\s/i.test(text) &&
      new RegExp('^(one|every|each|a|an|this|another)\\s+' + catPlural + '\\b', 'i').test(text)) {
    out.push('determiner with a plural');
  }
  const catSing = (p && p.cat && p.cat.sing) ? String(p.cat.sing).toLowerCase() : '';
  if (catSing && w0 === catSing && (w[1] || '').toLowerCase() === 'is') out.push('singular subject with is');

  // The name may open a sentence as a subject, follow a lead verb ("Open Tally"), or sit
  // after with/for/from/by. It may not be dropped in after a noun or a place preposition.
  const name = String(p.name || '').trim();
  if (name && text.toLowerCase().includes(name.toLowerCase())) {
    const at = text.toLowerCase().indexOf(name.toLowerCase());
    const before = text.slice(0, at).trim();
    const after = text.slice(at + name.length).trim();
    if (!before) {
      const next = (after.replace(/^[:,\s]+/, '').split(/\s+/)[0] || '').toLowerCase();
      if (!VERBS.has(next) && !/^:/.test(after)) out.push('name with no verb after it');
    } else {
      const prev = (before.split(/\s+/).pop() || '').replace(/[,.;:]$/, '').toLowerCase();
      if (['in', 'on', 'at', 'to', 'into'].includes(prev)) out.push('name inside a place preposition');
      else if (!LEAD_VERBS.has(prev) && !VERBS.has(prev) && !['with', 'for', 'from', 'by'].includes(prev)) out.push('name dropped in after a noun');
    }
  }
  return out;
}

// ---------------------------------------------------------------- shape
// The construction of a headline, not its words. A set that leans on one construction
// reads as machine-written even when every line is different.
const SHAPE_VERBS = new Set(('open get try add start begin join keep play plan split track log capture ' +
  'write cook study listen back settle send share find save pick drop take put make turn bring show use ' +
  'choose scan tag reply mute invite download upload set edit view see check pay book start fix clean').split(' '));

function shapeOf(line) {
  const t = String(line || '').trim();
  if (!t) return 'empty';
  if (/\?$/.test(t)) return 'question';
  if (/[.!]\s+\S/.test(t)) return 'two-beat';
  if (/^(one|two|three|four|five|six|\d)\b/i.test(t)) return 'number-led';
  if (t.includes(',')) return 'phrase-tail';
  const w = t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  if (SHAPE_VERBS.has(w[0])) return 'imperative';
  if (w.some(x => VERBS.has(x))) return 'verb-object';
  return 'noun';
}

// ---------------------------------------------------------------- specificity
// What makes a line belong to this project: its name, a label read off its screenshots,
// or a word from its category vocabulary.
const WEAK = new Set(('one two three the and for with your all any each every from into out new more less ' +
  'first next last now then this that its you our their per via off up on in to of at by or not no ' +
  'done keep make made take give get set put run use way thing things who what when where why how would could should').split(' '));

function specificTokens(p) {
  const toks = new Set();
  const add = str => String(str || '').toLowerCase().split(/[^a-z0-9']+/)
    .forEach(w => { if (w.length > 2 && !WEAK.has(w)) toks.add(w); });
  add(p.name);
  [p.cat.plural, p.cat.sing, p.cat.verb, p.cat.place, p.cat.crowd].forEach(add);
  (CATEGORY_KEYWORDS[p.category] || []).forEach(add);
  (p.cat.words || []).forEach(add);
  p.features.forEach(add);
  return toks;
}

function isSpecific(line, tokens) {
  return String(line).toLowerCase().split(/[^a-z0-9']+/).some(w => tokens.has(w));
}

// What is left of a line once its project words are removed. If that still reads like a
// line another project got, the line would have fitted anything.
function signature(line, tokens) {
  return String(line).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/).filter(w => w && !tokens.has(w)).join(' ');
}

// Launchset copy engine: what kind of app is this, and which templates suit it.



// Screen patterns recognisable from the text alone.
const PATTERNS = [
  { id: 'rows', test: lines => lines.filter(l => /^[A-Z][^.!?]{2,24}$/.test(l)).length >= 4 },
  { id: 'chart', test: lines => lines.some(l => /^\d{1,3}\s*%$/.test(l)) || lines.filter(l => /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun)\b/i.test(l)).length >= 3 },
  { id: 'checkout', test: lines => lines.some(l => /\b(total|checkout|pay now|place order|cart|subtotal)\b/i.test(l)) },
  { id: 'chat', test: lines => lines.some(l => /\b(message|reply|sent|typing|online|unread)\b/i.test(l)) },
  { id: 'player', test: lines => lines.some(l => /\b(now playing|next track|episode|queue|shuffle)\b/i.test(l)) },
  { id: 'map', test: lines => lines.some(l => /\b(nearby|route|km|miles|directions|address|map)\b/i.test(l)) },
  { id: 'camera', test: lines => lines.some(l => /\b(camera|shutter|flash|portrait|selfie)\b/i.test(l)) },
  { id: 'calendar', test: lines => lines.some(l => /\b(mon|tue|wed|thu|fri|sat|sun)\b/i.test(l)) || lines.filter(l => /^\d{1,2}:\d{2}\s*(am|pm)$/i.test(l)).length >= 2 },
  { id: 'stats', test: lines => lines.filter(l => /\b(avg|average|streak|best|total|this week|last week)\b/i.test(l)).length >= 2 }
];

const PATTERN_HINTS = {
  rows: { productivity: 1, utilities: 1, finance: 1 },
  chart: { fitness: 2, finance: 2 },
  stats: { fitness: 3, finance: 1 },
  checkout: { shopping: 3, finance: 1, food: 1 },
  chat: { social: 4 },
  player: { music: 4, photos: 1 },
  map: { travel: 4 },
  camera: { photos: 4 },
  calendar: { productivity: 3, travel: 1 }
};

const PATTERN_WORDS = {
  rows: 'a list of rows', chart: 'a chart', stats: 'weekly numbers', checkout: 'a checkout',
  chat: 'a message thread', player: 'a player', map: 'a map', camera: 'a camera', calendar: 'a calendar'
};

function classifyScores(profile) {
  const name = String(profile.typedName || profile.name || '').toLowerCase();
  const lines = (profile.screenLines || profile.lines || []).map(l => l.toLowerCase());
  const all = name + ' ' + lines.join(' ');
  const scores = {};
  for (const cat of Object.keys(CATEGORIES)) {
    let score = 0;
    for (const k of (CATEGORY_KEYWORDS[cat] || [])) {
      if (name.includes(k)) score += 3;
      if (lines.some(l => l.includes(k))) score += 2;
    }
    scores[cat] = score;
  }
  const patterns = PATTERNS.filter(p => p.test(profile.screenLines || profile.lines || [])).map(p => p.id);
  for (const p of patterns) {
    for (const [cat, w] of Object.entries(PATTERN_HINTS[p] || {})) scores[cat] = (scores[cat] || 0) + w;
  }
  return { scores, patterns, all };
}

// classifyProject: category, confidence, two runners-up, and one line of evidence.
function classifyProject(profile) {
  const { scores, patterns } = classifyScores(profile);
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const total = ranked.reduce((n, [, s]) => n + s, 0) || 1;
  const [topCat, topScore] = ranked[0];
  const [secondCat, secondScore] = ranked[1];
  const [thirdCat, thirdScore] = ranked[2];

  // Confidence: how much evidence there is, times how far ahead the winner is. One
  // confident word on a screenshot is not the same as a screen full of matching labels.
  const screen = profile.screenLines || profile.lines || [];
  const conf = (score, top) => {
    const strength = Math.min(1, score / 6);
    const margin = score / Math.max(1, topScore);
    let c = strength * (0.35 + 0.65 * margin * margin);
    if (top && screen.length < 3) c = Math.min(c, 0.55);
    return Math.round(Math.max(0.03, Math.min(0.95, c)) * 100) / 100;
  };
  let confidence = conf(topScore, true);
  // Two categories within a whisker of each other is not a confident call.
  const contested = secondScore >= topScore * 0.7;
  if (contested) confidence = Math.min(confidence, 0.45);
  const runnerUp = (cat, score) => ({ category: cat, confidence: Math.min(conf(score, false), Math.round((confidence - 0.02) * 100) / 100) });
  const labels = (profile.features || []).slice(0, 3);
  const bits = [];
  if (labels.length) bits.push('read ' + labels.map(l => `"${l}"`).join(', '));
  if (patterns.length) bits.push('saw ' + patterns.slice(0, 3).map(p => PATTERN_WORDS[p]).join(', '));
  const why = bits.length
    ? `${topCat} because it ${bits.join(' and ')}.`
    : `${topCat} from the name alone; the screenshots gave nothing to go on.`;

  return {
    category: topCat,
    confidence,
    ambiguous: confidence < 0.5 || contested,
    runnersUp: [runnerUp(secondCat, secondScore), runnerUp(thirdCat, thirdScore)].filter(r => r.confidence > 0),
    patterns,
    evidence: labels,
    why
  };
}

// ---------------------------------------------------------------- template fit
// What each template is like, and what each category needs. The score is the sum of the
// matches, so a finance set does not score well on a playful photo layout.
const TRAITS = {
  atlas:    ['bold', 'minimal'],
  bloom:    ['editorial', 'photo', 'spacious'],
  tandem:   ['bold', 'playful'],
  ledger:   ['data', 'structured', 'dense'],
  halo:     ['editorial', 'spacious'],
  monolith: ['bold', 'minimal'],
  stack:    ['minimal', 'structured'],
  frame:    ['editorial', 'structured'],
  orbit:    ['photo', 'spacious'],
  column:   ['editorial', 'list', 'spacious'],
  quarry:   ['data', 'dense', 'structured'],
  drift:    ['photo', 'spacious', 'quiet'],
  poster:   ['bold', 'minimal'],
  relay:    ['photo', 'playful', 'list'],
  chorus:   ['bold', 'editorial'],
  meridian: ['editorial', 'spacious', 'serif'],
  loom:     ['minimal', 'quiet', 'structured'],
  foundry:  ['bold', 'structured', 'dense'],
  mosaic:   ['data', 'dense', 'playful'],
  signal:   ['editorial', 'quiet', 'spacious'],
  terrace:  ['structured', 'dense'],
  patch:    ['playful', 'bold', 'photo'],
  pulse:    ['photo', 'playful', 'dense'],
  veil:     ['minimal', 'quiet', 'editorial'],
  atelier:  ['editorial', 'serif', 'spacious'],
  cascade:  ['structured', 'dense', 'data']
};

const CATEGORY_WEIGHTS = {
  finance:      { structured: 3, data: 3, minimal: 1, dense: 1, bold: -1, playful: -3, photo: -2, serif: 1 },
  fitness:      { bold: 3, data: 3, dense: 1, structured: 1, playful: 1, quiet: -2, serif: -2, spacious: -1 },
  social:       { playful: 3, photo: 2, bold: 1, dense: -1, data: -2, serif: -2 },
  photos:       { photo: 4, spacious: 2, editorial: 1, dense: -2, data: -1 },
  productivity: { structured: 3, dense: 2, data: 2, list: 1, playful: -2, photo: -1, serif: -1 },
  travel:       { photo: 3, spacious: 2, editorial: 2, data: -1, dense: -1 },
  shopping:     { bold: 2, dense: 2, photo: 2, playful: 1, serif: -2, quiet: -2 },
  food:         { photo: 3, editorial: 2, spacious: 1, playful: 1, data: -1 },
  music:        { bold: 2, photo: 2, playful: 2, quiet: 1, structured: -2, data: -1 },
  education:    { structured: 3, editorial: 1, list: 2, playful: 2, photo: -2, bold: -1, spacious: -1 },
  utilities:    { minimal: 3, structured: 2, quiet: 2, playful: -2, bold: -1, photo: -1 },
  games:        { bold: 3, playful: 3, photo: 2, dense: 1, quiet: -2, serif: -3, spacious: -1 }
};

function templateFit(category) {
  const weights = CATEGORY_WEIGHTS[category] || CATEGORY_WEIGHTS.utilities;
  const rows = Object.entries(TRAITS).map(([id, traits]) => {
    let score = 50;
    for (const t of traits) score += 3 * (weights[t] || 0);
    score = Math.max(12, Math.min(92, score));
    return { id, score };
  });
  rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return rows;
}

// Measured headline budgets per template and slide, from launchset-copy-budgets.json.
// binding = the phone card at 390 wide. capped: true means 120 was the search ceiling,
// not a measured limit, so it is not treated as a constraint.
const DEFAULT_BUDGETS = {
  "generated": "2026-12-20",
  "templates_converted": 26,
  "note": "Character budget per headline slot: the longest copy that introduces no collision the approved composition does not already have. Bisected against the template own headline pool, at the design card and the phone card; the phone number is the binding one. 120 is the search ceiling, not a measured limit. Contrast is measured from rendered pixels under each slot; the bar is 3.0 for type at 6% of card width or larger, 4.5 for small text.",
  "cards": {
    "design": "1320x2868",
    "phone": "390x847"
  },
  "templates": {
    "atlas": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 103,
          "chars_phone": 103,
          "binding": 103,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.51,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.38,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 54,
          "chars_phone": 54,
          "binding": 54,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.38,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.38,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 97,
          "chars_phone": 97,
          "binding": 97,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.38,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 17.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.38,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.96,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 16.96,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 17.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "bloom": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 93,
          "chars_phone": 93,
          "binding": 93,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 93,
          "chars_phone": 93,
          "binding": 93,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.85,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 12.02,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 29,
          "chars_phone": 29,
          "binding": 29,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.68,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "tandem": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 72,
          "chars_phone": 72,
          "binding": 72,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.71,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 11.28,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 58,
          "chars_phone": 58,
          "binding": 58,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.6,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 83,
          "chars_phone": 93,
          "binding": 83,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.48,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.71,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 12.79,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 11.81,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 11.6,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "ledger": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 40,
          "chars_phone": 40,
          "binding": 40,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 40,
          "chars_phone": 40,
          "binding": 40,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 109,
          "chars_phone": 109,
          "binding": 109,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.52,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "halo": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 63,
          "chars_phone": 63,
          "binding": 63,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.24,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.24,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 63,
          "chars_phone": 63,
          "binding": 63,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 117,
          "chars_phone": 117,
          "binding": 117,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 4.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 117,
          "chars_phone": 117,
          "binding": 117,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4.71,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 4.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 80,
          "chars_phone": 80,
          "binding": 80,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "monolith": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.69,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 18.69,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 44,
          "chars_phone": 44,
          "binding": 44,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.37,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.47,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 91,
          "chars_phone": 91,
          "binding": 91,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.58,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 40,
          "chars_phone": 40,
          "binding": 40,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.69,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.37,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.58,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 18.58,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.69,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "stack": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 38,
          "chars_phone": 38,
          "binding": 38,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.25,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.25,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 80,
          "chars_phone": 80,
          "binding": 80,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.25,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 56,
          "chars_phone": 56,
          "binding": 56,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.25,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.29,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 18.11,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.11,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "frame": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 87,
          "chars_phone": 87,
          "binding": 87,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.47,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 29,
          "chars_phone": 29,
          "binding": 29,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.3,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.47,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 10.47,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.47,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "orbit": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 77,
          "chars_phone": 77,
          "binding": 77,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.89,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.9,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 96,
          "chars_phone": 96,
          "binding": 96,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 5.61,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 82,
          "chars_phone": 101,
          "binding": 82,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.84,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 101,
          "chars_phone": 101,
          "binding": 101,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.36,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "column": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 93,
          "chars_phone": 93,
          "binding": 93,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.78,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 8.78,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 36,
          "chars_phone": 36,
          "binding": 36,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 36,
          "chars_phone": 36,
          "binding": 36,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 7.59,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "quarry": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 33,
          "chars_phone": 33,
          "binding": 33,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 46,
          "chars_phone": 46,
          "binding": 46,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 17.4,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.94,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "drift": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 78,
          "chars_phone": 78,
          "binding": 78,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 11.36,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 11.36,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 56,
          "chars_phone": 56,
          "binding": 56,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 78,
          "chars_phone": 78,
          "binding": 78,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.77,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.16,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.64,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 14.64,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.64,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "poster": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 43,
          "chars_phone": 43,
          "binding": 43,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.88,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 16,
          "chars_phone": 16,
          "binding": 16,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.88,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 30,
          "chars_phone": 30,
          "binding": 30,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.88,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "relay": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 69,
          "chars_phone": 69,
          "binding": 69,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.88,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 39,
          "chars_phone": 39,
          "binding": 39,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 102,
          "chars_phone": 102,
          "binding": 102,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 8.09,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "chorus": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 47,
          "chars_phone": 62,
          "binding": 47,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 68,
          "chars_phone": 68,
          "binding": 68,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 47,
          "chars_phone": 47,
          "binding": 47,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "meridian": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 49,
          "chars_phone": 49,
          "binding": 49,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.73,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 55,
          "chars_phone": 55,
          "binding": 55,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 116,
          "chars_phone": 120,
          "binding": 116,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.92,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.07,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.07,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 9.45,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "loom": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 37,
          "chars_phone": 47,
          "binding": 37,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 62,
          "chars_phone": 62,
          "binding": 62,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 74,
          "chars_phone": 74,
          "binding": 74,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "foundry": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 46,
          "chars_phone": 46,
          "binding": 46,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.8,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 67,
          "chars_phone": 67,
          "binding": 67,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 14.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 95,
          "chars_phone": 95,
          "binding": 95,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.02,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 46,
          "chars_phone": 46,
          "binding": 46,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 14.65,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 16.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.14,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "mosaic": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 34,
          "chars_phone": 34,
          "binding": 34,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          },
          {
            "role": "caption",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 34,
          "chars_phone": 34,
          "binding": 34,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          },
          {
            "role": "caption",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 104,
          "chars_phone": 104,
          "binding": 104,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 17.22,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 4,
            "large": false,
            "bar": 4.5,
            "pass": false
          }
        ]
      }
    ],
    "signal": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 58,
          "chars_phone": 58,
          "binding": 58,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 69,
          "chars_phone": 69,
          "binding": 69,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 97,
          "chars_phone": 97,
          "binding": 97,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.11,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 45,
          "chars_phone": 45,
          "binding": 45,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.11,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 16.06,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "terrace": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 60,
          "chars_phone": 68,
          "binding": 60,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.69,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 60,
          "chars_phone": 60,
          "binding": 60,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.95,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 19,
          "chars_phone": 19,
          "binding": 19,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.49,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.76,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 19,
          "chars_phone": 19,
          "binding": 19,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.63,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.8,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 76,
          "chars_phone": 76,
          "binding": 76,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 5.99,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "patch": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 85,
          "chars_phone": 85,
          "binding": 85,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 7.05,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 25,
          "chars_phone": 25,
          "binding": 25,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.75,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 6.75,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.4,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 40,
          "chars_phone": 40,
          "binding": 40,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.75,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 85,
          "chars_phone": 85,
          "binding": 85,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 6.75,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "pulse": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 22,
          "chars_phone": 42,
          "binding": 22,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 27,
          "chars_phone": 50,
          "binding": 27,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 118,
          "chars_phone": 118,
          "binding": 118,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.86,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 18.41,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "veil": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 114,
          "chars_phone": 120,
          "binding": 114,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 30,
          "chars_phone": 30,
          "binding": 30,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 38,
          "chars_phone": 38,
          "binding": 38,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 35,
          "chars_phone": 35,
          "binding": 35,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 12.86,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 10.93,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "atelier": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 85,
          "chars_phone": 85,
          "binding": 85,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 98,
          "chars_phone": 98,
          "binding": 98,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 17.39,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 30,
          "chars_phone": 30,
          "binding": 30,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.04,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 17.39,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 17.39,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 17.39,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ],
    "cascade": [
      {
        "slide": 1,
        "headline": {
          "chars_design": 47,
          "chars_phone": 47,
          "binding": 47,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 12.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 2,
        "headline": {
          "chars_design": 40,
          "chars_phone": 40,
          "binding": 40,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 12.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 12.54,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 3,
        "headline": {
          "chars_design": 55,
          "chars_phone": 55,
          "binding": 55,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 16.05,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 4,
        "headline": {
          "chars_design": 36,
          "chars_phone": 36,
          "binding": 36,
          "capped": false
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.62,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 12.34,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      },
      {
        "slide": 5,
        "headline": {
          "chars_design": 120,
          "chars_phone": 120,
          "binding": 120,
          "capped": true
        },
        "contrast": [
          {
            "role": "headline",
            "ratio": 15.79,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "headline",
            "ratio": 15.95,
            "large": false,
            "bar": 4.5,
            "pass": true
          },
          {
            "role": "caption",
            "ratio": 15.62,
            "large": false,
            "bar": 4.5,
            "pass": true
          }
        ]
      }
    ]
  }
};

// Cover-headline shapes, measured off the reference pictures, one per template. The
// renderer draws each template's type at a fixed size, so the copy has to arrive in the
// shape the type is drawn for: one word where the reference is one word, three stacked
// lines where the reference is three stacked lines. Word and line counts below are the
// reference measurements, and every headline in a set has to sit inside them.
const HEADLINE_SHAPES = {
  atlas:    { kind: 'plain',  words: [1, 1] },
  bloom:    { kind: 'break2', words: [5, 6], breakAfter: 2 },
  tandem:   { kind: 'stack3', words: [3, 7] },
  ledger:   { kind: 'plain',  words: [2, 4] },
  halo:     { kind: 'plain',  words: [4, 6] },
  monolith: { kind: 'split2', words: [2, 2] },
  stack:    { kind: 'stack3', words: [3, 7] },
  frame:    { kind: 'plain',  words: [2, 4] },
  orbit:    { kind: 'plain',  words: [4, 6] },
  column:   { kind: 'plain',  words: [3, 5] },
  quarry:   { kind: 'number', words: [3, 4] },
  drift:    { kind: 'lower',  words: [4, 6] },
  poster:   { kind: 'plain',  words: [2, 2] },
  relay:    { kind: 'plain',  words: [3, 5] },
  chorus:   { kind: 'plain',  words: [4, 5] },
  meridian: { kind: 'decimal', words: [2, 4] },
  loom:     { kind: 'plain',  words: [2, 3] },
  foundry:  { kind: 'plain',  words: [2, 3] },
  mosaic:   { kind: 'plain',  words: [3, 4] },
  signal:   { kind: 'plain',  words: [3, 4] },
  terrace:  { kind: 'stack3', words: [6, 8] },
  patch:    { kind: 'plain',  words: [4, 5] },
  pulse:    { kind: 'plain',  words: [3, 4] },
  veil:     { kind: 'plain',  words: [3, 3] },
  atelier:  { kind: 'stack3', words: [6, 8] },
  cascade:  { kind: 'plain',  words: [2, 3] }
};

// A figure with one decimal, for the one template whose reference headline is a number.
// These projects are invented, so a rating on one is placeholder content in the same way
// the app name and the screens are: it is not a claim about a real product. It is still
// invented, so it is marked as invented here, in the module's own data, not only in the
// harness output, and it is kept to one decimal so it never reads as a measured figure.
const INVENTED_VALUES = {
  meridian: {
    field: 'rating',
    invented: true,
    precision: 1,
    note: 'Placeholder rating for an invented app. One decimal, per category, never sourced and never presented as measured.'
  }
};

const PLAUSIBLE_DECIMALS = {
  finance: '4.8', files: '4.7', fitness: '4.9', productivity: '4.6', photos: '4.5',
  messaging: '4.8', music: '4.7', notes: '4.6', travel: '4.8', food: '4.7',
  health: '4.9', education: '4.6', utilities: '4.5', shopping: '4.6', social: '4.4',
  news: '4.5', weather: '4.6', games: '4.7', video: '4.8', books: '4.6'
};

const shapeWords = s => String(s).replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
const wordCount = s => shapeWords(s).length;
const lineCount = s => String(s).split('\n').length;

// Does this headline arrive in the shape its template's type is drawn for?
function shapeProblems(line, templateId) {
  const spec = HEADLINE_SHAPES[templateId];
  if (!spec) return [];
  const out = [];
  const text = String(line || '');
  const n = wordCount(text);
  const lines = lineCount(text);
  if (n < spec.words[0] || n > spec.words[1]) out.push(`shape: ${n} words, needs ${spec.words[0]}-${spec.words[1]}`);
  if (spec.kind === 'stack3' && lines !== 3) out.push(`shape: ${lines} lines, needs 3`);
  if (spec.kind === 'split2' && lines !== 2) out.push(`shape: ${lines} lines, needs 2`);
  if (spec.kind === 'break2' && lines !== 2) out.push(`shape: ${lines} lines, needs 2`);
  if (spec.kind === 'number' && !/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(text.trim())) out.push('shape: needs a number first');
  if (spec.kind === 'decimal' && !/\d+\.\d/.test(text)) out.push('shape: needs a number with one decimal');
  return out;
}

const STATES = ['kept', 'first', 'close', 'listed', 'sorted', 'here', 'together', 'open'];
const ACTIONS = new Set(('split send share scan search add open keep track log plan pay book cook listen ' +
  'study write fix clean read begin find save sort tag settle store list back restore backup sync set ' +
  'start stop pick drop hand share invite remind').split(' '));
const stripDet = w => String(w).replace(/^(the|a|an|each|every|your|all|one|two|three)\s+/i, '').trim();

// Every headline is built from the project's own words: its name, its category, the labels
// read off its screenshots and the places its category lives in. Nouns that are really
// actions ("Split", "Send") are kept out of subject position, which is where a two-word
// headline would otherwise read like a button label.
function vocabulary(p) {
  const cat = p.cat || {};
  const nouns = new Set();
  const add = w => {
    const x = stripDet(w);
    if (!x) return;
    const head = x.split(/\s+/)[0];
    if (ACTIONS.has(head.toLowerCase())) return;
    if (x.split(/\s+/).length > 2) return;
    nouns.add(x);
  };
  add(cat.plural); add(cat.sing);
  (cat.words || []).forEach(add);
  (p.features || []).forEach(add);
  return [...nouns].filter(Boolean);
}

function shapeCandidates(p, templateId) {
  const spec = HEADLINE_SHAPES[templateId];
  if (!spec) return [];
  const [min, max] = spec.words;
  const cat = p.cat || {};
  const plural = cat.plural || 'items';
  const sing = cat.sing || 'item';
  const places = (cat.places && cat.places.length ? cat.places : [cat.place || 'one place']);
  const nouns = vocabulary(p);
  const inRange = s => { const n = wordCount(s); return n >= min && n <= max; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const lowerKeepName = s => {
    const low = String(s).toLowerCase();
    const nm = String(p.name || '').trim();
    return nm ? low.split(nm.toLowerCase()).join(nm) : low;
  };
  const out = [];
  const push = s => { if (s && inRange(s)) out.push(s); };

  // Built from the project's own nouns and places, then filtered to the shape's word
  // count. Combining a subject with a predicate that fits it is what keeps "Bills first
  // you add" out: the two halves are only ever joined where both can stand.
  const labels = [...new Set(nouns.map(x => x.toLowerCase()))];
  const bare = [...new Set([plural, sing, p.name])];
  const quant = [...new Set(['Every ' + sing, 'One ' + sing, 'Your ' + plural, 'All ' + plural])];
  const place = places[0];
  const forms = [];
  forms.push(...bare, ...quant);
  for (const s of bare) {
    forms.push(s + ' kept', s + ' first', s + ' listed', s + ' together', s + ' kept close',
      s + ' in ' + place, s + ' in one list', s + ', kept');
    for (const pl of places) forms.push(s + ' in ' + pl);
  }
  for (const q of quant) {
    forms.push(q + ' kept', q + ' listed', q + ' in ' + place, q + ' in one list');
    if (q.startsWith('Every ')) forms.push(q + ' you add', q + ' you add, kept');
    for (const pl of places) forms.push(q + ' in ' + pl);
  }
  for (const l of labels) {
    forms.push(l + ' kept', 'Every ' + l + ' kept', 'Your ' + l + ' kept',
      l + ' in ' + place, l + ' in one list', 'One ' + l + ', kept', l + ' kept close',
      l + ' on one screen', l + ' in one tab',
      'Every ' + l + ' listed', 'Your ' + l + ' listed',
      // short forms, for the two and three word shapes
      l + ' first', 'One ' + l, 'Every ' + l, 'Your ' + l, l + ' here',
      'One ' + l + ', one list', l + ' and ' + plural, l + ' by ' + l);
    for (const pl of places) forms.push(l + ' in ' + pl);
  }
  // single words, for the templates whose reference headline is one word
  for (const l of labels) for (const w of l.split(/\s+/)) forms.push(w);
  // Verb-first forms, so a set of short shapes still has something other than noun phrases
  // to draw on and one construction does not take over the set.
  for (const pl of places) {
    forms.push('Keep ' + plural + ' in ' + pl, 'Find ' + plural + ' in ' + pl,
      'Add a ' + sing + ' in ' + pl, 'Save a ' + sing + ' in ' + pl);
  }
  forms.push('Find every ' + sing, 'Keep every ' + sing, 'Save every ' + sing, 'Sort every ' + sing,
    'Search every ' + sing, 'Keep ' + plural + ' together', 'Start with one ' + sing,
    'Track every ' + sing, 'Share every ' + sing, 'Send a ' + sing, 'Back up every ' + sing,
    'Find a ' + sing + ' by name', 'Search ' + plural + ' by name', 'Keep ' + plural + ' by name',
    'Open ' + p.name + ' and add', 'Keep ' + sing + ' and ' + plural, 'Save ' + plural + ' by name',
    'Open ' + p.name, 'Try ' + p.name, 'Get ' + p.name, 'Add a ' + sing, 'Find a ' + sing,
    'Open ' + p.name + ' and add', 'Keep ' + plural + ' first');
  forms.push(
    'One list for ' + plural, 'One list for every ' + sing,
    p.name + ' keeps ' + plural, p.name + ' keeps your ' + plural,
    'Find every ' + sing, 'Keep every ' + sing, 'One list, ' + plural,
    'Every ' + sing + ' in ' + place + ', kept',
    p.name + ' keeps every ' + sing + ' in ' + place,
    'Every ' + sing + ' you add stays in ' + place,
    'Every ' + sing + ' you add stays in one list',
    'One list for every ' + sing + ' you add'
  );
  // Cross product, so a project with few nouns still has enough lines for five slides of
  // the same shape without borrowing another template's.
  const subjects = [...new Set([plural, sing, ...labels])];
  const predicates = ['', 'kept', 'first', 'listed', 'here', 'in one list', 'in one place'];
  for (const pl of places) predicates.push('in ' + pl);
  for (const subj of subjects) for (const pred of predicates) {
    forms.push(pred ? `${subj} ${pred}` : subj);
  }
  forms.push(plural + ' you add', plural + ' you add, kept', 'Every ' + sing + ' you add', 'Every ' + sing + ' you add, kept');
  forms.push(plural + ' together', plural + ' kept close', plural + ' first');
  const plain = [...new Set(forms)].filter(Boolean);

  if (spec.kind === 'plain' || spec.kind === 'lower') {
    for (const s of plain) push(cap(s));
  }

  if (spec.kind === 'break2') {
    const labels = (p.features || []).map(f => String(f).toLowerCase().split(/\s+/)).filter(x => x.length > 1);
    for (const s of plain) {
      if (!inRange(s)) continue;
      const w = shapeWords(s);
      const cut = w.slice(0, spec.breakAfter).join(' ').toLowerCase();
      const after = w.slice(spec.breakAfter).join(' ').toLowerCase();
      // A break that lands inside a label splits it: "Your passport / scan in one place".
      if (labels.some(parts => cut.endsWith(parts[0]) && after.startsWith(parts[1]))) continue;
      out.push(cap(w.slice(0, spec.breakAfter).join(' ')) + '\n' + w.slice(spec.breakAfter).join(' '));
    }
  }

  if (spec.kind === 'split2') {
    const firsts = [...new Set([plural, sing, p.name, 'Every', 'Your', 'One', 'All'])];
    const seconds = [...new Set([sing, 'kept', 'first', 'together', 'close', 'listed'])];
    for (const a of firsts) for (const b of seconds) {
      const sa = String(a).toLowerCase().replace(/s$/, '');
      const sb = String(b).toLowerCase().replace(/s$/, '');
      if (sa === sb) continue;
      out.push(cap(a) + '\n' + b);
    }
  }

  if (spec.kind === 'stack3') {
    const firsts = [...new Set([plural, sing, 'One ' + sing, 'Every ' + sing, 'Your ' + plural, 'All ' + plural,
      'One list', p.name])];
    const seconds = [...new Set([...places.map(x => 'in ' + x), 'in one list', 'kept close', 'one tap away',
      'every ' + sing, 'listed here'])];
    for (const a of firsts) for (const b of seconds) for (const c of STATES) {
      const total = wordCount(a) + wordCount(b) + 1;
      if (total < min || total > max) continue;
      const flat = `${a} ${b} ${c}`.toLowerCase();
      const ws = shapeWords(flat).map(w => w.replace(/s$/, ''));
      if (ws.length !== new Set(ws).size) continue;
      out.push(cap(a) + '\n' + b + '\n' + c);
    }
  }

  if (spec.kind === 'number') {
    for (const n of ['2', '3', '4', '5']) {
      for (const s of [`${n} ${plural}`, `${n} ${plural}, kept`, `${n} ${plural}, one list`,
        `${n} taps, one list`, `${n} ${plural} in ${places[0]}`]) push(cap(s));
    }
    push(cap(`One ${sing}, one list`));
    push(cap(`One ${sing}, kept`));
    push(cap(`Two taps to ${places[0]}`));
  }

  if (spec.kind === 'decimal') {
    const figure = Number(PLAUSIBLE_DECIMALS[p.category] || 4.6).toFixed(INVENTED_VALUES.meridian.precision);
    for (const s of [
      `${figure} stars, ${plural} kept`, `${figure} rating, ${plural} kept`, `${figure} for ${plural}`,
      `${figure} stars for ${plural}`, `${figure} rating for ${plural}`, `${figure}, one ${sing}`,
      `${figure} ${plural} kept`, `${figure} out of 5 for ${plural}`, `${figure} stars, one ${sing}`
    ]) push(cap(s));
  }

  const cleaned = [...new Set(out)].filter(s => !/[{}]/.test(s));
  return spec.kind === 'lower' ? [...new Set(cleaned.map(lowerKeepName))] : cleaned;
}

// When a slide's measured budget cannot hold the template's shape (terrace slides 3 and 4
// are 19 characters against a 6 to 8 word shape), the budget wins because it is the box the
// type sits in. These are the shape's own lines with the word count cut, used only then and
// counted in the harness as "shape relaxed for budget".
function relaxedCandidates(p, templateId) {
  const spec = HEADLINE_SHAPES[templateId];
  if (!spec) return [];
  const cat = p.cat || {};
  const plural = cat.plural || 'items';
  const sing = cat.sing || 'item';
  const places = (cat.places && cat.places.length ? cat.places : [cat.place || 'one place']);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const out = [];
  if (spec.kind === 'stack3') {
    for (const a of [plural, sing, 'One ' + sing, 'Every ' + sing]) for (const b of ['one list', 'one place', 'in one', 'kept close', 'in ' + places[0]]) for (const c of ['kept', 'first', 'here']) {
      const flat = `${a} ${b} ${c}`.toLowerCase();
      const ws = shapeWords(flat).map(w => w.replace(/s$/, ''));
      if (ws.length !== new Set(ws).size) continue;
      out.push(cap(a) + '\n' + b + '\n' + c);
    }
  }
  if (spec.kind === 'decimal') {
    const figure = Number(PLAUSIBLE_DECIMALS[p.category] || 4.6).toFixed(INVENTED_VALUES.meridian.precision);
    for (const s of [`${figure} for ${plural}`, `${figure}, ${plural} kept`, `${figure} ${plural}`]) out.push(s);
  }
  return out;
}

// Launchset copy engine: generation.








function fill(tpl, p, featureLabel, word, place) {
  const c = p.cat;
  const w = word || (c.words && c.words[0]) || c.place;
  const pl = place || c.place;
  return tpl
    .replace(/\{N\}/g, p.name)
    .replace(/\{c1\}/g, c.sing)
    .replace(/\{c\}/g, c.plural)
    .replace(/\{v\}/g, c.verb)
    .replace(/\{p\}/g, pl)
    .replace(/\{cr\}/g, c.crowd)
    .replace(/\{w\}/g, w)
    .replace(/\{V\}/g, c.verb.charAt(0).toUpperCase() + c.verb.slice(1))
    .replace(/\{F\}/g, (m, offset) => {
      const label = featureLabel || c.sing.replace(/\b[a-z]/g, x => x.toUpperCase());
      return offset === 0 ? label : label.charAt(0).toLowerCase() + label.slice(1);
    });
}

const ACTION = /^(back up|find|search|split|settle|add|save|share|scan|tag|track|log|start|play|open|keep|sync|restore|sort|create|send|import|export|set|edit|view|see|check|invite|download|upload|remind|mute|reply|pay|book|plan|cook|listen|study|write|capture)\b/i;
function actionLabel(label) {
  return label && ACTION.test(label) ? label : null;
}

// Short, category-specific lines for templates with a tight budget.
// Pattern pools for tight budgets. They keep the placeholders and are filled with the
// project's own words, so two projects never get the same line here either.
function shortPool(p, role, featureLabel) {
  const banks = {
    hook: ['All your {c}', 'Every {c1}', 'Your {c}, sorted', 'One home for {c}', '{N} keeps it simple', '{c} in {p}',
      'Your {c}, all in {p}', '{N} for {c}', 'Every {c1} in {p}', '{c} first, {w} next', 'The {c1} app, {N}',
      '{w} in {p}', 'Your {c} and {w}', 'Every {c1}, {w}', '{V} your {c}, {N}', 'A {c1} app for {cr}',
      'Your {c} on one screen', '{c1} by {c1}, {p}', 'One {c1}, one {p}', '{w} first, your {c} after',
      '{w} in {p}', 'Your {c}, {w} first', 'Every {c1}, {w} and {p}', '{N} keeps {c} in {p}'],
    feature: [actionLabel(featureLabel) || 'Search every {c1}', 'One tap to {v}', 'Find any {c1}',
      'Save any {c1}', 'Share any {c1}', 'Every {c1} listed',
      'Your {c} on one screen', 'One list for {c}', '{c} kept together',
      'Your {c}, {p}', 'Every {c1}, {p}', 'A {c1} in {p}', 'The {c1} list, {p}', 'One {c1}, {p}',
      'Your {c}, listed', 'Your {c1}, {p}', '{w} in {p}', '{w}, {c1} by {c1}', 'Your {c}, {w}',
      'Every {c1}, {w}', '{c} and {w}', 'A {c1} for {w}',
      '{w}, {c1} by {c1}', 'Your {c1} and {w}', '{F}, {w} and {p}', '{w} in every {c1}'],
    flow: ['{c1} in. Kept.', 'Add a {c1}, then done', 'Open the {c1}, add it', 'Two taps, done', 'Pick a {c1}, save it',
      'From {c1} to {c1}', '{c1} by {c1}, {p}', 'Your {c}, {p}', 'One {c1}, then {p}',
      '{V} it, {p}', '{c1} in, {p} out', 'Two taps to {p}', '{V} once, {p} after', '{w} after {p}',
      'From {c1} to {w}', 'Open {p}, pick a {c1}', 'A {c1} in, {p} out',
      'From {c1} to {w}', '{V} it in {p}, {w} after', 'One {c1} in, {w} out'],
    proof: ['{N} is built for {c}', 'Every {c1}, {p}', 'Your {c}, {N}', '{c} first, {p} next',
      '{N} keeps {c} and {p}', '{c1} by {c1}, {N}', 'Your {c}, kept', '{c} in {p}', '{N} keeps it to {c}',
      'Your {c}, {w}', '{cr} included, {p}',
      '{w} in {p}', 'Your {c} and {w}', '{N} keeps {w} in {p}', '{cr}, {p} and {w}'],
    close: ['Get {N}', 'Try {N}', 'Open {N}', 'Start with one {c1}', 'Keep your {c}', 'Add a {c1} to {N}',
      'Your {c1}, {p}', 'Open {N} and start', '{N} is ready for your {c}', 'Start your {c}', 'Open {N}, {p}',
      '{N} and your {c}', 'Your {c1}, {w}', 'One {c1}, one {p}',
      'Your {c}, {w} and {p}', 'Open {N} for {w}', 'One {c1}, {w}, {p}', 'Start {N} with {w}']
  };
  if (role === 'featureA') return banks.feature.slice(0, 7);
  if (role === 'featureB') return banks.feature.slice(7, 14);
  if (role === 'featureC') return banks.feature.slice(14);
  return banks[role] || [];
}

// Shorten at a natural boundary: a sentence break, a comma clause, or a trailing
// prepositional phrase. The longest reduction that fits wins.
function softTrim(text, maxWords, maxChars) {
  const full = cleanText(text);
  const reductions = [full];
  const sentences = full.match(/[^.!?]+[.!?]?/g) || [full];
  if (sentences.length > 1) reductions.push(sentences.slice(0, -1).join('').trim());
  const comma = full.indexOf(',');
  if (comma > 2) reductions.push(full.slice(0, comma).trim());
  const prep = full.search(/\s(?:in|for|from|with|on|to|at|into)\s/);
  if (prep > 2) reductions.push(full.slice(0, prep).trim());
  for (let n = maxWords; n >= 2; n--) reductions.push(full.split(/\s+/).filter(Boolean).slice(0, n).join(' '));
  const DANGLE = /\b(to|a|an|the|of|in|for|and|or|with|by|on|at|from|into|your|my|our)$/i;
  const ok = reductions
    .map(r => r.replace(/[\s,;:]+$/, ''))
    .filter(r => !DANGLE.test(r))
    .filter(r => r.split(/\s+/).filter(Boolean).length >= 2)
    .filter(r => r.split(/\s+/).filter(Boolean).length <= maxWords && r.length <= maxChars)
    .sort((a, b) => b.length - a.length);
  return ok[0] || '';
}

function cleanText(s) {
  return String(s).replace(/\s+/g, ' ').replace(/\u2014|\u2013/g, ',').replace(/!+/g, '.').trim();
}

// A voice bank per role: featureA, B and C take the three feature lines in order, so the
// three feature slides of a Tiles template never say the same thing.
function voiceBank(voice, role) {
  const v = VOICES[voice];
  if (!v) return [];
  if (role === 'featureA') return [v.feature[0]];
  if (role === 'featureB') return [v.feature[1]];
  if (role === 'featureC') return [v.feature[2]];
  return v[role] || [];
}

// Whole lines that fit a very narrow slot (13 to 20 characters), still carrying a token.
function tinyBank(role) {
  const banks = {
    hook: ['All {c}', '{c}, kept', 'Every {c1}', '{c} first', 'Get {N}'],
    feature: ['{c1} search', 'Find a {c1}', 'Save a {c1}', 'Add a {c1}', '{c} listed'],
    flow: ['{c1} in.', 'Add a {c1}', '{c1}, kept', 'Open, add'],
    proof: ['{c} first', '{c}, kept', 'No clutter'],
    close: ['Get {N}', 'Open {N}', 'Try {N}', 'Add a {c1}']
  };
  if (role === 'featureA' || role === 'featureB' || role === 'featureC') return banks.feature;
  return banks[role] || [];
}

// Longer lines for slots with room. Without these a wide slot gets a four-word line and
// the template looks half filled.
function longBank(role) {
  const banks = {
    hook: ['{N} keeps your {c} in {p}, and finds them again', 'Your {c} in {p}, {F} on the first screen',
      'Every {c1} you add stays in {p}, ready when you need it', 'A {c1} app for {cr}, built around {p}',
      // very wide slots: a real sentence, still one thought
      '{N} keeps every {c1} in {p}, so the next one you need is one search away',
      'Every {c1} you add lands in {p}, with the {w} kept on the same screen',
      'A {c1} app for {cr}: add one, find it again, and keep the rest in {p}',
      'The {c1} you saved last month is in {p}, one search from where you left it',
      // the same reach without a comma, for sets where the phrase-tail shape is at its cap
      '{N} keeps every {c1} you add in {p} and finds it again by name',
      'Every {c1} you add lands in {p} with the {w} kept on the same screen',
      'A {c1} app for {cr} that adds one and finds it again by name'],
    feature: ['{F}, one tap from {p}, and back again', 'Your {c} in {p}, with {F} on the {c1} screen',
      '{F} on the {c1} screen, {p} for everything else', 'Every {c1} in {p}, {F} when you need it',
      // label-free long forms, so a project read only from its name is not stuck with four words
      'Every {c1} you add in {p}, and a search that finds it again',
      'Your {c} in {p}, with the list one tap from the {c1}',
      'One list for every {c1}, from {w} to the last {c1} added',
      'Add a {c1} in {p} and open it again by name',
      'Every {c1} you add in {p} stays there, with a search that finds it by name',
      'Open {N} and every {c1} you saved is in {p}, ready for the next {w}',
      'Your {c} in {p}, with the {w} and the {cr} on the same screen',
      'Every {c1} you add in {p} stays there and a search finds it by name',
      'Open {N} and every {c1} you saved is in {p} for the next {w}',
      'Your {c} in {p} with the {w} and the {cr} on the same screen'],
    flow: ['{V} a {c1} in {p}, then find it by name', 'Open {N} and add a {c1}, then find it again',
      'From a {c1} in {p} to the next one, in two taps', 'One {c1} in, {p} out, and the next {c1} after'],
    proof: ['{N} keeps {c} in {p}, and nothing else', 'Every {c1} in {p}, {cr} included',
      'Your {c}, {w}, all in {p}', '{N} is built for {c}, not for settings',
      'Every {c1} stays in {p}, with {w} and {cr} kept next to it',
      '{N} is built for {c} and {w}, with every {c1} in {p} where you left it',
      '{N} keeps {c} and {w} in {p}, and leaves the rest of the phone alone',
      'Every {c1} stays in {p}, so nothing you saved last month goes missing',
      '{N} keeps {c} and {w} in {p} and leaves the rest of the phone alone',
      'Every {c1} stays in {p} so nothing you saved last month goes missing'],
    close: ['Open {N} and add a {c1}, then find it in {p}', 'Start with one {c1}, keep it in {p}',
      'Get {N}, add a {c1}, and keep your {c} in {p}', 'Try {N} with one {c1} and see the week',
      'Open {N}, add your first {c1}, and keep the rest of your {c} in {p}',
      'Start with one {c1} in {p}, then add the next one when you need it',
      'Open {N} and add your first {c1} then keep the rest of your {c} in {p}',
      'Start with one {c1} in {p} and add the next one when you need it']
  };
  if (role === 'featureA' || role === 'featureB' || role === 'featureC') return banks.feature;
  return banks[role] || [];
}

// Short lines for slots that cannot hold a long one. Each is a whole line, never a cut one.
function shortBank(role) {
  const banks = {
    hook: ['All your {c}', '{c} in {p}', 'Every {c1}', '{N} keeps {c}', 'Your {c}, kept', '{c} first'],
    feature: ['{F}', 'Find any {c1}', 'Save any {c1}', 'Search {c}', '{c1} search', 'Share any {c1}'],
    flow: ['{c1} in. Kept.', 'Add a {c1}', 'One {c1}, {p}', '{V} it, {p}', '{c1} by {c1}'],
    proof: ['{c} first', '{N} keeps {c}', '{c}, {p}', 'Your {c}, kept', '{c1} by {c1}'],
    close: ['Get {N}', 'Try {N}', 'Open {N}', 'Start a {c1}', 'Keep your {c}']
  };
  if (role === 'featureA' || role === 'featureB' || role === 'featureC') return banks.feature;
  return banks[role] || [];
}

function candidates(tpl, p, role, featureLabel, word, place) {
  // With no label read off the screenshots, {F} would be a bare category noun wedged
  // into a sentence, so those patterns sit out.
  const allowF = p.features.length > 0;
  const keep = list => (allowF ? list : list.filter(x => !x.includes('{F}')));
  const out = [];
  for (const v of tpl.voices) out.push(...keep(voiceBank(v, role)).map(s => fill(s, p, featureLabel, word, place)));
  out.push(...keep(shortPool(p, role, featureLabel)).map(x => fill(x, p, featureLabel, word, place)));
  out.push(...keep(shortBank(role)).map(x => fill(x, p, featureLabel, word, place)));
  out.push(...keep(longBank(role)).map(x => fill(x, p, featureLabel, word, place)));
  out.push(...keep(tinyBank(role)).map(x => fill(x, p, featureLabel, word, place)));
  return [...new Set(out)];
}

const FEATURE_TEMPLATES = [
  'Every {c1} in one place', 'Your {c} on one screen', 'One list for your {c}',
  'Search across your {c}', '{C} kept together', 'A home for every {c1}',
  // long forms, only reachable when the slide's budget leaves room for them
  'Every {c1} you add, in one list you can search',
  'One place for every {c1}, and a search that finds it',
  'Your {c} on one screen, with the {w} one tap away',
  'Keep every {c1} together, and open any one from the list'
];

// generateCopy: one slot. used = headlines already handed out in this project, so the 26
// templates never repeat each other. usedSubs is shared across the whole project. The
// same inputs always give the same result.
function generateCopy({ projectName = '', lines = [], profile, templateId, slideIndex = 0, used = [], usedFeatures = [], usedSubs = [], nameUse = { headlines: 0, subs: 0 }, shapeUse = {}, shapeCap = 999, budget = null }) {
  const p = profile || analyzeProject({ projectName, lines });
  const tpl = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
  const idx = Math.max(0, Math.min(4, slideIndex | 0));
  const role = RHYTHMS[tpl.rhythm][idx];
  const seed = fnv1a(`${tpl.id}|${role}|${idx}|${p.key}`);
  const featureLabel = p.features.length ? p.features[seed % p.features.length] : null;
  const word = (p.cat.words || [p.cat.place])[seed % (p.cat.words || [p.cat.place]).length];
  const place = (p.cat.places || [p.cat.place])[seed % (p.cat.places || [p.cat.place]).length];
  const tokens = specificTokens(p);
  // The measured budget wins where the file has one; otherwise the template's own limit.
  const charBudget = typeof budget === 'number' ? budget : tpl.hc;
  // A measured budget is binding, so its character count replaces the template's own
  // word guess. Without one, the template's own limits still apply.
  const maxWords = typeof budget === 'number' ? 99 : tpl.hw;

  const target = Math.round(charBudget * (0.6 + 0.3 * ((seed % 100) / 100)));
  const nearCap = Math.max(12, Math.round(charBudget * 0.94));
  const take = (list, pick, limit = Infinity, ignoreCap = false) => {
    const ranked = list
      .map((raw, i) => ({ raw, i, d: Math.abs(String(raw).length - target) + ((seed + i) % 7) }))
      .sort((a, b) => a.d - b.d || a.i - b.i)
      .map(x => x.raw);
    // First pass takes only lines whose construction is still under-used in this set, so a
    // set of fixed shapes still varies its sentences; the second pass takes anything.
    for (let pass = 0; pass < 2; pass++)
    for (let k = 0; k < ranked.length; k++) {
      const raw = ranked[k];
      let cand = pick(raw);
      const minWords = Math.min(2, (HEADLINE_SHAPES[tpl.id] || { words: [2, 99] }).words[0]);
      if (!cand || cand.replace(/\n/g, ' ').split(/\s+/).filter(Boolean).length < minWords) continue;
      const display = cand.replace(/\n/g, '\n');
      const flat = cand.replace(/\n/g, ' ');
      const keepLower = (HEADLINE_SHAPES[tpl.id] || {}).kind === 'lower';
      const shown = keepLower ? display : display.split('\n').map((ln, i) => (i === 0 ? ln.charAt(0).toUpperCase() + ln.slice(1) : ln)).join('\n');
      cand = shown;
      if (problems(flat, maxWords, charBudget).length) continue;
      if (flat.length > limit) continue;
      if (grammarProblems(flat, p).length) continue;
      if (appositionProblems(flat, p).length) continue;
      if (nameIntegrity(flat, p).length) continue;
      if (hasName(flat, p) && nameUse.headlines >= 2) continue;
      if (!ignoreCap && (shapeUse[shapeOf(flat)] || 0) >= shapeCap) continue;
      if (pass === 0) {
        const sh = shapeOf(flat);
        if ((shapeUse[sh] || 0) >= (sh === 'noun' ? 28 : 40)) continue;
      }
      if (used.some(u => String(u).toLowerCase() === cand.toLowerCase())) continue;
      return cand;
    }
    return '';
  };

  // Only lines that carry a project word can be headlines: a line that would fit any
  // app is not allowed on the page.
  const own = candidates(tpl, p, role, featureLabel, word, place).filter(c => isSpecific(c, tokens));
  const every = [...new Set([...own, ...Object.keys(VOICES).flatMap(v => voiceBank(v, role).map(x => fill(x, p, featureLabel, word, place)))])].filter(c => isSpecific(c, tokens));
  // The template's own type shape comes first: the renderer draws these headlines at a
  // fixed size, so a line that is the wrong length in words comes out small on the card.
  const shapePool = shapeCandidates(p, tpl.id, fill, featureLabel, word, place)
    .filter(c => isSpecific(c.replace(/\n/g, ' '), tokens));
  const fitShape = t => (!shapeProblems(t, tpl.id).length ? t : '');
  // A template's own shape outranks the shape cap: the cap exists to stop one construction
  // taking over the set, and a set whose templates are drawn for fixed shapes cannot honour
  // both. The distribution is reported in the harness either way.
  let headline = take(shapePool, fitShape, nearCap, true);
  if (!headline) headline = take(shapePool, fitShape, Infinity, true);
  let shapeRelaxed = false;
  if (!headline) {
    const relaxed = relaxedCandidates(p, tpl.id).filter(c => isSpecific(c.replace(/\n/g, ' '), tokens));
    headline = take(relaxed, fitShape, nearCap, true) || take(relaxed, fitShape, Infinity, true);
    if (headline) shapeRelaxed = true;
  }
  if (!headline) headline = take(own, t => (fitsLocal(t, maxWords, charBudget) ? clamp(t, maxWords, charBudget) : ''), nearCap);
  if (!headline) headline = take(every, t => (fitsLocal(t, maxWords, charBudget) ? clamp(t, maxWords, charBudget) : ''), nearCap);
  if (!headline) headline = take(own, t => (fitsLocal(t, maxWords, charBudget) ? clamp(t, maxWords, charBudget) : ''));
  if (!headline) headline = take(every, t => (fitsLocal(t, maxWords, charBudget) ? clamp(t, maxWords, charBudget) : ''));
  if (!headline) headline = take(every, t => softTrim(t, maxWords, charBudget));
  if (headline && !isSpecific(headline, tokens)) headline = '';
  if (!headline) {
    const spare = [`${p.cat.plural} in ${p.cat.place}`, `Every ${p.cat.sing} in ${p.cat.place}`, `Your ${p.cat.plural}, ${p.cat.place}`,
      `${p.cat.plural} kept together`, `One ${p.cat.sing}, one ${p.cat.place}`, `${p.cat.plural} first`,
      `Your ${p.cat.sing} in ${p.cat.place}`, `${p.cat.plural} by ${p.cat.plural}`, `Every ${p.cat.sing}, kept`,
      `${p.cat.plural}, ${p.cat.place}`, `Your ${p.cat.plural} on one screen`, `${p.name} keeps your ${p.cat.plural}`];
    const ordered = spare.map((_, k) => spare[(seed + k) % spare.length]);
    const usedLower = used.map(u => String(u).toLowerCase());
    const viable = ordered.map(x => clamp(x, maxWords, charBudget))
      .filter(x => !grammarProblems(x, p).length && !appositionProblems(x, p).length && !nameIntegrity(x, p).length && !usedLower.includes(String(x).toLowerCase()) && (!hasName(x, p) || nameUse.headlines < 2)
        && (shapeUse[shapeOf(x)] || 0) < shapeCap);
    headline = viable[0] || clamp(`${p.cat.plural} in ${p.cat.place}`, maxWords, charBudget);
  }
  if (headline) headline = headline.charAt(0).toUpperCase() + headline.slice(1);
  if (headline && shapeProblems(headline, tpl.id).length) shapeRelaxed = true;

  // Subs: patterns dense in project words, expanded across the labels read from the
  // screenshots so each slide gets its own line. The end card may use one neutral line.
  const cap = x => x.replace(/\b[a-z]/g, y => y.toUpperCase());
  const labels = p.features.length ? p.features : [cap(p.cat.plural)];
  const subPool = [];
  for (const pat of (SUB_PATTERNS[role] || [])) {
    if (pat.includes('{F}')) { for (const l of labels) subPool.push(fill(pat, p, l, word, place)); }
    else subPool.push(fill(pat, p, featureLabel, word, place));
  }
  const neutral = role === 'close' ? SUB_PATTERNS.neutralClose.slice() : [];
  const normWords = (x) => x.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');
  const headNorm = normWords(headline);
  let sub = '';
  for (let k = 0; k < subPool.length + neutral.length; k++) {
    const isNeutral = k >= subPool.length;
    const raw = isNeutral ? neutral[(seed + k) % neutral.length] : subPool[(seed + k) % subPool.length];
    const cand = softTrim(raw, 14, tpl.sc) || clamp(raw, 14, tpl.sc);
    if (!cand || usedSubs.includes(cand)) continue;
    if (!isNeutral && !isSpecific(cand, tokens)) continue;
    if (grammarProblems(cand, p).length) continue;
    if (nameIntegrity(cand, p).length) continue;
    if (!isNeutral && hasName(cand, p) && nameUse.subs >= 2) continue;
    if (normWords(cand) === headNorm) continue;
    if (cand.length > 10 && (headNorm.startsWith(normWords(cand)) || normWords(cand).startsWith(headNorm))) continue;
    sub = cand;
    break;
  }
  if (!sub) sub = clamp(subPool.find(x => !grammarProblems(x, p).length) || `${p.cat.plural} in ${p.cat.place}`, 14, tpl.sc);
  if (sub) sub = sub.charAt(0).toUpperCase() + sub.slice(1);

  const features = [];
  if (tpl.feat) {
    const categoryLines = (FALLBACK_FEATURES[p.category] || FALLBACK_FEATURES.utility).filter(l => isSpecific(l, tokens));
    const templated = FEATURE_TEMPLATES.map(t => fill(t, p, featureLabel, word, place));
    const pool = [...p.features, ...categoryLines, ...templated];
    const featMax = budget ? Math.max(34, Math.min(110, Math.round(budget * 0.9))) : 34;
    const featTarget = Math.round(featMax * 0.72);
    const cands = [];
    const seenLine = new Set();
    for (let k = 0; k < pool.length; k++) {
      const at = (seed + k) % pool.length;
      const line = clamp(pool[at], 6, featMax);
      if (problems(line, 6, featMax).length) continue;
      if (grammarProblems(line, p).length) continue;
      if (nameIntegrity(line, p).length) continue;
      if (!isSpecific(line, tokens)) continue;
      if (seenLine.has(line) || usedFeatures.includes(line)) continue;
      seenLine.add(line);
      cands.push({ at, line, dist: Math.abs(line.length - featTarget) });
    }
    const picked = cands.sort((a, b) => (a.dist - b.dist) || (a.at - b.at)).slice(0, tpl.feat);
    picked.sort((a, b) => a.at - b.at).forEach(x => features.push(x.line));
  }

  const ctas = (CTA_BY_CATEGORY[p.category] || CTA_BY_CATEGORY.utilities).filter(c => isSpecific(c, tokens));
  const cta = tpl.cta && role === 'close'
    ? (ctas.length ? ctas[(seed >>> 5) % ctas.length] : `Get ${p.name}`)
    : null;

  return {
    headline, sub, features, cta, shapeRelaxed,
    meta: { templateId: tpl.id, templateName: tpl.name, rhythm: tpl.rhythm, slideIndex: idx, role, source: p.source, category: p.category, name: p.name, budget: typeof budget === 'number' ? budget : null }
  };
}

// The measured budget for one template and slide, or null when the file has no entry.
// A capped number is the harness's search ceiling, not a limit, so it is ignored.
function budgetFor(budgets, templateId, slideIndex) {
  const rows = budgets && budgets.templates && budgets.templates[templateId];
  if (!rows) return null;
  const row = rows.find(r => r.slide === slideIndex + 1);
  if (!row || !row.headline) return null;
  if (row.headline.capped) return null;
  return typeof row.headline.binding === 'number' ? row.headline.binding : null;
}

function hasName(line, p) {
  return String(line).toLowerCase().includes(String(p.name).toLowerCase());
}

function fitsLocal(text, maxWords, maxChars) {
  const t = cleanText(text).replace(/[\s,;:]+$/, '');
  return clamp(t, maxWords, maxChars) === t;
}

// generateSet: all 26 templates x 5 slides for one project, deterministic and collision free.
function generateSet({ projectName = '', lines = [], budgets = DEFAULT_BUDGETS }) {
  const profile = analyzeProject({ projectName, lines });
  const used = [];
  const usedSubs = [];
  const shapeUse = {};
  const shapeCap = Math.ceil((TEMPLATES.length * 5) / 3);
  const budgetInfo = { measured: 0, missing: 0, capped: 0 };
  const templates = TEMPLATES.map(tpl => {
    const slides = [];
    const usedFeatures = [];
    const nameUse = { headlines: 0, subs: 0 };
    for (let i = 0; i < 5; i++) {
      const budget = budgetFor(budgets, tpl.id, i);
      const rows = budgets && budgets.templates && budgets.templates[tpl.id];
      if (rows && rows.some(r => r.slide === i + 1 && r.headline)) {
        if (rows.find(r => r.slide === i + 1).headline.capped) budgetInfo.capped++;
        else budgetInfo.measured++;
      } else budgetInfo.missing++;
      const copy = generateCopy({ profile, templateId: tpl.id, slideIndex: i, used, usedFeatures, usedSubs, nameUse, shapeUse, shapeCap, budget });
      used.push(copy.headline);
      usedFeatures.push(...copy.features);
      usedSubs.push(copy.sub);
      if (hasName(copy.headline, profile)) nameUse.headlines++;
      if (hasName(copy.sub, profile)) nameUse.subs++;
      const sh = shapeOf(copy.headline);
      shapeUse[sh] = (shapeUse[sh] || 0) + 1;
      slides.push(copy);
    }
    return { template: tpl, slides };
  });
  return { profile, classification: classifyProject(profile), fit: templateFit(profile.category), shapes: shapeUse, budgetInfo, templates };
}

// How many comma-tail candidates the banks offer, and how many the apposition rule drops.
function commaTailReport(profile) {
  const p = profile || analyzeProject({ projectName: '', lines: [] });
  const seen = new Set();
  let total = 0, failed = 0;
  const dropped = [];
  for (const tpl of TEMPLATES) {
    for (let i = 0; i < 5; i++) {
      const role = RHYTHMS[tpl.rhythm][i];
      const seed = fnv1a(`${tpl.id}|${role}|${i}|${p.key}`);
      const featureLabel = p.features.length ? p.features[seed % p.features.length] : null;
      const word = (p.cat.words || [p.cat.place])[seed % (p.cat.words || [p.cat.place]).length];
      const place = (p.cat.places || [p.cat.place])[seed % (p.cat.places || [p.cat.place]).length];
      for (const c of candidates(tpl, p, role, featureLabel, word, place)) {
        if (!c.includes(',')) continue;
        const key = c.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        total++;
        if (appositionProblems(c, p).length) { failed++; dropped.push(c); }
      }
    }
  }
  return { total, failed, kept: total - failed, dropped: dropped.slice(0, 12) };
}

function auditSet(set) {
  const rows = [];
  const headlines = [];
  for (const { template, slides } of set.templates) {
    const seen = new Set();
    for (const s of slides) {
      const bad = problems(s.headline, s.meta.budget ? 99 : template.hw, s.meta.budget || template.hc);
      if (seen.has(s.headline.toLowerCase())) bad.push('repeats in template');
      for (const why of appositionProblems(s.headline, set.profile)) bad.push('comma tail: ' + why);
      if (!s.shapeRelaxed) for (const why of shapeProblems(s.headline, template.id)) bad.push(why);
      if (/^[a-z]/.test(s.headline)) bad.push('headline starts lowercase');
      seen.add(s.headline.toLowerCase());
      const fMax = s.meta.budget ? Math.max(34, Math.min(110, Math.round(s.meta.budget * 0.9))) : 34;
      for (const f of s.features) if (problems(f, 6, fMax).length) bad.push('feature line: ' + problems(f, 6, fMax).join(', '));
      if (s.cta && problems(s.cta, 4, 24).length) bad.push('cta: ' + problems(s.cta, 4, 24).join(', '));
      headlines.push(s.headline);
      rows.push({ template: template.id, slide: s.meta.slideIndex, role: s.meta.role, headline: s.headline, ok: bad.length === 0, bad });
    }
  }
  const dupes = headlines.filter((h, i) => headlines.indexOf(h) !== i);
  const relaxed = set.templates.reduce((n, t) => n + t.slides.filter(s => s.shapeRelaxed).length, 0);
  return { rows, duplicateHeadlines: [...new Set(dupes)], unique: new Set(headlines).size, total: headlines.length, shapeRelaxed: relaxed };
}

export { TEMPLATES, RHYTHMS, ROLES, analyzeProject, generateCopy, generateSet, auditSet, specificTokens, isSpecific, signature, classifyProject, classifyScores, templateFit, grammarProblems, appositionProblems, commaTailReport, HEADLINE_SHAPES, INVENTED_VALUES, PLAUSIBLE_DECIMALS, shapeProblems, shapeCandidates, shapeOf, nameIntegrity, clamp, problems, fnv1a, slug };
