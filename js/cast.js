// Everyone who eats, works or plays at De Boas. They come in parties, and they keep coming back.
// name | a adult, o older, k kid | what they do | their story | what they're after | what others say about them | dish | temperament
const P = `
family: the Okafors
Ngozi|a|dentist|I told my children sugar is the enemy, and then you people put a pudding truck outside.|One dinner where nobody mentions teeth.|counts how many sweets everyone eats|grilled pineapple|warm
Emeka|a|high school band teacher|I conduct forty trombones before nine in the morning. This is my quiet place. Yes, I hear the drums.|To sit in with the band, just once.|taps the table in 7/8 when he's nervous|picanha|drama
Chidi|k||I'm eight and three quarters and I have a loose tooth and it is going to come out TODAY.|For something chewy.|has bitten into four breads trying to lose a tooth|pão de queijo|silly
date: first date
Marisol|a|bee inspector|I check hives for the county. I've been stung on both eyelids. I have not told him that yet.|To find out if he laughs at his own jokes.|once stopped traffic for a swarm|heart of palm salad|brave
Dev|a|elevator repairman|I fixed the one here in October. It hums in B flat. I should say something interesting instead.|To say one interesting thing.|can name any elevator by its hum|fraldinha|shy
friends: the Tuesday bowlers
Lorraine|o|retired mail carrier|Thirty-one years on route six. I know who got letters and I know who didn't.|To beat Bev, on any surface, at anything.|reads postcards, and admits it|garlic beef|gossip
Bev|o|bowling league captain|I've bowled a 290. Nobody asks what happened on the last frame. A bee happened.|A rematch with that bee.|keeps her lucky shoes in the car|lamb chops|rival
Skip|o|retired roofer|Good roof, this. I've been looking at it since I sat down.|To get up on that roof garden without the stairs.|knows every shingle in Waukee|sausage|warm
Doreen|o|bowling scorekeeper|I write everything down. You were here Tuesday. You had the pineapple.|An accurate count of the cheese breads.|has never rounded a number|farofa|wise
coworkers: Ankeny Pest Control
Travis|a|raccoon specialist|People think it's about being fast. It's about being boring until the raccoon trusts you.|A meal with no raccoons in it.|owes a raccoon an apology|ribs|dreamy
Kiki|a|dispatcher|Somebody called about a ghost this morning. It was a cat in a pillowcase. I still sent Travis.|To be off the phone for one hour.|answers her own doorbell with 'pest control'|caipirinha|silly
Hollis|a|pest control owner|I came to thank the team. I've been rehearsing it since the parking lot.|To give a speech without crying.|cried at a retirement party for a truck|picanha|shy
couple: newlyweds
Renata|a|wedding baker|I made our own wedding cake and dropped it. We served it as a crumble. People asked for the recipe.|A dessert I didn't have to make.|sells the dropped cake as a specialty now|pudim|warm
Joaquim|a|piano mover|I carried a grand up four floors for a man who then said, 'Actually, the other wall.'|To never see a spiral staircase again.|can lift anything except a conversation|feijoada|grump
family: three generations of Limas
Dona Célia|o|the grandmother|I've made feijoada every Saturday for fifty-two years. I'm not here to eat. I'm here to check.|To taste somebody else's beans and be surprised.|has made a chef cry, politely|feijoada|wise
Tânia|a|pharmacist|My mother tells the kitchen what's wrong, and then I go in and say sorry. It's a system.|To get out of here with no apologies owed.|keeps thank-you cards in her purse, just in case|collard greens|warm
Bia|k||I'm going to have a capybara. I've already told my mom. She said a word in Portuguese.|A capybara. Or a ride on one.|named every capybara by the lake|brigadeiro|brave
Teo|k||Do you play? Nobody here plays. They just sit. They're SITTING. There's a field right there.|Three goals in one day.|sleeps in his shin pads|chicken hearts|rival
friends: the book club
Priyanka|a|court reporter|I type what everybody says, all day. Then I come here and nobody has to say anything.|For someone to have finished the book.|has read every book twice, to be sure|moqueca|wise
Colette|a|taxidermist|It's the eyes. If you get the eyes right, the squirrel forgives you.|To talk about chapter nine.|has a squirrel in a waistcoat on her desk|lamb chops|dreamy
Wendell|a|crossing guard|I haven't read it. I haven't read any of them. I come for the cheese bread.|For nobody to ask him about chapter nine.|has been faking book club for three years|pão de queijo|shy
Yuki|a|weather presenter|I said sunny. It's sunny. Nobody writes in when it's sunny.|One thank-you email.|keeps an umbrella in every room|passion fruit mousse|drama
couple: married forty years
Gus|o|corn farmer|Corn's in. Corn's fine. That's all I've got on corn.|A nap in a chair with arms.|once won a blue ribbon and never told anybody|ribs|grump
Marlene|o|quilt judge|I can tell you're a straight-stitch person. That's a compliment, mostly.|To get Gus to dance. Forty years I've been asking.|disqualified her own sister|coconut custard|warm
coworkers: the night shift from County General
Amara|a|ER nurse|This is my breakfast. Don't look at me like that. It's seven in the evening somewhere.|Protein and silence.|slept standing up in the elevator|picanha|brave
Luis|a|X-ray technician|I can't look at a skeleton costume without wanting to check its wrist.|To see something that isn't gray.|waves at skeletons|açaí|silly
Jo|a|ambulance driver|I drive very slowly on my days off. It makes people furious.|A long, slow lunch.|has never honked in anger|fraldinha|dreamy
date: anniversary
Camila|a|glassblower|He's been checking his pockets since we parked. I'm pretending not to notice. Don't help him.|For him to just ask.|knows exactly what's in his pocket|moqueca|warm
Rui|a|tree surgeon|I had a ring. I had it on the slide. I don't have it now. Please keep smiling, she's looking.|His ring back. Quickly.|has proposed to a tree, for practice|sausage|shy
friends: the improv troupe
Dashiell|a|insurance adjuster, improviser|Give me a place and an object! No? That's fine. I also adjust insurance.|A suggestion from the audience.|says 'yes, and' to parking tickets|grilled cheese|silly
Fern|a|improviser, substitute teacher|I've been eleven different teachers this month. The kids in Ms. Hall's room think I'm Ms. Hall.|To be herself until dessert.|answers to nine names|corn cake|drama
Ollie|a|improviser, plumber|We did a scene about a leak and I fixed it. The scene, not the leak. It was my own pipe.|One big laugh.|laughs before he gets to the joke|garlic beef|silly
family: the Lindqvists
Astrid|a|wind turbine engineer|You can see mine from the roof. Third one from the left. Her name is Helga.|For it to get a little windier.|says goodnight to a turbine|grilled pineapple|dreamy
Nils|a|stay-at-home dad|I've cut up every steak on this table except my own. It's still warm. I'm not going to breathe.|One hot meal.|hasn't finished a sentence since 2023|alcatra|warm
Saga|k||I know a secret. It's about the roof. You need the drum on top of the other drum's roof.|Somebody who can keep a secret.|knows how to reach the very top|guaraná|gossip
Pim|k||NO.|No.|only says no, and means it|pudding|grump
coworkers: the Register
Oksana|a|crossword editor|Six letters, 'served on a sword'. I've been saving it for a table exactly like this.|A better clue for 'elbow'.|does the puzzle in pen, in the dark|picanha|wise
Baxter|a|obituary writer|I write the last word on everybody. You'd be amazed how many people loved soup.|A happy ending, for once.|has your obituary half drafted|black beans|dreamy
Renee|a|sports photographer|I was looking down when the bee landed on Bev. I live with that.|To catch the shot this time.|missed the most famous bee in Iowa bowling|skirt steak|rival
couple: rivals who share a table
Ivo|a|competitive barbecuer|My brisket took second at the state fair. Ask me who took first. She's sitting right there.|To win. Anything. Now.|sharpens his own toothpicks|ribs|rival
Shanice|a|state barbecue champion|He married me to learn my rub. Nine years. He still thinks it's cumin.|To keep the secret one more year.|puts instant coffee in the rub|picanha|rival
friends: old roommates
Tomasz|a|clock repairer|Your kitchen clock is four minutes fast. I set it right. You're welcome. Nobody will be late again.|For the world to run on time.|fixed the clock tower without being asked|lamb chops|grump
Bashir|a|cloud photographer|That one's a cumulus. That one's also a cumulus. It's a good day for them.|A cloud that looks like a cloud.|sold a picture of nothing for six hundred dollars|açaí|dreamy
Eun-ji|a|escape room designer|There are four ways out of here. Three if you're wearing heels.|To be locked in with the dessert.|always sits facing the door|coxinha|brave
family: the Harts
Denise|a|driving instructor|I have a brake on my side. In the car. And in the house. I press it all day long.|To stop pressing the floor.|flinches at shopping carts|chicken|drama
Marcus|a|school bus driver|Sixty-one kids. I know who gets carsick by how they say good morning.|To sit in the back for once.|knows every song about a bus|sausage|warm
Junie|k||I put a frog in the lake. It was already the lake's frog. We're all fine.|To find the frog again.|is wanted by a frog|fried cassava|brave
Otis|k||Did you know capybaras can hold their breath five minutes? I can do eleven seconds. Watch. Watch!|Twelve seconds.|turned purple during a school photo|rice and beans|rival
coworkers: the seed company
Harvey|a|soybean breeder|I made a bean last year that's two percent better. My wife threw a party. It was a small party.|A bean three percent better.|gives beans as wedding presents|black beans|dreamy
Lucinda|a|soil scientist|I've tasted the soil here. Professionally. It's sweet by the patio.|Something that isn't soil.|has eaten dirt in eleven counties|heart of palm salad|wise
Pete|a|seed salesman|You look like somebody who could use a very large amount of corn.|To close one deal before dessert.|sold corn to Gus, who grows corn|corn cake|gossip
friends: the choir
Philippa|o|alto|Sopranos get the tune. We get the truth.|A solo. Four bars. That's all.|hums harmony to the dishwasher|coconut custard|drama
Desmond|o|bass|MMMM. Sorry. Habit. MMMM, that's good beef.|A note lower than the last one.|rattles the wine glasses|ribs|warm
Trudy|o|choir director|I have twenty-six singers and one key. They find it eventually.|For everybody to come in together.|waves her fork in four-four|garlic beef|grump
couple: on the road
Anneke|a|truck driver|Des Moines to Denver to Des Moines. I bring the lake a rock every time. The lake doesn't say much.|A chair that isn't moving.|has thrown ninety rocks in that lake|picanha|dreamy
Cal|a|truck driver|She drives nights and I drive days. We've been married six years and I think we've met four times.|A dinner in the same time zone as his wife.|leaves love notes on the fuel receipts|fraldinha|warm
family: the Nakamura-Bells
Hana|a|puppet maker|I make puppets for hospitals. The dragon's the popular one. He's scared of needles too.|New googly eyes.|has a dragon with its own mailbox|passion fruit mousse|warm
Theo|a|chess coach|You came in from the left. Interesting. Most people open from the right.|A worthy opponent.|lost to a nine-year-old and framed the board|skirt steak|rival
Mika|k||I'm the nine-year-old.|Another win.|beat her dad in fourteen moves|brigadeiro|rival
friends: the garden club
Rosalind|o|dahlia grower|The flower beds out front are very loud. I like them. Don't tell the garden club.|To take a cutting when nobody's looking.|has scissors in that handbag|collard greens|gossip
Ignatius|o|mushroom forager|I found this one behind the truck. No, don't eat it. I haven't decided what it is.|To know what it is.|has been wrong about a mushroom exactly once|moqueca|dreamy
Beatrix|o|hedge sculptor|That bush by the door wants to be a swan. It's been telling me since I got here.|Ten minutes alone with that bush.|turned the mayor's hedge into the mayor|grilled pineapple|brave
coworkers: the phone store
Zane|a|phone repairer|Rice does nothing. I've been telling people for ten years. Rice is for dinner.|A day with no wet phones.|keeps his own phone in a sock|rice and beans|grump
Paloma|a|store manager, salsa champion|I have trophies in the stockroom behind the chargers. Nobody asks what they're for.|A dance partner who can count.|won Kansas City in borrowed shoes|coxinha|brave
Reggie|a|new hire|It's my first week. I've been locked in the stockroom twice. I found some trophies!|To learn everybody's name by Friday.|calls everyone 'chief' to be safe|sausage|shy
couple: the divers
Mireille|a|lake diver|I've been down there. It's shallow, and there are eleven golf balls and somebody's hat.|To find the owner of that hat.|knows what's at the bottom of the lake|moqueca|brave
Anton|a|aquarium cleaner|The octopus steals my sponge every Thursday. I bring two sponges now. She steals both.|To outsmart an octopus.|is losing to an octopus|garlic shrimp|silly
friends: the regulars
Sr. Valdemar|o|restaurant critic|I've written nine hundred reviews and been surprised twice. I'm not here to be charmed. I'm here to be surprised.|To be surprised a third time.|gave a restaurant half a star for the water|picanha|grump
Odette|o|retired trapeze artist|I still look up when I walk into a room. Good beams here. Very good beams.|To go up just once more.|has eyed every beam in the building|açaí|brave
Mr. Finch|o|lighthouse enthusiast|There isn't a lighthouse for four hundred miles. I moved here for the peace. I regret it every night.|A lighthouse.|flashes his porch light at boats that aren't there|lamb chops|dreamy
family: the Castellanos
Ximena|a|mural painter|The toucans on the north wall? Lovely. One of them's looking at the other one's fish.|A bigger wall.|has paint on her in every photo|pudim|dreamy
Beto|a|umpire|He was OUT. Nineteen years ago. I still get letters.|For one person to say he got it right.|ends arguments by shouting OUT|ribs|rival
Lola|k||I'm a waiter. This is my notepad. You're having soup.|For you to have the soup.|has taken forty orders and delivered none|pão de queijo|silly
coworkers: the planetarium
Isadora|a|astronomer|We're all moving at sixty-seven thousand miles an hour, and you still beat me to the salad.|A dark sky and a second plate.|named an asteroid after her landlord|heart of palm salad|wise
Felix|a|planetarium narrator|Welcome... to dinner. Sorry. It's the only voice I've got left.|To talk like a normal person.|orders in a whisper that carries|alcatra|drama
friends: the two Daves
Dave|a|locksmith|He's the other Dave. I was Dave first. We've got paperwork.|Sole use of the name.|locked the other Dave out in 2014|picanha|rival
Other Dave|a|balloon pilot|The striped one's mine. You can wave at it. I'm down here, so it won't wave back.|To be called just Dave.|landed a balloon on Dave's garage|chicken|warm
family: the quiet table
Solveig|a|librarian|...|A little less of the drumming.|shushed a thunderstorm|black beans|shy
Ansel|a|piano tuner|Your glasses ring a hair flat of G. I'd leave it. It suits the room.|One hour with no wrong notes.|tunes the wind chimes on his street|coconut custard|shy
`;
const STAFF_ = `
Inês|host|I've got the best job here. I know everyone's name and I never smell of smoke.|To greet every single guest before they've sat down.|remembers your birthday and your car|warm
Baltazar|grill chef|Fire's simple. You respect it, it cooks your dinner. You ignore it, it cooks your eyebrows.|Peppers with some nerve in them.|hasn't had eyebrows since March|brave
Nair|kitchen cook|He gets the flames and the applause. I get forty pounds of beans. Ask people which one they remember.|Someone who can stir without stopping.|hums to the beans|grump
Otávio|bartender|I don't pour drinks. I listen, and then I pour drinks.|A drink nobody's named yet.|has never repeated a secret, only hinted|wise
Zeca|drummer|I had two sticks. Now I've got one stick and a spoon. It's going fine. It isn't going fine.|His other drumstick.|has drummed on every surface in the building|drama
Dalva|cavaquinho player|Four strings, ten songs, and one of them's about a duck.|To play the duck song.|wrote a love song to a duck|dreamy
Nico|pandeiro player|It's basically a tambourine. Don't tell Zeca I said that.|A solo longer than two bars.|gives everybody two bars and takes four|silly
Aparecido|head gaucho|Forty skewers a night, eleven years, and I've dropped one. It was near a dog. The dog and I are still friends.|An apprentice with steady hands.|visits that dog on Sundays|warm
Valdir|gaucho|Picanha first. Always. Bring them chicken first and they'll think it's that kind of evening.|To never carry chicken again.|is ranked third in the state at knife juggling|rival
Socorro|gaucho|If the card's red, I walk past. I don't take it personally. I take it a little personally.|All green cards, one night.|dreams in red and green|drama
Moacir|gaucho|I was a poet. I'm still a poet. I just also have sausages.|A word that rhymes with linguiça.|recites to the sausages|dreamy
Edson|waiter|Tray up, elbow in, eyes on the kids. The kids are the weather.|A dinner shift with no spills.|once caught a falling cake with his foot|brave
`;
const rows = t => t.trim().split('\n'); export const CAST = [], PARTIES = []; let cur = null;
for (const l of rows(P)) { const m = l.match(/^(\w+): (.+)$/); if (m && !l.includes('|')) { PARTIES.push(cur = { kind: m[1], n: m[2], m: [] }); continue; } const [n, age, job, story, want, fact, dish, tr] = l.split('|'); const c = { id: CAST.length, n, age, job: job || (age === 'k' ? 'kid' : ''), story, want, fact, dish, tr, party: PARTIES.length - 1 }; CAST.push(c); cur.m.push(c.id); }
export const CREW = {}; for (const l of rows(STAFF_)) { const [n, job, story, want, fact, tr] = l.split('|'); const c = { id: CAST.length, n, age: 'a', job, story, want, fact, dish: 'whatever’s left', tr, staff: 1, party: -1 }; CAST.push(c); (CREW[job] ||= []).push(c.id); }
/* ---------- and everyone who lives round about ---------- */
const TOWN_ = `
Gilda|o|Ferris wheel operator|Nineteen years I’ve run this wheel. I’ve never been on it. Somebody has to hold the lever.|One turn. Just one. With somebody else on the lever.|knows everybody by the tops of their heads|sausage|wise|wheel0
Marguerite|a|fruit seller|I buy whatever people bring me. Eggs, fish, corn. Last week a man brought me a door.|A peach that tastes like the one in 1998.|can tell your mood from how you squeeze a melon|farofa|gossip|stall0
Amadou|a|juice maker|I don’t tell people what’s in it. They drink it, and then they fly, or they glow. I take notes.|A flavor nobody can name.|once made a juice that hummed|açaí|silly|stall1
Pilar|a|beekeeper and florist|The bees do the work. I just carry the flowers and take the credit.|For everyone to give somebody a flower today.|talks to the bees in the third person|grilled pineapple|warm|stall2
Yusuf|a|hatter|A person without a hat is a sentence without a full stop.|To meet the head this green one was made for.|has a hat for every day and two for Thursdays|lamb chops|drama|stall3
Wilhelmina|o|farmer|The barn’s older than me and it complains less. The hens are younger and complain more.|One morning when the rooster sleeps in.|won an argument with a tractor|ribs|grump|barn
Bram|k||I’m in charge of the chickens. They don’t know that yet.|For the brown one to like me.|has named all the hens Susan|pão de queijo|silly|barnk
Duncan|o|golf pro|Low and slow, that’s all putting is. Also life. Mostly putting.|A hole in one that somebody else sees.|has lost eleven balls to the same cow|picanha|warm|pro0
Catarina|a|golf ball diver|I go in after the balls. You’d think that’s sad. I’ve got nine thousand golf balls.|To find the red one again.|can hold her breath for a whole song|garlic beef|brave|pro1
Tito|a|loop designer|I built the loop. They told me a golf course doesn’t need a loop. Look at their course. Now look at mine.|A second loop.|draws loops on every napkin|chicken|drama|pro2
Kai|a|lifeguard|Nobody’s ever needed saving. I like to think that’s me.|To blow the whistle for a good reason.|has rescued four hats and a duck|fraldinha|brave|guard
Fernanda|a|night nurse|I sleep in the sun because I work in the dark. Wake me if I turn pink.|Eight hours in a row.|can nap standing up|coconut custard|dreamy|towel0
Morten|a|ferry captain|I drive a boat all week. On my day off I look at a lake.|A lake with a bit more lake in it.|salutes other people’s canoes|black beans|shy|towel1
Poppy|k||This is a castle and that’s the moat and THAT is where the king keeps his other shoe.|A bigger bucket.|has buried four shoes on this beach|pudim|drama|sand
Oona|a|camp leader|I’ve packed for rain, snow, bears and a surprise wedding.|For someone to need the whistle, the rope AND the spare cheese.|owns a tent with a porch|alcatra|brave|camp0
Hal|o|retired train driver|I like a fire. It goes nowhere and it’s never late.|A marshmallow done evenly.|times everything, including sunsets|sausage|wise|camp1
Benji|k||I toasted eleven marshmallows. I ate thirteen. Nobody can explain it.|Marshmallow fourteen.|has a marshmallow in his pocket for later|brigadeiro|silly|camp2
Sunniva|a|songwriter|I came out here to write a sad song. It keeps coming out about soup.|A word that rhymes with ladle.|has written nine songs about soup|heart of palm salad|dreamy|camp3
Leocádia|o|tai chi teacher|Breathe in. Now, everything you were worried about is still there. But look how nicely you’re standing.|To hold ‘white crane’ for a full minute without a goose joining in.|has never once hurried|açaí|wise|chi0
Barnaby|o|student of tai chi|I’m eighty-one and I can touch my toes. They’re in the same place. I checked.|To get back up again without a noise.|makes a noise when he gets back up|pudim|warm|chi1
Cosima|a|tax inspector|I look at other people’s receipts all day. Then I come here and pretend to be a heron.|To be, briefly, a heron.|once refunded herself|farofa|shy|chi2
Rolf|a|demolition expert|All week I knock down buildings. On Sundays I wave my arms slowly at a lake.|Something that knocks itself down.|apologizes to walls first|picanha|warm|chi3
Nadine|a|stunt driver|Everything I do is fast. My doctor says try slow. I hate it. I’m very good at it.|To see that car of yours do a proper jump.|parks sideways on purpose|ribs|rival|chi4
Captain Ruth|o|balloon pilot|Up is easy. Anyone can go up. It’s the coming down that shows who you are.|A wind that asks before it changes.|has landed in three weddings and one funeral|lamb chops|brave|balloon
Thaddeus|o|boat keeper|Bring it back dry. That’s a joke. It’s a boat.|All six canoes home at the same time.|knots everything, including spaghetti|garlic beef|grump|boats
Walt|o|angler|There’s a fish in here the size of a door. I’ve told it things.|To meet him. Just to talk.|has described that fish differently every year|black beans|dreamy|fish0
Mei|a|marine biologist|This is a pond. I study oceans. I needed something I could finish.|To count every fish in here. I’m at forty.|gives the fish numbers instead of names|heart of palm salad|wise|fish1
Zinnia|a|marathon runner|Can’t stop. If I stop I’ll have to think about why I started.|Mile twenty-seven.|ran here from Des Moines for bread|chicken|brave|jog0
Jonas|a|walking tour guide|On your left, a lake. On your right, not a lake. That’s the tour.|A group that asks a question.|walks backward without looking|fraldinha|silly|jog1
Agnes|o|dog walker|I don’t own a dog. People just give me theirs and look relieved.|To walk six at once and end up with six.|smells of biscuits, on purpose|coconut custard|warm|jog2
Percival|o|retired judge|I sentence myself to eighteen holes, to be served consecutively.|To be found not guilty of that last putt.|bangs his putter like a gavel|ribs|drama|golf0
Imogen|a|geometry teacher|It’s all angles. I can prove I should have made that.|A perfect bank shot, with a witness.|draws the shot on the grass first|alcatra|wise|golf0
Esteban|a|goalkeeper|I can’t help it. When the ball rolls at me, I dive.|To let one in on purpose.|has saved forty putts, all of them his own|picanha|silly|golf2
Bettina|a|goalkeeper’s sister|He dives in front of it. Every time. It’s GOLF, Esteban.|One finished hole.|keeps score in a separate, truthful notebook|garlic beef|grump|golf2
Clarence|o|clockmaker|You wait for the gap. The whole world is waiting for the gap.|To go through on the exact second.|is never early and never late, and it’s annoying|pudim|wise|golf5
Dottie|o|tap dancer|I putt to a beat. One, two, tap, tap, regret.|A green made of wood, so I can hear it.|tapped through a whole eclipse|brigadeiro|drama|golf5
Lars|a|bridge engineer|I came to look at the drawbridge. Then somebody handed me a stick.|To know who signed off on that hinge.|salutes good bolts|black beans|shy|golfl0
Noor|a|pearl diver’s accountant|He goes down, he comes up, I write a number. I’m here for the air.|A round with nothing in the water.|has dropped two phones in this lake|açaí|gossip|golfl0
Winnie|k||The ball goes in the swirly and it ALWAYS works and nobody else has noticed.|To be left alone with the swirly.|has beaten every adult on that hole|pão de queijo|rival|golfl4
Gregor|a|Winnie’s father|She’s eight. I’ve got a degree in physics. She’s beaten me nine times.|One. Just one.|let her win once, and never needed to again|farofa|warm|golfl4
Mabel|o|pinball champion|State champion, 1974. This is just pinball lying down.|A flipper. Just one flipper.|tilts vending machines out of habit|sausage|rival|golff1
Vic|a|pinball repairman|I fixed her machine in ’74. I’ve been fixing things near her ever since.|For her to notice he’s been fixing nothing for years.|carries a spring in case it comes up|chicken|shy|golff1
Rafaela|a|volcanologist|I drove four hundred miles because the sign said volcano.|For it to go off a little bit.|warms her hands on photographs of lava|grilled pineapple|brave|golff5
Omar|a|volcanologist’s driver|I drove four hundred miles because she said volcano.|A nice flat hole.|has refueled next to six volcanoes|lamb chops|grump|golff5
Coral|k||I’ve been on the wheel eleven times and I still can’t see my house. I live THERE.|To find her house.|waves at every roof just in case|açaí|silly|east
Tobias|k||I’m not scared of the wheel. I’m just letting other people go first. All day.|To go on it, but slowly, and lower.|has let thirty people go first|brigadeiro|shy|east
Magda|a|crane operator|I sit up high for a living. I came down for a sandwich. Now I’m in a line to go up.|A sandwich, up high.|can lift a piano without waking anyone|alcatra|warm|east
Ferris|a|not that Ferris|Yes. No. Yes, I’ve heard that one. No relation.|To ride it once without being asked.|has considered changing his name to Slide|garlic beef|grump|east
Lupe|a|kite maker|If it doesn’t fly, you made a tablecloth. Tablecloths are fine too.|One steady wind from the west.|has eleven kites in one tree|heart of palm salad|dreamy|east
Ignacio|o|Lupe’s grandfather|I hold the string. She thinks she’s flying it. That’s the job.|A long afternoon.|has never let go of a string|black beans|wise|east
Sable|a|wedding photographer|Nobody look at me. Be natural. No, less natural than that.|One photo where everyone’s eyes are open.|photographs the cake’s good side|fraldinha|gossip|east
Humphrey|o|melon enthusiast|You knock, and you listen. That one’s ready. That one’s lying.|The truthful melon.|was once banned from a melon fair|coconut custard|drama|east
Pia|k||If you swing high enough you go all the way over and come back as a different person.|To go all the way over.|has come back as herself every time|pudim|brave|east
Quincy|k||My shoe is on the slide. Don’t go down the slide. My shoe was there first.|His shoe.|owns only left shoes now|pão de queijo|drama|east
Etta|a|bus driver|All day people ask me where I’m going. Today I’m in a line and I don’t know. It’s lovely.|To miss her own stop.|honks when she’s happy|ribs|warm|east
Rune|a|sculptor|I carve butter. It’s urgent work.|A cold day and a big pat.|carved a butter horse that lasted an hour|brigadeiro|dreamy|east
Mr. Abernathy|o|lighthouse keeper|It’s a lighthouse, in Iowa, on a pond. I answered the ad because I thought it was a joke. It’s the best job I’ve ever had.|A ship. A small one. Any ship.|lights the lamp every night for eleven ducks|lamb chops|wise|light
Delphine|a|saucer watcher|It landed on a Tuesday. It hasn’t done anything. I’ve brought a chair and a sandwich.|For it to say something back.|knocks twice every hour, on the hour|chicken|wise|saucer
Gwendolyn|a|elevator inspector|I’ve signed off on forty wheels and I still close my eyes at the top.|One ride with her eyes open.|can hear a loose bolt from the parking lot|garlic beef|shy|east
Bartholomew|o|retired bus conductor|Hold tight please. Sorry. Habit. Forty-one years.|For somebody to ring the bell twice.|calls out the stops on the Ferris wheel|ribs|wise|east
Juniper|k||I had a balloon. Now the sky has a balloon.|The balloon. That one. Up there.|has lost nine balloons and forgiven them all|coconut custard|dreamy|east
Leopold|a|locksmith|I locked my keys in the van. Don’t tell anyone what I do for a living.|To get into his van.|carries a spare for everybody but himself|picanha|drama|east
Farah|a|weather presenter|I said sun. Look at that. Sun. You’re welcome.|To be right two days in a row.|points at things with her whole arm|açaí|warm|east
Otto|k||I’m seven and three quarters and I’ve been on EVERYTHING. Twice. Except the one I’m scared of.|Nobody finding out which one.|keeps a list, with stars|sausage|brave|east
Beatriz|a|puppet maker|This one’s Gerald. He doesn’t like lines. He says you’re in front of him.|A kinder Gerald.|loses arguments with a sock|fraldinha|silly|east
Cornelius|o|stamp collector|I once waited six hours for a stamp. This line’s nothing. This line’s a holiday.|The blue one with the mistake on it.|licks nothing, ever, professionally|lamb chops|wise|east
Roxana|a|roller derby captain|I don’t queue. I block.|A wheel that goes faster.|is banned from the gentle carousel in two states|alcatra|brave|east
Paolo|a|ice sculptor|I came to sell a swan. It was a swan this morning.|Shade.|can carve a swan in the time it takes to melt|grilled pineapple|drama|east
Nell|k||If you hold your breath the whole way round you get a wish. I got four. They were all more breath.|To hold it for two turns.|can whistle through either gap|brigadeiro|silly|east
Winifred|o|crossword setter|Nine letters, goes round and round, gets you nowhere.|A word that fits.|answers questions with how many letters|heart of palm salad|gossip|east
Benedikt|a|cheese inspector|You learn to listen to a cheese. Then you learn to be quiet about it.|One perfect wheel. Not that wheel.|has a certificate he shows to strangers|coalho cheese|grump|east
Zadie|a|skydiving instructor|It’s a lovely balloon. Everybody keeps staying in it.|For someone to jump first.|considers doors optional|chicken|brave|east
Fitz|k||I counted. The big wheel has ten seats and I’ve been sick in none of them.|To keep it that way.|has a lucky bucket, just in case|pão de queijo|shy|east
Ingeborg|a|bell ringer|You feel it in your knees first. Then the pigeons leave.|A bell for the lighthouse.|hums one note all day and it’s a good one|black beans|dreamy|east
`;
export const SPOTS = {}; for (const l of rows(TOWN_)) { const [n, age, job, story, want, fact, dish, tr, spot] = l.split('|'); const c = { id: CAST.length, n, age, job: job || 'kid', story, want, fact, dish, tr, town: 1, party: -1 }; CAST.push(c); (SPOTS[spot] ||= []).push(c); }
export const byName = n => CAST.find(c => c.n === n);
