require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Comment = require('../models/Comment');

// ─── Categories ────────────────────────────────────────────────────────────────
const categoryData = [
  { name: 'Animals',    description: 'Wildlife, pets and animal behaviour' },
  { name: 'Fashion',    description: 'Trends, style and the fashion industry' },
  { name: 'Food',       description: 'Recipes, restaurants and food culture' },
  { name: 'Politics',   description: 'World politics, policy and governance' },
  { name: 'Sports',     description: 'Sports news, analysis and athlete stories' },
  { name: 'Technology', description: 'Tech news, tutorials and innovation' },
];

// ─── Users ─────────────────────────────────────────────────────────────────────
const userData = [
  { name: 'Alice Johnson',  email: 'alice@example.com',   bio: 'Nature lover and wildlife photographer.' },
  { name: 'Bob Martinez',   email: 'bob@example.com',     bio: 'Fashion designer with 10 years experience.' },
  { name: 'Clara Singh',    email: 'clara@example.com',   bio: 'Food blogger and home chef.' },
  { name: 'David Chen',     email: 'david@example.com',   bio: 'Political analyst and journalist.' },
  { name: 'Emma Williams',  email: 'emma@example.com',    bio: 'Sports journalist covering football and tennis.' },
  { name: 'Frank Lee',      email: 'frank@example.com',   bio: 'Full-stack developer and open-source contributor.' },
  { name: 'Grace Patel',    email: 'grace@example.com',   bio: 'Animal rescue volunteer and blogger.' },
  { name: 'Henry Adams',    email: 'henry@example.com',   bio: 'Streetwear enthusiast and brand consultant.' },
  { name: 'Isla Brown',     email: 'isla@example.com',    bio: 'Nutritionist and recipe developer.' },
  { name: 'James Carter',   email: 'james@example.com',   bio: 'Tech entrepreneur and AI researcher.' },
];

// ─── Blogs ─────────────────────────────────────────────────────────────────────
const blogData = [
  // Animals (3)
  {
    title: 'The Secret Lives of Urban Foxes',
    tags: ['foxes', 'wildlife', 'urban animals'],
    authorIndex: 0,
    categoryName: 'Animals',
    coverImage: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=1200&auto=format&fit=crop',
    content: `<h2>Urban Foxes: Nature's Adaptors</h2>
<p>Urban foxes have become one of the most fascinating wildlife success stories of the modern era. These intelligent animals have adapted remarkably well to city life, learning to navigate busy streets, scavenge from bins, and even raise their cubs in suburban gardens.</p>
<h3>Behaviour and Social Structure</h3>
<p>Unlike their rural counterparts, urban foxes tend to live in smaller territories due to the abundance of food sources. A family group typically consists of a dominant breeding pair and several subordinate adults, often offspring from previous litters who help raise the new cubs.</p>
<p>They are primarily nocturnal but have become bolder in cities, often seen during dawn and dusk hours trotting along pavements or investigating gardens. Their diet is incredibly varied — from earthworms and insects to discarded fast food and fruit fallen from garden trees.</p>
<h3>The Human-Fox Relationship</h3>
<p>Public opinion on urban foxes is deeply divided. Some residents delight in watching them play in their gardens, leaving out food and water. Others view them as pests responsible for overturned bins and noise disturbances during the breeding season in January and February.</p>
<p>Research consistently shows that feeding foxes makes them bolder but does not significantly increase population numbers, which are self-regulating through territory and food availability.</p>
<h3>Conservation Status</h3>
<p>The red fox is not endangered, but understanding urban populations helps conservationists learn about animal adaptability in the face of rapid urbanisation — a challenge facing countless species worldwide.</p>`,
  },
  {
    title: 'Why Elephants Never Forget: The Science of Elephant Memory',
    tags: ['elephants', 'memory', 'science', 'wildlife'],
    authorIndex: 6,
    categoryName: 'Animals',
    coverImage: 'https://images.unsplash.com/photo-1504173010664-32509107de04?w=1200&auto=format&fit=crop',
    content: `<h2>The Extraordinary Memory of Elephants</h2>
<p>The phrase "an elephant never forgets" is more than just a saying — it is backed by decades of scientific research. Elephants possess one of the most sophisticated memories in the animal kingdom, rivalling even primates in their capacity for long-term recall.</p>
<h3>Anatomy of an Elephant Brain</h3>
<p>Elephants have the largest brains of any land mammal, weighing up to 5kg. Their temporal lobes — the regions associated with memory in mammals — are particularly well developed. The hippocampus, critical for forming and storing memories, is proportionally large, giving elephants exceptional capacity for spatial and social memory.</p>
<h3>Social Memory</h3>
<p>Studies in Amboseli National Park in Kenya have shown that elephants can recognise over 100 other elephants by sight and sound, even after years of separation. Matriarchs — the eldest females who lead herds — accumulate vast libraries of social knowledge, remembering the calls of specific individuals and the outcomes of past interactions with them.</p>
<h3>Survival Memory</h3>
<p>Perhaps most critically, elephants remember migration routes and the locations of water sources across vast landscapes. During severe droughts, older matriarchs have led their herds to waterholes they visited decades earlier — knowledge that can mean the difference between life and death.</p>
<p>This remarkable cognitive ability is why the loss of older elephants to poaching is so devastating for herd survival — it erases irreplaceable accumulated knowledge.</p>`,
  },
  {
    title: 'Deep Sea Creatures That Look Like Science Fiction',
    tags: ['ocean', 'deep sea', 'marine life'],
    authorIndex: 0,
    categoryName: 'Animals',
    coverImage: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1200&auto=format&fit=crop',
    content: `<h2>The Alien World Beneath Our Oceans</h2>
<p>Below 1,000 metres, the ocean becomes a place of total darkness, crushing pressure, and near-freezing temperatures. Yet life not only survives here — it thrives in forms that seem to defy imagination.</p>
<h3>The Anglerfish</h3>
<p>Perhaps the most iconic deep-sea creature, the anglerfish uses a bioluminescent lure dangling from its head to attract prey in the pitch-black abyss. The females can swallow prey twice their own size thanks to an expandable stomach and hinged jaw. Males, meanwhile, are tiny parasites that permanently fuse to the female's body.</p>
<h3>The Barreleye Fish</h3>
<p>The barreleye fish has a completely transparent head filled with fluid, inside which sit its tubular eyes — pointing upward to spot prey silhouetted against the faint surface light. It was only in 2009 that scientists discovered the eyes could rotate forward.</p>
<h3>The Goblin Shark</h3>
<p>Often called a "living fossil," the goblin shark has barely changed in 125 million years. Its most distinctive feature is a jaw that can rapidly project forward to snap up prey — a hunting technique unlike any other shark species.</p>
<h3>Why This Matters</h3>
<p>The deep ocean covers over 65% of Earth's surface yet remains less explored than the surface of Mars. Every expedition reveals new species, new biochemistry, and new insights into how life can exist under the most extreme conditions — knowledge with profound implications for medicine, materials science, and the search for life on other planets.</p>`,
  },

  // Fashion (3)
  {
    title: 'The Rise of Sustainable Fashion: More Than Just a Trend',
    tags: ['sustainable fashion', 'eco', 'style'],
    authorIndex: 1,
    categoryName: 'Fashion',
    coverImage: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&auto=format&fit=crop',
    content: `<h2>Sustainability Is Reshaping the Fashion Industry</h2>
<p>For decades, the fashion industry operated on a model of planned obsolescence — produce cheaply, sell quickly, discard. The rise of fast fashion accelerated this cycle to a frenzied pace. Today, a powerful counter-movement is gaining momentum, one that places environmental and ethical responsibility at the heart of style.</p>
<h3>The Problem with Fast Fashion</h3>
<p>The fashion industry is responsible for approximately 10% of global carbon emissions — more than all international flights and maritime shipping combined. It is also the second-largest consumer of water worldwide, and synthetic fabrics shed millions of microplastic particles with every wash.</p>
<h3>What Sustainable Fashion Looks Like</h3>
<p>Sustainable fashion encompasses a spectrum of practices: using organic, recycled or upcycled materials; paying garment workers a living wage; designing for longevity rather than disposability; and creating take-back programmes to recycle worn clothing.</p>
<p>Brands like Patagonia, Stella McCartney, and Eileen Fisher have made sustainability core to their identity. Meanwhile, rental platforms and resale marketplaces like Depop and ThredUp are making second-hand fashion mainstream.</p>
<h3>The Consumer's Role</h3>
<p>Every purchasing decision is a vote. Choosing quality over quantity, researching brand ethics, and embracing the "cost per wear" mindset — dividing a garment's price by the number of times you'll wear it — are practical steps anyone can take toward a more sustainable wardrobe.</p>`,
  },
  {
    title: 'Streetwear in 2025: Where Culture Meets Commerce',
    tags: ['streetwear', 'hype', 'culture', 'fashion'],
    authorIndex: 7,
    categoryName: 'Fashion',
    coverImage: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1200&auto=format&fit=crop',
    content: `<h2>How Streetwear Became the Dominant Fashion Language</h2>
<p>What began on the skateboards and basketball courts of Los Angeles and New York has become a multi-billion-dollar global industry. Streetwear's journey from subcultural uniform to luxury fashion staple is one of the most remarkable stories in modern retail.</p>
<h3>The Roots</h3>
<p>Streetwear was born from the surf, skate, and hip-hop communities of the 1980s. Brands like Stüssy, Supreme, and FUBU built loyal followings by speaking authentically to youth culture and producing limited quantities that generated genuine desire.</p>
<h3>The Luxury Crossover</h3>
<p>The turning point came in 2017 when Louis Vuitton appointed Virgil Abloh as artistic director and collaborated with Supreme. Suddenly, the gap between luxury fashion houses and streetwear labels collapsed. Hoodies appeared on haute couture runways. Sneakers sold for thousands at auction.</p>
<h3>The Hype Economy</h3>
<p>Limited drops, resale markets, and social media have created a hype economy around streetwear. A pair of Nike Air Jordans or a Palace hoody can sell out in seconds and appear on StockX minutes later at triple the retail price. This scarcity model drives desire in ways traditional fashion houses are still trying to understand.</p>
<h3>Where It Goes Next</h3>
<p>As streetwear becomes mainstream, authenticity becomes harder to claim. The next frontier may be digital fashion — limited-edition virtual garments for avatars and AR environments — where the culture of drops and exclusivity translates naturally into the digital age.</p>`,
  },
  {
    title: 'A Complete Guide to Building a Capsule Wardrobe',
    tags: ['capsule wardrobe', 'minimalism', 'style guide'],
    authorIndex: 1,
    categoryName: 'Fashion',
    coverImage: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=1200&auto=format&fit=crop',
    content: `<h2>Own Less, Wear More: The Capsule Wardrobe Philosophy</h2>
<p>A capsule wardrobe is a curated collection of timeless, versatile pieces that work together seamlessly. The concept, popularised by fashion consultant Susie Faux in the 1970s, has experienced a powerful revival in the age of minimalism and sustainable living.</p>
<h3>The Core Principles</h3>
<p><strong>Quality over quantity.</strong> Invest in fewer, better-made garments that will last years rather than seasons. A well-constructed wool coat or a pair of leather brogues will outlast a dozen cheaper alternatives.</p>
<p><strong>Neutral foundation.</strong> Build around a palette of neutrals — navy, white, grey, camel, black — that mix and match effortlessly. Add one or two accent colours that complement your complexion.</p>
<p><strong>Timeless silhouettes.</strong> Avoid trend-driven pieces in your capsule. A straight-leg trouser, a tailored blazer, a crisp white shirt — these never go out of style.</p>
<h3>The Essential Pieces</h3>
<ul>
<li>2–3 quality T-shirts in white, grey, and navy</li>
<li>1 tailored blazer</li>
<li>2 pairs of well-fitting trousers (one dark, one neutral)</li>
<li>1 pair of dark jeans</li>
<li>1 versatile dress or shirt</li>
<li>1 quality coat</li>
<li>2 pairs of shoes (one casual, one smart)</li>
</ul>
<h3>Getting Started</h3>
<p>Begin with a wardrobe audit. Lay everything out. If you haven't worn it in 12 months and it doesn't make you feel good, donate it. Then, rather than replacing everything at once, shop thoughtfully over time, filling only genuine gaps.</p>`,
  },

  // Food (3)
  {
    title: 'The Art of Sourdough: Why Everyone Is Baking Their Own Bread',
    tags: ['sourdough', 'baking', 'bread', 'recipes'],
    authorIndex: 2,
    categoryName: 'Food',
    coverImage: 'https://images.unsplash.com/photo-1585478259715-1c195ae2b568?w=1200&auto=format&fit=crop',
    content: `<h2>Sourdough: Ancient Craft, Modern Obsession</h2>
<p>Few culinary pursuits have captured the modern imagination quite like sourdough baking. What was once the preserve of artisan bakeries has, in recent years, become a widespread home kitchen passion — and for good reason.</p>
<h3>The Science Behind the Starter</h3>
<p>Sourdough's magic lies in its starter — a fermented mixture of flour and water that captures wild yeast and beneficial bacteria from the environment. Unlike commercial yeast, a sourdough starter is a living ecosystem that requires regular feeding and develops a unique flavour profile over months and years.</p>
<p>The bacteria (primarily Lactobacillus species) produce lactic and acetic acids during fermentation, creating sourdough's characteristic tangy flavour. They also break down phytic acid in the flour, making minerals more bioavailable and the bread easier to digest.</p>
<h3>Basic Sourdough Loaf Recipe</h3>
<p><strong>Ingredients:</strong></p>
<ul>
<li>500g strong bread flour</li>
<li>350g water (room temperature)</li>
<li>100g active sourdough starter</li>
<li>10g salt</li>
</ul>
<p><strong>Method:</strong> Mix flour and water, rest 1 hour (autolyse). Add starter and salt, mix well. Perform 4 sets of stretch-and-folds over 2 hours. Bulk ferment 4–6 hours at room temperature. Shape, cold proof overnight in the fridge. Bake in a dutch oven at 250°C for 20 minutes covered, 25 minutes uncovered.</p>
<h3>The Patience Factor</h3>
<p>Sourdough cannot be rushed. That is precisely its appeal in a world of instant gratification. The long fermentation, the careful observation, the feel of dough in your hands — baking sourdough is as much meditation as it is cooking.</p>`,
  },
  {
    title: 'Street Food Around the World: 10 Dishes You Must Try',
    tags: ['street food', 'travel', 'world cuisine'],
    authorIndex: 8,
    categoryName: 'Food',
    coverImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop',
    content: `<h2>The World's Greatest Street Food</h2>
<p>Street food is the world's most democratic cuisine — fresh, fast, affordable, and deeply rooted in local culture. A street food stall tells you more about a city's soul than any restaurant ever could. Here are ten dishes that every food lover should seek out.</p>
<h3>1. Pad Thai — Bangkok, Thailand</h3>
<p>Stir-fried rice noodles with egg, tofu or shrimp, bean sprouts, spring onions, and crushed peanuts, served with lime and chilli on the side. Best eaten at 2am from a wok-wielding vendor on Khao San Road.</p>
<h3>2. Tacos al Pastor — Mexico City, Mexico</h3>
<p>Thin slices of marinated pork carved from a rotating spit (inspired by Lebanese shawarma), served in a soft corn tortilla with pineapple, onion, and coriander. A perfect fusion of cultures on a tiny tortilla.</p>
<h3>3. Bánh Mì — Ho Chi Minh City, Vietnam</h3>
<p>A French baguette filled with Vietnamese ingredients — pâté, pickled vegetables, chilli, coriander, and your choice of protein. The perfect marriage of colonial history and local ingenuity.</p>
<h3>4. Jerk Chicken — Kingston, Jamaica</h3>
<p>Chicken marinated in a fiery blend of scotch bonnet peppers, allspice, thyme, and garlic, then slow-grilled over pimento wood. The smoke and heat together create something genuinely unforgettable.</p>
<h3>5. Pani Puri — Mumbai, India</h3>
<p>Hollow crispy spheres filled with spiced chickpeas, potato, and tamarind water. Each one is a single explosive mouthful of sour, spicy, sweet flavour. Eaten standing at a roadside stall, inevitably dripping down your chin.</p>
<h3>6. Churros con Chocolate — Madrid, Spain</h3>
<p>Deep-fried dough sticks dusted with sugar and served with thick, dark drinking chocolate for dipping. A perfect breakfast or midnight snack after a long evening.</p>
<h3>7. Falafel — Cairo, Egypt</h3>
<p>Deep-fried balls of ground fava beans and herbs, stuffed into flatbread with tahini, pickles, and fresh vegetables. Egyptian falafel uses fava beans rather than chickpeas, producing a greener, earthier result.</p>
<h3>8. Arepas — Bogotá, Colombia</h3>
<p>Grilled cornmeal cakes stuffed with cheese, pulled beef, avocado, or black beans. Versatile, filling, and utterly delicious at any time of day.</p>
<h3>9. Takoyaki — Osaka, Japan</h3>
<p>Ball-shaped batter filled with octopus, spring onion, and pickled ginger, cooked in a special molded pan and topped with mayonnaise, okonomiyaki sauce, and bonito flakes that wave in the steam.</p>
<h3>10. Bunny Chow — Durban, South Africa</h3>
<p>A hollowed-out half loaf of white bread filled with curry — originally a way for Indian workers to carry lunch without a container. Messy, hearty, and uniquely South African.</p>`,
  },
  {
    title: 'Plant-Based Eating: A Beginner\'s Practical Guide',
    tags: ['vegan', 'plant-based', 'healthy eating', 'nutrition'],
    authorIndex: 8,
    categoryName: 'Food',
    coverImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&auto=format&fit=crop',
    content: `<h2>Getting Started with Plant-Based Eating</h2>
<p>Plant-based eating has moved firmly into the mainstream, driven by growing awareness of its health benefits, environmental impact, and the remarkable improvement in quality and variety of plant-based products available. But where do you begin?</p>
<h3>What Does Plant-Based Actually Mean?</h3>
<p>Plant-based eating centres meals around vegetables, fruits, legumes, whole grains, nuts, and seeds. It doesn't necessarily mean vegan or vegetarian — many people adopt a predominantly plant-based diet while occasionally eating animal products. The emphasis is on plants as the foundation.</p>
<h3>Key Nutrients to Watch</h3>
<p><strong>Protein:</strong> Found abundantly in lentils, chickpeas, black beans, tofu, tempeh, edamame, quinoa, and seitan. Variety ensures you get all essential amino acids.</p>
<p><strong>Iron:</strong> Lentils, spinach, pumpkin seeds, and fortified cereals. Eat with vitamin C-rich foods to enhance absorption.</p>
<p><strong>B12:</strong> Not found reliably in plant foods — supplement or use fortified foods like plant milks and nutritional yeast.</p>
<p><strong>Omega-3:</strong> Flaxseeds, chia seeds, walnuts, and algae-based supplements (the original source that fish eat).</p>
<h3>Easy Swaps to Start With</h3>
<ul>
<li>Swap dairy milk for oat milk in coffee and cereal</li>
<li>Replace mince with lentils or mushrooms in bolognese</li>
<li>Use chickpeas instead of chicken in curries and salads</li>
<li>Try scrambled tofu as a weekend brunch alternative</li>
</ul>
<h3>The 80/20 Approach</h3>
<p>Don't aim for perfection. Research suggests that eating plant-based 80% of the time delivers most of the health and environmental benefits. Rigid all-or-nothing thinking is the enemy of sustainable dietary change.</p>`,
  },

  // Politics (3)
  {
    title: 'Understanding Populism: Why It Keeps Rising Across the Globe',
    tags: ['populism', 'democracy', 'politics', 'elections'],
    authorIndex: 3,
    categoryName: 'Politics',
    coverImage: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=1200&auto=format&fit=crop',
    content: `<h2>The Global Populist Wave</h2>
<p>From Donald Trump in the United States to Jair Bolsonaro in Brazil, from Viktor Orbán in Hungary to Narendra Modi in India — populist leaders have reshaped democratic politics across the globe. Understanding why requires looking beyond personalities to the structural forces driving the phenomenon.</p>
<h3>What Is Populism?</h3>
<p>At its core, populism is a political style that pits "the pure people" against "the corrupt elite." It is not an ideology in itself — it can attach to left-wing or right-wing politics — but rather a rhetorical framework that claims to represent the authentic will of ordinary citizens against a self-serving establishment.</p>
<h3>The Drivers</h3>
<p><strong>Economic inequality.</strong> The decades following the 2008 financial crisis saw a growing divide between those who recovered quickly and those who did not. When people feel that the system is rigged in favour of elites, anti-establishment politics becomes attractive.</p>
<p><strong>Cultural anxiety.</strong> Rapid demographic and social change — immigration, shifting gender roles, declining religious authority — has created discomfort for communities whose sense of identity and status feels threatened.</p>
<p><strong>Institutional distrust.</strong> Declining trust in media, governments, and experts has created a vacuum that populist leaders fill with simple explanations and promises of decisive action.</p>
<h3>Is Populism a Threat to Democracy?</h3>
<p>The relationship is complex. Populism can energise disengaged voters and force elites to address genuine grievances. But it also tends to erode democratic norms — independent judiciary, free press, minority rights — by framing them as obstacles to the people's will. The challenge for democracies is to address the legitimate frustrations that fuel populism before the cure proves worse than the disease.</p>`,
  },
  {
    title: 'Climate Policy in 2025: Where Nations Stand',
    tags: ['climate change', 'policy', 'environment', 'global politics'],
    authorIndex: 3,
    categoryName: 'Politics',
    coverImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop',
    content: `<h2>The State of Global Climate Policy</h2>
<p>The science of climate change has never been clearer, nor the political response more fractured. As extreme weather events multiply and tipping points approach, the gap between what scientists say is necessary and what governments are doing remains dangerously wide.</p>
<h3>The Paris Agreement: Promise and Reality</h3>
<p>The 2015 Paris Agreement committed nations to limiting global warming to 1.5°C above pre-industrial levels. A decade on, current national commitments — if fully implemented — would result in warming of approximately 2.5–3°C. The gap between ambition and action remains the central challenge of international climate diplomacy.</p>
<h3>The Leaders</h3>
<p>The European Union has led on policy ambition, with its Green Deal targeting climate neutrality by 2050 and a 55% emissions reduction by 2030. The UK has made significant progress in decarbonising its electricity grid. Small island nations, facing existential threat from sea-level rise, are the most vocal advocates for urgent action.</p>
<h3>The Laggards</h3>
<p>Several major emitters continue to expand fossil fuel production. Political cycles create instability — environmental regulations rolled back by one administration can take years to restore. Fossil fuel industry lobbying remains a significant barrier to policy ambition in many democracies.</p>
<h3>Grounds for Cautious Optimism</h3>
<p>The cost of renewable energy has fallen dramatically — solar power is now the cheapest source of electricity in history. Electric vehicle adoption is accelerating faster than most models predicted. The economic case for climate action is becoming compelling even on purely financial terms. The question is whether political systems can translate this opportunity into action quickly enough.</p>`,
  },
  {
    title: 'The Future of Democracy in the Age of Social Media',
    tags: ['democracy', 'social media', 'disinformation', 'elections'],
    authorIndex: 3,
    categoryName: 'Politics',
    coverImage: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=1200&auto=format&fit=crop',
    content: `<h2>Democracy in the Digital Age</h2>
<p>Social media promised to democratise information and amplify citizen voices. In important ways, it has. But it has also enabled the rapid spread of disinformation, the creation of algorithmic echo chambers, and new forms of foreign interference in democratic elections. The net effect on democracy is fiercely debated.</p>
<h3>The Disinformation Problem</h3>
<p>False information spreads faster, further, and more persistently than true information on social media platforms. Studies consistently show that emotionally arousing content — outrage, fear, disgust — is amplified by engagement-driven algorithms regardless of its truth value.</p>
<p>The consequences are tangible: belief in election fraud myths, vaccine hesitancy fuelled by misinformation, and the erosion of shared factual foundations necessary for democratic deliberation.</p>
<h3>Echo Chambers and Polarisation</h3>
<p>Algorithmic recommendation systems optimise for engagement, which means showing people content that confirms their existing beliefs. The result is an increasingly polarised information environment where citizens inhabit separate realities and democratic compromise becomes harder to achieve.</p>
<h3>Reasons for Hope</h3>
<p>Media literacy education is gaining traction in school curricula. Researchers are developing better tools to detect and counter disinformation. Some platforms are experimenting with algorithmic changes that prioritise credibility over pure engagement. Civil society organisations are building resilience against manipulation.</p>
<p>Democracy has survived previous communication revolutions — the printing press, radio, television. It can adapt to social media, but the adaptation requires deliberate effort from citizens, platforms, and governments alike.</p>`,
  },

  // Sports (4)
  {
    title: 'The Science of Marathon Running: What Your Body Goes Through',
    tags: ['marathon', 'running', 'fitness', 'endurance'],
    authorIndex: 4,
    categoryName: 'Sports',
    coverImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&auto=format&fit=crop',
    content: `<h2>26.2 Miles: The Physiology of a Marathon</h2>
<p>Running a marathon is one of the most demanding things a human body can do. Understanding the physiology of what happens across those 42.195 kilometres helps explain both the magic and the agony of the distance.</p>
<h3>Energy Systems</h3>
<p>The body primarily burns carbohydrates (glycogen stored in muscles and the liver) and fat during a marathon. At slower paces, fat contributes more energy; as pace increases, glycogen becomes the dominant fuel. The problem: the body can only store approximately 2,000 calories of glycogen — enough for roughly 20 miles of racing at marathon pace.</p>
<p>This is the physiological basis of "hitting the wall" — the point at which glycogen stores are depleted and the body is forced to rely more heavily on fat, which cannot be burned fast enough to maintain pace. Effective fuelling strategy (taking gels or sports drinks every 45 minutes) is critical to avoiding this fate.</p>
<h3>The Cardiovascular Demand</h3>
<p>During a marathon, the heart can beat 150–170 times per minute for hours. Cardiac output — the amount of blood pumped per minute — increases five-fold from resting levels. Years of training enlarge the heart's chambers, allowing more blood (and therefore oxygen) to be delivered to working muscles with each beat.</p>
<h3>After the Finish Line</h3>
<p>Muscle damage from the repetitive impact of marathon running is significant. Studies show markers of muscle breakdown remain elevated for up to two weeks post-race. The immune system is temporarily suppressed, explaining why many runners fall ill in the days following a marathon. Recovery is a process, not a day.</p>`,
  },
  {
    title: 'How Data Analytics Is Transforming Football Tactics',
    tags: ['football', 'data analytics', 'tactics', 'sports science'],
    authorIndex: 4,
    categoryName: 'Sports',
    coverImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&auto=format&fit=crop',
    content: `<h2>Football in the Age of Data</h2>
<p>The beautiful game has always involved tactical sophistication — but the tools available to coaches have undergone a revolution. Advanced data analytics is transforming how teams prepare, how players are recruited, and how matches are won and lost.</p>
<h3>Beyond the Basic Stats</h3>
<p>Traditional football statistics — goals, assists, shots — tell an incomplete story. Modern analytics goes far deeper. Expected goals (xG) measure the probability that a given shot results in a goal based on position, angle, assist type, and defensive pressure. Expected assists (xA), progressive passes, defensive pressure metrics, and high-intensity sprint distances paint a far richer picture of player contribution.</p>
<h3>Tracking Technology</h3>
<p>Every player and the ball are tracked multiple times per second using a combination of optical cameras and GPS sensors. This generates vast datasets that analysts use to measure off-ball movement, pressing intensity, defensive line depth, and the space teams create and concede.</p>
<h3>Transfer Market Revolution</h3>
<p>Clubs like Brentford FC became famous for using data-driven recruitment to identify undervalued players in lower leagues — a football equivalent of the Moneyball approach that transformed baseball. By identifying players whose underlying performance metrics significantly outperformed their market value, they assembled competitive squads on modest budgets.</p>
<h3>Limits of Data</h3>
<p>Numbers cannot capture everything. Team chemistry, leadership, a player's ability to perform under pressure — these remain stubbornly resistant to quantification. The best football organisations combine sophisticated data analysis with experienced human judgment rather than treating either as sufficient alone.</p>`,
  },
  {
    title: 'The Mental Health Crisis in Elite Sport',
    tags: ['mental health', 'elite sport', 'athletes', 'wellbeing'],
    authorIndex: 4,
    categoryName: 'Sports',
    coverImage: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?w=1200&auto=format&fit=crop',
    content: `<h2>Behind the Medal: Mental Health in Elite Sport</h2>
<p>When Naomi Osaka withdrew from the French Open citing anxiety, and Simone Biles stepped back from Olympic events to protect her mental health, they sparked a global conversation long overdue in sport. Elite athletes face extraordinary pressures — and the culture of sport has not always equipped them to manage these pressures healthily.</p>
<h3>The Unique Pressures of Elite Sport</h3>
<p>Elite athletes face a combination of stressors that few others experience: intense public scrutiny, social media criticism, fear of injury, performance anxiety, the constant threat of selection loss, and — paradoxically — the identity vacuum that follows retirement from a sport that has defined their entire life.</p>
<p>Research suggests that elite athletes experience depression and anxiety at rates comparable to or exceeding the general population, despite often appearing to the outside world as paragons of health and confidence.</p>
<h3>The Silence Barrier</h3>
<p>Sport culture has historically prized mental toughness and equated seeking help with weakness. Many athletes report fearing that disclosure of mental health struggles would cost them selection, sponsorship deals, or the respect of coaches and teammates. This barrier to help-seeking remains significant even as public attitudes shift.</p>
<h3>Progress and What More Is Needed</h3>
<p>Major sporting bodies are increasingly embedding psychologists in high-performance programmes. Athlete education about mental health is improving. High-profile disclosures by athletes like Michael Phelps, Demi Lovato, and Kevin Love have helped normalise the conversation.</p>
<p>But structural change is needed: safeguarding policies, clear pathways to mental health support, and a cultural shift that genuinely treats mental fitness as part of athletic preparation rather than an afterthought.</p>`,
  },
  {
    title: 'Cricket\'s T20 Revolution: How the Shortest Format Changed Everything',
    tags: ['cricket', 'T20', 'IPL', 'sports history'],
    authorIndex: 4,
    categoryName: 'Sports',
    coverImage: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1200&auto=format&fit=crop',
    content: `<h2>How T20 Cricket Reinvented a 150-Year-Old Game</h2>
<p>When the England and Wales Cricket Board introduced Twenty20 cricket in 2003 as a way to attract new audiences, few anticipated that it would fundamentally transform the sport's economics, its tactics, its global appeal, and even the physical attributes teams select players for.</p>
<h3>The IPL Effect</h3>
<p>The Indian Premier League, launched in 2008, was a game-changer of historic proportions. By combining franchise cricket, Bollywood glamour, and enormous television audiences, it created a property worth billions. IPL contracts began to rival national team central contracts in value, shifting power dynamics between players, boards, and nations in ways still being worked out.</p>
<h3>Tactical Revolution</h3>
<p>T20 has forced complete innovation in technique and tactics. The reverse sweep, the switch hit, the ramp, and the scoop — shots that were considered unconventional or reckless in Test cricket — are now bread-and-butter for elite T20 batters. Spin bowling, long considered a conservative option, has become a T20 weapon due to its ability to vary pace and turn in the powerplay.</p>
<h3>The Threat to Test Cricket</h3>
<p>As T20 leagues multiply and player schedules fill, the time and attention available for Test cricket is squeezed. Some of the game's greatest players have retired from Tests to extend their T20 careers. Whether Test cricket — the five-day format considered by traditionalists to be the truest examination of the sport — can maintain its primacy in a T20 world remains the defining debate of cricket's governance.</p>`,
  },

  // Technology (4)
  {
    title: 'How Large Language Models Actually Work',
    tags: ['AI', 'LLM', 'machine learning', 'technology'],
    authorIndex: 5,
    categoryName: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&auto=format&fit=crop',
    content: `<h2>Inside the Black Box: How LLMs Work</h2>
<p>Large language models like GPT-4, Claude, and Gemini have captured the world's attention. They write essays, generate code, answer complex questions, and hold conversations that feel remarkably human. But how do they actually work?</p>
<h3>The Transformer Architecture</h3>
<p>Modern LLMs are built on the transformer architecture, introduced in the landmark 2017 paper "Attention Is All You Need." The key innovation is the attention mechanism — a way for the model to weigh the importance of different words in a sentence when processing each word, regardless of how far apart they are in the text.</p>
<p>This allows transformers to capture long-range dependencies in language far more effectively than previous architectures, which struggled to "remember" context from earlier in a sentence.</p>
<h3>Training: Learning from Prediction</h3>
<p>LLMs are trained on enormous datasets of text — books, websites, code, and more — using a deceptively simple objective: predict the next word. Given the phrase "The Eiffel Tower is located in," the model learns to predict "Paris." Through billions of such predictions across trillions of tokens, the model develops rich internal representations of language, facts, reasoning patterns, and more.</p>
<h3>Why Scale Matters</h3>
<p>One of the most surprising findings in AI research is that scaling — increasing model size, training data, and computation — produces emergent capabilities that weren't explicitly trained for. Models that become large enough suddenly seem able to do few-shot learning, chain-of-thought reasoning, and instruction following without being specifically trained on these tasks.</p>
<h3>The Limitations</h3>
<p>LLMs are not databases — they don't retrieve stored facts reliably. They can "hallucinate" plausible-sounding but false information. They don't understand in the way humans do. They reflect biases in their training data. Understanding both the capabilities and limitations of these remarkable systems is essential for using them responsibly.</p>`,
  },
  {
    title: 'The Quantum Computing Race: Where We Actually Are',
    tags: ['quantum computing', 'technology', 'future tech'],
    authorIndex: 9,
    categoryName: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop',
    content: `<h2>Quantum Computing: Hype vs Reality in 2025</h2>
<p>Quantum computing has been heralded as a technology that will revolutionise cryptography, drug discovery, materials science, and artificial intelligence. After decades of theoretical promise, where does the technology actually stand today?</p>
<h3>The Basics</h3>
<p>Classical computers process information in bits — values that are either 0 or 1. Quantum computers use qubits, which exploit quantum mechanical phenomena to exist in superpositions of 0 and 1 simultaneously. This, combined with entanglement (correlations between qubits) and interference (amplifying correct answers while cancelling wrong ones), gives quantum computers the potential to solve certain problems exponentially faster than classical machines.</p>
<h3>Current State of the Art</h3>
<p>The largest quantum computers today have hundreds to low thousands of physical qubits. The problem is noise — qubits are extraordinarily fragile and errors accumulate rapidly. Current machines are described as NISQ (Noisy Intermediate-Scale Quantum) devices: powerful enough to demonstrate quantum advantage on narrow tasks, but not yet capable of the error-corrected, fault-tolerant computation needed for most transformative applications.</p>
<h3>Genuine Recent Progress</h3>
<p>Google's quantum chip demonstrated that error rates can be reduced exponentially as more physical qubits are used to encode each logical qubit — a critical milestone on the road to fault-tolerant quantum computing. IBM continues to advance its roadmap. Startups like IonQ and Quantinuum are pursuing alternative hardware approaches that may offer advantages in error rates.</p>
<h3>Realistic Timeline</h3>
<p>Most experts believe fault-tolerant quantum computing with transformative practical applications is still 10–20 years away. The current era is best understood as vital groundwork — developing algorithms, hardware, and error correction techniques that will eventually enable the quantum advantage.</p>`,
  },
  {
    title: 'Cybersecurity in 2025: The Threats You Need to Know About',
    tags: ['cybersecurity', 'hacking', 'data privacy', 'technology'],
    authorIndex: 9,
    categoryName: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=1200&auto=format&fit=crop',
    content: `<h2>The Evolving Cybersecurity Landscape</h2>
<p>The cybersecurity threat landscape has never been more complex or consequential. As digital infrastructure underpins more of modern life — from power grids to hospitals, financial systems to election infrastructure — the stakes of successful attacks have risen dramatically.</p>
<h3>Ransomware: A Growing Menace</h3>
<p>Ransomware attacks — in which criminals encrypt victims' data and demand payment for the decryption key — have evolved from opportunistic nuisances to sophisticated, targeted campaigns against high-value organisations. Criminal groups operate like businesses, with help desks, affiliate programmes, and negotiation specialists. Payments have reached into the tens of millions of dollars.</p>
<h3>AI-Powered Attacks</h3>
<p>Artificial intelligence is being weaponised by attackers. AI can now generate highly convincing phishing emails personalised to specific individuals, create realistic deepfake audio for fraud, and automatically identify vulnerabilities in software at scale. The asymmetry between attacker automation and human defender capacity is a growing challenge.</p>
<h3>Supply Chain Vulnerabilities</h3>
<p>The SolarWinds attack in 2020 demonstrated the devastating potential of supply chain compromises — attacking the software used by an organisation's trusted supplier to gain access to the organisation itself. As software supply chains grow more complex, this attack vector is increasingly exploited.</p>
<h3>What Individuals Can Do</h3>
<ul>
<li>Use a password manager and unique passwords for every account</li>
<li>Enable two-factor authentication everywhere possible</li>
<li>Keep software and operating systems updated</li>
<li>Be sceptical of unexpected emails requesting action</li>
<li>Back up important data regularly, offline</li>
</ul>`,
  },
  {
    title: 'Building a Full-Stack App with React and Node.js: A Practical Guide',
    tags: ['react', 'nodejs', 'web development', 'javascript'],
    authorIndex: 5,
    categoryName: 'Technology',
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&auto=format&fit=crop',
    content: `<h2>Full-Stack Development with React and Node.js</h2>
<p>The combination of React on the frontend and Node.js with Express on the backend has become one of the most popular stacks for building modern web applications. This guide covers the essential architecture decisions and patterns for building production-quality full-stack applications.</p>
<h3>Project Structure</h3>
<p>A clean separation between frontend and backend is critical. Keep them as separate projects with their own <code>package.json</code> files and development servers. This separation makes deployment flexible — you can host the frontend on a CDN (like Vercel) and the backend on a server platform (like Render), communicating via REST API or GraphQL.</p>
<h3>API Design Principles</h3>
<p>Design your API around resources, not actions. Use HTTP verbs correctly: GET for fetching, POST for creating, PUT/PATCH for updating, DELETE for removing. Return consistent response shapes — always include a <code>success</code> boolean and either <code>data</code> or <code>message</code>. Use meaningful HTTP status codes.</p>
<h3>Authentication with JWT and Cookies</h3>
<p>Store JWTs in HttpOnly cookies rather than localStorage to protect against XSS attacks. Set the <code>Secure</code> flag in production and <code>SameSite=None</code> when frontend and backend are on different domains. Include CSRF protection if using cookie-based auth with a non-SameSite setup.</p>
<h3>State Management</h3>
<p>Redux Toolkit is the recommended approach for complex applications with significant shared state. For simpler apps, React Query or SWR provide excellent patterns for server state management without the boilerplate of Redux. The key principle: keep server state (fetched data) separate from client state (UI state).</p>
<h3>Performance Considerations</h3>
<p>Implement pagination for large data sets. Use database indexes on frequently queried fields. Add response caching where appropriate. Lazy load React components that aren't needed on initial render. Profile before optimising — measure first.</p>`,
  },
];

// ─── Seed Function ──────────────────────────────────────────────────────────────
const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // 1. Upsert categories
  console.log('📁 Seeding categories...');
  const categoryMap = {};
  for (const cat of categoryData) {
    const existing = await Category.findOneAndUpdate(
      { name: cat.name },
      cat,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryMap[cat.name] = existing._id;
  }
  console.log(`   ✔ ${Object.keys(categoryMap).length} categories ready`);

  // 2. Create users (skip existing emails)
  console.log('👥 Seeding users...');
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash('password123', salt);
  const createdUsers = [];

  for (const u of userData) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      user = await User.create({
        ...u,
        password: hashedPassword,
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.name)}`,
      });
    }
    createdUsers.push(user);
  }
  console.log(`   ✔ ${createdUsers.length} users ready`);

  // 3. Create blogs
  console.log('📝 Seeding blogs...');
  let created = 0;
  for (const b of blogData) {
    const existing = await Blog.findOne({ title: b.title });
    if (existing) continue;

    await Blog.create({
      title: b.title,
      content: b.content,
      category: categoryMap[b.categoryName],
      tags: b.tags,
      coverImage: b.coverImage,
      author: createdUsers[b.authorIndex]._id,
      likes: [],
      views: Math.floor(Math.random() * 300) + 10,
      isPublished: true,
    });
    created++;
  }
  console.log(`   ✔ ${created} new blogs created (${blogData.length - created} already existed)`);

  console.log('\n🎉 Seeding complete!');
  console.log('─────────────────────────────────────');
  console.log('Test user credentials (any of the 10):');
  userData.forEach((u) => console.log(`  ${u.email}  →  password123`));
  console.log('─────────────────────────────────────');
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
