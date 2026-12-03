import {validateQuiz} from './kaboot.mjs';
const seeds=[
  {
    "id": "kids-pop",
    "quiz": {
      "title": "The Ultimate Kids' Pop Culture Quiz",
      "questions": [
        {
          "question": "What strange object features in Skibidi Toilet?",
          "options": [
            "A microwave",
            "A toilet",
            "A washing machine",
            "A fridge"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Skibidi Toilet features bizarre toilets with human heads."
        },
        {
          "question": "If someone has gained 1,000 aura points, what have they probably done?",
          "options": [
            "Lost a game",
            "Finished their homework",
            "Done something really cool",
            "Fallen asleep"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Aura points are imaginary points for looking cool or impressive."
        },
        {
          "question": "What is the name of the famous yellow Pokémon?",
          "options": [
            "Pikachu",
            "Charmander",
            "Squirtle",
            "Bulbasaur"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Pikachu is an Electric-type Pokémon."
        },
        {
          "question": "How many colours are on a standard Rubik's Cube?",
          "options": [
            "Four",
            "Eight",
            "Five",
            "Six"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "A standard Rubik's Cube has six different colours."
        },
        {
          "question": "What is the name of the currency used in Roblox?",
          "options": [
            "Minecoins",
            "Robux",
            "V-Bucks",
            "Goldies"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Robux is the virtual currency used in Roblox."
        },
        {
          "question": "What does KFC stand for?",
          "options": [
            "Kentucky Fried Chicken",
            "King's Favourite Chicken",
            "Krispy Fresh Chicken",
            "Kentucky Food Company"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "KFC stands for Kentucky Fried Chicken."
        },
        {
          "question": "In Frozen, what is the name of Elsa's sister?",
          "options": [
            "Ariel",
            "Mirabel",
            "Anna",
            "Rapunzel"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Anna is Elsa's younger sister."
        },
        {
          "question": "What is the name of the girl group in KPop Demon Hunters?",
          "options": [
            "BLACKPINK",
            "TWICE",
            "Demon Queens",
            "HUNTR/X"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "HUNTR/X is the fictional K-pop girl group that battles demons."
        },
        {
          "question": "Which of these is a famous McDonald's burger?",
          "options": [
            "Whopper",
            "Big Mac",
            "Zinger",
            "Bacon Deluxe"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Big Mac is one of McDonald's most famous burgers."
        },
        {
          "question": "Which Minecraft creature sneaks up on players and explodes?",
          "options": [
            "Creeper",
            "Enderman",
            "Skeleton",
            "Villager"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Creepers approach players before exploding."
        },
        {
          "question": "In internet slang, a sigma is usually someone who is portrayed as what?",
          "options": [
            "Very clumsy",
            "Always hungry",
            "Cool and independent",
            "Terrified of everything"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Sigma is a meme term often used to describe someone as cool and independent."
        },
        {
          "question": "What colour is Sonic the Hedgehog?",
          "options": [
            "Red",
            "Green",
            "Purple",
            "Blue"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Sonic is the famous blue video game hedgehog."
        },
        {
          "question": "What is the name of the money used in Fortnite?",
          "options": [
            "Robux",
            "V-Bucks",
            "Battle Dollars",
            "Fortcoins"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Players use V-Bucks to purchase items in Fortnite."
        },
        {
          "question": "What is the name of the snowman in Frozen?",
          "options": [
            "Olaf",
            "Sven",
            "Kristoff",
            "Frosty"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Olaf is the cheerful snowman brought to life by Elsa's magic."
        },
        {
          "question": "Which Pokémon evolves into Charizard?",
          "options": [
            "Pikachu",
            "Eevee",
            "Charmeleon",
            "Squirtle"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Charmander evolves into Charmeleon, which evolves into Charizard."
        },
        {
          "question": "Which country does Bluey come from?",
          "options": [
            "England",
            "Canada",
            "New Zealand",
            "Australia"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Bluey is an Australian television series set in Brisbane."
        },
        {
          "question": "What does it mean if someone has rizz?",
          "options": [
            "They are really fast",
            "They have charm and charisma",
            "They are extremely rich",
            "They are good at maths"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Rizz is internet slang derived from the word charisma."
        },
        {
          "question": "What is the name of the rival boy band in KPop Demon Hunters?",
          "options": [
            "Saja Boys",
            "Demon Dudes",
            "Golden Boys",
            "Seoul Stars"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "The Saja Boys are the supernatural rival boy band."
        },
        {
          "question": "In Among Us, which player secretly tries to eliminate the crewmates?",
          "options": [
            "The Captain",
            "The Engineer",
            "The Impostor",
            "The Detective"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Impostor secretly sabotages the crew and eliminates crewmates."
        },
        {
          "question": "How many small squares can you see on one face of a standard Rubik's Cube?",
          "options": [
            "Six",
            "Twelve",
            "Eight",
            "Nine"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "A standard Rubik's Cube has three rows of three squares on each face."
        }
      ]
    }
  },
  {
    "id": "music-80s",
    "quiz": {
      "title": "Back to the 80s: Music Challenge",
      "questions": [
        {
          "question": "Which band released the album Brothers in Arms in 1985?",
          "options": [
            "Fleetwood Mac",
            "Dire Straits",
            "Simple Minds",
            "The Police"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Brothers in Arms was the fifth studio album by Dire Straits."
        },
        {
          "question": "Who originally recorded the 1985 hit Take On Me?",
          "options": [
            "Duran Duran",
            "Tears for Fears",
            "Spandau Ballet",
            "a-ha"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Norwegian band a-ha achieved international success with Take On Me and its groundbreaking animated music video."
        },
        {
          "question": "Which Australian band released the album Kick in 1987?",
          "options": [
            "INXS",
            "Midnight Oil",
            "Cold Chisel",
            "Icehouse"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Kick became an international success for INXS, featuring hits such as Need You Tonight and Never Tear Us Apart."
        },
        {
          "question": "Which singer performed the theme song for the 1986 film Top Gun titled Take My Breath Away as the lead vocalist of Berlin?",
          "options": [
            "Belinda Carlisle",
            "Pat Benatar",
            "Terri Nunn",
            "Kim Wilde"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Terri Nunn was the lead vocalist of Berlin, whose recording won the Academy Award for Best Original Song."
        },
        {
          "question": "Which 1980s band featured Boy George as its lead singer?",
          "options": [
            "Culture Club",
            "The Human League",
            "Pet Shop Boys",
            "Soft Cell"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Boy George fronted Culture Club, whose hits included Karma Chameleon."
        },
        {
          "question": "Which Michael Jackson album was released in 1987?",
          "options": [
            "Thriller",
            "Dangerous",
            "Off the Wall",
            "Bad"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Bad was released in 1987 and produced five US Billboard Hot 100 number-one singles."
        },
        {
          "question": "Which band recorded the 1985 hit Everybody Wants to Rule the World?",
          "options": [
            "Simple Minds",
            "Tears for Fears",
            "Depeche Mode",
            "New Order"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Tears for Fears released the song on their album Songs from the Big Chair."
        },
        {
          "question": "Which Australian singer released You're the Voice in 1986?",
          "options": [
            "Jimmy Barnes",
            "Daryl Braithwaite",
            "John Farnham",
            "Rick Springfield"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "You're the Voice appeared on John Farnham's hugely successful album Whispering Jack."
        },
        {
          "question": "Which musician portrayed the character known as The Kid in the 1984 film Purple Rain?",
          "options": [
            "Michael Jackson",
            "Lionel Richie",
            "Stevie Wonder",
            "Prince"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Prince starred in Purple Rain and performed the music for its celebrated soundtrack."
        },
        {
          "question": "Which band released Sweet Dreams (Are Made of This) in 1983?",
          "options": [
            "Eurythmics",
            "Blondie",
            "The Pretenders",
            "Bananarama"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Eurythmics consisted of Annie Lennox and Dave Stewart."
        },
        {
          "question": "Which two cities hosted the main Live Aid concerts in July 1985?",
          "options": [
            "London and New York",
            "Paris and Los Angeles",
            "London and Philadelphia",
            "Manchester and Chicago"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "The main Live Aid concerts took place at Wembley Stadium in London and JFK Stadium in Philadelphia."
        },
        {
          "question": "Which singer released the album Like a Prayer in 1989?",
          "options": [
            "Cyndi Lauper",
            "Madonna",
            "Whitney Houston",
            "Janet Jackson"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Like a Prayer was Madonna's fourth studio album."
        },
        {
          "question": "Which Australian band's 1987 album Diesel and Dust featured Beds Are Burning?",
          "options": [
            "Men at Work",
            "Icehouse",
            "Australian Crawl",
            "Midnight Oil"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Midnight Oil used Beds Are Burning to draw attention to Indigenous Australian land rights."
        },
        {
          "question": "Which band recorded The Final Countdown, released in 1986?",
          "options": [
            "Europe",
            "Bon Jovi",
            "Def Leppard",
            "Survivor"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Swedish rock band Europe achieved worldwide success with The Final Countdown."
        },
        {
          "question": "Who was the lead singer of The Police when they released Every Breath You Take?",
          "options": [
            "Phil Collins",
            "Peter Gabriel",
            "Sting",
            "Bono"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Sting wrote and sang Every Breath You Take, which appeared on the band's 1983 album Synchronicity."
        },
        {
          "question": "Which artist released the 1987 hit Never Gonna Give You Up?",
          "options": [
            "George Michael",
            "Rick Astley",
            "Paul Young",
            "Nik Kershaw"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Never Gonna Give You Up was Rick Astley's debut single and later became an internet phenomenon."
        },
        {
          "question": "Which Australian band released Down Under in 1981?",
          "options": [
            "Men at Work",
            "Hoodoo Gurus",
            "Mental As Anything",
            "Australian Crawl"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Down Under was an international hit for Men at Work, fronted by Colin Hay."
        },
        {
          "question": "Which musician sang the 1984 hit Dancing in the Dark?",
          "options": [
            "Billy Joel",
            "Bryan Adams",
            "John Mellencamp",
            "Bruce Springsteen"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Dancing in the Dark was the first single released from Bruce Springsteen's album Born in the U.S.A."
        },
        {
          "question": "Which band's 1987 album The Joshua Tree featured With or Without You?",
          "options": [
            "R.E.M.",
            "The Cure",
            "U2",
            "Simple Minds"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "The Joshua Tree established U2 as one of the world's biggest rock bands."
        },
        {
          "question": "What was the first music video broadcast on MTV when the channel launched in 1981?",
          "options": [
            "Money for Nothing",
            "Video Killed the Radio Star",
            "Girls Just Want to Have Fun",
            "Don't You Want Me"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Video Killed the Radio Star by The Buggles was the first music video played on MTV on 1 August 1981."
        }
      ]
    }
  },
  {
    "id": "aussie-general",
    "quiz": {
      "title": "How Aussie Are You? Ultimate Australia Quiz",
      "questions": [
        {
          "question": "What do Australians usually mean when they say 'Maccas'?",
          "options": [
            "McDonald's",
            "Macaroni",
            "Macadamia nuts",
            "Macquarie Bank"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Maccas is the Australian nickname for McDonald's."
        },
        {
          "question": "Which famous Australian beach is featured in the television show Bondi Rescue?",
          "options": [
            "Surfers Paradise",
            "Bondi Beach",
            "Noosa Main Beach",
            "Manly Beach"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Bondi Rescue follows lifeguards working at Sydney's famous Bondi Beach."
        },
        {
          "question": "What is the name of Bluey's little sister?",
          "options": [
            "Muffin",
            "Chilli",
            "Bingo",
            "Coco"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Bingo is Bluey's younger sister."
        },
        {
          "question": "Which Australian food is a sponge cake covered in chocolate and coconut?",
          "options": [
            "Pavlova",
            "Anzac biscuit",
            "Vanilla slice",
            "Lamington"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Lamingtons are sponge cakes coated in chocolate and coconut."
        },
        {
          "question": "Which two states compete in rugby league's State of Origin?",
          "options": [
            "Victoria and Tasmania",
            "Queensland and New South Wales",
            "Western Australia and Queensland",
            "South Australia and Victoria"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "The Queensland Maroons compete against the New South Wales Blues."
        },
        {
          "question": "If an Australian says they are going to the servo, where are they going?",
          "options": [
            "A service station",
            "A supermarket",
            "A swimming pool",
            "A restaurant"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Servo is Australian slang for a service station."
        },
        {
          "question": "In which Australian city would you find the famous Opera House?",
          "options": [
            "Brisbane",
            "Melbourne",
            "Perth",
            "Sydney"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The Sydney Opera House is one of Australia's most famous landmarks."
        },
        {
          "question": "What type of animal is the Australian television character Bluey?",
          "options": [
            "A dingo",
            "A border collie",
            "A blue heeler",
            "A dalmatian"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Bluey is an Australian cattle dog, also known as a blue heeler."
        },
        {
          "question": "What is the name of Australia's national women's soccer team?",
          "options": [
            "The Diamonds",
            "The Matildas",
            "The Opals",
            "The Wallaroos"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "The Matildas represent Australia in international women's football."
        },
        {
          "question": "What would you traditionally find inside a Caramello Koala?",
          "options": [
            "Caramel",
            "Strawberry jam",
            "Peanut butter",
            "Marshmallow"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Caramello Koalas contain smooth caramel surrounded by milk chocolate."
        },
        {
          "question": "What is the capital city of Australia?",
          "options": [
            "Sydney",
            "Melbourne",
            "Canberra",
            "Brisbane"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Canberra is Australia's capital city."
        },
        {
          "question": "What is the Australian nickname for the afternoon?",
          "options": [
            "Brekkie",
            "Smoko",
            "Sunnies",
            "Arvo"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Arvo is a common Australian abbreviation for afternoon."
        },
        {
          "question": "Which famous Australian tourist attraction is a massive natural sandstone rock in the Northern Territory?",
          "options": [
            "Uluru",
            "The Twelve Apostles",
            "Wave Rock",
            "Mount Kosciuszko"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Uluru is a giant sandstone formation and a sacred place for the Anangu people."
        },
        {
          "question": "In Australian rules football, how many points is a goal worth?",
          "options": [
            "Three",
            "Six",
            "Four",
            "Five"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "A goal in AFL is worth six points, while a behind is worth one."
        },
        {
          "question": "Which Australian children's entertainment group is famous for wearing colourful skivvies?",
          "options": [
            "Hi-5",
            "The Kid LAROI",
            "The Wiggles",
            "The Veronicas"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Wiggles are famous for their colourful outfits and children's songs."
        },
        {
          "question": "What is traditionally sprinkled over fairy bread?",
          "options": [
            "Chocolate chips",
            "Coconut",
            "Icing sugar",
            "Hundreds and thousands"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Fairy bread is made with bread, butter or margarine, and colourful hundreds and thousands."
        },
        {
          "question": "Which Australian state is home to the Great Barrier Reef?",
          "options": [
            "Western Australia",
            "Queensland",
            "Tasmania",
            "New South Wales"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Great Barrier Reef stretches along the Queensland coast."
        },
        {
          "question": "If someone tells you to bring your togs, what should you bring?",
          "options": [
            "Your swimwear",
            "Your sunglasses",
            "Your shoes",
            "Your football"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Togs is a common Queensland term for swimming costumes."
        },
        {
          "question": "What is the nickname of Australia's national men's rugby union team?",
          "options": [
            "The Socceroos",
            "The Kangaroos",
            "The Wallabies",
            "The Boomers"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "The Wallabies represent Australia in international men's rugby union."
        },
        {
          "question": "Which Australian theme park is famous for its Batman, Superman and other movie-themed attractions?",
          "options": [
            "Dreamworld",
            "Sea World",
            "Wet'n'Wild",
            "Warner Bros. Movie World"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Warner Bros. Movie World on the Gold Coast features rides and attractions based on famous movie characters."
        }
      ]
    }
  },
  {
    "id": "adult-drinks-trivia",
    "quiz": {
      "title": "What's in Your Glass? Drinks Trivia",
      "questions": [
        {
          "question": "Which spirit is traditionally used in a margarita?",
          "options": [
            "Vodka",
            "Tequila",
            "Gin",
            "Rum"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "A classic margarita combines tequila, lime juice and orange liqueur."
        },
        {
          "question": "Which country is Guinness originally from?",
          "options": [
            "Scotland",
            "Germany",
            "Ireland",
            "Belgium"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Guinness originated in Dublin, Ireland."
        },
        {
          "question": "Which fruit gives a classic Bloody Mary its main juice ingredient?",
          "options": [
            "Tomato",
            "Orange",
            "Pineapple",
            "Apple"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "A Bloody Mary traditionally combines tomato juice, vodka and seasonings."
        },
        {
          "question": "Which Australian beer brand features a prominent XXXX on its label?",
          "options": [
            "Victoria Bitter",
            "Tooheys",
            "Carlton Draught",
            "XXXX"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "XXXX is a Queensland beer brand associated with Brisbane's Castlemaine Perkins brewery."
        },
        {
          "question": "What colour is a traditional Aperol Spritz?",
          "options": [
            "Purple",
            "Bright orange",
            "Dark green",
            "Blue"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Aperol gives the spritz its distinctive orange colour."
        },
        {
          "question": "Which country is the home of the Champagne wine region?",
          "options": [
            "France",
            "Italy",
            "Spain",
            "Portugal"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Champagne takes its name from the wine region in northeastern France."
        },
        {
          "question": "Which soft drink is traditionally mixed with rum in a Cuba Libre?",
          "options": [
            "Ginger ale",
            "Lemonade",
            "Tonic water",
            "Cola"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "A Cuba Libre combines rum, cola and lime."
        },
        {
          "question": "Which of these is an Australian wine-producing region in South Australia?",
          "options": [
            "Hunter Valley",
            "Margaret River",
            "Barossa Valley",
            "Yarra Valley"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "The Barossa Valley is particularly well known for its Shiraz."
        },
        {
          "question": "What is the main alcoholic ingredient in a classic mojito?",
          "options": [
            "White rum",
            "Vodka",
            "Bourbon",
            "Brandy"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "A traditional mojito uses white rum, lime, mint, sugar and soda water."
        },
        {
          "question": "Which brand is especially famous for its Irish cream liqueur?",
          "options": [
            "Kahlúa",
            "Baileys",
            "Cointreau",
            "Campari"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Baileys Original Irish Cream combines Irish whiskey and cream."
        },
        {
          "question": "Which spirit is the traditional base of a gin and tonic?",
          "options": [
            "Whisky",
            "Tequila",
            "Vodka",
            "Gin"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "A gin and tonic combines gin with tonic water."
        },
        {
          "question": "Which country is the beer brand Corona originally from?",
          "options": [
            "Brazil",
            "Spain",
            "Mexico",
            "Italy"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Corona beer originated in Mexico."
        },
        {
          "question": "What gives an espresso martini its distinctive coffee flavour?",
          "options": [
            "Espresso",
            "Hot chocolate",
            "Black tea",
            "Caramel syrup"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "An espresso martini traditionally contains espresso, vodka and coffee liqueur."
        },
        {
          "question": "What is Bundaberg Rum named after?",
          "options": [
            "A famous pirate",
            "A Queensland city",
            "A tropical island",
            "A type of sugar cane"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Bundaberg Rum is named after Bundaberg, Queensland."
        },
        {
          "question": "Which of these is a white wine grape variety?",
          "options": [
            "Shiraz",
            "Merlot",
            "Cabernet Sauvignon",
            "Chardonnay"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Chardonnay is a white wine grape variety used in still and sparkling wines."
        },
        {
          "question": "Which popular cocktail traditionally contains pineapple juice and coconut cream?",
          "options": [
            "Cosmopolitan",
            "Negroni",
            "Piña Colada",
            "Whiskey Sour"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "A Piña Colada is traditionally made with rum, pineapple juice and coconut cream."
        },
        {
          "question": "HARD: Which three alcoholic ingredients make up a classic Negroni?",
          "options": [
            "Gin, Campari and sweet vermouth",
            "Gin, Aperol and dry vermouth",
            "Vodka, Campari and sweet vermouth",
            "Rum, Campari and dry vermouth"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "The classic Negroni combines gin, Campari and sweet vermouth, traditionally in equal parts."
        },
        {
          "question": "HARD: Under US regulations, bourbon must be made from a grain mixture containing at least 51% of which grain?",
          "options": [
            "Barley",
            "Corn",
            "Rye",
            "Wheat"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "US bourbon standards require a mash containing at least 51% corn."
        },
        {
          "question": "HARD: Which grape variety is the principal grape in the red wines of France's northern Rhône appellation Côte-Rôtie?",
          "options": [
            "Grenache",
            "Pinot Noir",
            "Cabernet Franc",
            "Syrah"
          ],
          "correct": 3,
          "seconds": 30,
          "explanation": "Syrah, known as Shiraz in Australia, is the principal grape in Côte-Rôtie."
        },
        {
          "question": "HARD: Which liqueur traditionally gives a classic Aviation cocktail its pale violet colour?",
          "options": [
            "Maraschino",
            "Triple sec",
            "Crème de violette",
            "Crème de menthe"
          ],
          "correct": 2,
          "seconds": 30,
          "explanation": "Crème de violette gives the classic Aviation its distinctive violet tint."
        }
      ]
    }
  },
  {
    "id": "adult-scandals",
    "quiz": {
      "title": "Spill the Tea! Scandals & Celebrity Drama (Adults)",
      "questions": [
        {
          "question": "Which singer's 2009 MTV Video Music Awards acceptance speech was interrupted by Kanye West?",
          "options": [
            "Lady Gaga",
            "Taylor Swift",
            "Katy Perry",
            "Rihanna"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "West interrupted Taylor Swift as she accepted the award for Best Female Video."
        },
        {
          "question": "Which film actually won Best Picture during the infamous 2017 Oscars envelope mix-up?",
          "options": [
            "La La Land",
            "Arrival",
            "Moonlight",
            "Lion"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "La La Land was mistakenly announced before Moonlight was confirmed as the winner."
        },
        {
          "question": "Which actor famously jumped on Oprah Winfrey's couch in 2005?",
          "options": [
            "Tom Cruise",
            "Brad Pitt",
            "George Clooney",
            "Hugh Jackman"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Cruise was expressing his enthusiasm about his relationship with Katie Holmes."
        },
        {
          "question": "Which awards show was the scene of Will Smith's confrontation with Chris Rock in 2022?",
          "options": [
            "The Grammys",
            "The Golden Globes",
            "The Emmys",
            "The Oscars"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The incident occurred during the 94th Academy Awards."
        },
        {
          "question": "Which singer performed alongside Justin Timberlake during the controversial 2004 Super Bowl halftime show?",
          "options": [
            "Madonna",
            "Janet Jackson",
            "Christina Aguilera",
            "Jennifer Lopez"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "The performance by Janet Jackson and Justin Timberlake prompted widespread controversy."
        },
        {
          "question": "Which royal abdicated the British throne in 1936 to marry Wallis Simpson?",
          "options": [
            "Edward VIII",
            "George VI",
            "George V",
            "Edward VII"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Edward VIII gave up the throne and later married Wallis Simpson."
        },
        {
          "question": "What was the name of the much-publicised luxury music festival that collapsed in the Bahamas in 2017?",
          "options": [
            "Coachella",
            "Burning Man",
            "Tomorrowland",
            "Fyre Festival"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Fyre Festival was promoted as a luxury event but failed to deliver the promised experience."
        },
        {
          "question": "Which pop duo had its 1990 Best New Artist Grammy revoked after a lip-syncing scandal?",
          "options": [
            "Pet Shop Boys",
            "Wham!",
            "Milli Vanilli",
            "Roxette"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Milli Vanilli lost the award after it emerged that other singers had recorded their vocals."
        },
        {
          "question": "Which sport was rocked by Australia's 2018 Sandpapergate controversy?",
          "options": [
            "Cricket",
            "Rugby league",
            "Tennis",
            "Golf"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "The controversy concerned ball tampering during a cricket Test in South Africa."
        },
        {
          "question": "Which cyclist was stripped of seven Tour de France titles in 2012?",
          "options": [
            "Miguel Indurain",
            "Lance Armstrong",
            "Chris Froome",
            "Bradley Wiggins"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Armstrong lost the titles following a doping investigation."
        },
        {
          "question": "Which singer's Saturday Night Live performance went famously wrong in 2004 when the wrong vocal backing track played?",
          "options": [
            "Jessica Simpson",
            "Hilary Duff",
            "Avril Lavigne",
            "Ashlee Simpson"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Ashlee Simpson's performance became a widely reported lip-syncing controversy."
        },
        {
          "question": "Which singer was joined by Britney Spears and Christina Aguilera in a headline-making performance at the 2003 MTV VMAs?",
          "options": [
            "Cher",
            "Pink",
            "Madonna",
            "Kylie Minogue"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Madonna performed with Spears and Aguilera in a much-discussed opening number."
        },
        {
          "question": "What nickname was given to the 2022 libel trial involving Coleen Rooney and Rebekah Vardy?",
          "options": [
            "Wagatha Christie",
            "The Football Files",
            "Rooneygate",
            "The WAG Diaries"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "The nickname combined WAG, meaning wives and girlfriends of sportspeople, with mystery writer Agatha Christie."
        },
        {
          "question": "Which Australian wellness influencer admitted in 2015 that she did not have the cancer she had claimed to have?",
          "options": [
            "Miranda Kerr",
            "Belle Gibson",
            "Kayla Itsines",
            "Michelle Bridges"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Belle Gibson admitted she had not had cancer; her business practices were subsequently the subject of a Federal Court case."
        },
        {
          "question": "Which country's football team did Diego Maradona represent when he scored the controversial Hand of God goal in 1986?",
          "options": [
            "Brazil",
            "Italy",
            "Spain",
            "Argentina"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Maradona scored the disputed goal for Argentina against England."
        },
        {
          "question": "Which footballer was sent off in the 2006 World Cup final after headbutting Marco Materazzi?",
          "options": [
            "Thierry Henry",
            "David Beckham",
            "Zinedine Zidane",
            "Luis Figo"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Zidane received a red card during the final between France and Italy."
        },
        {
          "question": "CHALLENGE: Which country did the controversial 1988 Olympic sprinter Ben Johnson represent?",
          "options": [
            "Canada",
            "Jamaica",
            "United States",
            "Great Britain"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Johnson represented Canada and was disqualified from the 100 metres at the Seoul Olympics following a positive drug test."
        },
        {
          "question": "CHALLENGE: Which Australian cricketer was filmed using sandpaper on the ball during the 2018 Cape Town Test?",
          "options": [
            "Mitchell Starc",
            "Cameron Bancroft",
            "Nathan Lyon",
            "Josh Hazlewood"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Bancroft was the player filmed with the sandpaper."
        },
        {
          "question": "CHALLENGE: Which company was responsible for counting the Oscar votes and acknowledged the envelope error in 2017?",
          "options": [
            "Deloitte",
            "KPMG",
            "EY",
            "PricewaterhouseCoopers"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "PricewaterhouseCoopers acknowledged that an incorrect envelope had been handed to the presenters."
        },
        {
          "question": "CHALLENGE: Which US television quiz show was central to the 1950s scandal involving contestant Charles Van Doren?",
          "options": [
            "The $64,000 Question",
            "You Bet Your Life",
            "Twenty-One",
            "What's My Line?"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Van Doren was a contestant on Twenty-One, whose results were manipulated by producers."
        }
      ]
    }
  },
  {
    "id": "adult-tv-moments",
    "quiz": {
      "title": "Remember That? Iconic TV Moments (Adults)",
      "questions": [
        {
          "question": "In the famous Dallas cliffhanger, who was eventually revealed as the person who shot J.R. Ewing?",
          "options": [
            "Sue Ellen Ewing",
            "Kristin Shepard",
            "Bobby Ewing",
            "Cliff Barnes"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Kristin Shepard, Sue Ellen's sister, was revealed as the shooter in 1980."
        },
        {
          "question": "Which TV series featured a group of survivors discovering a mysterious hatch on an island?",
          "options": [
            "Heroes",
            "Lost",
            "Prison Break",
            "The Walking Dead"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The mysterious hatch was one of the major early cliffhangers in Lost."
        },
        {
          "question": "On which Australian soap did Scott and Charlene marry in 1987?",
          "options": [
            "Neighbours",
            "Home and Away",
            "A Country Practice",
            "Sons and Daughters"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Scott and Charlene, played by Jason Donovan and Kylie Minogue, married on Neighbours."
        },
        {
          "question": "In the final episode of M*A*S*H, what word did B.J. leave in stones for Hawkeye to see from a helicopter?",
          "options": [
            "FAREWELL",
            "PEACE",
            "THANKS",
            "GOODBYE"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "B.J. arranged stones to spell GOODBYE as Hawkeye departed."
        },
        {
          "question": "Which Australian television character died of leukaemia in a memorable 1985 episode of A Country Practice?",
          "options": [
            "Shirley Gilroy",
            "Molly Jones",
            "Vicky Dean",
            "Matron Sloan"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Molly Jones, played by Anne Tenney, died in one of Australia's most remembered television storylines."
        },
        {
          "question": "Which famous TV mystery revolved around the question of who killed Laura Palmer?",
          "options": [
            "Twin Peaks",
            "The X-Files",
            "Lost",
            "Melrose Place"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "The death of Laura Palmer was the central mystery that launched Twin Peaks."
        },
        {
          "question": "In The Simpsons, who was revealed as the person who shot Mr Burns?",
          "options": [
            "Homer",
            "Bart",
            "Smithers",
            "Maggie"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Baby Maggie was revealed as the shooter in the conclusion to the two-part mystery."
        },
        {
          "question": "In the final episode of Friends, what did Rachel famously get off to reunite with Ross?",
          "options": [
            "A train",
            "A cruise ship",
            "A plane",
            "A bus"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Rachel returned after getting off the plane that was meant to take her to Paris."
        },
        {
          "question": "In the 1989 finale of Blackadder Goes Forth, where do the main characters finally go?",
          "options": [
            "Over the top of the trenches",
            "Back to London",
            "Into a field hospital",
            "Onto a ship home"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "The final scene depicts the men going over the top during the First World War."
        },
        {
          "question": "Which long-running TV series ended in 2007 with its famous abrupt cut to black in a diner?",
          "options": [
            "The Wire",
            "The Sopranos",
            "Breaking Bad",
            "Mad Men"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Sopranos ended with Tony and his family in a diner before the screen abruptly went black."
        },
        {
          "question": "Which Australian soap featured the dramatic 1995 storyline in which Bobby Simpson appeared in Ailsa's refrigerator?",
          "options": [
            "Neighbours",
            "E Street",
            "A Country Practice",
            "Home and Away"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Bobby appeared to Ailsa in a memorable hallucination on Home and Away."
        },
        {
          "question": "Which TV series featured the famous Red Wedding episode?",
          "options": [
            "Vikings",
            "The Tudors",
            "Game of Thrones",
            "The Last Kingdom"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Red Wedding appeared in the Game of Thrones episode The Rains of Castamere."
        },
        {
          "question": "In the final episode of Seinfeld, where do Jerry, George, Elaine and Kramer end up?",
          "options": [
            "In prison",
            "On a cruise ship",
            "At a wedding",
            "In Hollywood"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "The four friends are found guilty under a fictional Good Samaritan law and sentenced to prison."
        },
        {
          "question": "Which British comedy featured Del Boy famously falling through an open bar hatch?",
          "options": [
            "Fawlty Towers",
            "Keeping Up Appearances",
            "Only Fools and Horses",
            "Absolutely Fabulous"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "The scene appeared in the Only Fools and Horses episode Yuppy Love."
        },
        {
          "question": "Which television show featured the memorable 2005 episode in which Rose Tyler first met the Ninth Doctor?",
          "options": [
            "Torchwood",
            "Primeval",
            "Life on Mars",
            "Doctor Who"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The revived Doctor Who began with Rose, featuring Billie Piper and Christopher Eccleston."
        },
        {
          "question": "Who won the first season of Australian Idol in 2003?",
          "options": [
            "Shannon Noll",
            "Anthony Callea",
            "Guy Sebastian",
            "Damien Leith"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Guy Sebastian won the inaugural season, with Shannon Noll finishing runner-up."
        },
        {
          "question": "CHALLENGE: Who was the first person voted off the original US season of Survivor in 2000?",
          "options": [
            "Sonja Christopher",
            "Susan Hawk",
            "Kelly Wiglesworth",
            "Richard Hatch"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Sonja Christopher was the first contestant eliminated from Survivor: Borneo."
        },
        {
          "question": "CHALLENGE: Which medical drama ended in 1988 with a famous snow-globe scene involving Tommy Westphall?",
          "options": [
            "Hill Street Blues",
            "St Elsewhere",
            "ER",
            "Chicago Hope"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "St Elsewhere ended with Tommy looking at a snow globe containing a model of the hospital."
        },
        {
          "question": "CHALLENGE: Which Australian television variety show featured the Red Faces talent segment?",
          "options": [
            "The Midday Show",
            "Good Morning Australia",
            "The Footy Show",
            "Hey Hey It's Saturday"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Red Faces was the humorous amateur talent competition on Hey Hey It's Saturday."
        },
        {
          "question": "CHALLENGE: Which sitcom ended in 1990 with Bob Newhart waking up beside his wife from an earlier television series?",
          "options": [
            "Cheers",
            "Family Ties",
            "Newhart",
            "The Golden Girls"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Newhart ended with Bob waking up beside Suzanne Pleshette, revealing the series as a dream."
        }
      ]
    }
  },
  {
    "id": "kids-animal-trivia",
    "quiz": {
      "title": "Wild Wonders! Animal Trivia (Kids)",
      "questions": [
        {
          "question": "Which is the fastest land animal?",
          "options": [
            "Lion",
            "Cheetah",
            "Ostrich",
            "Leopard"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The cheetah is the fastest land animal over short distances."
        },
        {
          "question": "What do koalas mainly eat?",
          "options": [
            "Bamboo",
            "Grass",
            "Eucalyptus leaves",
            "Acacia seeds"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Koalas feed mainly on eucalyptus leaves."
        },
        {
          "question": "How many hearts does an octopus have?",
          "options": [
            "Three",
            "One",
            "Two",
            "Four"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Two hearts pump blood to the gills and one pumps it around the body."
        },
        {
          "question": "Which of these mammals lays eggs?",
          "options": [
            "Dingo",
            "Wombat",
            "Possum",
            "Platypus"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Platypuses and echidnas belong to a group of egg-laying mammals called monotremes."
        },
        {
          "question": "What is the largest living animal on Earth?",
          "options": [
            "African elephant",
            "Blue whale",
            "Whale shark",
            "Giant squid"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The blue whale is the largest living animal."
        },
        {
          "question": "Which Australian animal is famous for producing cube-shaped poo?",
          "options": [
            "Wombat",
            "Kangaroo",
            "Koala",
            "Echidna"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "A wombat's intestines shape its droppings into cubes."
        },
        {
          "question": "Which bird is the largest living bird?",
          "options": [
            "Emu",
            "Cassowary",
            "Emperor penguin",
            "Ostrich"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The ostrich is the largest living bird."
        },
        {
          "question": "What is a group of lions called?",
          "options": [
            "A pack",
            "A herd",
            "A pride",
            "A flock"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Lions live in social groups called prides."
        },
        {
          "question": "Which animal uses echolocation to hunt flying insects at night?",
          "options": [
            "An insect-eating bat",
            "An owl",
            "A flying fox",
            "A sugar glider"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Many insect-eating bats use returning echoes to locate prey in darkness."
        },
        {
          "question": "What is the main food of a giant panda?",
          "options": [
            "Eucalyptus",
            "Bamboo",
            "Seaweed",
            "Grass seeds"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Giant pandas eat mostly bamboo."
        },
        {
          "question": "Which animal is famous for changing colour to communicate and regulate its temperature?",
          "options": [
            "Komodo dragon",
            "Iguana",
            "Gecko",
            "Chameleon"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Chameleons change colour for communication and temperature regulation, among other reasons."
        },
        {
          "question": "What is a baby kangaroo called?",
          "options": [
            "A cub",
            "A calf",
            "A joey",
            "A pup"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "A baby kangaroo is called a joey."
        },
        {
          "question": "Which animal has black skin beneath its pale fur?",
          "options": [
            "Polar bear",
            "Arctic fox",
            "Snowshoe hare",
            "Snow leopard"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Polar bears have black skin beneath fur that appears white."
        },
        {
          "question": "Which of these animals is an amphibian?",
          "options": [
            "Crocodile",
            "Frog",
            "Turtle",
            "Snake"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Frogs are amphibians, while the other choices are reptiles."
        },
        {
          "question": "Which creature has eight legs?",
          "options": [
            "Ant",
            "Dragonfly",
            "Cricket",
            "Spider"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Spiders are arachnids and have eight legs."
        },
        {
          "question": "Which Australian bird is famous for a call that sounds like loud human laughter?",
          "options": [
            "Cockatoo",
            "Magpie",
            "Laughing kookaburra",
            "Emu"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The laughing kookaburra has a distinctive, laughter-like call."
        },
        {
          "question": "Which parent carries developing babies in a seahorse brood pouch?",
          "options": [
            "The male",
            "The female",
            "Both parents",
            "Neither parent"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Male seahorses carry developing embryos in a brood pouch and give birth."
        },
        {
          "question": "What is a narwhal's long tusk actually made from?",
          "options": [
            "A horn",
            "A tooth",
            "A bone from its skull",
            "Hardened skin"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "A narwhal's tusk is an elongated tooth."
        },
        {
          "question": "What is the largest living fish?",
          "options": [
            "Great white shark",
            "Bluefin tuna",
            "Manta ray",
            "Whale shark"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "The whale shark is the largest living fish. Whales themselves are mammals."
        },
        {
          "question": "What unusual ability is an axolotl famous for?",
          "options": [
            "Flying short distances",
            "Producing its own light",
            "Regrowing lost limbs",
            "Living without water"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Axolotls can regenerate lost limbs and some other damaged tissues."
        }
      ]
    }
  },
  {
    "id": "kids-superheroes-anime",
    "quiz": {
      "title": "Heroes Assemble! Marvel, DC & Anime (Kids)",
      "questions": [
        {
          "question": "What is Spider-Man's real name in the original Marvel comics?",
          "options": [
            "Bruce Banner",
            "Peter Parker",
            "Tony Stark",
            "Steve Rogers"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Peter Parker is the original Spider-Man."
        },
        {
          "question": "Which DC superhero protects Gotham City?",
          "options": [
            "Superman",
            "Aquaman",
            "Batman",
            "The Flash"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Batman protects Gotham City from villains such as the Joker."
        },
        {
          "question": "What is the name of the yellow Pokémon that travels with Ash in the original Pokémon anime?",
          "options": [
            "Pikachu",
            "Eevee",
            "Meowth",
            "Psyduck"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Pikachu is Ash's famous Electric-type partner."
        },
        {
          "question": "Which Marvel superhero carries a circular shield decorated with a star?",
          "options": [
            "Thor",
            "Hawkeye",
            "Black Panther",
            "Captain America"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Captain America's shield is decorated with a star and red, white and blue rings."
        },
        {
          "question": "In Naruto, what is Naruto Uzumaki training to become?",
          "options": [
            "A pirate",
            "A ninja",
            "A wizard",
            "A detective"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Naruto trains as a ninja and dreams of becoming Hokage."
        },
        {
          "question": "Which superhero is originally from the planet Krypton?",
          "options": [
            "Superman",
            "Batman",
            "Wonder Woman",
            "Green Arrow"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Superman was born on Krypton and raised on Earth."
        },
        {
          "question": "What is the name of Thor's famous hammer?",
          "options": [
            "Stormbreaker",
            "Excalibur",
            "Gungnir",
            "Mjolnir"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Mjolnir is Thor's famous enchanted hammer."
        },
        {
          "question": "In One Piece, which character wears a straw hat and dreams of becoming King of the Pirates?",
          "options": [
            "Zoro",
            "Sanji",
            "Monkey D. Luffy",
            "Usopp"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Luffy leads the Straw Hat Pirates and dreams of becoming Pirate King."
        },
        {
          "question": "What is the real name of the scientist who transforms into the Hulk?",
          "options": [
            "Bruce Banner",
            "Stephen Strange",
            "Scott Lang",
            "Reed Richards"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Bruce Banner transforms into the Hulk."
        },
        {
          "question": "Which DC superhero is famous for running at incredible speeds?",
          "options": [
            "Green Lantern",
            "The Flash",
            "Cyborg",
            "Aquaman"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Flash possesses extraordinary super-speed."
        },
        {
          "question": "In Dragon Ball, who is the main hero famous for the Kamehameha attack?",
          "options": [
            "Vegeta",
            "Piccolo",
            "Krillin",
            "Goku"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Goku is the central hero of Dragon Ball and frequently uses the Kamehameha."
        },
        {
          "question": "What is the name of the fictional African nation protected by Black Panther?",
          "options": [
            "Genosha",
            "Latveria",
            "Wakanda",
            "Sokovia"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Wakanda is the technologically advanced nation protected by Black Panther."
        },
        {
          "question": "Which DC superhero carries the Lasso of Truth?",
          "options": [
            "Wonder Woman",
            "Supergirl",
            "Batgirl",
            "Black Canary"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Wonder Woman uses the magical Lasso of Truth."
        },
        {
          "question": "In Demon Slayer, what is the name of Tanjiro's younger sister?",
          "options": [
            "Shinobu",
            "Nezuko",
            "Mitsuri",
            "Kanao"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Nezuko Kamado is Tanjiro's younger sister."
        },
        {
          "question": "Which Marvel villain collects the Infinity Stones in Avengers: Infinity War?",
          "options": [
            "Loki",
            "Ultron",
            "Red Skull",
            "Thanos"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Thanos seeks all six Infinity Stones."
        },
        {
          "question": "In My Hero Academia, what are people's superhuman abilities commonly called?",
          "options": [
            "Skills",
            "Talents",
            "Quirks",
            "Powersets"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Superhuman abilities in My Hero Academia are known as Quirks."
        },
        {
          "question": "Which metal coats Wolverine's skeleton and claws in the familiar X-Men comic storyline?",
          "options": [
            "Adamantium",
            "Vibranium",
            "Titanium",
            "Uru"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Wolverine's skeleton and claws are famously bonded with adamantium."
        },
        {
          "question": "What is the real name of Batman's butler?",
          "options": [
            "Jim Gordon",
            "Alfred Pennyworth",
            "Lucius Fox",
            "Harvey Dent"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Alfred Pennyworth is Bruce Wayne's trusted butler and ally."
        },
        {
          "question": "In Pokémon, what is the name of the villainous team that includes Jessie, James and Meowth?",
          "options": [
            "Team Aqua",
            "Team Galactic",
            "Team Magma",
            "Team Rocket"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Jessie, James and Meowth are members of Team Rocket."
        },
        {
          "question": "In One Piece, which member of the Straw Hat Pirates is famous for fighting with three swords?",
          "options": [
            "Sanji",
            "Usopp",
            "Roronoa Zoro",
            "Franky"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Zoro is famous for his Three Sword Style."
        }
      ]
    }
  },
  {
    "id": "all-ages-food-cooking",
    "quiz": {
      "title": "What's Cooking? Food & Kitchen Trivia (All Ages)",
      "questions": [
        {
          "question": "Which fruit is the main ingredient in traditional guacamole?",
          "options": [
            "Cucumber",
            "Avocado",
            "Kiwi fruit",
            "Green apple"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Guacamole is made by mashing avocado, often with lime and other seasonings."
        },
        {
          "question": "Which country is traditionally associated with the modern pizza that developed in Naples?",
          "options": [
            "Greece",
            "France",
            "Italy",
            "Spain"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Modern pizza developed in Naples, Italy."
        },
        {
          "question": "What does it mean to simmer a sauce?",
          "options": [
            "Cook it gently with small bubbles",
            "Freeze it slowly",
            "Cook it over a roaring flame",
            "Stir it without heating it"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Simmering means cooking liquid gently, just below a full rolling boil."
        },
        {
          "question": "Which ingredient makes a traditional chocolate mousse taste chocolatey?",
          "options": [
            "Vanilla",
            "Caramel",
            "Cinnamon",
            "Chocolate"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Chocolate provides the distinctive flavour of chocolate mousse."
        },
        {
          "question": "Which ingredient is the main base of traditional hummus?",
          "options": [
            "Lentils",
            "Chickpeas",
            "Potatoes",
            "Green peas"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Hummus is traditionally made from chickpeas, tahini, lemon juice and other seasonings."
        },
        {
          "question": "What is the name of the Japanese dish traditionally made with vinegared rice?",
          "options": [
            "Sushi",
            "Ramen",
            "Tempura",
            "Miso soup"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Vinegared rice is the defining ingredient of sushi; it does not have to contain raw fish."
        },
        {
          "question": "Which kitchen utensil is most useful for beating egg whites until they form peaks?",
          "options": [
            "A rolling pin",
            "A vegetable peeler",
            "A ladle",
            "A whisk"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "A whisk incorporates air into egg whites, creating a foam."
        },
        {
          "question": "Which type of pastry is traditionally used for a classic French croissant?",
          "options": [
            "Shortcrust pastry",
            "Choux pastry",
            "Laminated yeast dough",
            "Filo pastry"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Croissant dough is folded with butter to create many thin layers, a technique called lamination."
        },
        {
          "question": "What is the main ingredient in traditional mashed potato?",
          "options": [
            "Potatoes",
            "Pumpkin",
            "Cauliflower",
            "Parsnips"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Cooked potatoes are mashed, often with butter and milk."
        },
        {
          "question": "What does the Italian cooking term al dente describe?",
          "options": [
            "Pasta that is crunchy and dry",
            "Pasta that is cooked but still firm to the bite",
            "Pasta that has been fried",
            "Pasta that is overcooked and mushy"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Al dente describes pasta or other foods cooked until tender but still firm when bitten."
        },
        {
          "question": "Which herb is traditionally the star ingredient of pesto alla Genovese?",
          "options": [
            "Mint",
            "Parsley",
            "Rosemary",
            "Basil"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Traditional Genovese pesto combines basil with pine nuts, garlic, cheese and olive oil."
        },
        {
          "question": "Which country is traditionally associated with the rice dish paella?",
          "options": [
            "Portugal",
            "Mexico",
            "Spain",
            "Argentina"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Paella originated in Spain's Valencia region."
        },
        {
          "question": "Which ingredient creates bubbles that help traditional yeast bread rise?",
          "options": [
            "Yeast",
            "Salt",
            "Butter",
            "Olive oil"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Yeast produces carbon dioxide as it ferments sugars, helping bread dough rise."
        },
        {
          "question": "Which cooking method uses hot water vapour rather than placing food directly in boiling water?",
          "options": [
            "Grilling",
            "Steaming",
            "Roasting",
            "Frying"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Steaming cooks food with hot water vapour."
        },
        {
          "question": "Which dessert traditionally has layers of coffee-soaked sponge fingers and mascarpone?",
          "options": [
            "Panna cotta",
            "Crème caramel",
            "Cheesecake",
            "Tiramisu"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Tiramisu is an Italian dessert commonly made with coffee-soaked sponge fingers and mascarpone."
        },
        {
          "question": "What usually happens to onions when they are cooked slowly until caramelised?",
          "options": [
            "They become icy and crisp",
            "They become sour and blue",
            "They become brown and sweet",
            "They lose all their flavour"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Slow cooking develops the onions' rich brown colour and sweeter flavour."
        },
        {
          "question": "CHALLENGE: Which two ingredients form the traditional base of a roux used to thicken sauces?",
          "options": [
            "Flour and butter",
            "Eggs and milk",
            "Sugar and water",
            "Rice and stock"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "A roux is made by cooking flour with fat, traditionally butter."
        },
        {
          "question": "CHALLENGE: What is blanching when preparing vegetables?",
          "options": [
            "Roasting them until brown",
            "Briefly boiling them, often followed by rapid cooling",
            "Cooking them slowly in oil",
            "Leaving them to dry overnight"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Blanching involves briefly cooking food in boiling water, commonly followed by rapid cooling to stop the cooking."
        },
        {
          "question": "CHALLENGE: What is a bain-marie in cooking?",
          "options": [
            "A type of bread oven",
            "A sharp French kitchen knife",
            "A mixture of chopped vegetables",
            "A hot-water bath used for gentle heating"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "A bain-marie provides gentle, indirect heating using a container of hot water."
        },
        {
          "question": "CHALLENGE: What is the name of the chemical reaction between amino acids and reducing sugars that helps give seared meat and toasted bread their browned flavour?",
          "options": [
            "Fermentation",
            "Emulsification",
            "The Maillard reaction",
            "Gelatinisation"
          ],
          "correct": 2,
          "seconds": 30,
          "explanation": "The Maillard reaction produces many of the flavours and colours associated with browned foods."
        }
      ]
    }
  },
  {
    "id": "all-ages-world-geography",
    "quiz": {
      "title": "Around the World! Landmarks & Geography (All Ages)",
      "questions": [
        {
          "question": "In which city would you find the Eiffel Tower?",
          "options": [
            "Rome",
            "Paris",
            "Barcelona",
            "Berlin"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Eiffel Tower stands in Paris, France."
        },
        {
          "question": "Which country is home to the Great Pyramid of Giza?",
          "options": [
            "Greece",
            "Morocco",
            "Egypt",
            "Jordan"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Great Pyramid stands near Cairo in Egypt."
        },
        {
          "question": "Which Australian city is famous for its Opera House and Harbour Bridge?",
          "options": [
            "Sydney",
            "Melbourne",
            "Brisbane",
            "Perth"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Both landmarks stand beside Sydney Harbour."
        },
        {
          "question": "In which country would you visit the Taj Mahal?",
          "options": [
            "Pakistan",
            "Nepal",
            "Sri Lanka",
            "India"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The Taj Mahal is a marble mausoleum in Agra, India."
        },
        {
          "question": "Which city is famous for its canals and gondolas?",
          "options": [
            "Florence",
            "Venice",
            "Milan",
            "Naples"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Venice is built across islands connected by canals and bridges."
        },
        {
          "question": "Which country is home to the ancient Inca site of Machu Picchu?",
          "options": [
            "Peru",
            "Chile",
            "Mexico",
            "Bolivia"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Machu Picchu lies high in the Andes mountains of Peru."
        },
        {
          "question": "Which ocean surrounds the popular holiday islands of the Maldives?",
          "options": [
            "Pacific Ocean",
            "Atlantic Ocean",
            "Arctic Ocean",
            "Indian Ocean"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "The Maldives is an island nation in the Indian Ocean."
        },
        {
          "question": "Which American city is home to the Statue of Liberty?",
          "options": [
            "Boston",
            "San Francisco",
            "New York City",
            "Philadelphia"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Statue of Liberty stands on Liberty Island in New York Harbor."
        },
        {
          "question": "Which country is famous for the mountain known as Mount Fuji?",
          "options": [
            "Japan",
            "China",
            "South Korea",
            "Vietnam"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Mount Fuji is Japan's highest mountain and a famous national symbol."
        },
        {
          "question": "Which country shares Niagara Falls with the United States?",
          "options": [
            "Mexico",
            "Canada",
            "Iceland",
            "Cuba"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Niagara Falls straddles the border between Canada and the United States."
        },
        {
          "question": "Which country is home to the famous temple complex of Angkor Wat?",
          "options": [
            "Thailand",
            "Laos",
            "Vietnam",
            "Cambodia"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Angkor Wat is near Siem Reap in Cambodia."
        },
        {
          "question": "In which Australian state would you find the Whitsunday Islands?",
          "options": [
            "Western Australia",
            "New South Wales",
            "Queensland",
            "Tasmania"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The Whitsundays lie off the Queensland coast near the Great Barrier Reef."
        },
        {
          "question": "Which city is home to the Colosseum?",
          "options": [
            "Rome",
            "Athens",
            "Istanbul",
            "Madrid"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "The Colosseum is an ancient Roman amphitheatre in Rome."
        },
        {
          "question": "Which country is home to the popular tourist island of Bali?",
          "options": [
            "Malaysia",
            "Indonesia",
            "Thailand",
            "Philippines"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Bali is one of Indonesia's many islands."
        },
        {
          "question": "Which city is home to the Burj Khalifa?",
          "options": [
            "Doha",
            "Abu Dhabi",
            "Riyadh",
            "Dubai"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "The Burj Khalifa stands in Dubai in the United Arab Emirates."
        },
        {
          "question": "The Serengeti National Park, famous for its wildlife migrations, is in which country?",
          "options": [
            "Kenya",
            "South Africa",
            "Tanzania",
            "Botswana"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Serengeti National Park is in northern Tanzania."
        },
        {
          "question": "CHALLENGE: In which country would you find the ancient rock-cut city of Petra?",
          "options": [
            "Jordan",
            "Oman",
            "Egypt",
            "Türkiye"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Petra is an ancient city carved into sandstone in southern Jordan."
        },
        {
          "question": "CHALLENGE: Which South American country is home to the Galápagos Islands?",
          "options": [
            "Colombia",
            "Ecuador",
            "Peru",
            "Chile"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "The Galápagos Islands belong to Ecuador and are renowned for their distinctive wildlife."
        },
        {
          "question": "CHALLENGE: Which country is home to the spectacular geothermal pools of Pamukkale?",
          "options": [
            "Iceland",
            "Greece",
            "Italy",
            "Türkiye"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Pamukkale in southwestern Türkiye is famous for its white travertine terraces."
        },
        {
          "question": "CHALLENGE: Which country is home to the Salar de Uyuni, the world's largest salt flat?",
          "options": [
            "Argentina",
            "Chile",
            "Bolivia",
            "Peru"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "Salar de Uyuni lies on the high plateau of southwestern Bolivia."
        }
      ]
    }
  },
  {
    "id": "all-ages-classic-games",
    "quiz": {
      "title": "Game On! Classic Board & Card Games (All Ages)",
      "questions": [
        {
          "question": "In standard Monopoly, how much money do you collect when you pass GO?",
          "options": [
            "$100",
            "$200",
            "$250",
            "$500"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Players collect $200 when they pass or land on GO in classic Monopoly."
        },
        {
          "question": "What are the hippos trying to gobble up in Hungry Hungry Hippos?",
          "options": [
            "Plastic fish",
            "Coloured cubes",
            "Small balls",
            "Toy bananas"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Players operate their hippos to collect as many balls as possible."
        },
        {
          "question": "In standard UNO, what should you call out when you play your second-last card?",
          "options": [
            "UNO",
            "SNAP",
            "LAST",
            "BINGO"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Players must call UNO when they are down to one card."
        },
        {
          "question": "How many counters in a straight line do you need to win a standard game of Connect 4?",
          "options": [
            "Three",
            "Five",
            "Six",
            "Four"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Four matching counters horizontally, vertically or diagonally win the game."
        },
        {
          "question": "How many dice are rolled in Yahtzee?",
          "options": [
            "Four",
            "Five",
            "Six",
            "Three"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Yahtzee uses five dice to create different scoring combinations."
        },
        {
          "question": "How many letter tiles does a player normally start with in English-language Scrabble?",
          "options": [
            "Seven",
            "Five",
            "Eight",
            "Ten"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Players start with seven tiles and normally replenish their racks to seven."
        },
        {
          "question": "In Jenga, what are players trying to avoid?",
          "options": [
            "Running out of blocks",
            "Building an uneven staircase",
            "Using the tallest block",
            "Making the tower collapse"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Players remove and restack wooden blocks without toppling the tower."
        },
        {
          "question": "Which game involves placing your hands and feet on coloured circles?",
          "options": [
            "Simon",
            "Operation",
            "Twister",
            "Bop It"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Twister challenges players to place their limbs on the indicated coloured circles."
        },
        {
          "question": "In Battleship, what do players try to locate and sink?",
          "options": [
            "Their opponent's ships",
            "Submerged treasure chests",
            "Floating mines",
            "Enemy aircraft"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Players call grid coordinates to locate and sink their opponent's fleet."
        },
        {
          "question": "In classic Guess Who?, what kind of questions do players ask to identify the mystery character?",
          "options": [
            "Multiple-choice questions",
            "Yes-or-no questions",
            "Maths questions",
            "Spelling questions"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Yes-or-no questions help players eliminate characters who do not match."
        },
        {
          "question": "Which game involves removing small objects from a patient without touching the metal edges?",
          "options": [
            "Mouse Trap",
            "KerPlunk",
            "Perfection",
            "Operation"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Touching the metal edges in Operation triggers the buzzer."
        },
        {
          "question": "In Snakes and Ladders, what normally happens when you land on the head of a snake?",
          "options": [
            "You miss a turn",
            "You roll again",
            "You slide down",
            "You climb up"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Snakes send players down the board, while ladders take them upwards."
        },
        {
          "question": "In chess, what is it called when a king is under attack and has no legal escape?",
          "options": [
            "Checkmate",
            "Stalemate",
            "Castling",
            "Promotion"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Checkmate ends the game when the threatened king cannot be saved by any legal move."
        },
        {
          "question": "In Cluedo, what three things are players trying to identify?",
          "options": [
            "The victim, detective and time",
            "The suspect, weapon and room",
            "The suspect, motive and time",
            "The weapon, detective and escape route"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Classic Cluedo asks players to identify the culprit, weapon and room."
        },
        {
          "question": "Which party game involves drawing pictures while teammates try to guess a word or phrase?",
          "options": [
            "Charades",
            "Taboo",
            "Scattergories",
            "Pictionary"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Pictionary uses drawings as clues for teammates."
        },
        {
          "question": "In standard UNO, what does a Reverse card do?",
          "options": [
            "Makes everyone swap hands",
            "Changes the chosen colour",
            "Reverses the direction of play",
            "Makes the next player draw four"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "A Reverse card changes the direction of play."
        },
        {
          "question": "CHALLENGE: In standard English-language Scrabble, how many points is a Q tile worth before bonuses?",
          "options": [
            "10",
            "8",
            "5",
            "4"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Q and Z are each worth 10 points in standard English-language Scrabble."
        },
        {
          "question": "CHALLENGE: What is the normal score for a Yahtzee when five matching dice are entered in the Yahtzee category?",
          "options": [
            "25",
            "50",
            "75",
            "100"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "The Yahtzee category scores 50 points for five dice showing the same number."
        },
        {
          "question": "CHALLENGE: In classic Monopoly, what normally happens if a player lands on an unowned property and declines to buy it?",
          "options": [
            "It remains unavailable until the next round",
            "The next player receives it for free",
            "It is removed from the game",
            "The banker auctions it"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Under the official classic rules, the banker auctions an unowned property when the player declines to purchase it."
        },
        {
          "question": "CHALLENGE: How many columns are there on a standard classic Connect 4 grid?",
          "options": [
            "Five",
            "Six",
            "Seven",
            "Eight"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "A classic Connect 4 grid has seven columns and six rows."
        }
      ]
    }
  },
  {
    "id": "all-ages-world-languages",
    "quiz": {
      "title": "Hello, World! Languages & Auslan (All Ages)",
      "questions": [
        {
          "question": "In which language does 'bonjour' mean hello or good day?",
          "options": [
            "Italian",
            "French",
            "German",
            "Spanish"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Bonjour is a common French greeting."
        },
        {
          "question": "What does the Spanish word 'gracias' mean?",
          "options": [
            "Good morning",
            "Please",
            "Thank you",
            "Goodbye"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Gracias is the Spanish word for thanks."
        },
        {
          "question": "What does the name Auslan stand for?",
          "options": [
            "Australian Sign Language",
            "Australian Spoken Language",
            "Australasian Sound Language",
            "Australian Standard Latin"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Auslan is short for Australian Sign Language, a natural language used by Australia's Deaf community."
        },
        {
          "question": "Which language is the official language of Brazil?",
          "options": [
            "Spanish",
            "French",
            "Italian",
            "Portuguese"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Portuguese is Brazil's official language."
        },
        {
          "question": "In which language is 'konnichiwa' a common daytime greeting?",
          "options": [
            "Korean",
            "Japanese",
            "Mandarin Chinese",
            "Thai"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Konnichiwa is a Japanese greeting commonly used during the day."
        },
        {
          "question": "What does the Italian word 'ciao' commonly mean?",
          "options": [
            "Hello or goodbye",
            "Thank you or please",
            "Yes or no",
            "Good night only"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Ciao is an informal Italian greeting and farewell."
        },
        {
          "question": "Which of these is an Aboriginal Australian language?",
          "options": [
            "Welsh",
            "Samoan",
            "Māori",
            "Pitjantjatjara"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Pitjantjatjara is an Aboriginal Australian language spoken in parts of central Australia."
        },
        {
          "question": "Which language uses a writing system called Hangul?",
          "options": [
            "Vietnamese",
            "Japanese",
            "Korean",
            "Hindi"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Hangul is the Korean alphabet."
        },
        {
          "question": "In Auslan, what can help communicate grammatical information in addition to hand signs?",
          "options": [
            "Facial expressions and body movements",
            "Writing every word on paper",
            "Speaking English aloud",
            "Using a musical instrument"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Auslan uses handshapes, movement, location, facial expressions and other non-manual features to convey meaning."
        },
        {
          "question": "Which language is commonly associated with the greeting 'Guten Tag'?",
          "options": [
            "Dutch",
            "German",
            "French",
            "Swedish"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "Guten Tag is a German greeting meaning good day."
        },
        {
          "question": "Which direction is Arabic normally written?",
          "options": [
            "Top to bottom",
            "Left to right",
            "Bottom to top",
            "Right to left"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Arabic script is normally written horizontally from right to left."
        },
        {
          "question": "Which language is the source of the word 'sushi'?",
          "options": [
            "Chinese",
            "Korean",
            "Japanese",
            "Thai"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Sushi is a Japanese word for a dish based on vinegared rice."
        },
        {
          "question": "Which language is traditionally associated with the greeting 'kia ora'?",
          "options": [
            "Māori",
            "Fijian",
            "Samoan",
            "Tongan"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Kia ora is a widely used greeting in te reo Māori, the Indigenous language of New Zealand."
        },
        {
          "question": "Which of these words comes from the Greek language and means the study of living things?",
          "options": [
            "Geography",
            "Biology",
            "Geometry",
            "Astronomy"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Biology combines Greek-derived elements meaning life and study."
        },
        {
          "question": "What is someone who can use two languages called?",
          "options": [
            "Monolingual",
            "A linguist",
            "An interpreter",
            "Bilingual"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "A bilingual person can use two languages."
        },
        {
          "question": "Which language is traditionally associated with the greeting 'jambo'?",
          "options": [
            "Zulu",
            "Arabic",
            "Swahili",
            "Amharic"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Jambo is a Swahili greeting, especially familiar to visitors in East Africa."
        },
        {
          "question": "CHALLENGE: How many hands are normally used to form letters in the standard Auslan fingerspelling alphabet?",
          "options": [
            "Two",
            "One",
            "Three",
            "None"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Auslan traditionally uses a two-handed manual alphabet, unlike the one-handed alphabet used in American Sign Language."
        },
        {
          "question": "CHALLENGE: Which of these languages belongs to the same Romance language family as French and Italian?",
          "options": [
            "German",
            "Romanian",
            "Greek",
            "Dutch"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Romanian, like French and Italian, developed from Latin."
        },
        {
          "question": "CHALLENGE: Which ancient language is the main historical ancestor of Spanish, Portuguese and Italian?",
          "options": [
            "Ancient Greek",
            "Sanskrit",
            "Old English",
            "Latin"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "These Romance languages developed from varieties of spoken Latin."
        },
        {
          "question": "CHALLENGE: Which of these languages is considered a language isolate, with no proven genealogical relationship to any other living language?",
          "options": [
            "Finnish",
            "Hungarian",
            "Basque",
            "Icelandic"
          ],
          "correct": 2,
          "seconds": 30,
          "explanation": "Basque is a language isolate spoken in parts of Spain and France."
        }
      ]
    }
  },
  {
    "id": "all-ages-famous-sayings",
    "quiz": {
      "title": "Who Said That? Famous Quotes & Sayings (All Ages)",
      "questions": [
        {
          "question": "Complete the saying: A picture is worth a thousand ...",
          "options": [
            "Stories",
            "Words",
            "Dollars",
            "Memories"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The proverb suggests that an image can communicate a great deal of information."
        },
        {
          "question": "Complete the saying: Don't count your chickens before they ...",
          "options": [
            "Grow",
            "Fly",
            "Hatch",
            "Sleep"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The proverb warns against assuming a successful outcome too early."
        },
        {
          "question": "Which Shakespeare character asks whether to be or not to be?",
          "options": [
            "Hamlet",
            "Macbeth",
            "Romeo",
            "Othello"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Hamlet reflects on existence in Shakespeare's famous tragedy."
        },
        {
          "question": "Complete the proverb: Every cloud has a silver ...",
          "options": [
            "Shadow",
            "Raindrop",
            "Spark",
            "Lining"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The saying encourages people to find something positive in difficult circumstances."
        },
        {
          "question": "Who is traditionally credited with the Latin declaration 'Veni, vidi, vici' (I came, I saw, I conquered)?",
          "options": [
            "Augustus",
            "Julius Caesar",
            "Alexander the Great",
            "Marcus Aurelius"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "The declaration is traditionally attributed to Julius Caesar following a swift military victory."
        },
        {
          "question": "Complete the saying: Too many cooks spoil the ...",
          "options": [
            "Broth",
            "Cake",
            "Kitchen",
            "Dinner"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Too many people trying to control a task can make the result worse."
        },
        {
          "question": "What does the expression 'break the ice' mean in a social situation?",
          "options": [
            "End a friendship",
            "Leave a party early",
            "Win an argument",
            "Make people feel more comfortable"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Breaking the ice helps people relax and begin interacting."
        },
        {
          "question": "Complete the proverb: The pen is mightier than the ...",
          "options": [
            "Hammer",
            "Shield",
            "Sword",
            "Arrow"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "The saying emphasises the power of ideas and communication over physical force."
        },
        {
          "question": "Which ancient Greek storyteller is traditionally associated with the fable about a tortoise and a hare?",
          "options": [
            "Aesop",
            "Homer",
            "Sophocles",
            "Plato"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "The Tortoise and the Hare is traditionally included among Aesop's fables."
        },
        {
          "question": "Complete the saying: People who live in glass houses shouldn't throw ...",
          "options": [
            "Bricks",
            "Stones",
            "Sticks",
            "Sand"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The proverb warns against criticising others for faults you share."
        },
        {
          "question": "What does it mean to 'let the cat out of the bag'?",
          "options": [
            "Make a lucky discovery",
            "Escape a difficult situation",
            "Lose something valuable",
            "Reveal a secret"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The idiom means disclosing information that was supposed to remain secret."
        },
        {
          "question": "Which Shakespeare play contains the line 'All the world's a stage'?",
          "options": [
            "Twelfth Night",
            "The Tempest",
            "As You Like It",
            "Much Ado About Nothing"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "The line is spoken by Jaques in As You Like It."
        },
        {
          "question": "Complete the saying: When in Rome, do as the ...",
          "options": [
            "Romans do",
            "Greeks do",
            "Locals say",
            "Emperors command"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "The proverb encourages adapting to local customs when visiting another place."
        },
        {
          "question": "What does the saying 'the early bird catches the worm' encourage?",
          "options": [
            "Working only at night",
            "Getting started early",
            "Taking frequent holidays",
            "Waiting for others to act"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "It suggests that acting early can give someone an advantage."
        },
        {
          "question": "Complete the saying: Absence makes the heart grow ...",
          "options": [
            "Stronger",
            "Colder",
            "Wiser",
            "Fonder"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "The proverb suggests that separation can increase affection."
        },
        {
          "question": "What does the expression 'a storm in a teacup' describe?",
          "options": [
            "An unexpected success",
            "A serious natural disaster",
            "A great fuss over a small problem",
            "A difficult decision"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "It describes excessive excitement or anger about a relatively minor matter."
        },
        {
          "question": "CHALLENGE: Which ancient Greek philosopher is associated with the statement that the unexamined life is not worth living?",
          "options": [
            "Socrates",
            "Aristotle",
            "Epicurus",
            "Pythagoras"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Plato's Apology presents Socrates making this statement during his trial."
        },
        {
          "question": "CHALLENGE: Which philosopher is associated with the Latin phrase 'Cogito, ergo sum' (I think, therefore I am)?",
          "options": [
            "John Locke",
            "René Descartes",
            "Immanuel Kant",
            "David Hume"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Descartes used the certainty of his own thinking as a philosophical starting point."
        },
        {
          "question": "CHALLENGE: Which Shakespeare play contains the line 'The lady doth protest too much, methinks'?",
          "options": [
            "King Lear",
            "Julius Caesar",
            "Macbeth",
            "Hamlet"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Queen Gertrude speaks the line during the play-within-a-play in Hamlet."
        },
        {
          "question": "CHALLENGE: Which English poet wrote 'A little learning is a dangerous thing' in An Essay on Criticism?",
          "options": [
            "William Wordsworth",
            "John Keats",
            "Alexander Pope",
            "Samuel Taylor Coleridge"
          ],
          "correct": 2,
          "seconds": 30,
          "explanation": "Alexander Pope wrote the line in his poem An Essay on Criticism, published in 1711."
        }
      ]
    }
  },
  {
    "id": "all-ages-movie-quotes",
    "quiz": {
      "title": "Name That Movie! Iconic Movie Lines (All Ages)",
      "questions": [
        {
          "question": "In which 1984 film does Arnold Schwarzenegger's character famously promise to return before leaving a police station?",
          "options": [
            "Predator",
            "The Terminator",
            "Commando",
            "Total Recall"
          ],
          "correct": 1,
          "seconds": 15,
          "explanation": "The Terminator delivers his famous promise to return before leaving the police station."
        },
        {
          "question": "Which animated movie features a space ranger whose catchphrase is about travelling beyond infinity?",
          "options": [
            "Cars",
            "Shrek",
            "Toy Story",
            "Monsters, Inc."
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Buzz Lightyear's enthusiastic catchphrase is one of Toy Story's most recognisable moments."
        },
        {
          "question": "In which movie does a police chief realise that his shark-hunting team needs a much larger boat?",
          "options": [
            "Jaws",
            "The Meg",
            "Deep Blue Sea",
            "The Perfect Storm"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Chief Brody makes the famous observation after seeing the enormous shark."
        },
        {
          "question": "Which film features Dorothy realising that she and her dog are no longer in Kansas?",
          "options": [
            "Alice in Wonderland",
            "Mary Poppins",
            "Peter Pan",
            "The Wizard of Oz"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Dorothy makes the observation after arriving in the magical Land of Oz."
        },
        {
          "question": "Which film features Darth Vader revealing his true relationship to Luke Skywalker?",
          "options": [
            "Return of the Jedi",
            "The Empire Strikes Back",
            "A New Hope",
            "The Phantom Menace"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Vader reveals that he is Luke's father during their confrontation in The Empire Strikes Back."
        },
        {
          "question": "Which animated film features a forgetful fish who encourages everyone to keep swimming?",
          "options": [
            "Finding Nemo",
            "The Little Mermaid",
            "Shark Tale",
            "Moana"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Dory encourages Marlin to keep going during their search for Nemo."
        },
        {
          "question": "In which film does a character warn that life is unpredictable by comparing it to a box of chocolates?",
          "options": [
            "Big",
            "Cast Away",
            "The Green Mile",
            "Forrest Gump"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Forrest recalls his mother's advice about life's unpredictability."
        },
        {
          "question": "Which film features a young wizard being told by Hagrid that he has magical abilities?",
          "options": [
            "The Chronicles of Narnia",
            "Percy Jackson & the Olympians",
            "Harry Potter and the Philosopher's Stone",
            "The Sorcerer's Apprentice"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Hagrid reveals Harry's magical identity in the first Harry Potter film."
        },
        {
          "question": "Which movie character famously calls a golden ring his precious possession?",
          "options": [
            "Gollum",
            "Gandalf",
            "Dumbledore",
            "Legolas"
          ],
          "correct": 0,
          "seconds": 15,
          "explanation": "Gollum is obsessed with the One Ring in The Lord of the Rings films."
        },
        {
          "question": "Which movie features an archaeologist explaining his fear of snakes after looking into an ancient chamber?",
          "options": [
            "The Mummy",
            "Raiders of the Lost Ark",
            "National Treasure",
            "The Da Vinci Code"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Indiana Jones reacts to the snakes inside the Well of Souls."
        },
        {
          "question": "In which movie do astronauts famously report a problem to mission control in Houston?",
          "options": [
            "Gravity",
            "Interstellar",
            "The Martian",
            "Apollo 13"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Apollo 13 dramatises the astronauts' report of a serious spacecraft problem."
        },
        {
          "question": "Which movie features a young lion learning a carefree philosophy from a meerkat and a warthog?",
          "options": [
            "Madagascar",
            "The Jungle Book",
            "The Lion King",
            "Ice Age"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Timon and Pumbaa introduce Simba to their carefree philosophy."
        },
        {
          "question": "Which movie features a boxer calling out Adrian's name after a big fight?",
          "options": [
            "Rocky",
            "Creed",
            "Raging Bull",
            "Million Dollar Baby"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Rocky Balboa calls for Adrian after his fight with Apollo Creed."
        },
        {
          "question": "In which movie does a character explain that a red pill will reveal the truth about reality?",
          "options": [
            "Inception",
            "The Matrix",
            "Minority Report",
            "Ready Player One"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Morpheus offers Neo a choice between a red pill and a blue pill."
        },
        {
          "question": "Which Australian movie features a crocodile hunter demonstrating that his knife is much larger than a mugger's?",
          "options": [
            "The Castle",
            "The Adventures of Priscilla, Queen of the Desert",
            "Babe",
            "Crocodile Dundee"
          ],
          "correct": 3,
          "seconds": 15,
          "explanation": "Mick Dundee calmly turns the tables on a would-be mugger in New York."
        },
        {
          "question": "Which animated film features a snowman enthusiastically explaining his love of warm hugs?",
          "options": [
            "Tangled",
            "Brave",
            "Frozen",
            "Moana"
          ],
          "correct": 2,
          "seconds": 15,
          "explanation": "Olaf introduces himself as a snowman who loves warm hugs."
        },
        {
          "question": "CHALLENGE: Which film features a courtroom confrontation in which Colonel Jessup declares that the lawyer cannot handle the truth?",
          "options": [
            "A Few Good Men",
            "The Firm",
            "The Pelican Brief",
            "Philadelphia"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Jack Nicholson plays Colonel Jessup in the courtroom climax of A Few Good Men."
        },
        {
          "question": "CHALLENGE: Which classic film ends with Rick telling Louis that their friendship is just beginning?",
          "options": [
            "Gone with the Wind",
            "Casablanca",
            "Citizen Kane",
            "The Maltese Falcon"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "Rick and Louis walk away together at the end of Casablanca."
        },
        {
          "question": "CHALLENGE: Which Australian comedy features Darryl Kerrigan expressing delight at the serenity of a holiday spot?",
          "options": [
            "Muriel's Wedding",
            "The Dish",
            "Strictly Ballroom",
            "The Castle"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Darryl loves the tranquillity of his family's holiday property at Bonnie Doon."
        },
        {
          "question": "CHALLENGE: Which 1976 film features a troubled television news anchor urging viewers to shout their anger out of their windows?",
          "options": [
            "All the President's Men",
            "Broadcast News",
            "Network",
            "The Conversation"
          ],
          "correct": 2,
          "seconds": 30,
          "explanation": "Howard Beale delivers his famous angry broadcast in Network."
        }
      ]
    }
  },
  {
    "id": "all-ages-brand-taglines",
    "quiz": {
      "title": "Brand Brain! Famous Advertising Taglines (All Ages)",
      "questions": [
        {
          "question": "Which car company is famous for the tagline 'Zoom-Zoom'?",
          "options": [
            "Toyota",
            "Mazda",
            "Honda",
            "Hyundai"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Mazda Australia revived its iconic Zoom-Zoom campaign in 2024."
        },
        {
          "question": "Which sportswear brand is associated with 'Just Do It'?",
          "options": [
            "Adidas",
            "Puma",
            "Nike",
            "Reebok"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Nike made the slogan famous through its sports advertising."
        },
        {
          "question": "Which fast-food chain is known for 'I'm Lovin' It'?",
          "options": [
            "McDonald's",
            "Hungry Jack's",
            "KFC",
            "Subway"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "McDonald's launched this global advertising campaign in 2003."
        },
        {
          "question": "Which energy drink is known for the slogan about giving you wings?",
          "options": [
            "Monster",
            "V",
            "Mother",
            "Red Bull"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Red Bull is famous for its cartoon advertisements and wings slogan."
        },
        {
          "question": "Which Australian hardware retailer historically used 'Lowest prices are just the beginning'?",
          "options": [
            "Mitre 10",
            "Bunnings",
            "Total Tools",
            "Home Timber & Hardware"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "Bunnings used this famous slogan for many years."
        },
        {
          "question": "Which technology company ran the 'Think Different' campaign?",
          "options": [
            "Apple",
            "Microsoft",
            "IBM",
            "Samsung"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Apple launched the campaign in 1997."
        },
        {
          "question": "Which airline is associated with 'The Spirit of Australia'?",
          "options": [
            "Virgin Australia",
            "Jetstar",
            "Air New Zealand",
            "Qantas"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "The slogan has long been associated with Qantas."
        },
        {
          "question": "Which fast-food chain is associated with 'Finger Lickin' Good'?",
          "options": [
            "Red Rooster",
            "Hungry Jack's",
            "KFC",
            "Subway"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "KFC has used this memorable slogan for decades."
        },
        {
          "question": "Which Australian supermarket is associated with 'The Fresh Food People'?",
          "options": [
            "Woolworths",
            "Coles",
            "ALDI",
            "IGA"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Woolworths made this positioning familiar through its advertising."
        },
        {
          "question": "Which beauty brand is associated with 'Because You're Worth It'?",
          "options": [
            "Maybelline",
            "L'Oréal",
            "Revlon",
            "Olay"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "L'Oréal has used variations of this famous beauty slogan."
        },
        {
          "question": "Which payment brand is famous for its 'Priceless' campaign?",
          "options": [
            "Visa",
            "PayPal",
            "American Express",
            "Mastercard"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Mastercard launched its Priceless campaign in 1997."
        },
        {
          "question": "Which confectionery brand is associated with 'Have a break'?",
          "options": [
            "Mars",
            "Twix",
            "KitKat",
            "Snickers"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "KitKat has long promoted its chocolate wafers as a snack for a break."
        },
        {
          "question": "Which shaving brand is famous for 'The Best a Man Can Get'?",
          "options": [
            "Gillette",
            "Schick",
            "Braun",
            "Remington"
          ],
          "correct": 0,
          "seconds": 20,
          "explanation": "Gillette made the slogan famous in its shaving advertisements."
        },
        {
          "question": "Which car manufacturer is famous for 'The Ultimate Driving Machine'?",
          "options": [
            "Audi",
            "BMW",
            "Mercedes-Benz",
            "Lexus"
          ],
          "correct": 1,
          "seconds": 20,
          "explanation": "BMW has long used this slogan, particularly in English-language advertising."
        },
        {
          "question": "Which soft drink was advertised as 'The Real Thing'?",
          "options": [
            "Pepsi",
            "Sprite",
            "Fanta",
            "Coca-Cola"
          ],
          "correct": 3,
          "seconds": 20,
          "explanation": "Coca-Cola famously used this slogan in its advertising."
        },
        {
          "question": "Which chocolate bar is associated with the advertising idea that you are not yourself when hungry?",
          "options": [
            "Twix",
            "Milky Way",
            "Snickers",
            "Bounty"
          ],
          "correct": 2,
          "seconds": 20,
          "explanation": "Snickers built a global campaign around hunger changing people's behaviour."
        },
        {
          "question": "CHALLENGE: Which courier company famously promised delivery when a package absolutely had to arrive overnight?",
          "options": [
            "FedEx",
            "DHL",
            "UPS",
            "TNT"
          ],
          "correct": 0,
          "seconds": 25,
          "explanation": "Federal Express built its reputation with a memorable overnight-delivery campaign."
        },
        {
          "question": "CHALLENGE: Which diamond company launched the enduring slogan 'A Diamond Is Forever'?",
          "options": [
            "Tiffany & Co.",
            "De Beers",
            "Cartier",
            "Pandora"
          ],
          "correct": 1,
          "seconds": 25,
          "explanation": "De Beers introduced this influential diamond advertising slogan in the 1940s."
        },
        {
          "question": "CHALLENGE: Which car brand has long used 'Vorsprung durch Technik'?",
          "options": [
            "Volkswagen",
            "Porsche",
            "Mercedes-Benz",
            "Audi"
          ],
          "correct": 3,
          "seconds": 25,
          "explanation": "Audi's German slogan expresses advancement through technology."
        },
        {
          "question": "CHALLENGE: Which technology company became famous for the advertising slogan 'Think' long before personal computers became widespread?",
          "options": [
            "HP",
            "Dell",
            "IBM",
            "Intel"
          ],
          "correct": 2,
          "seconds": 25,
          "explanation": "IBM has been associated with its THINK motto since its early history."
        }
      ]
    }
  }
];
for(const entry of seeds)entry.quiz=validateQuiz(entry.quiz);
export function libraryAction(b){
 if(b.action==='kabootLibraryList')return {ok:true,quizzes:seeds.map(entry=>({id:entry.id,title:entry.quiz.title,count:entry.quiz.questions.length,starter:true}))};
 if(b.action==='kabootLibraryOpen'){const entry=seeds.find(q=>q.id===b.id);if(!entry)throw Error('Quiz not found');return {ok:true,quiz:entry.quiz}}
 throw Error('Unknown library action')
}
