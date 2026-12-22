// Narration script. One entry per audio clip.
//
// HOW TO USE
// - `cover` lists what the clip should get across and the figures that belong in it.
//   It is an outline only and is never shown to patients.
// - `words` is YOUR wording. Leave it empty until you have written it. Whatever is here is
//   shown as the caption, exactly as written.
// - When you have recorded a clip, save it as audio/<id>.mp3 and set `audio: true`.
//
// Figures come from FDA approval summaries: PureSee P980040/S176, original PanOptix
// P040020/S087 (PanOptix Pro has no separate FDA trial data), and the TECNIS Toric study.

const c = (id, title, cover, words = '') => ({ id, title, cover, words, audio: false });

export const SCRIPT = [
  c('intro', 'Welcome', [
    'Who you are and why you made this.',
    'What they are about to see: four lens options in four everyday settings.',
    'These are illustrations of what people typically describe, not a preview of their own eyes.',
    'There is no wrong choice; the standard lens is a good lens and is always available.',
  ], 'Hello, I\u2019m [your name], and I\u2019ll be your surgeon. I made this to help you get a feel for the lens choices in cataract surgery before we sit down together. You\u2019re going to see four lens options in four everyday settings: out and about, at home, in a restaurant, and driving at night. What you see here is an illustration of what patients typically describe. It is not a preview of your own eyes. There is no wrong choice. The standard lens is a very good lens, it is covered by insurance, and it is always available to you. The other lenses cost extra, and I\u2019ll show you what each one costs. Take your time, and look around.'),
  c('zones', 'Three zones of vision', [
    'Distance, intermediate and near, with everyday examples of each.',
    'Computer use can be more demanding than typical intermediate tasks.',
  ], 'I like my patients to think of vision in three zones. Distance typically means watching TV, looking across a room, or anything outdoors, such as hiking, driving or sports. Near is a second category of vision, which involves reading, especially with your arms at 90 degrees, and looking at labels with small fonts, such as serial numbers, pill bottles or small ingredients. Intermediate is the third category. This includes countertop-level vision, such as chopping vegetables, and dashboard level in your car. It often includes checking your phone, as most people don\u2019t do that with their arms very close. It can include computer use, but some forms of computer vision are more stringent than typical intermediate use.'),
  c('limits', 'Caveats, and what this headset can show', [
    'The headset is less sharp than a healthy eye, so small details are shown enlarged.',
    'They are looking through their own cataract today, which adds blur and glare of its own.',
    'Results vary from person to person: each lens has a better, a typical and a less favourable view.',
    'The brain adapts to night-time rings over months for most people, but not for everyone.',
  ], 'I can tell you what\u2019s typical, but I can\u2019t tell you exactly what you\u2019ll get. In medicine, and in surgery as a part of medicine, there are exceptions to every rule.'),

  c('lens.mono', 'Standard monofocal', [
    'One focus, usually set for distance. Covered by insurance.',
    'Expect sharp far vision; glasses for the computer and for reading.',
    'FDA control-arm data: about 65 in 100 wore near glasses most or all of the time.',
    'Night symptoms still happen: about 32 in 100 noticed halos at least rarely.',
  ], 'If you have low astigmatism, a monofocal lens will work very precisely for one of the three zones.'),
  c('lens.toric', 'Toric', [
    'What astigmatism is, in your words, and that this lens corrects it inside the eye.',
    'About 72 in 100 ended within half a dioptre of target, against 50 in 100 without a toric.',
    'About 44 in 100 saw 20/20 at distance without glasses, against 24 in 100 without.',
    'The lens can rotate: a small number need it repositioned. Reading glasses are still expected.',
    'Extra cost is not covered by insurance.',
  ], 'If you have significant astigmatism and receive a regular, non-toric lens, you would typically have blur at all distances, distance, intermediate and near, and need prescription glasses or contacts to get your best vision. I find the safety and upside of a toric lens compelling for most patients with significant astigmatism. Most often we can get very sharp distance vision without glasses, and then rely on glasses for intermediate to near. Occasionally, we can target other zones of vision and go for monovision, but there are some compromises involved there. For example, if you want very sharp near vision with the toric lens, you would sacrifice your distance. There are some risks to a toric lens. Most notably, it may end up off axis, in which case it\u2019s possible to need to return to the operating room for adjustment. Generally, that\u2019s quite straightforward to accomplish, but not without risk. Additionally, rotating the lens can be time sensitive and is better done within the first few months. Also, a toric lens may not correct all the astigmatism, and it\u2019s still possible to need glasses. The risk of that can depend on your preoperative details, and some of that needs to be discussed in the context of your own data. But again, for patients with significant astigmatism, most often a toric lens is quite valuable. Also of note, a point of confusion is that a toric lens is not exclusive with using a multifocal or extended depth of focus implant. If you have very high astigmatism, it\u2019s typically recommended to go with a toric non-multifocal, non-EDOF implant. But if you have mild to moderate levels, those two technologies can typically be combined quite effectively.'),
  c('lens.edof', 'Extended depth of focus', [
    'Stretches focus from far to arm\u2019s length without rings in the lens.',
    'Far vision close to a monofocal; computer and dashboard clearer.',
    'Small print: about 41 in 100 still wore near glasses most or all of the time (65 in 100 with a monofocal).',
    'Night symptoms were similar to a monofocal in the trial; dim-light vision was a little weaker.',
    'Do not promise freedom from glasses or no halos. Extra cost is not covered by insurance.',
  ], 'The PureSee extended depth of focus implant will often give you two of the three zones. Typically, patients can see their computer, check emails and do word processing. But for engineers or other people doing very high acuity work where every font and every pixel may matter, such as looking into CAD drawings or detailed spreadsheets, you may still need some light magnification, though not everybody does.'),
  c('lens.tri', 'Trifocal', [
    'Splits light into far, arm\u2019s-length and reading focus.',
    'About 81 in 100 said they never needed glasses (8 in 100 with a monofocal).',
    'About 43 in 100 rated starbursts moderate or severe; about 5 in 100 were bothered very much.',
    'These figures are from the earlier PanOptix lens; the newer Pro has no separate trial data.',
    'Reading in dim light is weaker. Caution for people who drive a lot at night. Extra cost is not covered.',
  ], 'The PanOptix Pro multifocal implant typically gives you all three zones of vision. Of course, there are exceptions to that, and even very close working distances may have some limitations. But most often, patients can read in adequate lighting. That said, side effects are more prominent, and the prototypical side effect is the halo. Halos are very common to experience at night. Having said that, the vast majority of patients find the halos and other side effects reasonably tolerable and feel like the juice is worth the squeeze. But for some patients, the halos at night are a source of problems and can cause loss of confidence driving at night. Additionally, very rarely, patients do notice halos or other side effects even during the day. In general, I think some of my happiest patients have the PanOptix multifocal lens, and some of my least happy patients have that implant.'),

  // Scene by lens. Keep each to two or three sentences.
  c('day.mono', 'Out and about \u00b7 monofocal', ['Street sign crisp.', 'Phone soft.', 'Ingredients label needs readers.']),
  c('day.toric', 'Out and about \u00b7 toric', ['Use the toggle: the sign with and without astigmatism correction.', 'Near and arm\u2019s length are the same as a monofocal.']),
  c('day.edof', 'Out and about \u00b7 extended focus', ['Sign close to monofocal.', 'Phone clearer.', 'Ingredients label: small print may need readers.']),
  c('day.tri', 'Out and about \u00b7 trifocal', ['Sign, phone and ingredients label all in focus.', 'Slightly less contrast than a monofocal.']),

  c('home.mono', 'At home \u00b7 monofocal', ['TV clear.', 'Computer soft: many people use computer glasses.', 'Pill bottle needs readers.']),
  c('home.toric', 'At home \u00b7 toric', ['TV captions sharper once astigmatism is corrected.', 'Computer and pill bottle as with a monofocal.']),
  c('home.edof', 'At home \u00b7 extended focus', ['TV clear.', 'Computer comfortable for most.', 'Pill-bottle fine print: likely readers.']),
  c('home.tri', 'At home \u00b7 trifocal', ['TV, computer and pill bottle in focus for most people.']),

  c('dinner.mono', 'Restaurant \u00b7 monofocal', ['Specials board fine.', 'Menu and wine list need readers, more so in dim light.']),
  c('dinner.toric', 'Restaurant \u00b7 toric', ['Same as monofocal for the menu.', 'The board across the room is the difference.']),
  c('dinner.edof', 'Restaurant \u00b7 extended focus', ['Wine list on the table readable.', 'Menu in the hand is harder in dim light: phone torch or readers.']),
  c('dinner.tri', 'Restaurant \u00b7 trifocal', ['Most people read the menu, but dim light is this lens\u2019s weak spot.', 'In the trial far fewer reached 20/25 near vision in dim light than in bright light.']),

  c('night.mono', 'Night driving \u00b7 monofocal', ['Mild glow or starburst around lights is normal with any lens.', 'Dashboard is soft.']),
  c('night.toric', 'Night driving \u00b7 toric', ['Uncorrected astigmatism streaks lights; the toric reduces that.', 'Dashboard as with a monofocal.']),
  c('night.edof', 'Night driving \u00b7 extended focus', ['Lights look similar to a monofocal for most people.', 'Dashboard is clearer.', 'Low-light vision a little weaker for some.']),
  c('night.tri', 'Night driving \u00b7 trifocal', ['Rings and starbursts around headlights are common.', 'Most people are not very bothered and it tends to ease over months; a few stay bothered.', 'Dashboard is clear.', 'Show the less favourable view here.']),

  c('closing', 'What happens next', [
    'This was education, not a recommendation: the two of you decide together in the exam room.',
    'What will shape the recommendation: their eye measurements, eye health, and what they do day to day.',
    'Ask them to tell you which scenes mattered most to them.',
  ], 'That\u2019s everything I wanted to show you. This was meant to teach, not to recommend. The right lens for you depends on your eye measurements, the health of your eyes, and what you do day to day, and we\u2019ll go through those together in the exam room. When we talk, tell me which of these scenes mattered most to you, and which trade-offs you could live with and which you couldn\u2019t. Remember, I can tell you what\u2019s typical, but I can\u2019t tell you exactly what you\u2019ll get. Bring your questions.'),
];

// Clips whose words were drafted for the surgeon to rewrite. Remove an id once rewritten.
export const DRAFTS = ['intro', 'closing'];

export const clip = (id) => SCRIPT.find((s) => s.id === id);
