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
export const byName = n => CAST.find(c => c.n === n);
