// IELTS Academic formatidagi mock testlar. Matn, savol va audio ssenariylar platforma uchun original yozilgan
// (Cambridge yoki rasmiy IELTS testlaridan ko'chirilmagan). Format: ielts.org dagi ochiq tavsif bo'yicha.
//
// Guruh turlari:
//  gap   — lines: "matn [javob|muqobil] matn"
//  tfng / ynng — items: [gap, 'TRUE' | 'FALSE' | 'NOT GIVEN' ...]
//  mcq   — items: [savol, [variantlar], to'g'ri indeks]
//  match — options: [[harf, matn]], items: [savol, harf]
// Audio satri: [ovoz, matn]; ovozlar: N (diktor), F, M, F2, M2

import { full2, full3 } from './mock-extra.js';
import { full4, full5 } from './mock-4-5.js';
import { full6, full7 } from './mock-6-7.js';
import { full8, full9 } from './mock-8-9.js';

const full = {
  id: 'academic-1',
  title: 'IELTS Academic Mock 1',
  kind: 'full',
  desc: "To'liq test: 40 ta Listening, 40 ta Reading, 2 ta Writing va 3 qismli Speaking",
  minutes: { listening: 32, reading: 60, writing: 60, speaking: 15 },
  listening: [
    {
      title: 'Part 1', intro: 'You will hear a woman phoning an arts centre to book a course.',
      groups: [{
        type: 'gap', title: 'Harbour Lane Arts Centre — Course booking',
        note: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
        lines: [
          "Course: Beginners' [photography]",
          'Day: [Thursday|Thursdays] evenings',
          'Start time: [6.45|6.45pm|6.45 pm|18.45] pm',
          'Length of course: [8|eight] weeks',
          'Maximum number in group: [12|twelve]',
          'Cost for members: £[95|ninety-five]',
          "Customer's surname: [Hartley]",
          'Phone number: 07700 [900618]',
          'Bring to first class: a [notebook]',
          'Free parking: behind the [library]',
        ],
      }],
      audio: [
        ['N', 'Part one. You will hear a woman phoning an arts centre to book a course.'],
        ['M', 'Good morning, Harbour Lane Arts Centre. How can I help you?'],
        ['F', "Oh, hello. I'm interested in one of your evening courses. A friend of mine did the painting course last year and she loved it."],
        ['M', "I'm glad to hear it. We do have painting again this term, but I'm afraid it's already full."],
        ['F', "That's all right. Actually, it was the photography course I wanted to ask about. The one for beginners."],
        ['M', 'Ah yes, there are still a few places left on that one.'],
        ['F', "Great. Which evening is it? I work late on Tuesdays, so I hope it's not then."],
        ['M', "It used to be on Tuesdays, but the teacher asked us to change it, so it's now on Thursdays."],
        ['F', 'Perfect. And what time does it begin? Is it seven o\'clock?'],
        ['M', 'A little earlier than that. The doors open at half past six, and the class itself starts at six forty-five.'],
        ['F', "I can manage that. How long does the course last? The website said ten weeks."],
        ['M', "That was last term's course. This one runs for eight weeks, because of the holiday."],
        ['F', 'I see. And are the classes very big?'],
        ['M', "No, we keep them small, so that everybody gets some help. There were fifteen people last time and it felt crowded, so now we never take more than twelve."],
        ['F', 'Good. And how much is it?'],
        ['M', "It's a hundred and twenty pounds normally, but if you're a member of the centre, it's ninety-five."],
        ['F', "I joined last month, so I'll pay the member's price, then."],
        ['M', 'Lovely. Let me take your details. What name is it, please?'],
        ['F', "It's Susan Hartley. That's H, A, R, T, L, E, Y."],
        ['M', 'Thank you. And a phone number?'],
        ['F', "It's oh, double seven, double oh. Then nine, oh, oh, six, one, eight."],
        ['M', 'Nine, double oh, six, one, eight. Got it.'],
        ['F', 'Do I need to buy a camera before I start?'],
        ['M', "No, we lend you a camera for the whole course. But do bring a notebook to the first class, because there's quite a lot of information to write down."],
        ['F', "I'll remember that. One last thing. Can I park at the centre?"],
        ['M', "Our own car park is for staff only, unfortunately, and the one by the station is expensive. But you can park free in the evenings behind the library. It's two minutes' walk away."],
        ['F', "That's very helpful. Thank you so much."],
        ['N', 'That is the end of part one.'],
      ],
    },
    {
      title: 'Part 2', intro: 'You will hear a guide talking to visitors at a nature reserve.',
      groups: [
        {
          type: 'mcq', note: 'Choose the correct letter, A, B or C.',
          items: [
            ['Before it became a nature reserve, the land at Marlow was used as', ['a farm.', 'a gravel quarry.', 'an airfield.'], 1],
            ['Why was the reserve closed last spring?', ['The paths were flooded.', 'A bridge was being repaired.', 'Rare birds were nesting.'], 0],
            ['What is new at the reserve this year?', ['a shop', 'a children\'s trail', 'an electric bus'], 2],
            ['Visitors are asked not to', ['bring dogs.', 'feed the birds.', 'take photographs.'], 1],
            ['The evening walk is recommended for people who want to see', ['bats.', 'owls.', 'deer.'], 0],
          ],
        },
        {
          type: 'match', title: 'Places in the reserve', note: 'What does the guide say about each place? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'It has the best view.'], ['B', 'It is the quietest place.'], ['C', 'It needs a ticket.'], ['D', 'It is the oldest part.'], ['E', 'It is closed at weekends.'], ['F', 'It was built by volunteers.'], ['G', 'It is suitable for wheelchairs.']],
          items: [['Heron Tower', 'A'], ['Reed Path', 'G'], ['Mill House', 'D'], ['Willow Hide', 'F'], ['South Lake', 'B']],
        },
      ],
      audio: [
        ['N', 'Part two. You will hear a guide talking to visitors at a nature reserve.'],
        ['F2', "Good morning everyone, and welcome to Marlow Wetlands. My name's Karen, and I'll tell you a little about the reserve before you set off."],
        ['F2', "People often imagine that this landscape has been here for thousands of years. In fact, most of what you can see is only about forty years old. There were farms on the hills over there, and an airfield a few miles away, but this land was a quarry. Gravel was dug out here for building roads, and when the work stopped, the holes slowly filled with water."],
        ['F2', "Some of you may have tried to visit last spring and found the gates locked. I'm sorry about that. It wasn't because of the birds, although we do sometimes close one or two paths when they are nesting. It was the rain. The river rose so high that every path was under water for nearly a month. Luckily, the bridges weren't damaged."],
        ['F2', "Now, what's new? The children's trail opened two years ago and it's still very popular. We're hoping to have a shop one day, when we've raised the money. But this year, for the first time, there's a small electric bus, which goes round the whole reserve every half an hour."],
        ['F2', "We don't have many rules. Dogs are welcome if they're on a lead, and please take as many photographs as you like. But we do ask you not to feed the birds. I know it's tempting, but bread makes them ill."],
        ['F2', "If you're free this evening, there's a guided walk at eight o'clock. We might hear an owl, and people do occasionally see deer, but the real reason to come is the bats. There are hundreds of them over the water at sunset."],
        ['F2', "Let me tell you about some of the places on your map. Heron Tower is right in the centre. There are sixty-two steps, I'm afraid, but it's worth the climb, because nowhere else can you see so far. On a clear day you can even see the coast."],
        ['F2', "If you'd prefer something easier, take the Reed Path. It's completely flat, with a wide, smooth surface, so it's ideal if you're using a wheelchair or pushing a small child."],
        ['F2', "Next, Mill House. The mill was standing here three hundred years ago, long before the quarry, so it's older than anything else on the site. It's free to go in, by the way."],
        ['F2', "Then there's Willow Hide, the wooden building where you can sit and watch the birds. We're very proud of it, because we didn't pay a company to put it up. Local people gave up their weekends and did all the work themselves."],
        ['F2', "Finally, South Lake. It's a twenty-minute walk, and most visitors never get that far. So if you'd like to escape from the crowds and have some peace, that's where I'd go. Enjoy your day."],
        ['N', 'That is the end of part two.'],
      ],
    },
    {
      title: 'Part 3', intro: 'You will hear two students, Maya and Tom, discussing a project with their tutor.',
      groups: [
        {
          type: 'mcq', note: 'Choose the correct letter, A, B or C.',
          items: [
            ['Why did Maya and Tom choose to study food waste?', ['Their tutor suggested it.', 'They had seen the problem at work.', 'It was in the news.'], 1],
            ['What surprised Tom about the results?', ['how much bread was thrown away', 'how little was wasted by staff', 'how much waste there was before cooking'], 2],
            ['What problem did they have when weighing the waste?', ['The equipment was not accurate.', 'Bins had been emptied too early.', 'Kitchen staff refused to help.'], 1],
            ['What does the tutor say about their introduction?', ['It is too long.', 'It lacks sources.', 'It is unclear.'], 0],
            ['What will the students do next?', ['interview the manager', 'redraw their charts', 'visit another canteen'], 1],
          ],
        },
        {
          type: 'match', title: 'Ideas for reducing waste', note: 'What do the speakers decide about each idea? Choose FIVE answers from the box and write the correct letter, A–G.',
          options: [['A', 'too expensive'], ['B', 'already being done'], ['C', 'likely to work quickly'], ['D', 'unpopular with students'], ['E', 'against health rules'], ['F', 'needs more research'], ['G', 'only useful in summer']],
          items: [['Smaller plates', 'C'], ['Giving away leftovers', 'E'], ['Ordering meals in advance', 'D'], ['Composting', 'B'], ['An app with live information', 'A']],
        },
      ],
      audio: [
        ['N', 'Part three. You will hear two students, Maya and Tom, discussing a project with their tutor.'],
        ['M2', "Come in, both of you. So, your project's on food waste in the university canteen. Remind me why you picked that. Was it all those newspaper articles?"],
        ['F', "Not really, although there have been a lot. We both have part-time jobs in the canteen, and every night we were carrying out bags and bags of food."],
        ['M', "Yes. You suggested looking at transport, if you remember, but we kept coming back to this."],
        ['M2', 'Well, it was a good decision. Were the results what you expected?'],
        ['F', "Mostly. We knew a lot of bread would be thrown away, and it was."],
        ['M', "What I didn't expect was that nearly half of the waste happens before anything is cooked. Vegetables that go bad in the store room, things like that. I'd always blamed the customers."],
        ['M2', 'Interesting. Now, there are some days missing from your data. Did the scales break?'],
        ['F', "No, the scales were fine, and the kitchen staff were really kind to us. The trouble was the cleaners. Twice they came earlier than usual, and when we arrived to weigh everything, the bins were empty."],
        ['M2', "That happens. Just explain it honestly in your report. Now, I've read your introduction. It's clear, and you've used plenty of good sources. But it's four pages, and the whole report should only be fifteen."],
        ['M', "So we should cut it down. Yes, I thought you might say that."],
        ['M2', "What's your next step? I believe you wanted to interview the canteen manager."],
        ['F', "We did that on Monday, in fact. And we'd love to visit another canteen, but there isn't time. I think the charts need work first. The colours are confusing and one of the labels is wrong."],
        ['M', "Agreed. We'll do those again this week, then."],
        ['M2', "Good. Let's talk about your recommendations. You've got five ideas here. Smaller plates?"],
        ['F', "Other universities have tried it, and waste fell within a couple of weeks. It's the one with the fastest results."],
        ['M2', 'Then put it first. And giving leftovers to students at the end of the day?'],
        ['M', "We loved that idea, but the manager explained that once hot food has been on display for two hours, the law doesn't allow it to be given to anyone."],
        ['M2', "I see. That one has to go, then. What about ordering meals in advance?"],
        ['F', "It would help the kitchen a lot. But when we asked students, almost everyone hated it. They want to decide when they get there."],
        ['M2', 'And composting?'],
        ['M', "It turns out we don't need to recommend that. The gardeners have been collecting vegetable waste for compost since last year. Nobody had told us."],
        ['M2', "And the last one is an app, showing what's available in the canteen at each moment."],
        ['F', "Everyone thought it was brilliant until we found out what it would cost. It's far more than the canteen's budget for the whole year."],
        ['M2', "Then mention it, but say why it isn't realistic. Well done, both of you."],
        ['N', 'That is the end of part three.'],
      ],
    },
    {
      title: 'Part 4', intro: 'You will hear part of a lecture about the history of lighthouses.',
      groups: [{
        type: 'gap', title: 'The history of lighthouses',
        note: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        lines: [
          'Early lights',
          '• Fires were lit on hills to guide sailors to a [harbour|harbor]',
          '• The lighthouse at Alexandria was built mainly of [stone]',
          'Problems with early fuels',
          '• Burning [wood] used up local forests',
          '• Coal fires produced a lot of [smoke], which hid the light',
          'Building on rocks at sea',
          '• The first Eddystone lighthouse was destroyed by a [storm]',
          "• Smeaton's design copied the shape of a [tree]",
          'The Fresnel lens (1820s)',
          '• Used many separate pieces of [glass]',
          '• Was much lighter in [weight] than a normal lens of the same power',
          'Modern times',
          '• Lighthouse keepers often suffered from [loneliness]',
          '• Many old lighthouses are now used as [hotels|hotel]',
        ],
      }],
      audio: [
        ['N', 'Part four. You will hear part of a lecture about the history of lighthouses.'],
        ['M2', "Today I'd like to look at a building we all recognise but rarely think about: the lighthouse."],
        ['M2', "Long before there were any towers, people who lived on the coast lit fires on the tops of hills. The purpose of these fires was not, as we might suppose, to warn ships away from danger. It was to show sailors the way in to a harbour."],
        ['M2', "The most famous lighthouse of the ancient world stood at Alexandria, in Egypt. It was completed in the third century B C, and it was one of the tallest structures of its time. It was constructed mainly from blocks of stone, and it survived for many centuries before earthquakes finally brought it down."],
        ['M2', "For a very long time, the real difficulty was not the tower but the fuel. Early lights burned wood, and they burned enormous quantities of it. A single light could use hundreds of tonnes in a year, and in some places the forests nearby disappeared completely."],
        ['M2', "Coal lasted longer, and it was widely used from the seventeenth century. But it had a serious disadvantage. In damp weather, coal fires gave off thick clouds of smoke, so that the light was hidden on exactly those nights when it was needed most."],
        ['M2', "The next great challenge was to build on rocks out at sea. The Eddystone rocks, off the south-west coast of England, had sunk a great many ships. The first lighthouse there was finished in sixteen ninety-eight. Only five years later it was swept away, together with the man who designed it, in one terrible storm."],
        ['M2', "Two more towers followed, and it was the engineer John Smeaton, in the seventeen fifties, who found the answer. He wondered why an oak is so rarely blown over by the wind, and he noticed that it is wide at the base and curves gently inwards as it rises. So he gave his lighthouse the same shape as a tree, and towers all over the world have followed that pattern ever since."],
        ['M2', "The light itself was transformed in the eighteen twenties by a French scientist, Augustin Fresnel. A traditional lens strong enough for a lighthouse would have been extremely thick. Fresnel's idea was to build the lens from many separate pieces of glass, arranged in rings, each one bending the light in the same direction."],
        ['M2', "The result was a beam that could be seen more than thirty kilometres away. And because so much material had been removed, the new lens had only a fraction of the weight of an ordinary one."],
        ['M2', "What about the people who lived in these places? We like to imagine a romantic life by the sea. But the letters and diaries of lighthouse keepers tell a different story. The work was not especially dangerous, and the food was adequate. What they complained about, again and again, was loneliness."],
        ['M2', "During the twentieth century the lights became automatic, and one by one the keepers left. Today ships depend on satellites. Some lighthouses have been turned into museums, but what has saved the largest number is tourism, and a great many of them are now open as small hotels. So a building that was designed to be alone has, in the end, become a place that people pay to visit."],
        ['N', 'That is the end of part four. You now have some time to check your answers.'],
      ],
    },
  ],
  reading: [
    {
      title: 'The Paper of Samarkand',
      paragraphs: [
        "In the village of Konigil, a few kilometres from the centre of Samarkand, a wooden water wheel turns beside a stream. It drives a row of heavy hammers, which rise and fall on a mass of wet fibre. The sound is slow and regular, and it would have been familiar to people living here more than a thousand years ago. The workshop makes paper from the bark of the mulberry tree, using methods that had almost completely disappeared from the region by the end of the nineteenth century.",
        "Paper was invented in China, probably around two thousand years ago, and for several centuries the details of its manufacture were little known outside East Asia. According to a well-known story, this changed in the year 751, when an Arab army defeated Chinese forces near the River Talas in Central Asia. Among the prisoners brought back to Samarkand, it is said, were men who understood how to make paper, and they taught their skills to the people of the city.",
        "It is an attractive story, but many historians now treat it with caution. The main account of it was written several centuries after the battle. Moreover, letters and documents on paper have been found in Central Asia that are considerably older than 751, which shows that the material itself was already in use along the trade routes. Some researchers therefore believe that knowledge of papermaking arrived gradually, carried by merchants and Buddhist monks, and that the battle merely provided later writers with a convenient date.",
        "Whatever its origin, the industry found ideal conditions in Samarkand. Papermaking demands a constant supply of clean water, and the city had a dense network of canals. It also needs a source of strong plant fibre. Mulberry trees were already grown in large numbers, since their leaves are the only food of the silkworm, and the branches that were cut each year provided bark that would otherwise have had little value. Papermakers could thus build on the success of the silk industry.",
        "The process was laborious. Branches were soaked in water until the bark could be peeled away, and the dark outer layer was scraped off by hand. The pale inner bark was then boiled for several hours and beaten to a pulp. A worker dipped a flat screen into a tank of water and pulp and lifted it out, leaving a thin, even layer of fibres on its surface. After the sheets had been pressed under heavy stones and dried, each one was rubbed with a smooth object, such as a piece of polished stone or a shell. It was this final stage that gave Samarkand paper its reputation. The surface was so smooth that a pen could glide over it, and because less ink sank into the sheet, writers used less of it.",
        "The effects were felt far beyond the city. Before paper, the choice for writers in the Islamic world lay mainly between papyrus, which came from Egypt and cracked when it was folded, and parchment, which was made from animal skins and was very expensive. Paper was cheaper than parchment and more flexible than papyrus. By the end of the eighth century it was being made in Baghdad, where government offices adopted it for their records. One reason, it is said, was security: ink could be scraped from parchment without leaving much trace, whereas any attempt to change a paper document was easy to see. From there the craft travelled west across North Africa and eventually reached Spain and Italy.",
        "Samarkand paper continued to be admired for centuries, and it was used for some of the finest illustrated books of the Timurid period. But by the nineteenth century, factory-made paper from abroad was arriving in Central Asia at prices that local workshops could not match. One after another they closed, and the knowledge that had passed from parent to child was lost.",
        "The revival began in the 1990s, when craftsmen in Konigil set out to recover the old technique, with encouragement from international organisations concerned with traditional skills. As nobody was left who could teach them, they had to rely on old descriptions and on repeated experiments. Today the workshop's paper is sold to artists and visitors, and has been used in the repair of old manuscripts. Its makers claim that, while ordinary modern paper may turn yellow and break within a few decades, theirs will last for centuries. The oldest surviving books of the region suggest that they may be right.",
      ],
      groups: [
        {
          type: 'tfng', note: 'Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.',
          items: [
            ['The hammers in the Konigil workshop are powered by water.', 'TRUE'],
            ['The story about the prisoners from Talas was recorded soon after the battle.', 'FALSE'],
            ['Paper was unknown in Central Asia before 751.', 'FALSE'],
            ['Buddhist monks preferred paper to other writing materials.', 'NOT GIVEN'],
            ['Mulberry trees were first planted in Samarkand for papermaking.', 'FALSE'],
            ['Writers needed less ink when they used Samarkand paper.', 'TRUE'],
            ['The Konigil workshop employs more people than any other in the region.', 'NOT GIVEN'],
          ],
        },
        {
          type: 'gap', title: 'From papyrus to paper', note: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
          lines: [
            '• Papyrus: brought from [Egypt]; broke when folded',
            '• Parchment: made from animal [skins|skin]; costly',
            '• In Baghdad, paper was used by government offices for their [records]',
            '• Paper improved [security], because changes to a document were visible',
            '• Decline: local workshops could not compete with the [prices] of factory-made paper',
            '• Revival: the craftsmen depended on old descriptions and [experiments]',
          ],
        },
      ],
    },
    {
      title: 'Tiny Forests, Big Hopes',
      letters: true,
      paragraphs: [
        "On a piece of ground no larger than a tennis court, between a school and a busy road, six hundred young trees are fighting for light. Three years ago there was nothing here but grass. Now the tallest are above head height, and it is already difficult to walk between them. This is a 'tiny forest', and similar plots are appearing in towns and cities on several continents, planted by councils, companies and groups of neighbours.",
        "The idea comes from Japan. In the 1970s the botanist Akira Miyawaki began to study the small areas of old woodland that survived around temples and shrines. He noticed that the species growing there were quite different from those in the forests planted for timber elsewhere, and concluded that they represented what would grow naturally if people left the land alone. He went on to develop a method for bringing such woodland back, and by the time of his death in 2021 it had been used at well over a thousand sites.",
        "The method begins below the surface. Soil in cities is often as hard as concrete, so it is first dug to a depth of about a metre and mixed with organic material such as straw or compost. Next, a wide range of native species is chosen: tall trees, smaller trees and shrubs. Seedlings are planted at random and extremely close together, commonly three or more to every square metre. For two or three years, volunteers remove weeds and water the plot in dry periods. After that, it is left entirely alone.",
        "Planting so densely seems to go against common sense, and gardeners frequently object to it. The explanation lies in competition. Because the seedlings are crowded, each must grow upwards rapidly to reach the light, and supporters say that growth may be up to ten times faster than in a conventional plantation. Shade soon covers the ground, which keeps moisture in and prevents weeds from returning. Many of the young trees die, but this is expected, and as they decay they feed the survivors.",
        "What do cities gain? In the Netherlands, researchers who surveyed a number of tiny forests recorded far more species of plants and animals in them than in nearby areas of ordinary woodland, perhaps because the small plots let in more light and attract flowering plants. On hot days the air beneath the trees is noticeably cooler than in the surrounding streets. The loosened soil also absorbs heavy rain that would otherwise run into the drains. For many organisers, however, the greatest benefit is social. Children who have planted a tree come back to measure it, and neighbours who had never spoken begin to share the watering.",
        "Not everyone is convinced. Preparing the ground and buying so many seedlings makes the method costly, and some ecologists argue that the same sum would achieve more if it were spent on protecting existing woodland. Others point out that a good deal of the evidence comes from organisations that promote the forests, and that few have been observed for longer than twenty years. In dry regions, where the natural vegetation is grassland or open bush, a dense forest may not be appropriate at all. One study in the Mediterranean found that most of the seedlings had died within twelve years.",
        "There is also a danger that tiny forests will be asked to do too much. A plot of two hundred square metres can store only a small amount of carbon, and a company that plants one while continuing to pollute has not solved anything. Miyawaki himself never presented his forests as a cure for climate change. Their value may lie elsewhere. Most people now live in cities, and many of them rarely see a natural landscape. A forest that can be visited on the way home from school will not save the planet, but it may produce people who want to.",
      ],
      groups: [
        {
          type: 'match', note: 'The passage has seven paragraphs, A–G. Which paragraph contains the following information? You may use any letter more than once.',
          options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((x) => [x, `Paragraph ${x}`]),
          items: [
            ['a suggestion that money could be better used in another way', 'F'],
            ['a description of how the ground is prepared', 'C'],
            ['a reference to places where original woodland had survived', 'B'],
            ['an explanation of why the loss of some trees is not a problem', 'D'],
            ['a warning about businesses using tiny forests to improve their image', 'G'],
          ],
        },
        {
          type: 'gap', title: 'Benefits for cities', note: 'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
          lines: [
            'A study in the Netherlands found more [species] in tiny forests than in ordinary woodland nearby. This may be because more [light] enters the small plots. The forests reduce the temperature on hot days, and their loose soil takes in [rain|rainwater] that would otherwise go into the drains. Many organisers feel that the main advantage is [social], since the forests bring local people together.',
          ],
        },
        {
          type: 'mcq', note: 'Choose the correct letter, A, B, C or D.',
          items: [
            ['What did Miyawaki conclude about the woodland near temples?', ['It had been planted for its timber.', 'It showed what would grow there without human activity.', 'It was in danger of disappearing.', 'It contained fewer species than other forests.'], 1],
            ['In a tiny forest, the trees grow quickly because', ['they are watered for many years.', 'they are chosen from fast-growing foreign species.', 'they have to compete for light.', 'weeds are allowed to protect them.'], 2],
            ['What criticism is made of the evidence for tiny forests?', ['Much of it is supplied by people who support them.', 'It comes only from dry regions.', 'It is more than twenty years old.', 'It ignores the social effects.'], 0],
            ["What is the writer's main point in the final paragraph?", ['Tiny forests should be much larger.', 'Tiny forests store more carbon than expected.', 'Tiny forests should be planted only near schools.', 'Tiny forests may matter most for how they influence people.'], 3],
          ],
        },
      ],
    },
    {
      title: 'In Praise of Forgetting',
      paragraphs: [
        "Forgetting has a poor reputation. We apologise for it, fear it as a sign of age, and spend money on products that promise to prevent it. Schools, in particular, treat it as the enemy: a pupil who knew something on Monday and cannot recall it on Friday is thought to have failed, or to have been badly taught. Yet a growing body of research suggests that this view is mistaken, and that forgetting is not the opposite of learning but a necessary part of it.",
        "The scientific study of forgetting began with a German psychologist, Hermann Ebbinghaus, who published his results in 1885. Working alone, and with himself as the only subject, he memorised long lists of meaningless syllables and tested himself after different intervals. His discovery is still quoted: most of what we forget is lost very soon after learning, and the rate of loss then becomes slower and slower. Less often mentioned is his other finding. When he spread his practice over several days, he needed far fewer repetitions than when he did it all at once.",
        "This 'spacing effect' has since been confirmed in hundreds of experiments, with subjects ranging from foreign vocabulary to surgical skills. It is one of the most reliable results in psychology, and one of the least applied. Textbooks still deal with a topic in a single chapter and then abandon it, and students still study through the night before an examination. That the message has been known for well over a century, and has changed so little in the classroom, ought to embarrass us.",
        "Why should a delay help? One explanation, associated with the American psychologists Robert and Elizabeth Bjork, distinguishes between how easily a memory can be reached at a given moment and how firmly it is stored. Reading a page for a second time straight after the first makes the material feel familiar, but the feeling is misleading, for it reflects only the first kind of strength. When some forgetting has been allowed to happen, bringing the information back requires effort, and it is precisely this effort that strengthens storage. The Bjorks use the phrase 'desirable difficulties' for conditions that make learning slower and less comfortable in the short term but more lasting in the end.",
        "The most striking demonstration concerns testing. In a study published in 2006, Henry Roediger and Jeffrey Karpicke asked students to read short passages. Some then read them again, while others tried to write down what they could remember, without being given any correction. After five minutes, those who had reread the text did better. After a week the result was reversed: the students who had tested themselves remembered considerably more. What is really remarkable is that the first group had been more confident. They had confused ease with knowledge, as most of us do.",
        "It follows that learners are poor judges of their own progress. Asked which method works best, students regularly choose the least effective, because it feels the most fluent. Highlighting is a good example. It is pleasant, it leaves visible evidence of hard work, and it seems to achieve very little. A teacher who relies on pupils' opinions of a lesson may therefore be rewarding precisely the wrong things.",
        "None of this means that every difficulty is desirable. A text that is too hard to be understood at all teaches nothing, and a test that produces only failure and anxiety may do real harm. The point is that a task should be demanding but possible. Nor would I claim that examinations as we know them are justified by this research. The benefit comes from the act of recalling, not from the mark that is given afterwards, and there is every reason to think that small, frequent tests that count for nothing would serve pupils better than one large one that decides their future.",
        "There is, finally, a broader argument. A mind that kept everything would not be a better mind. The few people who have been able to recall almost every day of their lives in detail have often described the ability as a burden. By letting go of what is not used, the brain keeps what matters within reach, and by losing particular details it is able to see general patterns. We should certainly go on helping students to remember. But we might begin by telling them that forgetting last week's lesson is not a disaster. It is an invitation to learn it properly.",
      ],
      groups: [
        {
          type: 'ynng', note: "Do the following statements agree with the views of the writer? Choose YES, NO or NOT GIVEN.",
          items: [
            ['Schools have the wrong attitude to forgetting.', 'YES'],
            ['Ebbinghaus should have used more people in his research.', 'NOT GIVEN'],
            ['Schools have made good use of what is known about spacing.', 'NO'],
            ["Pupils' opinions are a reliable guide to the quality of a lesson.", 'NO'],
            ['Frequent tests without marks would be better than one important examination.', 'YES'],
          ],
        },
        {
          type: 'mcq', note: 'Choose the correct letter, A, B, C or D.',
          items: [
            ['What does the writer say is rarely mentioned about Ebbinghaus?', ['He tested only himself.', 'He found that spreading out practice was more efficient.', 'He used syllables without meaning.', 'He showed that forgetting is fastest at first.'], 1],
            ['According to the Bjorks, reading a page twice in succession', ['makes storage much stronger.', 'is a desirable difficulty.', 'gives a false impression of learning.', 'requires great effort.'], 2],
            ['What does the writer find most remarkable about the 2006 study?', ['The less successful students had felt more certain.', 'The students received no correction.', 'The results changed after five minutes.', 'The passages were very short.'], 0],
            ['Why does the writer mention highlighting?', ['to recommend it to weaker students', 'to show how study habits have changed', 'to explain how memory is stored', 'to give an example of a popular but ineffective method'], 3],
          ],
        },
        {
          type: 'match', note: 'Complete each sentence with the correct ending, A–G.',
          options: [['A', 'allows the brain to notice general patterns.'], ['B', 'is harmful to all learners.'], ['C', 'has been confirmed for many kinds of learning.'], ['D', 'can be experienced as a burden.'], ['E', 'should be demanding but still possible.'], ['F', 'makes a memory more firmly stored.'], ['G', 'is found only in older people.']],
          items: [
            ['The spacing effect', 'C'],
            ['The effort of bringing information back', 'F'],
            ['A useful learning task', 'E'],
            ['Remembering almost everything', 'D'],
            ['Losing particular details', 'A'],
          ],
        },
      ],
    },
  ],
  writing: [
    {
      title: 'Task 1', minutes: 20, minWords: 150,
      prompt: 'The chart below shows how people in one city travelled to work in 2004, 2014 and 2024.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      chart: { title: 'Main method of travelling to work (% of workers)', years: ['2004', '2014', '2024'], rows: [['Car', [58, 49, 34]], ['Bus', [22, 19, 17]], ['Metro', [9, 18, 27]], ['Bicycle', [3, 6, 12]], ['On foot', [8, 8, 10]]] },
    },
    {
      title: 'Task 2', minutes: 40, minWords: 250,
      prompt: 'Write about the following topic:\n\nIn many countries, young people now learn new skills from online videos rather than from teachers. Some people believe that this will make traditional schools less important.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.',
    },
  ],
  speaking: [
    { title: 'Part 1 — Introduction and interview', seconds: 270, prep: 0, prompt: 'Answer each question in two or three sentences.', questions: ['Can you tell me about the place where you live?', 'What do you like most about your neighbourhood?', 'How do you usually spend your mornings?', 'Has your morning routine changed since you were a child?', 'Do you prefer listening to music or to podcasts? Why?', 'When do you usually listen to music?'] },
    { title: 'Part 2 — Long turn', seconds: 120, prep: 60, prompt: 'Describe a skill that you learned from another person.', questions: ['what the skill was', 'who taught you', 'how long it took you to learn it', 'and explain why this skill has been useful to you.'], cue: true },
    { title: 'Part 3 — Discussion', seconds: 300, prep: 0, prompt: 'Give longer answers with reasons and examples.', questions: ['Which skills should every child learn at school?', 'Is it better to learn practical skills from family members or from professionals?', 'Why do some traditional skills disappear?', 'How might technology change the way people learn skills in the future?'] },
  ],
};

const mini = {
  id: 'mini-1',
  title: 'IELTS Mini Mock',
  kind: 'mini',
  desc: "Qisqa test: har bo'limdan bir qism. Imtihon formati bilan tanishish uchun",
  minutes: { listening: 10, reading: 20, writing: 40, speaking: 8 },
  listening: [{
    title: 'Part 1', intro: 'You will hear a man phoning a hostel to make a booking.',
    groups: [{
      type: 'gap', title: 'Bridge Street Hostel — Booking form', note: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
      lines: [
        'Arrival date: [14|14th|fourteenth] July',
        'Number of nights: [5|five]',
        'Room type: shared room with [4|four] beds',
        'Price per night: £[27|twenty-seven]',
        'Guest name: Daniel [Porter]',
        'Travelling from: [Dublin]',
        'Breakfast is served until [9.30|9.30am|9.30 am|half past nine] am',
        'Guests must bring their own [towel|towels]',
        'Nearest bus stop: opposite the [museum]',
        'Bicycles can be kept in the [garage]',
      ],
    }],
    audio: [
      ['N', 'You will hear a man phoning a hostel to make a booking.'],
      ['F2', 'Bridge Street Hostel, good afternoon.'],
      ['M', "Hello. I'd like to book a bed for July, please."],
      ['F2', 'Certainly. When would you like to arrive?'],
      ['M', "I was planning to come on the twelfth, but the trains are fully booked, so it'll be the fourteenth."],
      ['F2', 'The fourteenth of July. And how many nights will you be staying?'],
      ['M', "Until the nineteenth. So that's five nights."],
      ['F2', "Fine. We have shared rooms with eight beds, or smaller ones with four."],
      ['M', "I don't sleep very well, so the smaller one, please, with four beds."],
      ['F2', "Of course. The large rooms are twenty-two pounds a night, and the one you've chosen is twenty-seven."],
      ['M', "That's fine."],
      ['F2', 'Could I have your name?'],
      ['M', "Daniel Porter. That's P, O, R, T, E, R."],
      ['F2', 'Thank you. And where will you be travelling from? London?'],
      ['M', "I live in London, but I'm visiting my sister first, so I'll be coming from Dublin."],
      ['F2', "How nice. Now, breakfast is included. It starts at seven and we stop serving at half past nine."],
      ['M', 'Good. Do I need to bring any sheets?'],
      ['F2', "No, sheets and blankets are provided. But we don't supply towels, so please pack one."],
      ['M', "OK. And how do I get to you from the station?"],
      ['F2', "Take the number six bus. Don't get off at the market. Stay on until you see the museum. The stop is right opposite it, and we're next door."],
      ['M', "Great. Oh, and I'll have my bicycle with me. Can I leave it in the garden?"],
      ['F2', "It's safer in the garage. We lock it every night. Just ask for the key."],
      ['M', "Perfect. Thanks for your help."],
      ['N', 'That is the end of the recording. You now have some time to check your answers.'],
    ],
  }],
  reading: [{
    title: 'The Night Shift in the Garden',
    paragraphs: [
      "When we think of pollination, we usually picture a bee on a sunny afternoon. Yet as the bees return to their nests, another group of insects begins its work. Moths, which are active mainly after dark, visit a very wide range of flowers, and scientists are only now beginning to understand how much they contribute.",
      "Part of the reason for this neglect is practical. Watching insects in a field at two o'clock in the morning is neither easy nor comfortable, and until recently most surveys simply stopped at sunset. Researchers have now found other methods. They catch moths in light traps, collect the pollen from their bodies and identify the plants from its DNA. In one British study, moths were found to be carrying pollen from dozens of plant species, including several that bees rarely visit.",
      "Moths also behave differently. A honeybee that has found a rich source of food tells the rest of its nest, and the whole colony may concentrate on one kind of plant. Moths live alone and wander from flower to flower. They tend to travel further, too, which means that they can carry pollen between groups of plants that are widely separated. For rare plants growing in small, isolated patches, this may be essential.",
      "Many flowers have adapted to these visitors. They are often white or pale, so that they can be seen in poor light, and they release their scent only in the evening. Some hold their nectar at the bottom of a long tube, where only an insect with a long tongue can reach it.",
      "Unfortunately, moths are in trouble. In parts of Europe their numbers have fallen sharply over the past fifty years. The loss of natural habitat is a major cause, and so is artificial light. Moths that are drawn to a street lamp may circle it for hours instead of feeding. Even plants at a distance from the lamp can suffer, because the insects never arrive.",
      "Helping them is not difficult. Turning off garden lights, or fitting a sensor so that they come on only when needed, makes an immediate difference. So does leaving a corner of the garden untidy, since many caterpillars feed on plants that gardeners regard as weeds. The rewards are not only for the moths. A garden that works at night as well as by day is healthier for everything that lives in it, including the person who looks after it.",
    ],
    groups: [
      {
        type: 'tfng', note: 'Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.',
        items: [
          ['In the past, most surveys of insects were carried out only during the day.', 'TRUE'],
          ['Moths visit exactly the same plants as bees.', 'FALSE'],
          ['Moths carry more pollen on each journey than honeybees do.', 'NOT GIVEN'],
          ['Moths usually travel longer distances than honeybees.', 'TRUE'],
          ['Street lamps affect only the plants that grow close to them.', 'FALSE'],
          ['Moth numbers have begun to rise again in some parts of Europe.', 'NOT GIVEN'],
        ],
      },
      {
        type: 'gap', title: 'Moths and flowers', note: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.',
        lines: [
          '• Scientists identify the plants moths have visited from the [DNA] of the pollen',
          '• Night flowers are usually white or [pale]',
          '• They produce their [scent] in the evening',
          '• Their nectar may be at the bottom of a long [tube]',
          '• A [sensor] can be fitted to garden lights',
          '• Many [caterpillars] eat plants that gardeners consider weeds',
        ],
      },
      { type: 'mcq', note: 'Choose the correct letter, A, B, C or D.', items: [["What is the writer's main purpose?", ['to compare different kinds of moth', 'to explain why moths matter and how to help them', 'to argue that bees are less useful than people think', 'to describe how to study insects at night'], 1]] },
    ],
  }],
  writing: [{
    title: 'Task 2', minutes: 40, minWords: 250,
    prompt: 'Write about the following topic:\n\nSome people think that cities should close their centres to private cars. Others believe that this would cause more problems than it solves.\n\nDiscuss both views and give your own opinion.',
  }],
  speaking: [
    { title: 'Part 1 — Interview', seconds: 150, prep: 0, prompt: 'Answer each question in two or three sentences.', questions: ['Do you work or are you a student?', 'What do you enjoy most about it?', 'What kind of weather do you like?', 'How does the weather affect your mood?'] },
    { title: 'Part 2 — Long turn', seconds: 120, prep: 60, prompt: 'Describe a journey that you remember well.', questions: ['where you went', 'who you travelled with', 'what happened during the journey', 'and explain why you remember it so well.'], cue: true },
  ],
};

// ---- Raqamlash va javoblar kaliti ----
const GAP = /\[([^\]]+)\]/g;
function build(t) {
  const key = { listening: {}, reading: {} };
  const out = { ...t };
  for (const sec of ['listening', 'reading']) {
    let n = 0;
    out[sec] = t[sec].map((part) => {
      const from = n + 1;
      const groups = part.groups.map((g) => {
        const start = n + 1;
        let res;
        if (g.type === 'gap') {
          res = { ...g, lines: g.lines.map((l) => l.replace(GAP, (_, a) => { n += 1; key[sec][n] = a; return `{${n}}`; })) };
        } else {
          res = { ...g, items: g.items.map((it) => {
            n += 1;
            key[sec][n] = g.type === 'mcq' ? 'ABCD'[it[2]] : it[1];
            return { n, q: it[0], ...(g.type === 'mcq' ? { options: it[1] } : {}) };
          }) };
        }
        return { ...res, from: start, to: n };
      });
      return { ...part, groups, from, to: n };
    });
  }
  return { ...out, key, counts: { listening: Object.keys(key.listening).length, reading: Object.keys(key.reading).length } };
}

export const MOCK_TESTS = [build(full), build(full2), build(full3), build(full4), build(full5), build(full6), build(full7), build(full8), build(full9), build(mini)];
export const mockById = (id) => MOCK_TESTS.find((t) => t.id === id);
