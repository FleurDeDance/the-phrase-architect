/* ==========================================================================
   The Phrase Architect — Presets, Event Library & Partner Style Lenses
   Fleur de Dance • Musicality Lab
   ========================================================================== */

(() => {
  'use strict';

  const STYLE_LENSES = {
    wcs: {
      id: 'wcs',
      name: 'West Coast Swing',
      shortName: 'WCS',
      defaultBpm: 92,
      defaultGroove: 'wcs-pocket',
      defaultPhrase: '32',
      roleLabels: { lead: 'Lead', follow: 'Follow', both: 'Both Roles' },
      barJobs: [
        'Establish slot & elastic tone',
        'Develop flow & conversational groove',
        'Build contrast, stretch, or peak shape',
        'Prepare anchor & resolve onto Major 1'
      ],
      extensionTips: {
        2: ['+2 Anchor Stretch (hold/settle 2 extra beats)', '+2 Hitch / Hesitation on 1–2', '+2 Post & Breathe before releasing'],
        4: ['+4 Slow Walks down the slot (2 beats each)', '+4 Extended Anchor & Body Roll', '+4 Rolling-Count Sugar Push stretch'],
        6: ['6-Count Basic (Left Side Pass / Sugar Push / Underarm)', '6-Count Passing Tuck into crisp anchor', '6-Count Sugar Tuck with musical pause'],
        8: ['8-Count Basic Whip or Reverse Whip', '8-Count Rolling-Count Sugar Push', '8-Count Whip with Inside/Outside Turn']
      },
      bridgePalette: [
        { beats: 6, label: '6-Count Pass', sub: 'Left Side / Underarm / Sugar Push', kind: 'pattern', examples: ['Left Side Pass', 'Sugar Push', 'Underarm Turn', 'Passing Tuck'] },
        { beats: 8, label: '8-Count Whip', sub: 'Basic / Reverse / Basket Whip', kind: 'pattern', examples: ['Basic Whip', 'Reverse Whip', 'Basket Whip', 'Rolling Sugar Push'] },
        { beats: 4, label: '+4 Extension', sub: 'Slow Walks / Extended Anchor', kind: 'extension', examples: ['2 Slow Walks (+4)', 'Extended Anchor Roll (+4)', 'Whip Redirect Extension (+4)', 'Post & Sculpt (+4)'] },
        { beats: 2, label: '+2 Extension', sub: 'Hitch / Anchor Stretch / Pause', kind: 'extension', examples: ['Anchor Stretch (+2)', 'Hitch & Hesitate (+2)', 'Compression Hold (+2)', 'Syncopated Lock (+2)'] }
      ]
    },
    smooth: {
      id: 'smooth',
      name: 'Ballroom Smooth / Standard',
      shortName: 'Smooth / Std',
      defaultBpm: 90,
      defaultGroove: 'slow-blues',
      defaultPhrase: '32',
      roleLabels: { lead: 'Lead', follow: 'Follow', both: 'Both Roles' },
      barJobs: [
        'Establish poise, frame & line of dance',
        'Build swing, flight & floor coverage',
        'Shape contrast — promenade or picture line',
        'Suspend rise & resolve cleanly into Major 1'
      ],
      extensionTips: {
        2: ['+2 Hesitation Check (collect feet & breathe)', '+2 Promenade Head-Turn Accent', '+2 Sway & Settle before lowering'],
        4: ['+4 Oversway or Contra Check Picture Line', '+4 Slow Feather / Promenade Glide', '+4 Controlled Rise & Suspension'],
        6: ['6-Beat Left Box / Continuity Finish', '6-Beat Promenade Pivot Phrase', '6-Beat Hesitation Change & Prep'],
        8: ['8-Beat Continuity Turn / Open Reverse', '8-Beat Traveling Twinkle & Weave', '8-Beat Picture Line to Recovery']
      },
      bridgePalette: [
        { beats: 6, label: '6-Beat Figure', sub: 'Box / Continuity / Hesitation', kind: 'pattern', examples: ['Left Box', 'Continuity Turn', 'Twinkle to Promenade', 'Hesitation Change'] },
        { beats: 8, label: '8-Beat Line', sub: 'Weave / Open Reverse / Glide', kind: 'pattern', examples: ['Passing Twinkle + Weave', 'Open Reverse Turn', 'Promenade Run', 'Shadow Glide'] },
        { beats: 4, label: '+4 Picture Line', sub: 'Oversway / Contra Check / Sway', kind: 'extension', examples: ['Oversway Hold (+4)', 'Contra Check (+4)', 'Slow Sway & Breathe (+4)', 'Promenade Sculpt (+4)'] },
        { beats: 2, label: '+2 Check', sub: 'Hesitation / Collect / Prep', kind: 'extension', examples: ['Hesitation Check (+2)', 'Slow Lowering (+2)', 'Head-Turn Accent (+2)', 'Frame Hover (+2)'] },
        { beats: 3, label: '3-Beat Measure', sub: 'Waltz Box Half / Rise & Lower', kind: 'pattern', examples: ['Half Box (1-2-3)', 'Twinkle (1-2-3)', 'Hesitation (1-2-3)', 'Balance Step (1-2-3)'] }
      ]
    },
    latin: {
      id: 'latin',
      name: 'Latin / Rhythm',
      shortName: 'Latin / Rhythm',
      defaultBpm: 104,
      defaultGroove: 'latin-clave',
      defaultPhrase: '32',
      roleLabels: { lead: 'Lead', follow: 'Follow', both: 'Both Roles' },
      barJobs: [
        'Establish grounded hip action & clave pulse',
        'Develop rhythmic footwork & directional play',
        'Highlight syncopation, turns, or body isolations',
        'Settle weight cleanly to launch Major 1'
      ],
      extensionTips: {
        2: ['+2 Grounded Hip Settle / Cuban Check', '+2 Sharp Freeze & Look', '+2 Quick Tap-Step Syncopation'],
        4: ['+4 Slow Cuban Motion / Body Roll Delay', '+4 New York / Crossover Hold', '+4 Spin Prep & Controlled Collect'],
        6: ['6-Beat Underarm Turn & Settle', '6-Beat Cross-Body Lead Phrase', '6-Beat Rhythm Side-Break'],
        8: ['8-Beat Full Basic + Crossover', '8-Beat Open Break & Spot Turn', '8-Beat Syncopated Lock-Step Run']
      },
      bridgePalette: [
        { beats: 8, label: '8-Beat Phrase', sub: 'Full Basic / Crossover / Turn', kind: 'pattern', examples: ['Full Basic (8)', 'Cross-Body Lead + Turn', 'New York Pair', 'Chase Turn'] },
        { beats: 6, label: '6-Beat Break', sub: 'Side Break / Prep & Turn', kind: 'pattern', examples: ['Underarm Turn (6)', 'Cuban Break (6)', 'Shoulder Check (6)'] },
        { beats: 4, label: '+4 Accent', sub: 'Slow Hip Settle / Body Roll', kind: 'extension', examples: ['Slow Body Roll (+4)', 'Crossover Hold (+4)', 'Ronde & Collect (+4)', 'Cuban Sway (+4)'] },
        { beats: 2, label: '+2 Check', sub: 'Hip Pop / Freeze / Tap', kind: 'extension', examples: ['Hip Settle (+2)', 'Sharp Check (+2)', 'Double Tap (+2)'] }
      ]
    },
    country: {
      id: 'country',
      name: 'Country / Nightclub',
      shortName: 'Country / NC2S',
      defaultBpm: 86,
      defaultGroove: 'slow-blues',
      defaultPhrase: '32',
      roleLabels: { lead: 'Lead', follow: 'Follow', both: 'Both Roles' },
      barJobs: [
        'Establish smooth glide & grounded connection',
        'Travel smoothly or open into side-by-side flow',
        'Shape lyrical wrap, sway, or dramatic pause',
        'Collect center cleanly for the Major 1 downbeat'
      ],
      extensionTips: {
        2: ['+2 Slow Sway & Breathe', '+2 Pause in Wrap before Unwrap', '+2 Soft Prep & Collect'],
        4: ['+4 Extended Nightclub Sway', '+4 Traveling Promenade Glide', '+4 Slow Shadow Melt'],
        6: ['6-Beat Basic Traveling Turn', '6-Beat Sweetheart Wrap Entry', '6-Beat Underarm Pass'],
        8: ['8-Beat Full NC2S Basic + Turn', '8-Beat Wrap & Unwrap Phrase', '8-Beat Cross-Body Glide']
      },
      bridgePalette: [
        { beats: 8, label: '8-Beat Flow', sub: 'Full Basic / Wrap & Unwrap', kind: 'pattern', examples: ['Full Basic (8)', 'Sweetheart Wrap & Out', 'Traveling Cross-Body'] },
        { beats: 6, label: '6-Beat Turn', sub: 'Underarm / Promenade Pass', kind: 'pattern', examples: ['Underarm Pass (6)', 'Inside Turn (6)', 'Promenade Glide (6)'] },
        { beats: 4, label: '+4 Sway', sub: 'Slow Melt / Shadow Glide', kind: 'extension', examples: ['Extended Sway (+4)', 'Wrap Hold & Melt (+4)', 'Slow Walk Pair (+4)'] },
        { beats: 2, label: '+2 Pause', sub: 'Breathe / Check / Prep', kind: 'extension', examples: ['Musical Pause (+2)', 'Sway Settle (+2)', 'Gentle Check (+2)'] }
      ]
    },
    all: {
      id: 'all',
      name: 'All Partner Styles',
      shortName: 'All Partner',
      defaultBpm: 96,
      defaultGroove: 'wcs-pocket',
      defaultPhrase: '32',
      roleLabels: { lead: 'Lead', follow: 'Follow', both: 'Both Roles' },
      barJobs: [
        'Establish shared pulse & connection tone',
        'Develop movement conversation across the floor',
        'Introduce contrast — tempo, level, or shape',
        'Build anticipation & land cleanly on Major 1'
      ],
      extensionTips: {
        2: ['+2 Shared Pause & Breath', '+2 Weight Shift Delay', '+2 Crisp Rebound Accent'],
        4: ['+4 Half-Time Glide (2 slow steps)', '+4 Circular Pivot / Orbit', '+4 Sculpted Hold & Melt'],
        6: ['6-Beat Pass or Turn Sequence', '6-Beat Open-to-Closed Transition', '6-Beat Syncopated Groove'],
        8: ['8-Beat Full Partnered Pattern', '8-Beat Rotational Phrase', '8-Beat Call-and-Response Exchange']
      },
      bridgePalette: [
        { beats: 8, label: '8-Beat Pattern', sub: 'Full Phrase / Rotational Move', kind: 'pattern', examples: ['Full 8-Beat Move', 'Rotational Phrase', 'Open-Closed-Open'] },
        { beats: 6, label: '6-Beat Pattern', sub: 'Pass / Turn / Redirect', kind: 'pattern', examples: ['6-Beat Pass', '6-Beat Turn', '6-Beat Redirect'] },
        { beats: 4, label: '+4 Extension', sub: 'Slow Glide / Sculpt / Hold', kind: 'extension', examples: ['Half-Time Glide (+4)', 'Sculpted Pause (+4)', 'Orbit / Pivot (+4)'] },
        { beats: 2, label: '+2 Extension', sub: 'Breathe / Hitch / Accent', kind: 'extension', examples: ['Shared Breath (+2)', 'Delay / Hitch (+2)', 'Quick Accent (+2)'] }
      ]
    }
  };

  const PHRASE_CONFIGS = {
    '16': {
      id: '16',
      label: '16 Beats (2×8)',
      shortLabel: '2×8',
      totalBeats: 16,
      beatsPerRow: 8,
      rows: 2,
      meter: 4,
      rowNames: ['Eight 1 — Establish', 'Eight 2 — Build & Resolve']
    },
    '32': {
      id: '32',
      label: '32 Beats (4×8 Major)',
      shortLabel: '4×8',
      totalBeats: 32,
      beatsPerRow: 8,
      rows: 4,
      meter: 4,
      rowNames: ['Eight 1 — Establish', 'Eight 2 — Develop', 'Eight 3 — Contrast / Peak', 'Eight 4 — Build & Resolve']
    },
    '48': {
      id: '48',
      label: '48 Beats (6×8 Blues)',
      shortLabel: '6×8',
      totalBeats: 48,
      beatsPerRow: 8,
      rows: 6,
      meter: 4,
      rowNames: ['Eight 1 — Establish', 'Eight 2 — Answer', 'Eight 3 — Deepen', 'Eight 4 — Lift', 'Eight 5 — Peak', 'Eight 6 — Resolve']
    },
    '64': {
      id: '64',
      label: '64 Beats (8×8 Chorus)',
      shortLabel: '8×8',
      totalBeats: 64,
      beatsPerRow: 8,
      rows: 8,
      meter: 4,
      rowNames: ['Eight 1', 'Eight 2', 'Eight 3', 'Eight 4 — Halfway', 'Eight 5 — Lift', 'Eight 6 — Build', 'Eight 7 — Peak', 'Eight 8 — Resolve']
    },
    '24w': {
      id: '24w',
      label: '24 Beats (3/4 Waltz)',
      shortLabel: '4×6 Waltz',
      totalBeats: 24,
      beatsPerRow: 6,
      rows: 4,
      meter: 3,
      rowNames: ['Phrase 1 (1-2-3 • 4-5-6)', 'Phrase 2 (1-2-3 • 4-5-6)', 'Phrase 3 — Peak', 'Phrase 4 — Suspend & Resolve']
    }
  };

  const EVENT_CATEGORIES = {
    punctuation: { id: 'punctuation', name: 'Punctuation & Hits', color: '#f43f5e', badge: 'HIT', defaultOn: true },
    tempo: { id: 'tempo', name: 'Tempo & Pocket', color: '#14b8a6', badge: 'GROOVE', defaultOn: true },
    space: { id: 'space', name: 'Breath & Space', color: '#eab308', badge: 'SPACE', defaultOn: true },
    partner: { id: 'partner', name: 'Partner Conversation', color: '#a78bfa', badge: 'PARTNER', defaultOn: true },
    elemental: { id: 'elemental', name: 'Elemental Deck Crossover', color: '#d97706', badge: 'ELEMENT', defaultOn: false }
  };

  const EVENTS = [
    // Punctuation (Coral-Crimson)
    {
      id: 'sharp-hit',
      name: 'Sharp Hit',
      shortName: 'HIT',
      category: 'punctuation',
      duration: 1,
      soundType: 'hit',
      kneeHeavy: false,
      voice: 'Sharp hit',
      cues: {
        wcs: 'Strike a crisp body or foot accent right on the beat, then let your anchor carry on.',
        smooth: 'Crisp head-turn or checked frame accent on the beat without breaking topline.',
        latin: 'Sharp grounded hip or foot strike right on the percussion hit.',
        country: 'Crisp stop-accent in your center or boot-tap without yanking your partner.',
        all: 'Deliver one unmistakable, crisp physical accent precisely on the beat.'
      }
    },
    {
      id: 'freeze',
      name: 'Freeze & Sculpt',
      shortName: 'FREEZE',
      category: 'punctuation',
      duration: 2,
      soundType: 'freeze',
      kneeHeavy: false,
      voice: 'Freeze',
      cues: {
        wcs: 'Lock into a clean line at the end of the slot and hold zero-motion for 2 full beats.',
        smooth: 'Hold a poised picture line—keep breathing through the ribs while feet stay still.',
        latin: 'Freeze into an angled check line with crisp arms and grounded standing leg.',
        country: 'Pause cleanly inside a wrap or open frame and let the lyric hang in the air.',
        all: 'Stop cleanly into an intentional shape and hold completely still for 2 beats.'
      }
    },
    {
      id: 'drop-level',
      name: 'Drop Level',
      shortName: 'DROP',
      category: 'punctuation',
      duration: 2,
      soundType: 'hit',
      kneeHeavy: true,
      voice: 'Drop low',
      cues: {
        wcs: 'Sink deep into a grounded plié or low anchor on the accent before rising smoothly.',
        smooth: 'Deepen your knee lowering cleanly into the floor to launch a powerful next swing.',
        latin: 'Drop into a heavy, rooted standing leg with low center of gravity.',
        country: 'Lower smoothly through the knees on the accent, keeping upper frame calm.',
        all: 'Drop your center noticeably lower on the beat, then rebound smoothly.'
      }
    },
    {
      id: 'rebound',
      name: 'Pop & Rebound',
      shortName: 'REBOUND',
      category: 'punctuation',
      duration: 1,
      soundType: 'hit',
      kneeHeavy: false,
      voice: 'Rebound',
      cues: {
        wcs: 'Touch compression or end-of-slot stretch and spring straight back like an elastic band.',
        smooth: 'Check momentum lightly into the floor and glide cleanly back in the opposite direction.',
        latin: 'Quick grounded check and immediate sharp rebound out of the standing hip.',
        country: 'Soft catch in connection and smooth elastic reversal out of the check.',
        all: 'Hit a crisp directional check and rebound immediately in the opposite direction.'
      }
    },
    {
      id: 'accent-melt',
      name: 'Accent & Melt',
      shortName: 'MELT OUT',
      category: 'punctuation',
      duration: 3,
      soundType: 'melt',
      kneeHeavy: false,
      voice: 'Hit and melt',
      cues: {
        wcs: 'Hit the beat sharply, then pour slowly through your ribs and anchor for the next 2 beats.',
        smooth: 'Crisp check on the beat, then melt smoothly into an expansive sway.',
        latin: 'Sharp hip or shoulder hit, dissolving into a continuous slow body wave.',
        country: 'Crisp stop on the beat, then ooze softly out of the shape.',
        all: 'Make a decisive stop on the beat, then dissolve continuously like warm honey.'
      }
    },

    // Tempo & Pocket (Electric Teal)
    {
      id: 'half-time',
      name: 'Half-Time Melt',
      shortName: 'HALF-TIME',
      category: 'tempo',
      duration: 4,
      soundType: 'melt',
      kneeHeavy: false,
      voice: 'Half time',
      cues: {
        wcs: 'Stretch 4 beats into 2 slow, syrupy walks or an extended rolling anchor.',
        smooth: 'Double the length of your step—glide across 4 beats as if moving underwater.',
        latin: 'Trade quick triples for 2 deeply grounded, continuous Cuban weight transfers.',
        country: 'Stretch every step to half speed with luxurious sway through the center.',
        all: 'Cut your movement speed in half for 4 beats—smooth, unbroken slow motion.'
      }
    },
    {
      id: 'double-time',
      name: 'Double-Time Burst',
      shortName: 'DOUBLE-TIME',
      category: 'tempo',
      duration: 4,
      soundType: 'burst',
      kneeHeavy: false,
      voice: 'Double time',
      cues: {
        wcs: 'Add quick syncopated footwork, crisp triples, or playful heel-toe rhythms for 4 beats.',
        smooth: 'Quick light chasse or brisk syncopated footwork while keeping topline calm.',
        latin: 'Fire off crisp double-time lock steps, rapid Cuban breaks, or quick rhythmic taps.',
        country: 'Drop in light, crisp quick-step footwork without rushing your partner’s frame.',
        all: 'Energize the next 4 beats with crisp double-time steps or rapid rhythmic accents.'
      }
    },
    {
      id: 'behind-beat',
      name: 'Behind the Beat',
      shortName: 'LAZY POCKET',
      category: 'tempo',
      duration: 4,
      soundType: 'melt',
      kneeHeavy: false,
      voice: 'Behind the beat',
      cues: {
        wcs: 'Sit deep in the back of the blues pocket—delay each weight transfer just a fraction.',
        smooth: 'Let your body flight linger luxuriously before settling the foot at the last instant.',
        latin: 'Delay the hip settle until the very tail end of each beat for syrupy groove.',
        country: 'Relax into the back edge of the tempo—unhurried, warm, and grounded.',
        all: 'Arrive at the very back edge of each beat—unhurried, heavy, and deeply groovy.'
      }
    },
    {
      id: 'driving-ahead',
      name: 'Driving Pocket',
      shortName: 'DRIVE',
      category: 'tempo',
      duration: 4,
      soundType: 'burst',
      kneeHeavy: false,
      voice: 'Drive forward',
      cues: {
        wcs: 'Use crisp, forward-leaning Driving triples with decisive intention down the slot.',
        smooth: 'Project strongly forward through the standing leg for powerful traveling flight.',
        latin: 'Attack the front edge of the clave with crisp, energetic weight transfers.',
        country: 'Build clean forward momentum down line-of-dance with bright, buoyant energy.',
        all: 'Move on the crisp front edge of the beat with unmistakable forward drive.'
      }
    },

    // Breath & Space (Warm Gold)
    {
      id: 'stillness',
      name: 'Total Stillness',
      shortName: 'STILLNESS',
      category: 'space',
      duration: 2,
      soundType: 'freeze',
      kneeHeavy: false,
      voice: 'Stillness',
      cues: {
        wcs: 'Zero footwork, zero styling—just breathe and feel the live connection for 2 beats.',
        smooth: 'Pause cleanly in frame; let musical silence amplify your next movement.',
        latin: 'Stop the hips completely for 2 beats, letting tension gather before exploding back in.',
        country: 'Rest calmly in place together for 2 beats and let the music breathe.',
        all: 'Choose intentional zero movement for 2 beats—alert, calm, and completely present.'
      }
    },
    {
      id: 'suspend',
      name: 'Suspend & Hover',
      shortName: 'SUSPEND',
      category: 'space',
      duration: 2,
      soundType: 'suspend',
      kneeHeavy: false,
      voice: 'Suspend',
      cues: {
        wcs: 'Stretch up and hover through the breath before dropping weight cleanly on the next 1.',
        smooth: 'Hold the peak of your rise weightlessly, delaying the lowering until the exact downbeat.',
        latin: 'Lift softly out of the ribcage and hover before settling hard onto the next beat.',
        country: 'Float upward through the sternum and wait for the musical resolve to drop back in.',
        all: 'Lift and hang weightlessly at the top of a breath before releasing onto the next downbeat.'
      }
    },
    {
      id: 'micro-move',
      name: 'Micro-Movement',
      shortName: 'MICRO',
      category: 'space',
      duration: 4,
      soundType: 'melt',
      kneeHeavy: false,
      voice: 'Micro movement',
      cues: {
        wcs: 'Shrink your patterns to 15% size—tiny steps in place, quiet ribs, whisper-soft connection.',
        smooth: 'Keep feet compact and express the phrase purely through subtle sway and poise.',
        latin: 'Keep the feet tiny underneath you—express the rhythm with subtle rib and shoulder pulses.',
        country: 'Keep movement intimate and close—small steps, quiet frame, big internal groove.',
        all: 'Scale everything down to 15% size—tiny, intricate, whisper-quiet precision.'
      }
    },
    {
      id: 'expand-space',
      name: 'Expand Perimeter',
      shortName: 'EXPAND',
      category: 'space',
      duration: 4,
      soundType: 'suspend',
      kneeHeavy: false,
      voice: 'Expand',
      cues: {
        wcs: 'Use the full length of the slot—generous stretch, open chest, sweeping arm lines.',
        smooth: 'Fill the room with maximum floor coverage, wide frame, and soaring lines.',
        latin: 'Open up big away from your partner with wide reach and generous floor space.',
        country: 'Open your stride and sweep generously across the floor.',
        all: 'Claim the full space around you—wide reach, generous travel, expansive energy.'
      }
    },

    // Partner Conversation (Violet — Toggleable)
    {
      id: 'lead-spotlight',
      name: 'Lead Spotlight',
      shortName: 'LEAD SOLO',
      category: 'partner',
      duration: 4,
      soundType: 'partner',
      kneeHeavy: false,
      voice: 'Lead spotlight',
      cues: {
        wcs: 'Follow anchors steadily and holds clean tone while Lead plays with footwork or timing.',
        smooth: 'Follow maintains calm, luminous poise while Lead shapes a bold musical line.',
        latin: 'Follow grounds cleanly in place while Lead fires off 4 beats of rhythmic play.',
        country: 'Follow holds steady relaxed connection while Lead accents the rhythm.',
        all: 'Follower holds grounded, supportive space while Leader takes the musical microphone.'
      }
    },
    {
      id: 'follow-hijack',
      name: 'Follow Hijack',
      shortName: 'HIJACK',
      category: 'partner',
      duration: 4,
      soundType: 'partner',
      kneeHeavy: false,
      voice: 'Follow hijack',
      cues: {
        wcs: 'Follower playfully steals timing or shape in the anchor/slot—Leader listens and matches!',
        smooth: 'Follower subtly extends a line or delays a turn—Leader frames and honors the choice.',
        latin: 'Follower takes over the rhythmic accent for 4 beats while Leader mirrors and supports.',
        country: 'Follower introduces a slow melt or pause—Leader breathes with it smoothly.',
        all: 'Follower takes the creative lead for 4 beats while Leader listens, frames, and responds.'
      }
    },
    {
      id: 'mirror-echo',
      name: 'Mirror & Echo',
      shortName: 'MIRROR',
      category: 'partner',
      duration: 4,
      soundType: 'partner',
      kneeHeavy: false,
      voice: 'Mirror each other',
      cues: {
        wcs: 'Match each other’s anchor styling, shoulder pulse, or rhythmic footwork down the slot.',
        smooth: 'Move in matching shadow or side-by-side phrasing with unified breath and sway.',
        latin: 'Trade a 2-beat shine or echo your partner’s hip/shoulder accent right back at them.',
        country: 'Match each other’s sway, level change, or walk rhythm in clear unison.',
        all: 'Echo your partner’s exact shape, rhythm, or texture back to them across 4 beats.'
      }
    },
    {
      id: 'shared-freeze',
      name: 'Shared Freeze',
      shortName: 'DUO FREEZE',
      category: 'partner',
      duration: 2,
      soundType: 'freeze',
      kneeHeavy: false,
      voice: 'Shared freeze',
      cues: {
        wcs: 'Arrive at the end of the slot together and freeze in live elastic stretch for 2 beats.',
        smooth: 'Lock into a balanced picture line together—zero wobble, shared breath.',
        latin: 'Hit a synchronized check-and-look together on the beat and hold completely still.',
        country: 'Freeze together in wrap or open promenade for 2 full beats.',
        all: 'Stop simultaneously as a single connected sculpture for 2 beats.'
      }
    },
    {
      id: 'breakaway',
      name: 'Breakaway Solo',
      shortName: 'BREAKAWAY',
      category: 'partner',
      duration: 4,
      soundType: 'partner',
      kneeHeavy: false,
      voice: 'Breakaway',
      cues: {
        wcs: 'Release hands cleanly for 4 beats of solo groove in the slot, then reconnect smoothly.',
        smooth: 'Open into brief side-by-side solo phrasing, keeping eye contact before returning to frame.',
        latin: 'Pop into 4 beats of open shines and reconnect seamlessly right on the downbeat.',
        country: 'Release briefly for playful solo rhythm, then gather calmly back into closed hold.',
        all: 'Release physical contact for 4 beats of connected solo play, then rejoin seamlessly.'
      }
    },

    // Elemental Deck Crossover (Optional Toggle — OFF by default)
    {
      id: 'elem-earth',
      name: 'Earth Shift',
      shortName: 'EARTH',
      category: 'elemental',
      colorOverride: '#c86d44',
      duration: 8,
      soundType: 'earth',
      kneeHeavy: false,
      voice: 'Earth energy',
      cues: {
        wcs: 'Heavy • Grounded • Bound — sink into the floor, press dense weight through your slot.',
        smooth: 'Heavy • Grounded — deep floor pressure, weighted lowering, rich earth-bound swing.',
        latin: 'Heavy • Rooted — pour every step into warm clay with dense, earthy hip settle.',
        country: 'Heavy • Grounded — anchor every stride calmly into the floor.',
        all: 'Earth (Heavy • Grounded • Bound) — press into the floor like warm clay for this Eight.'
      }
    },
    {
      id: 'elem-water',
      name: 'Water Shift',
      shortName: 'WATER',
      category: 'elemental',
      colorOverride: '#2b7a8c',
      duration: 8,
      soundType: 'water',
      kneeHeavy: false,
      voice: 'Water energy',
      cues: {
        wcs: 'Flowing • Continuous • Curved — zero hard stops, pour momentum smoothly through the anchor.',
        smooth: 'Flowing • Liquid — seamless curved pathways spilling effortlessly from step to step.',
        latin: 'Flowing • Continuous — ripple figure-eights smoothly through ribs, hips, and arms.',
        country: 'Flowing • Curved — melt turns and wraps continuously like a winding river.',
        all: 'Water (Flowing • Continuous • Curved) — pour weight seamlessly with zero hard edges.'
      }
    },
    {
      id: 'elem-fire',
      name: 'Fire Shift',
      shortName: 'FIRE',
      category: 'elemental',
      colorOverride: '#d94e36',
      duration: 8,
      soundType: 'fire',
      kneeHeavy: false,
      voice: 'Fire energy',
      cues: {
        wcs: 'Sudden • Sharp • Electric — crisp redirects, snappy rebounds, and percussive triples.',
        smooth: 'Sharp • Decisive — crisp tango-like snaps, clean checks, and bold directional bursts.',
        latin: 'Sharp • Explosive — electric locks, crisp accents, and sudden dynamic contrast.',
        country: 'Sharp • Crisp — bright accents, quick turns, and decisive rhythmic stops.',
        all: 'Fire (Sudden • Sharp • Explosive) — ignite crisp accents and instant rebounds.'
      }
    },
    {
      id: 'elem-air',
      name: 'Air Shift',
      shortName: 'AIR',
      category: 'elemental',
      colorOverride: '#8db9d1',
      duration: 8,
      soundType: 'air',
      kneeHeavy: false,
      voice: 'Air energy',
      cues: {
        wcs: 'Light • Buoyant • Suspended — feather-light connection, whisper-quiet feet, lifted chest.',
        smooth: 'Light • Buoyant — effortless float at the top of rise, skimming softly over the floor.',
        latin: 'Light • Airy — playful lifted steps, buoyant turns, breath-filled upper body.',
        country: 'Light • Lifted — airy glide, whisper-soft frame, buoyant turns.',
        all: 'Air (Light • Buoyant • Suspended) — lift from the sternum and hover on breath.'
      }
    },
    {
      id: 'elem-aether',
      name: 'Aether Shift',
      shortName: 'AETHER',
      category: 'elemental',
      colorOverride: '#7a68a6',
      duration: 8,
      soundType: 'aether',
      kneeHeavy: false,
      voice: 'Aether energy',
      cues: {
        wcs: 'Expansive • Alert • Perimeter — feel the space between you even before hands catch.',
        smooth: 'Expansive • Still — command the full perimeter of the floor with serene presence.',
        latin: 'Expansive • Spacious — carve the air beyond your fingertips and hold luminous stillness.',
        country: 'Expansive • Spacious — unhurried presence filling the room around your partnership.',
        all: 'Aether (Expansive • Still • Perimeter) — sculpt the space around you and your partner.'
      }
    }
  ];

  // Built-in Grooves
  const GROOVES = [
    { id: 'wcs-pocket', name: 'WCS Pocket (Swung)', sub: 'Swung WCS groove — crisp 2 & 4 snare, warm bass' },
    { id: 'wcs-straight', name: 'WCS Straight Groove', sub: 'Modern straight-8th R&B/pop WCS groove' },
    { id: 'slow-blues', name: 'Slow Blues / Lyrical', sub: 'Deep rolling kick & brushed snare' },
    { id: 'upbeat-pop', name: 'Upbeat Pop / Hustle', sub: 'Four-on-the-floor pulse & crisp hi-hat' },
    { id: 'latin-clave', name: 'Latin / Rhythm Clave', sub: 'Woody clave pattern & warm percussion' },
    { id: 'metronome', name: 'Clean Studio Metronome', sub: 'Major 1 bell, Bar 1 woodblock, soft clicks' },
    { id: 'silent', name: 'Silent Visual Only', sub: 'For dancing to room music (Spotify/DJ)' }
  ];

  // Curated Bridge-to-1 Starter Puzzles (for 32-beat phrases)
  const BRIDGE_PUZZLES = [
    {
      title: 'Classic 3-Pattern Gap (12 Beats Left)',
      prompt: 'You danced 6 + 8 + 6 = 20 beats. Build a 12-beat bridge to hit the Major 1!',
      targetEvent: 'sharp-hit',
      starterBlocks: [
        { beats: 6, label: 'Left Side Pass', kind: 'pattern' },
        { beats: 8, label: 'Basic Whip', kind: 'pattern' },
        { beats: 6, label: 'Sugar Push', kind: 'pattern' }
      ]
    },
    {
      title: 'The Awkward 10-Beat Gap',
      prompt: 'You danced 8 + 6 + 8 = 22 beats. Only 10 beats left—how do you catch Major 1 cleanly?',
      targetEvent: 'freeze',
      starterBlocks: [
        { beats: 8, label: 'Basic Whip', kind: 'pattern' },
        { beats: 6, label: 'Underarm Turn', kind: 'pattern' },
        { beats: 8, label: 'Reverse Whip', kind: 'pattern' }
      ]
    },
    {
      title: 'Four 6-Count Patterns (8 Beats Left)',
      prompt: 'Four 6-count basics land you on Beat 24. Fill the final Eight to stick the Freeze on 1!',
      targetEvent: 'shared-freeze',
      starterBlocks: [
        { beats: 6, label: 'Sugar Push', kind: 'pattern' },
        { beats: 6, label: 'Left Side Pass', kind: 'pattern' },
        { beats: 6, label: 'Passing Tuck', kind: 'pattern' },
        { beats: 6, label: 'Underarm Turn', kind: 'pattern' }
      ]
    },
    {
      title: 'The Final 6-Beat Sprint',
      prompt: '26 beats are already gone (6 + 8 + 6 + 6). Choose your final 6 beats to hit the drop!',
      targetEvent: 'accent-melt',
      starterBlocks: [
        { beats: 6, label: 'Left Side Pass', kind: 'pattern' },
        { beats: 8, label: 'Basket Whip', kind: 'pattern' },
        { beats: 6, label: 'Sugar Push', kind: 'pattern' },
        { beats: 6, label: 'Underarm Turn', kind: 'pattern' }
      ]
    },
    {
      title: 'Halfway Improv (16 Beats Left)',
      prompt: 'You finished the first two Eights cleanly (8 + 8 = 16). Design Eights 3 & 4!',
      targetEvent: 'suspend',
      starterBlocks: [
        { beats: 8, label: 'Rolling Sugar Push', kind: 'pattern' },
        { beats: 8, label: 'Basic Whip', kind: 'pattern' }
      ]
    }
  ];

  // Curated Ready-to-Run Studio Lesson Presets
  const STUDIO_PRESETS = [
    {
      id: 'wcs-warmup',
      name: 'WCS 5-Min Phrasing Warm-Up',
      desc: 'Guided Phrase Pulse at 92 BPM with Bar 4 Lift, Beat 17 Melt, and Major 1 Freeze.',
      config: {
        mode: 'pulse',
        styleLens: 'wcs',
        phraseId: '32',
        bpm: 92,
        groove: 'wcs-pocket',
        swing: true,
        bar4Lift: true,
        elementalOn: false,
        partnerOn: false,
        difficulty: 'guided',
        pinnedEvents: {
          1: 'freeze',
          17: 'half-time',
          31: 'suspend'
        }
      }
    },
    {
      id: 'wcs-bridge-lab',
      name: 'WCS Anchor-to-Drop Lab',
      desc: 'Bridge to 1 pre-loaded with 6 + 8 + 6 (12 beats remaining to hit Major 1).',
      config: {
        mode: 'bridge',
        styleLens: 'wcs',
        phraseId: '32',
        bpm: 94,
        groove: 'wcs-pocket',
        swing: true,
        bar4Lift: true,
        elementalOn: false,
        partnerOn: true,
        puzzleIndex: 0
      }
    },
    {
      id: 'partner-hijack',
      name: 'Partner Hijack & Conversation',
      desc: 'Hit Hunter with Partner Prompts active — Spotlight, Hijack, Mirror, Shared Freeze.',
      config: {
        mode: 'hunter',
        styleLens: 'wcs',
        phraseId: '32',
        bpm: 96,
        groove: 'wcs-pocket',
        swing: true,
        bar4Lift: true,
        elementalOn: false,
        partnerOn: true,
        difficulty: 'studio'
      }
    },
    {
      id: 'elemental-fusion',
      name: 'Elemental Musicality Fusion',
      desc: 'Hit Hunter with the Elemental Deck Crossover ON — Earth/Water/Fire/Air/Aether on phrase shifts.',
      config: {
        mode: 'hunter',
        styleLens: 'wcs',
        phraseId: '32',
        bpm: 90,
        groove: 'slow-blues',
        swing: true,
        bar4Lift: true,
        elementalOn: true,
        partnerOn: true,
        difficulty: 'studio'
      }
    },
    {
      id: 'slow-blues-pocket',
      name: 'Slow Blues Pocket & Stillness',
      desc: '78 BPM blues groove focused on Behind the Beat, Half-Time Melt, and Total Stillness.',
      config: {
        mode: 'pulse',
        styleLens: 'wcs',
        phraseId: '32',
        bpm: 78,
        groove: 'slow-blues',
        swing: true,
        bar4Lift: true,
        elementalOn: false,
        partnerOn: false,
        difficulty: 'guided',
        pinnedEvents: {
          1: 'stillness',
          9: 'behind-beat',
          21: 'half-time',
          31: 'suspend'
        }
      }
    },
    {
      id: 'latin-clave-accents',
      name: 'Latin Clave Accents',
      desc: '104 BPM Latin/Rhythm lens with wooden clave groove and sharp punctuation hits.',
      config: {
        mode: 'hunter',
        styleLens: 'latin',
        phraseId: '32',
        bpm: 104,
        groove: 'latin-clave',
        swing: false,
        bar4Lift: true,
        elementalOn: false,
        partnerOn: true,
        difficulty: 'studio'
      }
    }
  ];

  // Student-Friendly Descriptions, Objectives & Step-by-Step Guides per Mode
  const MODE_GUIDES = {
    pulse: {
      badge: 'STEP 1 • FOUNDATION',
      title: 'Phrase Pulse — Feel the 4×8 Musical Story',
      description: 'Most partner dance music moves in repeating 32-beat phrases made of four 8-beat chapters (Eights 1, 2, 3, and 4). This mode makes that hidden structure visible and audible so you always know where you are in the song.',
      objective: 'Learn to hear the Bar 4 turnaround lift and land cleanly on the golden Major 1 without counting frantically in your head.',
      steps: [
        'Press Play (Space) and listen to the chords change at the start of each new Eight.',
        'Watch the highlighted box move—notice the subtle musical lift during Eight 4 (Beats 29–32).',
        'Tap any beat cell to pin your own Freeze, Melt, or Pause, and practice hitting it on time.'
      ],
      beginnerTip: 'New to musicality? Don’t worry about fancy moves yet—just dance your basic walks or sugar pushes and try to pause cleanly on Major 1!'
    },
    hunter: {
      badge: 'STEP 2 • IMPROVISATION',
      title: 'Hit Hunter — React to Surprise Musical Moments',
      description: 'Real songs throw unexpected breaks, slowdowns, and bursts at you. Hit Hunter deals fresh musical prompts onto upcoming beats and gives you a live lookahead warning so you can steer into the moment smoothly.',
      objective: 'Build calm musical reflexes by reading the “UP NEXT” warning 4–8 beats early and landing the prompt without rushing or panicking.',
      steps: [
        'Start on Guided difficulty (gives you a generous 8-beat warning on strong beats).',
        'Press Play and glance at the glowing teleprompter whenever you hear the gentle marimba lookahead chime.',
        'Toggle Partner or ✦ Elemental ON when you’re ready to mix connection play or Earth/Water/Fire/Air/Aether textures!'
      ],
      beginnerTip: 'If you miss a cue, smile and keep moving! Just catching 1 out of 2 cues cleanly is a huge musicality win.'
    },
    bridge: {
      badge: 'STEP 3 • PATTERN MATH',
      title: 'Bridge to 1 — Fit Your Patterns into the 32-Beat Phrase',
      description: 'Because many partner patterns are 6 beats long while music is grouped in 8s, patterns naturally cross over barlines. Bridge to 1 lets you visually stack patterns and +2/+4 extensions to see exactly how to arrive on Major 1.',
      objective: 'Fill the open beat gap so your sequence adds up to 32/32 (Major 1 Locked!), then press Play and dance your blueprint live.',
      steps: [
        'Look at the starter blocks and see how many beats are left before Major 1.',
        'Tap Pattern (6 or 8 ct) and Extension (+2 or +4) buttons below until the badge turns green: 32/32 Locked!',
        'Press Play and watch the playhead highlight each block so you feel how your bridge lands right on Major 1.'
      ],
      beginnerTip: 'Think of +2 and +4 extensions (like an extra anchor stretch or two slow walks) as your “musical shock absorbers” when a drop is coming!'
    },
    track: {
      badge: 'STEP 4 • REAL MUSIC',
      title: 'Track Lab — Sync & Map Your Favorite Songs',
      description: 'Take your phrasing skills straight into real songs! Load an MP3 from your device, use a studio track, or tap along with Spotify/DJ music in the room—then drop hit markers on the song’s real breaks and drops.',
      objective: 'Find the tempo and Major 1 of a real song, mark 2–3 favorite musical moments, and loop-practice hitting them cleanly.',
      steps: [
        'Load an MP3 file (or click Room Music Sync if music is playing on your speakers).',
        'Tap the BPM button along with the beat, then tap “Set Major 1 Here (1)” right on a big downbeat.',
        'Tap “Mark Hit Now (M)” whenever you hear a cool break or drop—click any saved marker chip to jump 4 beats before it and drill it!'
      ],
      beginnerTip: 'If the visual beat drifts slightly ahead or behind your speakers, tap the ← or → Nudge buttons to lock it right into the pocket.'
    }
  };

  // Helper lookup maps
  const EVENT_MAP = {};
  EVENTS.forEach((ev) => { EVENT_MAP[ev.id] = ev; });

  window.PHRASE_PRESETS = {
    STYLE_LENSES,
    PHRASE_CONFIGS,
    EVENT_CATEGORIES,
    EVENTS,
    EVENT_MAP,
    GROOVES,
    BRIDGE_PUZZLES,
    STUDIO_PRESETS,
    MODE_GUIDES
  };
})();
