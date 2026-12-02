/* ULM Simulator: all of the game's writing lives in this file.
 *
 * To add an event, copy one of the entries in `events` below and change it.
 * See README.md in this folder for the full list of fields.
 *
 * Text can use these placeholders:
 *   {name} {roommate} {bestie} {crush} {prof} {rival} {major} {home}
 *
 * Effects can change: study, energy, happy, social, money.
 * (study feeds the semester GPA at finals; the rest are the stat bars.)
 */
window.ULM = {

  /* ---------- character creation ---------- */

  majors: [
    { id: "cs", name: "Computer Science", diff: 0.30,
      blurb: "You will say \"it works on my machine\" a lot.",
      courses: [["Intro to Programming", "Discrete Math"], ["Data Structures", "Computer Organization"],
                ["Algorithms", "Operating Systems"], ["Senior Capstone", "Software Engineering"]] },
    { id: "pharm", name: "Pre-Pharmacy", diff: 0.40,
      blurb: "Organic chemistry is waiting for you. It is patient.",
      courses: [["General Chemistry", "Biology I"], ["Organic Chemistry", "Anatomy"],
                ["Biochemistry", "Microbiology"], ["Pharmacology", "Clinical Seminar"]] },
    { id: "nursing", name: "Nursing", diff: 0.35,
      blurb: "Clinicals at 5 AM. Scrubs are a personality now.",
      courses: [["Anatomy & Physiology", "Intro to Nursing"], ["Pathophysiology", "Health Assessment"],
                ["Adult Health", "Clinicals I"], ["Critical Care", "Clinicals II"]] },
    { id: "aviation", name: "Aviation", diff: 0.25,
      blurb: "You get to say \"roger that\" unironically.",
      courses: [["Private Pilot Ground", "Intro to Aviation"], ["Meteorology", "Instrument Ground"],
                ["Aerodynamics", "Aviation Law"], ["Crew Resource Management", "Aviation Capstone"]] },
    { id: "business", name: "Business", diff: 0.10,
      blurb: "Group projects. So many group projects.",
      courses: [["Intro to Business", "Microeconomics"], ["Accounting I", "Business Statistics"],
                ["Marketing", "Finance"], ["Strategic Management", "Business Capstone"]] },
    { id: "kines", name: "Kinesiology", diff: 0.12,
      blurb: "You know the names of muscles your friends don't know they have.",
      courses: [["Intro to Kinesiology", "Biology I"], ["Anatomy", "Motor Learning"],
                ["Exercise Physiology", "Biomechanics"], ["Internship Seminar", "Kinesiology Capstone"]] },
    { id: "undecided", name: "Undecided", diff: 0.05,
      blurb: "Bold. Mysterious. Your advisor is concerned.",
      courses: [["First Year Seminar", "Intro to Psychology"], ["Intro to Sociology", "Public Speaking"],
                ["Philosophy", "Creative Writing"], ["General Studies Capstone", "Art Appreciation"]] }
  ],

  genEds: ["English Composition", "College Algebra", "US History", "Intro to Psychology", "Public Speaking",
           "Art Appreciation", "World Geography", "Music Appreciation", "Statistics", "Louisiana History",
           "Intro to Philosophy", "Environmental Science", "Spanish I", "Health & Wellness"],

  homes: [
    { id: "monroe", name: "Monroe local", money: 900,
      blurb: "You grew up ten minutes from campus. Free laundry at home. Your mom can find you.",
      effects: { happy: 5 } },
    { id: "smalltown", name: "Small-town Louisiana", money: 600,
      blurb: "Your graduating class had 41 people. ULM feels like a big city.",
      effects: { social: 5 } },
    { id: "texas", name: "From Texas", money: 800,
      blurb: "You will mention Texas within the first minute of every conversation.",
      effects: { energy: 5 } },
    { id: "intl", name: "International student", money: 500,
      blurb: "Seven thousand miles from home. Nobody warned you about the humidity.",
      effects: { study: 1 } }
  ],

  firstNames: ["Jordan", "Riya", "Marcus", "Emily", "Trey", "Sana", "Caleb", "Maya", "Devin", "Anh",
               "Brooke", "Malik", "Hannah", "Diego", "Kayla", "Sujan", "Tyler", "Aaliyah", "Ben", "Prisha",
               "Colby", "Jasmine", "Landon", "Nisha", "Beau", "Camille", "Remy", "Elise"],
  lastNames: ["Boudreaux", "Thibodeaux", "Hebert", "Landry", "Nguyen", "Patel", "Johnson", "Fontenot",
              "Guidry", "Williams", "Tran", "Carter", "Broussard", "Sharma", "LeBlanc", "Washington"],

  /* ---------- the weekly choice ---------- */

  actions: [
    { id: "study", label: "Hit the library", hint: "Study +, Energy -",
      effects: { study: 2, energy: -10, happy: -3 },
      lines: ["You claim a table by the window and actually open the textbook this time.",
              "Three hours in the library. You understood at least two of them.",
              "You make flashcards. You make so many flashcards."] },
    { id: "friends", label: "Hang out with friends", hint: "Social +, Happiness +, $ -",
      effects: { social: 9, happy: 8, energy: -8, money: -25 },
      lines: ["What started as \"a quick bite\" ends at 1 AM in a parking lot, laughing about nothing.",
              "You and {bestie} waste an entire evening in the best possible way.",
              "Someone suggests a late food run. Nobody says no."] },
    { id: "work", label: "Pick up a shift", hint: "$ +, Energy -",
      effects: { money: 130, energy: -12, happy: -3 },
      lines: ["You work a shift. A customer calls you \"chief\". You get paid anyway.",
              "Six hours on your feet. Your bank account says thank you. Your feet do not.",
              "Slow shift. You refill the same napkin dispenser three times."] },
    { id: "rest", label: "Stay in and recharge", hint: "Energy ++",
      effects: { energy: 26, happy: 3 },
      lines: ["You sleep eleven hours and wake up a new person.",
              "Blanket. Snacks. A show you have already seen twice. Perfect.",
              "You do absolutely nothing and it is exactly what you needed."] },
    { id: "campus", label: "Get involved on campus", hint: "Social +, Happiness +",
      effects: { social: 6, happy: 5, energy: -6 },
      lines: ["You go to a club meeting for the free pizza and stay for the people.",
              "You sign up for something at a table on the quad. You are not sure what. There was candy.",
              "You catch a Warhawks game and lose your voice by the second half."] }
  ],

  /* ---------- events ---------- */

  events: [

    /* ----- freshman year, fixed story beats ----- */

    { id: "move_in", title: "Move-in day",
      fixed: { year: 1, sem: "fall", week: 1 },
      text: "It is August in Monroe and the air feels like soup. You are carrying a mini fridge up three flights of stairs when you meet your roommate, {roommate}, who has already taken the good side of the room.",
      choices: [
        { label: "Introduce yourself and offer to split a pizza",
          effects: { social: 8, happy: 5, money: -12 }, set: ["roommate_friend"],
          result: "{roommate} turns out to be pretty cool. You stay up until 2 AM ranking fast food fries. It gets heated.",
          memory: "Bonded with {roommate} over a move-in day pizza." },
        { label: "Negotiate for the good side of the room",
          outcomes: [
            { chance: 0.5, effects: { happy: 6, social: -3 }, set: ["roommate_rival"],
              result: "You win the window side with a coin flip. {roommate} is quiet about it. Too quiet." },
            { chance: 0.5, effects: { happy: -4 }, set: ["roommate_friend"],
              result: "You lose the coin flip. {roommate} is gracious in victory, which is somehow worse. You become friends anyway." }
          ] },
        { label: "Nod politely and put your headphones in",
          effects: { energy: 5, social: -4 },
          result: "You unpack in silence. The room is peaceful. A little too peaceful." }
      ] },

    { id: "first_class", title: "Syllabus week",
      fixed: { year: 1, sem: "fall", week: 2 },
      text: "{prof} hands out a syllabus that is eleven pages long. Page nine says attendance is 20% of your grade. The class is at 8 AM.",
      choices: [
        { label: "Sit in the front row. New you.",
          effects: { study: 2, energy: -6 }, set: ["prof_knows_you"],
          result: "{prof} learns your name by week two. This is either very good or very dangerous." },
        { label: "Back row, near the door",
          effects: { energy: 4, social: 4 },
          result: "The back row has a culture. You are welcomed. Someone shares their chips." },
        { label: "Check if there is an afternoon section",
          outcomes: [
            { chance: 0.4, effects: { energy: 10, happy: 5 },
              result: "There is one open seat in the 1 PM section. You take it and feel like you just won the lottery." },
            { chance: 0.6, effects: { happy: -4 },
              result: "The afternoon section is full. The waitlist has 14 people. 8 AM it is." }
          ] }
      ] },

    { id: "homecoming", title: "Homecoming week",
      fixed: { year: 1, sem: "fall", week: 4 },
      text: "Campus is covered in maroon and gold. There is a parade, a tailgate, and a rumor that somebody's uncle is frying a turkey in the parking lot.",
      choices: [
        { label: "Go all out: face paint, tailgate, the whole game",
          effects: { happy: 12, social: 10, energy: -12, money: -30 },
          result: "The Warhawks keep it close and you scream yourself hoarse. You still have maroon paint behind your ear on Tuesday.",
          memory: "Went all out for homecoming freshman year." },
        { label: "Just hit the tailgate for the food",
          effects: { happy: 6, social: 5, money: 10 },
          result: "You eat three plates of jambalaya from three different tents and pay for none of them. A perfect afternoon." },
        { label: "The library is empty. Take advantage.",
          effects: { study: 3, happy: -5 },
          result: "You get more done in four hours than in the last two weeks. You can hear the band from your table." }
      ] },

    { id: "mardi_gras", title: "Mardi Gras break",
      fixed: { year: 1, sem: "spring", week: 3 },
      text: "You get days off for Mardi Gras, which people from other states refuse to believe. {bestie} has a car, a cousin with a couch, and a plan.",
      choices: [
        { label: "Road trip south for the parades",
          effects: { happy: 15, social: 10, energy: -15, money: -120 },
          result: "You catch forty pounds of beads and one shoe. You do not know whose shoe it is. Worth it.",
          memory: "Came back from Mardi Gras with forty pounds of beads and a stranger's shoe." },
        { label: "Stay local and eat king cake",
          effects: { happy: 7, energy: 8, money: -15 },
          result: "You find the baby in your slice. By law you now owe everyone the next king cake." },
        { label: "Catch up on everything you are behind on",
          effects: { study: 3, energy: -5, happy: -3 },
          result: "Your group chat is all parade photos. Your notes, however, are immaculate." }
      ] },

    /* ----- later fixed beats ----- */

    { id: "apartment", title: "The apartment question",
      fixed: { year: 2, sem: "fall", week: 1 },
      text: "Sophomore year. {bestie} wants to split an apartment off campus. It has a kitchen, a balcony, and a carpet stain that the landlord described as \"historic\".",
      choices: [
        { label: "Sign the lease",
          effects: { happy: 8, social: 6, money: -250 }, set: ["apartment"],
          result: "Freedom. Also bills. You learn how much electricity costs when the AC runs all of August in Louisiana.",
          memory: "Moved into a first apartment with {bestie}." },
        { label: "Stay in the dorms one more year",
          effects: { money: 100, energy: 4 },
          result: "No commute, no dishes, no landlord. You regret nothing, except the shared bathroom." }
      ] },

    { id: "career_fair", title: "Career fair",
      fixed: { year: 3, sem: "fall", week: 2 },
      text: "The career fair is today. You own exactly one blazer and it does not match your only nice pants. Recruiters are handing out free pens.",
      choices: [
        { label: "Print resumes and talk to every table",
          effects: { energy: -12, social: 6, happy: 2 }, set: ["career_fair"],
          result: "You shake thirty hands and get three real conversations. One recruiter writes something on your resume. You choose to believe it was good.",
          memory: "Worked every table at the career fair." },
        { label: "Grab the free pens and leave",
          effects: { happy: 4 },
          result: "You now own nineteen pens from companies you cannot name. You will lose all of them by March." },
        { label: "Skip it, there is always next year",
          effects: { energy: 6 },
          result: "You take a nap instead. Future you will have opinions about this." }
      ] },

    { id: "senior_offer", title: "The email",
      fixed: { year: 4, sem: "spring", week: 2 },
      req: { anyFlags: ["career_fair", "intern", "prof_knows_you"] },
      text: "Subject line: \"Following up on your application\". Your stomach does a full gymnastics routine before you open it.",
      choices: [
        { label: "Open it right now",
          outcomes: [
            { chance: 0.7, effects: { happy: 18 }, set: ["job_offer"],
              result: "\"We are pleased to offer you...\" You read it four times, then call home. Everyone cries, including you.",
              memory: "Got the job offer email senior spring." },
            { chance: 0.3, effects: { happy: -8 },
              result: "\"We have decided to move forward with other candidates.\" You close the laptop and go for a long walk by the bayou." }
          ] },
        { label: "Make {bestie} open it for you",
          outcomes: [
            { chance: 0.7, effects: { happy: 18, social: 5 }, set: ["job_offer"],
              result: "{bestie} reads it, says nothing for three full seconds, then screams. You got it.",
              memory: "Got the job offer, and {bestie} screamed louder than you did." },
            { chance: 0.3, effects: { happy: -5, social: 5 },
              result: "{bestie} reads it and quietly offers to buy you dinner. That tells you everything." }
          ] }
      ] },

    { id: "senior_week", title: "Last week of classes",
      fixed: { year: 4, sem: "spring", week: 5 },
      text: "Your last week as a student. Everything on campus suddenly looks like a photograph. Even the parking lot.",
      choices: [
        { label: "One last sunset at the bayou with everybody",
          effects: { happy: 15, social: 10 },
          result: "Nobody says anything smart. Nobody needs to. The water turns gold and somebody takes a blurry photo you will keep forever.",
          memory: "Watched one last sunset at the bayou with everybody." },
        { label: "Thank the professor who got you here",
          effects: { happy: 10, study: 1 },
          result: "{prof} pretends not to be touched and then talks to you for an hour about life. Best office hours you ever attended.",
          memory: "Thanked {prof} in the last week of senior year." },
        { label: "Lock in. Finals are not going to pass themselves.",
          effects: { study: 3, energy: -8 },
          result: "You finish the way you started: slightly behind and very determined." }
      ] },

    /* ----- random events: campus life ----- */

    { id: "bayou_geese", title: "Bayou encounter",
      text: "You are walking along the bayou with a sandwich when a goose locks eyes with you. It has friends. They are fanning out.",
      choices: [
        { label: "Stand your ground",
          outcomes: [
            { chance: 0.35, effects: { happy: 8, social: 4 },
              result: "The goose backs down. Three people saw it. You are briefly a legend.",
              memory: "Stared down a goose at the bayou and won." },
            { chance: 0.65, effects: { happy: -5, energy: -5 },
              result: "You lose the sandwich and a little dignity. The goose does not even look grateful." }
          ] },
        { label: "Sacrifice half the sandwich and walk away",
          effects: { happy: 2, energy: -3 },
          result: "A fair toll. The geese let you pass." },
        { label: "Run",
          effects: { energy: -6, happy: 3 },
          result: "You have not run that fast since high school. Honestly, good cardio." }
      ] },

    { id: "parking", title: "Parking",
      repeat: true, weight: 0.7,
      text: "You circle the lot for fifteen minutes. Class starts in four. There is one open spot, and the sign next to it is mostly covered by a bush.",
      choices: [
        { label: "Park there. What is the worst that could happen?",
          outcomes: [
            { chance: 0.5, effects: { happy: 3 }, result: "Nothing happens. You feel like you got away with a crime." },
            { chance: 0.5, effects: { money: -40, happy: -5 }, result: "The ticket is tucked under your wiper like a little love note. Forty dollars." }
          ] },
        { label: "Park far away and speed-walk",
          effects: { energy: -7 },
          result: "You arrive sweaty and six minutes late. The professor does not notice. The person next to you does." },
        { label: "Take this as a sign and go home",
          effects: { energy: 8, study: -1 },
          result: "The universe did not want you in class today. Who are you to argue?" }
      ] },

    { id: "humidity", title: "August",
      req: { sem: "fall", maxWeek: 2 },
      text: "The walk between buildings is four minutes. By the time you arrive your shirt has changed color. A classmate from out of state asks if it is always like this.",
      choices: [
        { label: "\"This is a mild day.\"",
          effects: { social: 4, happy: 3 },
          result: "You watch the hope leave their eyes. You are friends now, bonded by suffering." },
        { label: "Find the building with the coldest AC and never leave",
          effects: { study: 1, energy: 4 },
          result: "You discover a study spot so cold you need a hoodie in August. You tell no one." }
      ] },

    { id: "storm_day", title: "Weather alert",
      req: { sem: "fall" },
      text: "A tropical system is heading for Louisiana and campus sends The Email: classes are cancelled tomorrow. The dorm erupts like the Warhawks just won a bowl game.",
      choices: [
        { label: "Hurricane party in the common room",
          effects: { social: 10, happy: 8, energy: -6, money: -15 },
          result: "Board games, snacks, and one guy with a guitar who knows four songs. The power flickers twice and everyone cheers.",
          memory: "Rode out a storm day with half the dorm in the common room." },
        { label: "Free study day",
          effects: { study: 3, happy: -2 },
          result: "Rain on the window, notes on the desk. You get scarily productive." },
        { label: "Sleep through the entire thing",
          effects: { energy: 20 },
          result: "You wake up at 3 PM. It rained a little. That was the whole storm." }
      ] },

    { id: "crawfish", title: "Crawfish boil",
      req: { sem: "spring" },
      text: "A student org is throwing a crawfish boil on the lawn. Sacks of crawfish, corn, potatoes, and a line that wraps around the building.",
      choices: [
        { label: "Get in line and commit",
          effects: { happy: 10, social: 7, energy: -4 },
          result: "You eat until your fingers sting and your shirt is ruined. Somebody's dad teaches you the proper peeling technique. A top five day.",
          memory: "Ate an unreasonable amount at the spring crawfish boil." },
        { label: "Teach an out-of-state friend how to peel",
          effects: { social: 10, happy: 6 },
          result: "They ask if you really suck the head. You say yes with total confidence. They do it. A friendship is forged." },
        { label: "Too long of a line. Dining hall.",
          effects: { happy: -3, energy: 3 },
          result: "You eat a turkey sandwich and smell cayenne through the window." }
      ] },

    { id: "dining_hall", title: "Dining hall roulette",
      repeat: true, weight: 0.6,
      text: "The dining hall has a mystery entree today. The label just says \"Chef's Choice\". The line for it is suspiciously short.",
      choices: [
        { label: "Trust the chef",
          outcomes: [
            { chance: 0.5, effects: { happy: 6, energy: 5 }, result: "It is gumbo and it is genuinely great. You go back for seconds and consider thirds." },
            { chance: 0.5, effects: { happy: -4, energy: -6 }, result: "You still do not know what it was. Your stomach has filed a complaint." }
          ] },
        { label: "Cereal for dinner again",
          effects: { happy: 2 },
          result: "Reliable. Undefeated. Your body is 30% cereal at this point." },
        { label: "Drive off campus for real food",
          req: { min: { money: 15 } },
          effects: { happy: 7, money: -15 },
          result: "Worth every dollar. You eat in the car with the AC on full blast." }
      ] },

    { id: "eight_am", title: "8 AM",
      repeat: true, weight: 0.6,
      text: "Your alarm goes off. It is dark. It is raining. Your bed has never been this comfortable in its life.",
      choices: [
        { label: "Get up and go",
          effects: { study: 1, energy: -8 },
          result: "Only nine people showed up. The professor gives everyone there two bonus points. Sometimes virtue pays." },
        { label: "Five more minutes",
          outcomes: [
            { chance: 0.4, effects: { energy: 4 }, result: "Somehow it really was five minutes. You make it with thirty seconds to spare." },
            { chance: 0.6, effects: { energy: 10, study: -1 }, result: "Five minutes became two hours. You wake up to a text: \"there was a pop quiz lol\"." }
          ] }
      ] },

    { id: "group_project", title: "Group project",
      repeat: true, weight: 0.8,
      text: "Four people in the group. One has not replied to the chat in nine days. The presentation is on Thursday.",
      choices: [
        { label: "Do the whole thing yourself",
          effects: { study: 2, energy: -14, happy: -5 },
          result: "It is 3 AM, it is finished, and it is good. Everyone gets an A. You get an A and a grudge." },
        { label: "Call a meeting and split it up fairly",
          outcomes: [
            { chance: 0.6, effects: { study: 2, social: 5 }, result: "Shockingly, everyone shows up and does their part. You wonder if you are dreaming." },
            { chance: 0.4, effects: { study: -1, happy: -4 }, result: "Two people show. The slides have three different fonts. The professor's face says a lot." }
          ] },
        { label: "Become the person who does not reply",
          effects: { energy: 6, study: -2, social: -5 },
          result: "You get the same grade as the group and a permanent place in their bad stories." }
      ] },

    { id: "office_hours", title: "Office hours",
      text: "You are lost in {prof}'s class. Office hours are right now. The door is open and you can see the professor eating a salad alone.",
      choices: [
        { label: "Go in and admit you are lost",
          effects: { study: 3, happy: 2 }, set: ["prof_knows_you"],
          result: "{prof} explains in ten minutes what three lectures could not. Also turns out to be surprisingly funny." },
        { label: "Watch videos online instead",
          outcomes: [
            { chance: 0.5, effects: { study: 2 }, result: "A stranger on the internet with a whiteboard saves your semester." },
            { chance: 0.5, effects: { study: 0, energy: -5 }, result: "Four hours later you are watching a video about how submarines work. You learned nothing about your class." }
          ] }
      ] },

    { id: "library_nap", title: "Library, third hour",
      text: "You have been reading the same paragraph for twenty minutes. The chair is soft. The room is quiet. Your eyelids weigh ten pounds each.",
      choices: [
        { label: "Power nap, just fifteen minutes",
          outcomes: [
            { chance: 0.5, effects: { energy: 12, study: 1 }, result: "You wake up exactly on time, sharper than before. A flawless nap." },
            { chance: 0.5, effects: { energy: 15, study: -1, happy: -2 }, result: "You wake up two hours later with a keyboard pattern on your face and a note from a stranger that says \"you were snoring\"." }
          ] },
        { label: "Coffee. Push through.",
          effects: { study: 2, energy: -8, money: -5 },
          result: "The coffee hits. You finish the chapter and start vibrating slightly." }
      ] },

    { id: "wifi", title: "The wifi",
      repeat: true, weight: 0.5,
      text: "Your assignment is due at 11:59 PM. It is 11:41. The campus wifi picks this moment to go on a spiritual journey.",
      choices: [
        { label: "Sprint to another building",
          outcomes: [
            { chance: 0.7, effects: { energy: -8, study: 1 }, result: "Submitted at 11:58 from a hallway floor. Your heart rate is concerning." },
            { chance: 0.3, effects: { energy: -8, study: -1, happy: -4 }, result: "12:01 AM. The portal says \"Late\". You stare at it for a while." }
          ] },
        { label: "Use your phone's hotspot",
          effects: { study: 1, money: -10 },
          result: "It works. You burn through your data plan, but the assignment is in." },
        { label: "Email the professor a screenshot of the error",
          outcomes: [
            { chance: 0.5, effects: { happy: 4 }, result: "\"No worries, half the class had the same issue. Extended to tomorrow.\" Bless." },
            { chance: 0.5, effects: { study: -1 }, result: "\"The syllabus recommends not waiting until the last minute.\" Ouch." }
          ] }
      ] },

    { id: "intramurals", title: "Intramurals",
      text: "{bestie} signed your whole friend group up for intramural flag football without asking. The team name is embarrassing. The first game is tonight.",
      choices: [
        { label: "Play like there are scouts watching",
          outcomes: [
            { chance: 0.5, effects: { happy: 10, social: 8, energy: -10 }, result: "You catch the winning touchdown. You will bring this up for the rest of your life.",
              memory: "Caught the winning touchdown in intramural flag football." },
            { chance: 0.5, effects: { happy: 4, social: 6, energy: -14 }, result: "You lose 42 to 6 and pull something in your leg. Great time though." }
          ] },
        { label: "Be the team's coach from the sideline",
          effects: { social: 7, happy: 5 },
          result: "You draw up plays on a napkin. None of them work. Morale is high." }
      ] },

    { id: "club_table", title: "Org fair",
      req: { year: [1, 2] },
      text: "The quad is full of tables. Every club on campus wants your email address. One of them has a very good dog.",
      choices: [
        { label: "Join the club for your major",
          effects: { social: 6, study: 1 }, set: ["club"],
          result: "The meetings are actually useful, and the seniors tell you which professors to avoid.",
          memory: "Joined a club on the quad that turned out to matter." },
        { label: "Join whichever table has the dog",
          effects: { happy: 8, social: 6 }, set: ["club"],
          result: "You are now a member of something outdoorsy. You own no gear. The dog likes you." },
        { label: "Sign up for eleven and attend zero",
          effects: { happy: 2 },
          result: "Your inbox will never recover." }
      ] },

    { id: "club_officer", title: "Elections",
      req: { year: [2, 3], flags: ["club"] },
      text: "Your club needs a new treasurer. Nobody else wants it. Everybody is looking at you.",
      choices: [
        { label: "Fine. Run unopposed.",
          effects: { social: 8, energy: -6, happy: 3 }, set: ["officer"],
          result: "You win with 100% of the vote. You now control a budget of $214.",
          memory: "Became a club officer after a fierce unopposed election." },
        { label: "Nominate {bestie} instead",
          effects: { social: 3, happy: 4 },
          result: "{bestie} wins and will not speak to you for two days." }
      ] },

    { id: "rival_curve", title: "The curve",
      text: "Exam scores are posted. {rival} got a 98 and \"ruined the curve\", according to the entire class group chat.",
      choices: [
        { label: "Ask {rival} to study together",
          effects: { study: 3, social: 4 }, set: ["rival_friend"],
          result: "{rival} is weirdly generous about it and explains everything twice. You feel bad about the group chat." },
        { label: "Vow to beat them on the next one",
          effects: { study: 2, energy: -8, happy: -2 },
          result: "Spite is a powerful fuel. You study harder than you ever have." },
        { label: "Complain in the group chat",
          effects: { social: 4, happy: 3, study: -1 },
          result: "Forty-one messages of solidarity. Zero points gained." }
      ] },

    { id: "crush_seat", title: "Empty seat",
      req: { notFlags: ["dating"] },
      text: "{crush} from your gen-ed sits down right next to you, even though half the room is empty, and asks if you understood the reading.",
      choices: [
        { label: "\"Not a word. Want to figure it out over coffee?\"",
          outcomes: [
            { chance: 0.6, effects: { happy: 12, social: 6, money: -10 }, set: ["dating"],
              result: "Coffee turns into dinner turns into talking in a parked car until 1 AM. Well then.",
              memory: "Asked {crush} to coffee and it actually worked." },
            { chance: 0.4, effects: { happy: -4 },
              result: "\"Oh, I have a study group, but thanks!\" You replay this moment in your head for six business days." }
          ] },
        { label: "Explain the reading like a normal person",
          effects: { study: 1, social: 3, happy: 3 },
          result: "You have a nice, normal conversation. You are proud of how normal you were." },
        { label: "Panic and say \"you too\"",
          effects: { happy: -2, social: -2 },
          result: "They did not say anything that \"you too\" would be a reply to. You will think about this in the shower for years." }
      ] },

    { id: "dating_anniv", title: "Date night",
      req: { flags: ["dating"] }, repeat: true, weight: 0.6,
      text: "{crush} wants to do something this weekend. You have an exam Monday and about $40 to your name.",
      choices: [
        { label: "Nice dinner out",
          req: { min: { money: 40 } },
          effects: { happy: 10, money: -40, study: -1 },
          result: "You split a dessert and forget about the exam for three whole hours." },
        { label: "Picnic by the bayou, sandwiches from home",
          effects: { happy: 9, money: -8 },
          result: "Cheap, a little buggy, and somehow perfect. A turtle watches you the entire time." },
        { label: "Study date",
          effects: { study: 2, happy: 4 },
          result: "You get about 60% studying done, which is a record for a study date." },
        { label: "\"I really need to study alone this weekend\"",
          outcomes: [
            { chance: 0.7, effects: { study: 3, happy: -2 }, result: "{crush} gets it. You ace the practice problems." },
            { chance: 0.3, effects: { study: 2, happy: -10 }, unset: ["dating"],
              result: "This turns into A Conversation. By Sunday you are single and very well prepared for the exam." }
          ] }
      ] },

    { id: "roommate_dishes", title: "The dishes",
      req: { year: [1, 2] },
      text: "There is a bowl in the sink that has been there since the last full moon. It is {roommate}'s. It has developed a personality.",
      choices: [
        { label: "Wash it yourself and say nothing",
          effects: { happy: -3, energy: -2 },
          result: "Peace is kept. Resentment is stored for later, like a squirrel with a nut." },
        { label: "Have a calm, direct conversation",
          outcomes: [
            { chance: 0.7, effects: { happy: 5, social: 3 }, result: "{roommate} apologizes and makes a chore chart. It lasts almost three weeks." },
            { chance: 0.3, effects: { happy: -5 }, result: "{roommate} brings up the time you ate their leftovers. You had hoped they forgot." }
          ] },
        { label: "Leave a passive-aggressive sticky note",
          effects: { happy: 2, social: -3 },
          result: "They reply with their own sticky note. The fridge is now a battlefield of sticky notes." }
      ] },

    { id: "roommate_3am", title: "3 AM",
      req: { year: [1] },
      text: "{roommate} comes back at 3 AM, turns on every light, and starts microwaving something that smells like fish.",
      choices: [
        { label: "Pretend to be asleep",
          effects: { energy: -8 },
          result: "You lie there with your eyes closed, wide awake, memorizing the ceiling." },
        { label: "Get up and share the food",
          effects: { social: 6, happy: 4, energy: -10 },
          result: "It is leftover catfish and it is excellent. You talk until sunrise. Tomorrow is going to hurt." }
      ] },

    { id: "money_textbook", title: "Textbook",
      repeat: true, weight: 0.6, req: { maxWeek: 2 },
      text: "The required textbook costs $180. It comes with an access code, so used copies are useless. The professor wrote it.",
      choices: [
        { label: "Buy it new",
          req: { min: { money: 180 } },
          effects: { money: -180, study: 2 },
          result: "It hurts. You highlight the first chapter aggressively to get your money's worth." },
        { label: "Split it with a classmate",
          effects: { money: -90, study: 1, social: 3 },
          result: "Shared custody of a textbook. You get it on odd days." },
        { label: "Survive on the library reserve copy",
          effects: { study: -1, energy: -4 },
          result: "It can only be checked out for two hours at a time. Someone always has it." }
      ] },

    { id: "money_low", title: "Checking account",
      req: { max: { money: 60 } }, repeat: true, weight: 2,
      text: "Your banking app sends a notification. You do not open it. You know what it says.",
      choices: [
        { label: "Sell some stuff online",
          effects: { money: 90, happy: -3 },
          result: "Goodbye, gaming headset. Hello, groceries." },
        { label: "Call home",
          outcomes: [
            { chance: 0.6, effects: { money: 150, happy: 2 }, result: "\"We'll send a little something. Are you eating?\" You are, technically." },
            { chance: 0.4, effects: { happy: -4, money: 40 }, result: "You get $40 and a twenty-minute talk about budgeting." }
          ] },
        { label: "Ramen week",
          effects: { money: 40, happy: -5, energy: -5 },
          result: "You discover that an egg makes it a meal. You are basically a chef now." }
      ] },

    { id: "scholarship", title: "Scholarship email",
      req: { min: { gpa: 3.3 }, minSemester: 2 },
      text: "The financial aid office emails you. Based on your GPA, you qualify to apply for a departmental scholarship. The essay prompt is \"Describe a challenge you overcame.\"",
      choices: [
        { label: "Write a heartfelt essay",
          effects: { energy: -8 },
          outcomes: [
            { chance: 0.65, effects: { money: 600, happy: 10 }, set: ["scholarship"],
              result: "You get it. Six hundred dollars. You briefly feel rich and buy the name-brand cereal.",
              memory: "Won a departmental scholarship." },
            { chance: 0.35, effects: { happy: -3 }, result: "\"We received many strong applications.\" Not this time." }
          ] },
        { label: "Too much work. Skip it.",
          effects: { energy: 3 },
          result: "Free money remains unclaimed. Somewhere, your wallet sighs." }
      ] },

    { id: "advisor", title: "Advising appointment",
      req: { sem: "spring" }, repeat: true, weight: 0.5,
      text: "Registration opens tomorrow at 7 AM. Your advisor looks at your plan and says, \"Hm.\"",
      choices: [
        { label: "Ask what \"hm\" means",
          effects: { study: 1, happy: -2 },
          result: "You were missing a prerequisite. Crisis averted, schedule rebuilt, lunch skipped." },
        { label: "Register for the easy professor everyone talks about",
          outcomes: [
            { chance: 0.5, effects: { study: 2, happy: 4 }, result: "You set four alarms and get the seat. The class is as easy as promised." },
            { chance: 0.5, effects: { happy: -4 }, result: "Full by 7:01 AM. You get the other professor. The one with the reviews." }
          ] }
      ] },

    { id: "tech_rivalry", title: "Enemy territory",
      text: "A friend from high school goes to that other school down the interstate in Ruston. They text you: \"y'all even have a football team?\"",
      choices: [
        { label: "Reply with a carefully researched list of insults",
          effects: { happy: 6, social: 3 },
          result: "It takes you forty minutes and it is devastating. They leave you on read. Victory." },
        { label: "Invite them to a Warhawks game",
          effects: { social: 7, happy: 4, money: -20 },
          result: "They show up in the wrong colors and get heckled by a grandmother in the next row. Beautiful." },
        { label: "Take the high road",
          effects: { happy: 1 },
          result: "You send a thumbs up. The high road is boring, but you are on it." }
      ] },

    { id: "lsu_fans", title: "Saturday in Louisiana",
      req: { sem: "fall" },
      text: "Half your floor is wearing purple and gold for a school none of them attend. Somebody asks why you are not watching \"the real game\".",
      choices: [
        { label: "Defend the Warhawks with your whole chest",
          effects: { happy: 6, social: 4 },
          result: "You give a speech. It has a thesis and three supporting points. One person converts." },
        { label: "Watch both games at once",
          effects: { happy: 5, social: 5, study: -1 },
          result: "Two screens, one bag of chips. This is what multitasking is for." }
      ] },

    { id: "sick", title: "The campus cold",
      repeat: true, weight: 0.4,
      text: "Everyone in your lecture is coughing. By Wednesday your throat feels like sandpaper and your head is full of wet cement.",
      choices: [
        { label: "Rest, soup, and no heroics",
          effects: { energy: 10, study: -1 },
          result: "You miss two classes and recover in three days. A classmate sends you the notes." },
        { label: "Power through, you have things to do",
          effects: { study: 1, energy: -15, happy: -4 },
          result: "You attend everything, absorb nothing, and infect a row of strangers." }
      ] },

    { id: "allnighter_invite", title: "Midnight",
      repeat: true, weight: 0.7,
      text: "It is midnight. {bestie} texts: \"food run?\" You have a quiz at 9.",
      choices: [
        { label: "\"omw\"",
          effects: { happy: 8, social: 6, energy: -10, money: -12, study: -1 },
          result: "Waffles at 1 AM hit different. The quiz tomorrow hits different too." },
        { label: "\"can't, quiz. bring me fries\"",
          outcomes: [
            { chance: 0.7, effects: { study: 1, happy: 4 }, result: "A bag of fries appears outside your door at 1:30 AM. That is a real friend." },
            { chance: 0.3, effects: { study: 1, happy: -2 }, result: "They forget the fries. You remember forever." }
          ] }
      ] },

    { id: "bestie_crisis", title: "A long night",
      req: { minSemester: 2 },
      text: "{bestie} shows up at your door, clearly not okay. Bad week, bad grade, bad news from home. You have a paper due tomorrow.",
      choices: [
        { label: "Put the laptop away",
          effects: { social: 12, happy: 5, study: -2, energy: -8 }, set: ["ride_or_die"],
          result: "You listen until 3 AM. The paper is late and a little worse. You would do it again without thinking.",
          memory: "Dropped everything the night {bestie} needed a friend." },
        { label: "Give them an hour, then write",
          effects: { social: 5, energy: -8 },
          result: "You make tea, listen, and then both of you sit in the same room working quietly. It helps more than you expected." },
        { label: "\"Can we talk tomorrow? I'm drowning.\"",
          effects: { study: 1, social: -8, happy: -4 },
          result: "They say it's fine. It is not fine. The paper is on time and you feel terrible." }
      ] },

    { id: "phone_call_home", title: "Call from home",
      repeat: true, weight: 0.5,
      text: "Your phone rings. It is home. You have not called in three weeks and you both know it.",
      choices: [
        { label: "Answer and actually talk",
          effects: { happy: 8, energy: -2 },
          result: "Forty-five minutes. You hear about every neighbor and every cousin. You hang up smiling." },
        { label: "Let it ring and text \"in class!\"",
          effects: { happy: -3 },
          result: "It is 9 PM on a Sunday. Nobody believes you." }
      ] },

    { id: "homesick", title: "Homesick",
      req: { year: [1], max: { happy: 55 } },
      text: "It hits you out of nowhere in the middle of a Tuesday: you miss home. The food, the noise, the people who already know you.",
      choices: [
        { label: "Cook something from home for the floor",
          effects: { happy: 10, social: 8, money: -25 },
          result: "It does not taste exactly right, but six people crowd into the kitchen and ask for the recipe. It feels a little like home.",
          memory: "Cooked a taste of home for the whole floor." },
        { label: "Go home for the weekend",
          req: { min: { money: 40 } },
          effects: { happy: 12, energy: 10, money: -40, study: -1 },
          result: "Your own bed. A real meal. You come back with a bag of leftovers and a full heart." },
        { label: "Ride it out alone",
          effects: { happy: -6 },
          result: "It passes, slowly. Most things do." }
      ] },

    { id: "gym_newyear", title: "New semester, new me",
      req: { sem: "spring", maxWeek: 2 },
      text: "The rec center is packed with people making good on their New Year's resolutions. You are one of them. You have been on the treadmill for six minutes.",
      choices: [
        { label: "Commit to a real routine",
          effects: { energy: 10, happy: 6 }, set: ["gym"],
          result: "It sticks. By March the crowd is gone and you are still there. You sleep better too." },
        { label: "Mostly use the smoothie bar",
          effects: { happy: 5, money: -8 },
          result: "Technically, you went to the gym." }
      ] },

    { id: "pop_quiz", title: "Pop quiz",
      repeat: true, weight: 0.6,
      text: "\"Clear your desks.\" The three most frightening words in the English language.",
      choices: [
        { label: "Trust your preparation",
          req: { min: { studyNow: 3 } },
          effects: { study: 2, happy: 5 },
          result: "You knew every answer. You hand it in first, just to feel something." },
        { label: "Educated guessing",
          outcomes: [
            { chance: 0.4, effects: { study: 1, happy: 4 }, result: "When in doubt, C. Today the doubt paid off." },
            { chance: 0.6, effects: { study: -1, happy: -3 }, result: "When in doubt, C. It was never C." }
          ] }
      ] },

    { id: "research", title: "Research assistant",
      req: { flags: ["prof_knows_you"], minSemester: 3, min: { gpa: 3.0 } },
      text: "{prof} stops you after class. \"I have a small research project and I need a student who shows up. Interested?\"",
      choices: [
        { label: "Yes, absolutely",
          effects: { study: 2, energy: -10, money: 200, happy: 5 }, set: ["research"],
          result: "It is mostly spreadsheets at first. Then your name ends up on a poster, and you stand next to it grinning like an idiot.",
          memory: "Did research with {prof} and got a name on a poster." },
        { label: "\"I'm stretched pretty thin right now\"",
          effects: { energy: 5 },
          result: "{prof} nods. The offer goes to someone else. You do sleep more." }
      ] },

    { id: "startup_idea", title: "The idea",
      req: { minSemester: 3 },
      text: "At 2 AM, {bestie} sits bolt upright. \"What if there was an app that told you which parking lots have open spots?\" You both stare at each other.",
      choices: [
        { label: "Start building it tonight",
          effects: { energy: -15, study: -2, happy: 8 }, set: ["startup"],
          result: "You have a logo, a name, and zero working features by sunrise. It is the most fun you have had all year.",
          memory: "Started a 2 AM startup with {bestie}." },
        { label: "\"Great idea. Go to sleep.\"",
          effects: { energy: 5 },
          result: "By morning neither of you remembers the idea. It was probably nothing." }
      ] },

    { id: "startup_offer", title: "The meeting",
      req: { flags: ["startup"], minSemester: 5 },
      text: "The parking app has 2,000 users, all of them angry about parking. A local investor wants to meet. She says she will write a check if you both work on it full time. Starting now.",
      choices: [
        { label: "Drop out and go all in",
          ending: "startup",
          result: "You shake her hand before you can talk yourself out of it." },
        { label: "\"Can it wait until we graduate?\"",
          effects: { happy: 4, money: 300 }, set: ["startup_patient"],
          result: "She laughs, hands you a card, and writes a small check anyway. \"Call me when you have the diploma.\"",
          memory: "Turned down a dropout deal and kept the investor's card." },
        { label: "Sell the app to her outright",
          effects: { money: 1500, happy: 6 }, unset: ["startup"],
          result: "Fifteen hundred dollars for an idea you had at 2 AM. You and {bestie} split it and buy a very nice dinner." }
      ] },

    { id: "transfer", title: "The brochure",
      req: { minSemester: 2, maxSemester: 4, min: { gpa: 3.2 } },
      text: "A bigger school in a bigger city sends you a transfer packet. Your grades would get you in. {bestie} sees it on your desk and goes quiet.",
      choices: [
        { label: "Fill out the application",
          ending: "transfer",
          result: "You mail it the next morning before you can change your mind." },
        { label: "Recycle it. This is home now.",
          effects: { happy: 8, social: 6 }, set: ["stayed"],
          result: "{bestie} pretends not to be relieved. You get tacos to celebrate nothing in particular.",
          memory: "Tossed the transfer packet and stayed a Warhawk." }
      ] },

    { id: "change_major_doubt", title: "Doubt",
      req: { minSemester: 3, maxSemester: 5, max: { gpa: 2.8 } },
      text: "You are staring at a homework problem and a thought arrives, fully formed: \"Do I even like {major}?\"",
      choices: [
        { label: "Talk to someone who works in the field",
          effects: { happy: 6, study: 1 },
          result: "An alum buys you coffee and tells you the job is nothing like the classes. Somehow that helps a lot." },
        { label: "Keep going. The doubt is just tired talking.",
          effects: { study: 1, happy: -3 },
          result: "You finish the problem. The thought files itself away for later." },
        { label: "Take a wild elective to feel something",
          effects: { happy: 8, study: -1 },
          result: "You enroll in a ceramics class. Your bowl is lopsided and you love it more than your GPA." }
      ] },

    { id: "internship_app", title: "Application season",
      req: { year: [2, 3], sem: "spring" },
      text: "Summer internship applications are due. Each one wants a cover letter explaining why you are \"passionate\" about a company you learned about eleven minutes ago.",
      choices: [
        { label: "Apply to twenty of them",
          effects: { energy: -12, happy: -3 }, set: ["applied"],
          result: "You become a cover letter machine. By the end, you are passionate about everything." },
        { label: "Apply to the two you actually want",
          effects: { energy: -5 }, set: ["applied"],
          result: "Quality over quantity. You tailor every word and hit submit with your eyes closed." },
        { label: "Summer is far away",
          effects: { happy: 3 },
          result: "Summer is, in fact, eight weeks away." }
      ] },

    { id: "night_bayou", title: "Night at the bayou",
      text: "It is finally cool outside. A group from your floor is heading down to the bayou with a speaker and a bag of snacks. Someone claims they saw an alligator there once.",
      choices: [
        { label: "Go and stay late",
          effects: { happy: 10, social: 9, energy: -8 },
          result: "No alligator. Just stars on the water, bad singing, and the feeling that these are the good old days, happening right now.",
          memory: "Spent a perfect night at the bayou with the whole floor." },
        { label: "Go, but bring your notes",
          effects: { happy: 4, social: 3, study: 1 },
          result: "You read one page by phone flashlight before someone takes your notes away. Fair." }
      ] },

    { id: "tornado_siren", title: "Siren",
      req: { sem: "spring" },
      text: "The tornado siren goes off during class. Everyone shuffles into the hallway. The professor brings the whiteboard marker, which is a bad sign.",
      choices: [
        { label: "Pay attention to hallway lecture",
          effects: { study: 2 },
          result: "You learn about half a chapter while sitting on the floor next to a vending machine. College." },
        { label: "Get to know your hallway neighbors",
          effects: { social: 7, happy: 3 },
          result: "By the all-clear you have two new contacts and an invitation to a cookout." }
      ] },

    { id: "car_trouble", title: "Check engine",
      repeat: true, weight: 0.4,
      text: "Your car starts making a sound. It is not a good sound. The check engine light joins in, for moral support.",
      choices: [
        { label: "Take it to a shop",
          req: { min: { money: 220 } },
          effects: { money: -220, happy: -2 },
          result: "It was a belt. Or a hose. The mechanic explained and you nodded like you understood." },
        { label: "Have {roommate}'s cousin look at it",
          outcomes: [
            { chance: 0.6, effects: { money: -40, social: 3 }, result: "Fixed in a driveway for forty bucks and a case of soda. Louisiana works in mysterious ways." },
            { chance: 0.4, effects: { money: -120, happy: -5 }, result: "It is now making two sounds. You pay a real shop to undo the fix." }
          ] },
        { label: "Turn the radio up",
          effects: { happy: 1 },
          result: "Can't hear it, not a problem. This will definitely not come back to haunt you." }
      ] },

    { id: "found_money", title: "Lucky day",
      weight: 0.4,
      text: "You find a twenty on the sidewalk outside the student union. There is nobody around.",
      choices: [
        { label: "Finders keepers",
          effects: { money: 20, happy: 4 },
          result: "The universe owed you one." },
        { label: "Turn it in at the front desk",
          effects: { happy: 6 },
          result: "The person at the desk looks at you like you are a unicorn. Karma noted." }
      ] },

    { id: "study_abroad", title: "Flyer",
      req: { year: [2, 3], sem: "fall" },
      text: "A flyer on the bulletin board: \"Study abroad info session. Free food.\" The photo shows students laughing in front of a very old building.",
      choices: [
        { label: "Go to the session and sign up for a short program",
          req: { min: { money: 500 } },
          effects: { money: -500, happy: 15, social: 8 }, set: ["abroad"],
          result: "Two weeks abroad over the break. You get lost four times and it is the best part.",
          memory: "Studied abroad and got wonderfully lost." },
        { label: "Go for the free food only",
          effects: { happy: 4 },
          result: "You eat four mini sandwiches and leave with a pamphlet you will never read." }
      ] },

    { id: "burnout_warning", title: "Running on fumes",
      req: { max: { energy: 25 } }, repeat: true, weight: 2.5,
      text: "You realize you have been awake for a very long time. You just tried to badge into your dorm with a debit card.",
      choices: [
        { label: "Cancel everything and sleep",
          effects: { energy: 30, study: -1, social: -2 },
          result: "Fourteen hours. You wake up not knowing what day it is, and it feels incredible." },
        { label: "Energy drink number three",
          effects: { energy: 8, happy: -5 },
          result: "You can hear colors. Your heart is tapping out a drum solo. You get one more thing done." }
      ] },

    { id: "lonely", title: "Quiet Friday",
      req: { max: { social: 20 }, minSemester: 2 }, repeat: true, weight: 1.5,
      text: "It is Friday night. Your phone has not buzzed since Tuesday. You can hear a party down the hall.",
      choices: [
        { label: "Knock on the door",
          effects: { social: 12, happy: 6, energy: -6 },
          result: "It is awkward for about ninety seconds. Then somebody hands you a plate and asks your major, and you are in." },
        { label: "Text someone from class",
          effects: { social: 7, happy: 4 },
          result: "They were bored too. You get food and complain about the same professor. That is how it starts." },
        { label: "Headphones on",
          effects: { happy: -4, study: 1 },
          result: "You tell yourself you prefer it this way. Tonight, you are not convincing." }
      ] },

    { id: "famous_alum", title: "Guest speaker",
      weight: 0.6,
      text: "An alum who made it big is speaking on campus tonight. Attendance is worth extra credit in one of your classes. There is also a rumor of catering.",
      choices: [
        { label: "Go and ask a question at the end",
          effects: { study: 1, social: 4, happy: 3 }, set: ["networked"],
          result: "Your question gets a laugh and a real answer. Afterward the speaker shakes your hand and says \"email me.\"" },
        { label: "Sign in for the extra credit and slip out",
          effects: { study: 1 },
          result: "In and out in four minutes. You are not proud. You are slightly proud." }
      ] },

    { id: "parking_app_meme", title: "Campus famous",
      req: { min: { social: 60 } },
      text: "A photo of you asleep in the library, mouth wide open, has become the most-liked post on the campus meme page. The caption is \"finals got him\".",
      choices: [
        { label: "Embrace it. Make it your profile picture.",
          effects: { social: 10, happy: 6 },
          result: "Strangers nod at you on the quad now. One professor calls you \"the library guy\".",
          memory: "Became a campus meme and leaned all the way in." },
        { label: "Beg the admin to take it down",
          effects: { happy: -3 },
          result: "They take it down. Screenshots are forever." }
      ] },

    { id: "senioritis", title: "Senioritis",
      req: { year: [4] },
      text: "You have a five-page paper due Friday. You have been \"about to start\" since Monday. You just spent an hour comparing air fryers you cannot afford.",
      choices: [
        { label: "Write it in one sitting, right now",
          effects: { study: 2, energy: -10 },
          result: "Four hours, no breaks, one very strong thesis. You still have it." },
        { label: "Ask for an extension",
          outcomes: [
            { chance: 0.5, effects: { happy: 4, study: 1 }, result: "\"Sure, Monday is fine.\" You could cry." },
            { chance: 0.5, effects: { study: -1, energy: -8 }, result: "\"No.\" Just the one word. You write it overnight." }
          ] },
        { label: "Buy the air fryer",
          req: { min: { money: 80 } },
          effects: { money: -80, happy: 8, study: -2 },
          result: "The paper is late. The fries are perfect. Priorities." }
      ] },

    { id: "grad_photos", title: "Cap and gown",
      req: { year: [4], sem: "spring" },
      text: "Your cap and gown arrive in a plastic bag, wrinkled beyond belief. {bestie} wants to take graduation photos around campus this weekend.",
      choices: [
        { label: "Full photo shoot at every landmark",
          effects: { happy: 12, social: 8, energy: -6 },
          result: "You pose by the bayou, on the quad, and in front of the building where you failed your first exam. Full circle.",
          memory: "Took graduation photos at every corner of campus." },
        { label: "One photo, for your family",
          effects: { happy: 6 },
          result: "It takes forty tries because of the wind. The one you send home is perfect. It goes on the fridge immediately." }
      ] }
  ],

  /* ---------- finals ---------- */

  finals: [
    { id: "cram", label: "Pull all-nighters",
      text: "Energy drinks, flashcards, and regret.",
      bonus: 0.3, effects: { energy: -30, happy: -6 }, needEnergy: 25,
      tired: "You try to cram, but you are already running on empty. You fall asleep on your notes." },
    { id: "steady", label: "Review a little every day",
      text: "Boring. Effective.",
      bonus: 0.15, effects: { energy: -12 } },
    { id: "wing", label: "Wing it",
      text: "You know what you know.",
      bonus: -0.3, effects: { energy: 10, happy: 6 } }
  ],

  /* ---------- summers ---------- */

  summers: [
    { id: "intern", label: "Take a summer internship",
      req: { anyFlags: ["applied", "career_fair", "networked"], min: { gpa: 2.8 } },
      lockedHint: "Needs an application or a connection, and a 2.8 GPA",
      effects: { money: 2200, happy: 6, social: 4 }, set: ["intern"],
      result: "You spend the summer in an office with aggressive air conditioning. You learn more in ten weeks than in two semesters, and somebody calls you \"a real asset\" in a meeting.",
      memory: "Landed a summer internship." },
    { id: "home", label: "Go home and work",
      effects: { money: 1400, happy: 6 },
      result: "Same summer job as high school, same manager, same uniform. Home cooking every night. You come back with money in the bank." },
    { id: "classes", label: "Take summer classes",
      req: { min: { money: 400 } }, lockedHint: "Needs $400",
      effects: { money: -400, happy: -4 }, nextStudy: 3,
      result: "Campus is empty and the bayou is quiet. You knock out two classes in six weeks and get a head start on the fall." },
    { id: "roadtrip", label: "Road trip with friends",
      req: { min: { money: 500 } }, lockedHint: "Needs $500",
      effects: { money: -500, happy: 22, social: 12 },
      result: "Five people, one car, no plan. You see the Gulf, a mountain, and the inside of a small-town mechanic's waiting room. Best summer of your life.",
      memory: "Took a no-plan summer road trip." },
    { id: "monroe", label: "Stay in Monroe",
      effects: { money: 800, happy: 2, social: 5 },
      result: "It is 98 degrees with 90% humidity for three months straight. You work part time, find every air-conditioned spot in town, and learn to love a snowball stand." }
  ],

  /* ---------- endings ---------- */

  endings: {
    startup: {
      title: "Dropped out, went all in",
      text: "You and {bestie} leave school to build the parking app full time. Some days you eat ramen at a folding table and wonder what you have done. Other days the user count ticks up and you cannot stop grinning. You never finished the degree. You tell people you are \"on a break from school\", and you have been saying it for six years."
    },
    transfer: {
      title: "Transferred out",
      text: "The acceptance letter comes in April. The new campus is bigger and shinier and nobody there knows your name yet. You do fine. Still, every August when the air turns to soup, you think about the bayou and a mini fridge on a staircase, and you wonder."
    },
    suspended: {
      title: "Academic suspension",
      text: "The letter is polite about it. Two semesters under a 2.0 means you have to sit out a while. You move home, get a job, and think hard about what you want. The door is not closed. It is just going to take longer than four years."
    },
    broke: {
      title: "Financial hold",
      text: "There is a hold on your account and no way to register. You take a semester off to work, and then another. You keep the student ID in your wallet. One of these days you are going back."
    },
    went_home: {
      title: "Went home",
      text: "You pack the car on a quiet Tuesday. It is not failure, whatever it feels like. Some people need a different road, and it takes guts to turn the car around. {bestie} still texts you every week."
    },
    grad_summa: {
      title: "Graduated summa cum laude",
      text: "They read your name with all the extra Latin at the end. You walk across the stage with more cords around your neck than you can count."
    },
    grad_magna: {
      title: "Graduated magna cum laude",
      text: "Gold cord, firm handshake, and a family section that is much louder than the announcer asked for."
    },
    grad_cum: {
      title: "Graduated cum laude",
      text: "Honors next to your name in the program. You find it and take a photo before the ceremony even starts."
    },
    grad: {
      title: "Graduated",
      text: "You walk across the stage, shake a hand, and get an empty diploma cover. The real one comes in the mail. It still counts."
    },
    grad_barely: {
      title: "Graduated, technically",
      text: "Cs get degrees, and you are living proof. You cross the stage before anyone can double-check the math."
    },
    grad_extra: {
      job_offer: "A job is waiting for you after the summer, with a salary and a parking spot that you do not have to fight anyone for.",
      no_job: "You do not have a job lined up yet. You do have a degree, a decent resume, and a couch at home with your name on it. It will work out.",
      startup_patient: "After the ceremony you take a worn business card out of your wallet and call the investor. \"I have the diploma now,\" you say. She laughs. \"Monday, 9 AM.\"",
      research: "{prof} finds you in the crowd afterward and tells your family you were the best research assistant in years. Your mom repeats this to strangers for a month.",
      dating: "{crush} is waiting with flowers and takes about two hundred photos.",
      ride_or_die: "{bestie} tackles you in the parking lot, gown and all. Some friendships are for four years. This one is for good.",
      closing: "You take one last look at the bayou on the way out. Once a Warhawk, always a Warhawk."
    }
  },

  /* ---------- emergencies (fire automatically when a stat bottoms out) ---------- */

  crises: {
    exhausted: {
      title: "Your body files a complaint",
      text: "You hit zero. You wake up on the floor of your room with your shoes on and four missed alarms. You are sick for most of the week and miss everything.",
      effects: { study: -2, happy: -4 }, setEnergy: 45
    },
    rock_bottom: {
      title: "Rock bottom",
      text: "You have not felt like yourself in weeks. Everything is heavy. You are sitting in your car in the parking lot and you cannot make yourself go in.",
      choices: [
        { label: "Walk into the counseling center",
          effects: { happy: 35, energy: 10 },
          result: "It is the hardest door you have ever opened. The person on the other side is kind and unhurried. Nothing is fixed in one hour, but for the first time in a while you can breathe.",
          memory: "Asked for help when things got dark, and it helped." },
        { label: "Call {bestie}",
          effects: { happy: 28, social: 8 },
          result: "{bestie} is at your car in six minutes with two drinks and no questions. You sit there for an hour. It gets a little lighter." },
        { label: "Pack the car and go home",
          ending: "went_home",
          result: "You start the engine." }
      ]
    },
    probation: "Your cumulative GPA is under 2.0. You are on academic probation. One more semester like this and you are out.",
    winter: "Winter break. You go home, sleep for a week, and eat like royalty."
  },

  /* charged at the start of every semester after the first */
  fees: { amount: 500, text: "The fee bill for the new semester arrives: $500 for books, fees and housing." },

  /* shown on the final card, first match wins */
  superlatives: [
    { req: { flags: ["startup_patient"] }, text: "Most likely to fix parking forever" },
    { req: { min: { gpa: 3.8 } }, text: "Most likely to remind the professor about homework" },
    { req: { min: { social: 85 } }, text: "Knows literally everybody" },
    { req: { min: { money: 4000 } }, text: "Most likely to explain index funds at a party" },
    { req: { max: { money: 0 } }, text: "Most likely to Venmo request you $3" },
    { req: { min: { happy: 85 } }, text: "Best attitude on campus" },
    { req: { max: { energy: 25 } }, text: "Most likely to fall asleep at graduation" },
    { req: { flags: ["gym"] }, text: "Never skipped leg day" },
    { req: {}, text: "Certified Warhawk" }
  ]
};
