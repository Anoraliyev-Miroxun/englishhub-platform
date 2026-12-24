// Qo'shimcha to'liq mock testlar. Reading matnlari: NASA, NOAA, NPS ochiq matnlari (mock-texts.js).
// Writing Task 1 raqamlari: World Bank Open Data (CC BY 4.0). Savollar va Listening ssenariylari platforma uchun yozilgan.
import T from './mock-texts.js';

const minutes = { listening: 32, reading: 60, writing: 60, speaking: 15 };
const desc = "To'liq test. Reading matnlari va Writing raqamlari ishonchli ochiq manbalardan: NASA, NOAA, NPS, Jahon banki";
const letters = (n) => [...'ABCDEFGHI'].slice(0, n).map((x) => [x, `Paragraph ${x}`]);
const TF = 'Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.';
const ABCD = 'Choose the correct letter, A, B, C or D.';
const ABC = 'Choose the correct letter, A, B or C.';
const ONE = 'Choose ONE WORD ONLY from the passage for each answer.';
const FORM = 'Write ONE WORD AND/OR A NUMBER for each answer.';
const CHECK = ['N', 'That is the end of the recording. You now have some time to check your answers.'];

export const full2 = {
  id: 'academic-2', title: 'IELTS Academic Mock 2', kind: 'full', desc, minutes,
  listening: [
    {
      title: 'Part 1', intro: 'You will hear a man phoning a company about renting a van.',
      groups: [{
        type: 'gap', title: 'Swift Van Hire — Booking form', note: `Complete the form below. ${FORM}`,
        lines: [
          'Name: Peter [Lawson]', 'Reason for hire: moving to a new [flat]', 'Size of van: [medium]', 'Date: Saturday [22|22nd|twenty-second] March',
          'Collection time: [8.15|8.15am|8.15 am] am', 'Price per day: £[64|sixty-four]', 'Extra item: a [trolley]',
          'Deposit: £[150]', 'Must bring: driving licence and a recent [bill]', 'Office is next to the [bakery]',
        ],
      }],
      audio: [
        ['N', 'Part one. You will hear a man phoning a company about renting a van.'],
        ['F', 'Good afternoon, Swift Van Hire. Can I help you?'],
        ['M', "Hello, yes. I'd like to rent a van for a day, please."],
        ['F', 'Of course. Can I start with your name?'],
        ['M', "It's Peter Lawson. L, A, W, S, O, N."],
        ['F', 'Thank you. And is this for business?'],
        ['M', "No. I'm in a shared house at the moment, and I'm moving into a flat of my own."],
        ['F', "How exciting. We have small, medium and large vans. Do you have a lot of furniture?"],
        ['M', "Just a bed, a desk and some boxes. I was thinking of a small one."],
        ['F', "I'm afraid a double bed won't fit in that. I'd suggest the medium one."],
        ['M', "All right, I'll take your advice. The medium, then."],
        ['F', 'And when do you need it?'],
        ['M', "I'd planned to move on Friday the twenty-first of March, but I can't get the day off work. So it'll be Saturday, the twenty-second."],
        ['F', "That's fine. We open at eight on Saturdays. Most people come at nine."],
        ['M', "I'd like to start as early as I can. Would eight fifteen be possible?"],
        ['F', "Eight fifteen, yes. I'll have it ready for you."],
        ['M', 'What will it cost?'],
        ['F', "It's fifty-eight pounds on weekdays, and sixty-four at the weekend. That includes insurance."],
        ['M', "That's reasonable. Do you rent out blankets, to protect the furniture?"],
        ['F', "Those are free. They're already in the van. But a lot of customers pay a little extra for a trolley, so that they don't have to carry the heavy boxes."],
        ['M', "Good idea. I'll have a trolley as well, please."],
        ['F', "Now, we also take a deposit. It used to be a hundred pounds, but it's gone up to a hundred and fifty. You'll get it back when you return the van."],
        ['M', 'OK. And what should I bring with me?'],
        ['F', "Your driving licence, and something that shows your address. It has to be a bill from the last three months. We can't accept a bank card or a letter."],
        ['M', "Fine. And where exactly are you? I know there's a garage on Mill Road."],
        ['F', "People often go there by mistake. We're at the other end of the road, right next to the bakery. You'll smell the bread!"],
        ['M', "I'll look out for it. Thanks very much."],
        ['N', 'That is the end of part one.'],
      ],
    },
    {
      title: 'Part 2', intro: 'You will hear the manager of a new community library speaking on local radio.',
      groups: [
        {
          type: 'mcq', note: ABC,
          items: [
            ['The new library is in a building which used to be', ['a school.', 'a fire station.', 'a cinema.'], 1],
            ['What did local people ask for most often?', ['longer opening hours', 'more computers', 'quiet rooms for study'], 2],
            ['The library will be closed on', ['Mondays.', 'Wednesdays.', 'Sundays.'], 0],
            ['What can members borrow besides books?', ['musical instruments', 'garden tools', 'sports equipment'], 1],
            ['How should people apply to be volunteers?', ['by phone', 'on the website', 'in person'], 2],
          ],
        },
        {
          type: 'match', title: 'Weekly events', note: 'What does the speaker say about each event? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'It must be booked in advance.'], ['B', 'It is only for adults.'], ['C', 'It includes free food.'], ['D', 'It takes place outdoors.'], ['E', 'It is led by a professional.'], ['F', 'It has moved to a new time.'], ['G', 'It costs a small amount.']],
          items: [['Story hour', 'D'], ['Language café', 'C'], ['Computer help', 'A'], ['Writing group', 'E'], ['Film night', 'G']],
        },
      ],
      audio: [
        ['N', 'Part two. You will hear the manager of a new community library speaking on local radio.'],
        ['M2', "Thank you for inviting me. I'm Martin, and I'll be running the new library in Elm Street, which opens a week from today."],
        ['M2', "If you grew up here, you'll know the building. It isn't the old school. That's been turned into offices. And the cinema, sadly, was pulled down. We're in the former fire station, and you can still see the tall red doors where the engines came out."],
        ['M2', "Before we began, we asked two thousand people what they wanted. A good number asked for more computers, and some for longer opening hours. But the commonest answer by far was somewhere quiet to study. So we've built four silent rooms on the first floor."],
        ['M2', "We're open six days a week, from nine until seven. I know that some libraries close on Sundays, but that's when families are free, so we'll be open. Our day off is Monday. On Wednesdays we'll actually stay open later, until nine."],
        ['M2', "There are thirty thousand books, naturally. But members will be able to borrow other things too. In some towns, people can take home a guitar or a tennis racket. We haven't got space for those yet. What we do have is a collection of garden tools, so there's no need to buy a spade that you'll use twice a year."],
        ['M2', "We'd love to have more volunteers. Our phone line is very busy, and the form on the website isn't working yet. So please just walk in and talk to us. We'd like to meet you anyway."],
        ['M2', "Let me finish with some of our weekly events. Story hour is for children under six. Unless it's raining, everyone will sit under the big tree in the garden behind the library."],
        ['M2', "The language café is on Tuesday evenings. You can practise Spanish, Arabic, Chinese and several others, and a local restaurant has kindly offered to provide snacks, so there's nothing to pay for those."],
        ['M2', "If you're having trouble with your phone or laptop, come to computer help on Thursdays. You'll have half an hour alone with one of our staff, so do reserve your place at least a day before."],
        ['M2', "The writing group has been meeting in people's homes for years. Now it will have a proper room, and from this month the sessions will be run by Helen Marsh, who has published six novels."],
        ['M2', "And finally, film night, on the last Friday of the month. People of all ages are welcome. We do have to pay for the right to show the films, so there's a charge of two pounds. I hope to see you soon."],
        ['N', 'That is the end of part two.'],
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two students, Ella and James, talking to their tutor about a presentation on sleep.',
      groups: [
        {
          type: 'mcq', note: ABC,
          items: [
            ['Why did Ella want to change the topic of the presentation?', ['It was too broad.', 'Another group had chosen it.', 'There was not enough research on it.'], 0],
            ['What was the main problem with their survey?', ['The questions were confusing.', 'Too few people answered it.', 'Most of the answers came from one department.'], 2],
            ['What did James find surprising about the results?', ['how late students go to bed', 'how many students sleep in the daytime', 'how few students use an alarm'], 1],
            ['The tutor advises them to begin the presentation with', ['a question for the audience.', 'a short video.', 'a definition.'], 0],
            ['What are the students worried about?', ['speaking without notes', 'finishing in time', 'using the equipment'], 1],
          ],
        },
        {
          type: 'match', title: 'Sources for the presentation', note: 'What do the speakers say about each source? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'It is out of date.'], ['B', 'It is easy to understand.'], ['C', 'It contains useful diagrams.'], ['D', 'It is difficult to obtain.'], ['E', 'It disagrees with the other sources.'], ['F', 'It is too long.'], ['G', 'It is based on a small number of people.']],
          items: [["Carter's book", 'B'], ['The Finnish study', 'G'], ['The government report', 'A'], ["Dr Osman's article", 'E'], ['The textbook chapter', 'C']],
        },
      ],
      audio: [
        ['N', 'Part three. You will hear two students, Ella and James, talking to their tutor about a presentation on sleep.'],
        ['F2', "Hello, both of you. So, you're presenting on sleep and student life. I thought you were going to talk about health in general."],
        ['F', "We were. There was plenty of research, and nobody else was doing it. But when I tried to write a plan, I realised it could go on for hours. There was just too much. So I suggested that we look only at sleep."],
        ['F2', 'Very wise. And you carried out a survey?'],
        ['M', "Yes, we sent it to students across the university. We were delighted when nearly three hundred replied."],
        ['F', "And they all seemed to understand the questions. But then we looked at who they were, and two thirds of them were studying engineering, like James's flatmates."],
        ['F2', "Ah. So you can't really say that it represents the whole university. You should mention that. What did you find?"],
        ['F', "Well, most people go to bed after midnight."],
        ['M', "That's no surprise. And nearly everybody uses an alarm. What I didn't expect was that almost half of them sleep for an hour or more in the afternoon. I thought I was the only one."],
        ['F2', "Interesting. Now, how will you start? Please don't begin with a definition. Everybody does that."],
        ['F', 'James found a funny video.'],
        ['F2', "Videos have a habit of not working on the day. Why not simply ask the audience how many hours they slept last night? They'll be interested straight away."],
        ['M', "I like that. The part I'm not sure about is the time. We only get ten minutes, and when we practised, it took us sixteen."],
        ['F', "Yes, that's our real concern. We're fine with the equipment, and we both know it well enough to speak without notes."],
        ['F2', "Then cut some of the background. Let's look at your sources. You've got Carter's book."],
        ['M', "It's written for the general public, so there's nothing complicated in it. I read it in two evenings."],
        ['F2', "Good as an introduction, then. And this study from Finland?"],
        ['F', "The method is excellent, but there were only fourteen people in it. So we have to be careful."],
        ['F2', "Quite right. And the government report?"],
        ['M', "It looked perfect until I noticed that the figures were collected before smartphones even existed."],
        ['F2', "Then find something more recent. What about Dr Osman's article?"],
        ['F', "That's the strange one. Everyone else says that sleeping longer at weekends does no good, but she claims that it helps."],
        ['F2', "Include it. It's good to show both sides. And the last one is a chapter from the biology textbook."],
        ['M', "We won't use much of the text, but there are some very clear drawings of what happens in the brain during the night. We'd like to put two of them on our slides."],
        ['F2', "As long as you say where they come from. Well, I'm looking forward to it."],
        ['N', 'That is the end of part three.'],
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about the history of measuring time.',
      groups: [{
        type: 'gap', title: 'Measuring time', note: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        lines: [
          'Early methods', '• Sundials used the movement of a [shadow]', '• They were useless at night or when there was [cloud|clouds]', '• Water clocks were affected by changes in [temperature]',
          'Mechanical clocks in Europe', '• The first large clocks were driven by falling [weights|weight]', '• They had no hands; they told the time with a [bell|bells]',
          'More accurate clocks', '• In 1656 Huygens built the first clock with a [pendulum]', "• John Harrison's sea clock helped sailors to find their [position]",
          'Standard time', '• The spread of the [railways|railway] made a single national time necessary', 'The twentieth century', '• Quartz clocks use the regular [vibration|vibrations] of a crystal', '• Atomic clocks are essential for [satellite|satellites] navigation',
        ],
      }],
      audio: [
        ['N', 'Part four. You will hear part of a lecture about the history of measuring time.'],
        ['F2', "Good morning. Most of us look at a clock dozens of times a day. Today I'd like to consider how human beings learned to measure something that can't be seen."],
        ['F2', "Among the earliest instruments was the sundial, which was used in ancient Egypt about three and a half thousand years ago. As the sun crosses the sky, an upright stick throws a shadow, and by marking where it falls, you can divide the day into parts."],
        ['F2', "It was a simple idea, with an obvious weakness. A sundial tells you nothing after dark, and nothing when the sky is covered with cloud."],
        ['F2', "One answer was the water clock. Water was allowed to drip slowly from one container into another, and the level showed how much time had passed. These could be used day and night. But water does not flow at the same speed when it is cold as when it is warm, so changes in temperature made them unreliable."],
        ['F2', "The first mechanical clocks appeared in European towns around the end of the thirteenth century. They were enormous machines, placed high in towers, and there was a good reason for that. They were driven by heavy weights, which needed room to fall."],
        ['F2', "You might not have recognised one of them as a clock. There was no face, and there were no hands. People didn't look at the time. They listened to it, because the machine simply rang a bell every hour."],
        ['F2', "These clocks could be wrong by a quarter of an hour a day. The great improvement came in sixteen fifty-six, when the Dutch scientist Christiaan Huygens built the first clock to be controlled by a pendulum. The error was suddenly reduced to less than a minute a day."],
        ['F2', "That was excellent on land, but useless on a moving ship. And this mattered, because sailors needed to know the exact time in order to calculate how far east or west they had travelled. In the eighteenth century, an English carpenter called John Harrison spent decades making a clock that would keep time at sea. Thanks to him, ships could finally work out their position."],
        ['F2', "For ordinary people, though, time was still local. Noon in one town could be ten minutes earlier than noon in the next, and nobody cared. What changed this was not science but transport. Once the railways had spread across the country, a timetable was impossible unless every station used the same time."],
        ['F2', "In the twentieth century, clocks stopped depending on moving parts. If you pass electricity through a crystal of quartz, it moves back and forth thousands of times a second. This vibration is so regular that a cheap quartz watch is more accurate than the finest clock of the eighteenth century."],
        ['F2', "Finally, since the middle of the last century, we have had atomic clocks, the best of which would lose less than a second in millions of years. That may sound like more accuracy than anybody could need. But when your phone shows you where you are, it is comparing signals from several satellites, and an error of a millionth of a second would put you hundreds of metres away. Without atomic clocks, satellite navigation could not work at all."],
        CHECK,
      ],
    },
  ],
  reading: [
    {
      ...T.coral,
      groups: [
        {
          type: 'tfng', note: TF,
          items: [
            ['Most coral polyps look for food during the day.', 'FALSE'],
            ['Jellyfish are related to corals.', 'TRUE'],
            ['Fringing reefs are closer to the shore than barrier reefs.', 'TRUE'],
            ['Fringing reefs contain more species than atolls.', 'NOT GIVEN'],
            ['Massive corals grow faster than branching corals.', 'FALSE'],
            ["Coral reefs cover about a quarter of the world's oceans.", 'FALSE'],
            ['Drugs developed from coral reef animals are cheaper than other medicines.', 'NOT GIVEN'],
          ],
        },
        {
          type: 'gap', title: 'Coral reefs', note: `Complete the notes below. ${ONE}`,
          lines: [
            'How an atoll forms', '• Coral [larvae] attach themselves to a hard surface under the water', '• A fringing reef grows around a [volcanic] island', '• The reef becomes a barrier reef, separated from the land by a [lagoon]', '• The island sinks completely, leaving a [ring] of coral',
            'Protection for the coast', '• Reefs act as a natural [barrier] against waves, storms and floods', '• They help to prevent property damage and [erosion]',
          ],
        },
      ],
    },
    {
      ...T.bees,
      groups: [
        {
          type: 'match', note: 'The passage has nine paragraphs, A–I. Which paragraph contains the following information? You may use any letter more than once.', options: letters(9),
          items: [
            ['an example of a crop that relies completely on honeybees', 'D'],
            ['reasons why cities are warmer than the countryside', 'I'],
            ['doubt about whether an imported species has benefited nature', 'C'],
            ['a correction made because places are at different heights', 'G'],
            ['a reference to how a hobby began in a family', 'A'],
          ],
        },
        {
          type: 'gap', title: 'Life of a hive', note: `Complete the summary below. ${ONE}`,
          lines: ['Worker bees look for food from dawn until [twilight], travelling up to about five kilometres from the hive. The nectar they bring back is turned into [honey], which feeds the colony in the [winter] or when food is hard to find. As this store grows, the hive becomes heavier. In Maryland most nectar comes from flowering [trees].'],
        },
        {
          type: 'mcq', note: ABCD,
          items: [
            ['For most of his career, Esaias has studied', ['forest trees in Maryland.', 'the growth of plants in the oceans.', 'the behaviour of insects.', 'the climate of cities.'], 1],
            ['Esaias wants to create a national network of beekeepers in order to', ['increase the production of honey.', 'replace satellite observations.', 'gather direct evidence of the effects of climate change.', 'protect farms from invasive species.'], 2],
            ['When Esaias put his records on a graph, he noticed that', ['nectar was arriving earlier and earlier.', 'the hives were losing weight every year.', 'there was no difference between the years.', 'his children had made mistakes.'], 0],
            ['The records kept by Stan Shetler were based on', ['the weight of hives.', 'satellite pictures.', 'visits to forests.', 'information from people living in the city.'], 3],
          ],
        },
      ],
    },
    {
      ...T.ice,
      groups: [
        {
          type: 'match', title: 'List of headings', note: 'The passage has seven paragraphs, A–G. Choose the correct heading for each paragraph from the list below.',
          options: [['i', 'Air and particles trapped in the ice'], ['ii', 'Putting together evidence from many places'], ['iii', 'How yearly layers are formed'], ['iv', 'The dangers of working on the ice'], ['v', 'Drilling into the distant past'], ['vi', 'What dust and volcanic ash can reveal'], ['vii', 'Confirming results by measuring the ice itself'], ['viii', 'What the thickness and chemistry of a layer show'], ['ix', 'Why the ice sheets are growing']],
          items: [['Paragraph A', 'iii'], ['Paragraph B', 'v'], ['Paragraph C', 'viii'], ['Paragraph D', 'vii'], ['Paragraph E', 'i'], ['Paragraph F', 'vi'], ['Paragraph G', 'ii']],
        },
        {
          type: 'tfng', note: TF,
          items: [
            ['Summer snow and winter snow have the same texture.', 'FALSE'],
            ['The oldest ice records mentioned in the passage come from Greenland.', 'FALSE'],
            ['Snow that falls in colder conditions contains more light oxygen.', 'TRUE'],
            ['Cores from the Andes are longer than cores from the Himalayas.', 'NOT GIVEN'],
          ],
        },
        {
          type: 'gap', title: 'Reading the ice', note: `Complete the notes below. ${ONE}`,
          lines: ['• Alley compares the ice sheet to a frozen [roast] in an oven', '• Methane levels show how much of the Earth was covered by [wetlands]', '• Particles of [sulfates|sulphates|sulfate|sulphate] from volcanoes are found in the cores'],
        },
      ],
    },
  ],
  writing: [
    {
      title: 'Task 1', minutes: 20, minWords: 150,
      prompt: 'The chart below shows the percentage of the population living in urban areas in four countries in 1980, 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { title: 'Urban population (% of total population)', max: 100, years: ['1980', '2000', '2020'], rows: [['Japan', [76, 79, 92]], ['Brazil', [67, 81, 87]], ['Uzbekistan', [41, 48, 51]], ['Egypt', [44, 43, 43]]], source: { name: 'World Bank, SP.URB.TOTL.IN.ZS (CC BY 4.0)', url: 'https://data.worldbank.org/indicator/SP.URB.TOTL.IN.ZS' } },
    },
    { title: 'Task 2', minutes: 40, minWords: 250, prompt: 'Write about the following topic:\n\nIn many parts of the world, people are leaving the countryside to live in cities.\n\nWhat problems does this cause for rural areas, and what can be done to solve them?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  speaking: [
    { title: 'Part 1 — Introduction and interview', seconds: 270, prep: 0, prompt: 'Answer each question in two or three sentences.', questions: ['Do you work or are you a student?', 'What do you find most interesting about it?', 'How often do you cook at home?', 'What food is popular in your country?', 'Do you like being near water? Why?', 'Did you learn to swim as a child?'] },
    { title: 'Part 2 — Long turn', seconds: 120, prep: 60, cue: true, prompt: 'Describe a time when you helped someone.', questions: ['who you helped', 'what the problem was', 'how you helped them', 'and explain how you felt afterwards.'] },
    { title: 'Part 3 — Discussion', seconds: 300, prep: 0, prompt: 'Give longer answers with reasons and examples.', questions: ['Are people in cities less willing to help each other than people in villages?', 'Should schools teach children to help others? How?', 'Why do some people work for charities without being paid?', 'Will people need more or less help from others in the future?'] },
  ],
};

export const full3 = {
  id: 'academic-3', title: 'IELTS Academic Mock 3', kind: 'full', desc, minutes,
  listening: [
    {
      title: 'Part 1', intro: 'You will hear a woman reporting a lost bag at a railway station.',
      groups: [{
        type: 'gap', title: 'Lost property report', note: `Complete the form below. ${FORM}`,
        lines: [
          'Name: Anna [Fletcher]', 'Train taken from: [Bristol]', 'Arrival time: [4.40|4.40pm|4.40 pm|16.40] pm', 'Seat number: [36|thirty-six]',
          'Colour of bag: dark [green]', 'Material: [leather]', 'Contents: a laptop, some keys and an [umbrella]',
          'Name on the label: her [brother|brothers]', "Phone number: 07700 [900257]", 'Fee for collection: £[7|seven]',
        ],
      }],
      audio: [
        ['N', 'Part one. You will hear a woman reporting a lost bag at a railway station.'],
        ['M', 'Lost property office. How can I help?'],
        ['F', "Hello. I think I left my bag on a train this afternoon."],
        ['M', "I'm sorry to hear that. Let me fill in a report. What's your name?"],
        ['F', "Anna Fletcher. That's F, L, E, T, C, H, E, R."],
        ['M', 'And which train were you on?'],
        ['F', "The one that goes to London. It starts in Cardiff, but I got on at Bristol."],
        ['M', 'Bristol. And what time did you arrive here?'],
        ['F', "It should have been twenty past four, but we were late. It was four forty when we got in."],
        ['M', 'Do you remember where you were sitting?'],
        ['F', "I'd reserved seat thirty-two, but there was a family there, so I moved to thirty-six. The bag was on the shelf above me."],
        ['M', "Thank you. That helps. Can you describe the bag? Is it black? Most of them are."],
        ['F', "It looks black, but if you see it in the light, it's actually dark green."],
        ['M', 'Dark green. And is it made of cloth?'],
        ['F', "No, it's leather. It was rather expensive, I'm afraid."],
        ['M', 'I see. And what was in it?'],
        ['F', "My laptop, which is the most important thing. And my keys. My purse was in my pocket, luckily. Oh, and an umbrella."],
        ['M', 'Is there a label on it with your name?'],
        ['F', "There's a label, but it doesn't have my name on it. The bag was a present from my brother, and it still has his name. It says David Fletcher."],
        ['M', "I'll make a note of that. And a number we can call you on?"],
        ['F', "It's oh, double seven, double oh. Then nine, double oh, two, five, seven."],
        ['M', "Nine, double oh, two, five, seven. Good. If we find it, we'll call you tomorrow morning."],
        ['F', 'Do I have to pay anything?'],
        ['M', "Yes, there's a charge when you collect it. It's five pounds for small items, and seven for a bag. If we post it to you, it's fifteen."],
        ['F', "I'll come and get it myself, so seven pounds. Thank you for your help."],
        ['N', 'That is the end of part one.'],
      ],
    },
    {
      title: 'Part 2', intro: 'You will hear a guide giving information to a group starting a walking holiday.',
      groups: [
        {
          type: 'mcq', note: ABC,
          items: [
            ['Why has the route for the first day been changed?', ['because of bad weather', 'because a path is being repaired', 'because the group is too large'], 1],
            ['How far will the group walk on the first day?', ['9 kilometres', '12 kilometres', '15 kilometres'], 0],
            ['What will happen to the suitcases?', ['Walkers must carry them.', 'They will stay at the first hotel.', 'A van will take them.'], 2],
            ['The guide says that everyone must have', ['a map.', 'a whistle.', 'a stick.'], 1],
            ['Where will the group have lunch today?', ['by a lake', 'in a village café', 'at a farm'], 2],
          ],
        },
        {
          type: 'match', title: 'Places on the route', note: 'What is special about each place? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'It appeared in a film.'], ['B', 'It is a good place to swim.'], ['C', 'It has a famous market.'], ['D', 'It is difficult to climb.'], ['E', 'It has unusual plants.'], ['F', 'It was the home of a writer.'], ['G', 'It is a good place to buy gifts.']],
          items: [['Raven Hill', 'D'], ['Stone Bridge', 'A'], ['Ashby', 'G'], ['Fern Valley', 'E'], ['Low House', 'F']],
        },
      ],
      audio: [
        ['N', 'Part two. You will hear a guide giving information to a group starting a walking holiday.'],
        ['F', "Good morning, everybody, and welcome. I'm Rachel, and I'll be walking with you for the next five days. Before we leave the hotel, I've got a few things to tell you."],
        ['F', "First, there's a small change to today's route. As you can see, the weather's perfect, so it isn't that. It's just that part of the river path is being repaired, and it's closed until next month. So we'll go through the woods instead."],
        ['F', "The new route is a little shorter. Your programme says twelve kilometres, but in fact we'll do nine. Don't worry if you wanted more. Tomorrow we'll walk fifteen."],
        ['F', "Now, your suitcases. We'll be sleeping in a different hotel each night, but you won't have to carry anything heavy. Please leave your cases by the front door, and a van will take them on to the next place. All you need is a small bag with water and a raincoat."],
        ['F', "I've got the map, so you don't need one, and it's up to you whether you use a walking stick. But I do insist that each of you carries one of these whistles. If you get lost, blow it six times, and stay where you are."],
        ['F', "We'll stop for lunch at about one. On other days we'll eat beside the lake or in a café, but today a farmer and her husband have invited us in, and they'll be giving us their own bread and cheese."],
        ['F', "Let me tell you about a few places you'll see this week. On Tuesday we go up Raven Hill. It isn't very high, but it's steep, and there are loose rocks near the top, so it's hard work. If you'd rather rest that day, just tell me."],
        ['F', "On Wednesday we cross the Stone Bridge. You may feel that you've seen it before, and you probably have. It was used in a well-known film about twenty years ago, and people still come to take photographs."],
        ['F', "After that we reach Ashby. It used to have a famous market, but that closed long ago. These days it's full of small shops selling pottery and wool, all made locally. So if you want to take something home for your family, that's the place."],
        ['F', "On Thursday we'll be in Fern Valley. The sun hardly reaches the bottom, and it's always damp, so you'll find flowers and mosses there that don't grow anywhere else in the region. Please don't pick them."],
        ['F', "And on the last day, we pass Low House. It isn't open to visitors, but you can see it from the road. The novelist Edward Crane lived there for thirty years, and wrote all his best books at the window on the left. Right, shall we go?"],
        ['N', 'That is the end of part two.'],
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two students, Priya and Ben, discussing their work placements.',
      groups: [
        {
          type: 'mcq', note: ABC,
          items: [
            ['Why did Priya choose to work at a museum?', ['She hopes to have a career there.', 'It was close to her home.', 'She wanted to try something new.'], 2],
            ['What did Ben find hardest at the newspaper?', ['starting early', 'writing quickly', 'interviewing strangers'], 1],
            ['What do both students say about their managers?', ['They were often absent.', 'They gave clear instructions.', 'They listened to new ideas.'], 2],
            ['What does Priya regret?', ['not keeping a diary', 'not asking more questions', 'not staying longer'], 0],
            ['What will they do before their next meeting?', ['write their reports', 'contact their managers', 'read some examples'], 2],
          ],
        },
        {
          type: 'match', title: 'Sections of the report', note: 'What do the students decide about each section? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'write it last'], ['B', 'keep it very short'], ['C', 'include photographs'], ['D', 'ask the tutor about it'], ['E', 'use a table'], ['F', 'leave it out'], ['G', 'write it together']],
          items: [['Summary', 'A'], ['Description of the company', 'B'], ['Weekly activities', 'E'], ['Skills learned', 'D'], ['Advice for future students', 'G']],
        },
      ],
      audio: [
        ['N', 'Part three. You will hear two students, Priya and Ben, discussing their work placements.'],
        ['M', "Hi, Priya. So how was the museum? I was surprised when you chose it. You're studying business."],
        ['F', "That's exactly why. I know I'll probably end up in a bank, so I wanted to see something completely different first. It certainly wasn't because it was near. It took me an hour to get there. How about the newspaper?"],
        ['M', "I loved it. I had to be there at seven, but I soon got used to that. And I quite enjoy talking to people I don't know."],
        ['F', 'So was there anything you found difficult?'],
        ['M', "The writing. At university we have weeks for an essay. There, I'd get the facts at three o'clock, and they wanted the finished article by four. I never really felt comfortable with that."],
        ['F', "I can imagine. Was your manager helpful?"],
        ['M', "She was very busy, and to be honest, I often wasn't sure what she wanted me to do. But if I suggested a story, she always took it seriously."],
        ['F', "Mine was the same. I had an idea for a children's tour, and he let me try it the following week. I hadn't expected that."],
        ['M', "So would you do anything differently?"],
        ['F', "I asked hundreds of questions, so that's not it. And six weeks was long enough. But I wish I'd written something down every evening. Now I have to do the report, and I can't remember half of what happened."],
        ['M', "I made a few notes, but not many. Shall we plan it now? Two thousand words. It starts with a summary."],
        ['F', "It does, but we can't summarise something that doesn't exist yet. Let's do everything else first and come back to that."],
        ['M', "Agreed. Then there's the description of the company."],
        ['F', "The tutor said that people always write pages about that. She only wants a few lines."],
        ['M', "Good. A paragraph at most, then. After that, the weekly activities. That could be boring to read."],
        ['F', "What if we show it in columns? The week, the task, and the result. It would be much clearer."],
        ['M', "A table. Yes, I like that. Next, the skills we learned. Do they mean things like using software, or things like working in a team?"],
        ['F', "I've no idea. It doesn't say. I'll send her an email and find out."],
        ['M', "OK. And the last section is advice for future students. We could leave that out."],
        ['F', "No, it carries ten per cent of the marks. But we're allowed to share that part. Why don't we sit down and do it as a pair?"],
        ['M', "Great. So, should we begin writing now?"],
        ['F', "I'd rather see what a good one looks like first. There are some reports from last year in the library. Let's each read two or three of them, and meet again on Friday."],
        ['M', "Fine. We don't need anything more from our managers, do we?"],
        ['F', "No, they've already signed the forms. See you on Friday."],
        ['N', 'That is the end of part three.'],
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about ocean tides.',
      groups: [{
        type: 'gap', title: 'Tides', note: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        lines: [
          'What tides are', '• Very long waves that move across the [oceans|ocean]', '• The highest part of the wave is called high [tide]',
          'Causes', '• The main cause is the pull of the [moon]', '• The sun has less effect because of its greater [distance]', '• The strongest tides happen when the sun, moon and Earth form a [line]',
          'Differences between places', '• The shape of the [coast|coastline] can make tides much higher', '• Strong [winds|wind] can also change the level of the water',
          'Why tides matter', '• Ships need to know the [depth] of water in a harbour', '• People who are [fishing] can catch more at certain times', '• Tides can be used to produce [electricity]',
        ],
      }],
      audio: [
        ['N', 'Part four. You will hear part of a lecture about ocean tides.'],
        ['M', "In today's lecture I'm going to talk about tides. They are among the most reliable events in nature. We can say with confidence what the sea will do on a particular beach, on a particular afternoon, many years from now."],
        ['M', "Let's begin with what a tide actually is. When we stand on the shore, it looks as if the water is simply going up and down. In fact, a tide is a kind of wave, but an extremely long one, which travels across the oceans and is only noticed when it arrives at the land."],
        ['M', "Like any wave, it has a top and a bottom. When the top of the wave reaches the shore, we call it high tide. When the lowest part arrives, about six hours later in most places, we have low water."],
        ['M', "What causes it? Many ancient peoples noticed that the sea seemed to follow the moon, and they were right. It is the moon's gravity, pulling on the water, that is mainly responsible."],
        ['M', "The sun plays a part as well. You might expect it to be the stronger of the two, because it is so much larger. But size isn't everything. Because of its enormous distance from us, the sun has a little less than half the effect of the moon."],
        ['M', "Twice a month, at the time of the new moon and the full moon, the sun, the moon and the Earth are arranged in a line. The two forces then work together, and we get the highest high tides and the lowest low ones."],
        ['M', "If that were the whole story, tides would be much the same everywhere. But they aren't. In parts of the Mediterranean you would hardly notice them, while in the Bay of Fundy, in Canada, the water can rise by as much as sixteen metres. The reason is the shape of the coast. When the wave is pushed into a bay that gets narrower and narrower, the water has nowhere to go but up."],
        ['M', "The weather has an influence too. Strong winds blowing towards the land can pile up the water, so that it rises well above the level that was predicted. When that happens at high tide, there may be serious floods."],
        ['M', "Now, why do we study all this? The oldest reason is shipping. Modern cargo ships are so large that they can enter some harbours for only a few hours a day, and the captain must know the exact depth of the water beneath the ship."],
        ['M', "It matters to people with much smaller boats as well. Many sea creatures feed when the water is moving, so anyone who goes fishing soon learns to look at the tide tables. The catch may be far better at one hour than at another."],
        ['M', "And lastly, there is a reason that belongs to our own time. As the tide flows in and out, it can turn machines under the water and generate electricity. The equipment is expensive, and it has to survive in salt water. But unlike the wind, the tide never fails to arrive. We always know exactly how much power we shall have, and when."],
        CHECK,
      ],
    },
  ],
  reading: [
    {
      ...T.light,
      groups: [
        {
          type: 'tfng', note: TF,
          items: [
            ['Before the Lighthouse Service was founded, individual states controlled the lighthouses.', 'TRUE'],
            ['The daily schedule for operating the light was the same at every station.', 'FALSE'],
            ['Keepers earned more money in places with severe weather.', 'NOT GIVEN'],
            ['Keepers had to live apart from their families.', 'FALSE'],
            ['Some women kept the position of keeper for the rest of their lives.', 'TRUE'],
            ['The Pea Island station rescued more people than any other station.', 'NOT GIVEN'],
            ['There is still a keeper at the Boston Light.', 'TRUE'],
          ],
        },
        {
          type: 'gap', title: "Lighthouse keepers in the United States", note: 'Complete the notes below. Choose ONE WORD AND/OR A NUMBER from the passage for each answer.',
          lines: [
            '• 1896: keepers became employees of the [civil] service', '• [1939]: the Coast Guard became responsible for lighthouses', '• As well as routine work, keepers had to respond to [emergencies]', '• During severe [storms], the light was kept on 24 hours a day', '• Keepers had to wear an official [uniform]', '• In the end, [automation] made most keepers unnecessary',
          ],
        },
      ],
    },
    {
      ...T.heat,
      groups: [
        {
          type: 'match', note: 'The passage has nine paragraphs, A–I. Which paragraph contains the following information? You may use any letter more than once.', options: letters(9),
          items: [
            ['a simple test that readers can do for themselves', 'B'],
            ['reasons why people in developing countries move to cities', 'A'],
            ['the proportion of the city where trees could be planted', 'E'],
            ['a disadvantage of light roofs in cold weather', 'G'],
            ['the possible effect of small temperature changes on the power supply', 'D'],
          ],
        },
        {
          type: 'gap', title: 'Why cities are hot', note: `Complete the summary below. ${ONE}`,
          lines: ['To make room for buildings and roads, cities remove [vegetation], which would normally cool the area by evaporating [water]. Many roofs in New York are covered with [tar] and become extremely hot in summer. A white coating absorbs less energy, but white roofs soon become [dirty] and then reflect less light.'],
        },
        {
          type: 'mcq', note: ABCD,
          items: [
            ["What was the aim of the team's work in 2002?", ['to measure how many people suffer in heat waves', 'to find the best ways of cooling New York', 'to compare New York with other cities', 'to predict when the next heat wave would come'], 1],
            ["Rooftops make up about what proportion of the city's impervious surfaces?", ['14 percent', '17 percent', '64 percent', '90 percent'], 0],
            ['According to Gaffin, one problem with white roofs is that they', ['are difficult to install.', 'cost more than dark roofs.', 'may send heat towards nearby buildings.', 'need a great deal of water.'], 2],
            ['Why does Gaffin prefer roofs covered with plants?', ['They are the cheapest option.', 'They need no care.', 'They can be used for growing food.', 'They help with both heat and rainwater.'], 3],
          ],
        },
      ],
    },
    {
      ...T.amazon,
      groups: [
        {
          type: 'tfng', note: TF,
          items: [
            ['The Amazon had a fire season long before people settled there in large numbers.', 'FALSE'],
            ['Smoke above the forest reduces the amount of rain.', 'TRUE'],
            ['Large parts of the Amazon have several dry months every year.', 'TRUE'],
            ['Rainforest trees are well protected against fire.', 'FALSE'],
            ['Fertilizer costs more in Brazil than in neighbouring countries.', 'NOT GIVEN'],
          ],
        },
        {
          type: 'mcq', note: ABCD,
          items: [
            ['How do trees in the east and southeast of the Amazon survive the dry season?', ['They lose their leaves.', 'They store rain in their trunks.', 'They take water from deep in the soil.', 'They stop growing for five months.'], 2],
            ['Farmers burn the forest mainly in order to', ['make the soil more fertile.', 'drive away animals.', 'sell the wood.', 'prevent larger fires.'], 0],
            ['How do the first fires in the Amazon differ from fires in the western United States?', ['They are started by lightning.', 'They burn everything in their path.', 'They are easier to put out.', 'They make later fires more likely.'], 3],
            ['What do the figures from the 1997–98 El Niño show?', ['Fires were less common than expected.', 'Areas that had burned before were more likely to burn again.', 'Unburned forest suffered the most.', 'Most fires were started on purpose.'], 1],
          ],
        },
        {
          type: 'match', note: 'Complete each sentence with the correct ending, A–G.',
          options: [['A', 'let sunlight reach the forest floor.'], ['B', 'can be seen only from space.'], ['C', 'is usually accompanied by rain.'], ['D', 'is held in its living things.'], ['E', 'has improved in recent years.'], ['F', 'may be used for cattle.'], ['G', 'think mainly about the near future.']],
          items: [['Openings in the canopy', 'A'], ['Lightning in the region', 'C'], ['The richness of the Amazon', 'D'], ['Land that is no longer good for farming', 'F'], ['According to Nepstad, people who own land', 'G']],
        },
      ],
    },
  ],
  writing: [
    {
      title: 'Task 1', minutes: 20, minWords: 150,
      prompt: 'The chart below shows the percentage of people using the internet in four countries in 2000, 2010 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { title: 'Individuals using the internet (% of population)', max: 100, years: ['2000', '2010', '2020'], rows: [['Poland', [7.3, 62.3, 83.2]], ['Mexico', [5.1, 31.1, 71.5]], ['India', [0.5, 7.5, 43.4]], ['Kenya', [0.3, 7.2, 24.7]]], source: { name: 'World Bank / ITU, IT.NET.USER.ZS (CC BY 4.0)', url: 'https://data.worldbank.org/indicator/IT.NET.USER.ZS' } },
    },
    { title: 'Task 2', minutes: 40, minWords: 250, prompt: 'Write about the following topic:\n\nSome people believe that protecting the environment is the responsibility of governments. Others think that individuals should do more.\n\nDiscuss both these views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.' },
  ],
  speaking: [
    { title: 'Part 1 — Introduction and interview', seconds: 270, prep: 0, prompt: 'Answer each question in two or three sentences.', questions: ['Do you live in a house or a flat?', 'Which room do you like most?', 'How do you usually travel to work or school?', 'What do you do while you are travelling?', 'Do you often take photographs?', 'Do you prefer photographs of people or of places?'] },
    { title: 'Part 2 — Long turn', seconds: 120, prep: 60, cue: true, prompt: 'Describe a place in nature that you enjoyed visiting.', questions: ['where it was', 'when you went there', 'what you did there', 'and explain why you enjoyed it.'] },
    { title: 'Part 3 — Discussion', seconds: 300, prep: 0, prompt: 'Give longer answers with reasons and examples.', questions: ['Why do people who live in cities like to visit the countryside?', 'How can tourism damage natural places?', 'Should visitors pay to enter national parks?', 'Do you think children today spend enough time outdoors?'] },
  ],
};
