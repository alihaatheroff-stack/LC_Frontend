// Shared feature data for V1 System landing + dedicated pages.
// Order matches the in-app step nav: Past → Current → Goals → Coordinator → Encounter.

export interface SystemFeature {
  slug: string;
  number: number;
  emoji: string;
  navLabel: string; // short label for header tabs
  title: string;
  tagline: string;
  shortBody: string;
  image: string;
  detail: {
    intro: string;
    problem: string[];
    solution: string;
    howItWorks: string[];
    benefits: string[];
    invitation: string;
  };
}

export const SYSTEM_FEATURES: SystemFeature[] = [
  {
    slug: "past",
    number: 1,
    emoji: "📖📝🕶️📜",
    navLabel: "Past",
    title: "Anonymous Story-Telling",
    tagline: "Your story matters. Your healing starts here.",
    shortBody:
      "Perhaps you have been carrying your past alone. Perhaps you have been judged, misunderstood, or ignored. Life Coordination gives you a safe place to tell your story — anonymous, camera off, no performance required.",
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200&q=80&auto=format&fit=crop",
    detail: {
      intro: "Your Story Matters. Your Healing Starts Here.",
      problem: [
        "Perhaps you have a story that has never been fully told.",
        "Perhaps you have wounds that have never been fully healed.",
        "Perhaps you have tried to move forward, but your past keeps pulling you back.",
        "You have been told to 'just get over it' or 'leave it in the past.' But you know it is not that simple.",
        "You need to process it. You need to name it. You need to be heard.",
      ],
      solution:
        "Life Coordination gives you a safe place to tell your story. You can stay anonymous. You can leave your camera off. You do not have to perform. You do not have to pretend. You simply share your raw, honest past. Then, you see it through 8 powerful perspectives: the Bible's take, the Church's take, what is good, what is harmful, what AI observes, your own reframed reflection, what the reader can learn, and what action you can take now. Your story is not just for you. It is for the next person walking through the same fire.",
      howItWorks: [
        "First, you write your raw story without editing or censoring.",
        "Second, you view your story through 8 different perspectives.",
        "Third, you reframe your story through a biblical lens.",
        "Fourth, you choose to share it anonymously or unveiled to help others.",
      ],
      benefits: [
        "You gain clarity and freedom from your past.",
        "You stop carrying shame that was never yours.",
        "You help others by sharing your journey.",
        "You become part of a community that understands.",
      ],
      invitation:
        "Your story is not too messy for God. And it is not too messy for us. You do not have to be perfect. You just have to be honest. Your story could be the roadmap someone else needs to survive tonight.",
    },
  },
  {
    slug: "current",
    number: 2,
    emoji: "📝🖊️📅🎙️",
    navLabel: "Present",
    title: "Journal",
    tagline: "Your life. Right now.",
    shortBody:
      "Your present is the bridge between your past and your future. You cannot cross what you refuse to name. The Journal is where you name it. Where you face it. Where you finally let it go.",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&q=80&auto=format&fit=crop",
    detail: {
      intro: "Your Life. Right Now.",
      problem: [
        "Perhaps you are not processing your present.",
        "Perhaps you are numb, distracted, or overwhelmed.",
        "Perhaps you know you need to reflect, but you do not know how to start.",
        "Perhaps you have tried journaling before, but you never stuck with it.",
        "Perhaps you need something that works with your life, not against it.",
      ],
      solution:
        "Daily check-ins. Honest reflections. Voice or video notes. The Journal meets you where you are and helps you name what is happening right now. AI detects patterns over time and brings them to light — not to condemn, but to help you see what you could not see on your own.",
      howItWorks: [
        "First, you choose your current state: Thriving, Persevering, Neutral, or Challenged.",
        "Second, you write or record your journal entry.",
        "Third, AI detects patterns over time.",
        "Fourth, your journal becomes your testimony in progress.",
      ],
      benefits: [
        "You process your present reality.",
        "You stop avoiding what needs to be faced.",
        "You see patterns you could not see on your own.",
        "You build a record of your journey.",
      ],
      invitation:
        "'I'll journal later' becomes 'I'll never journal.' A gentle reminder helps you show up for your own healing. Five minutes of honest journaling is worth hours of wandering thoughts.",
    },
  },
  {
    slug: "goals",
    number: 3,
    emoji: "🎯⬆️🌟📖",
    navLabel: "Future",
    title: "Future",
    tagline: "Your future. Your purpose.",
    shortBody:
      "Most people plan their future based on fear, trauma, or the world's expectations. Life Coordination helps you plan based on what God says about you.",
    image:
      "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1200&q=80&auto=format&fit=crop",
    detail: {
      intro: "Your Future. Your Purpose.",
      problem: [
        "Perhaps you do not know what God wants for you.",
        "Perhaps you are planning your future based on fear, anxiety, or what others expect.",
        "Perhaps you are tired of setting goals that do not matter.",
        "Perhaps you want to live with purpose, but you do not know how to find it.",
      ],
      solution:
        "Set goals that align with your calling. Track your progress with a simple slider. Link every goal to a WLB category. Believe first, then see. This is the most difficult lesson in the Christian life. It is also the most essential.",
      howItWorks: [
        "First, you declare God's calling for your life.",
        "Second, you set goals that align with that calling.",
        "Third, you track your progress from 0% to 100%.",
        "Fourth, you link every goal to a WLB category.",
      ],
      benefits: [
        "You discover your calling.",
        "You set goals that actually matter.",
        "You track your progress without shame.",
        "You live with purpose and direction.",
      ],
      invitation:
        "Mark 11:24 says, 'Believe that ye receive them, and ye shall have them.' Most people reverse this. They want to see healing first, then believe. Jesus says believe first, then see.",
    },
  },
  {
    slug: "coordinator",
    number: 4,
    emoji: "🔗🧠✅📋",
    navLabel: "Coordinator",
    title: "The Coordinator",
    tagline: "Your life, connected.",
    shortBody:
      "Fragmentation is the enemy of transformation. Perhaps your past, your present, and your future live in separate boxes — and that is why you feel stuck. The Coordinator connects them.",
    image:
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80&auto=format&fit=crop",
    detail: {
      intro: "Your Life, Connected.",
      problem: [
        "Perhaps your life is fragmented.",
        "Perhaps your past, present, and future do not connect.",
        "Perhaps you feel stuck, unsure of your next step.",
        "Perhaps you have tried to figure it out on your own, but you keep hitting the same walls.",
        "Perhaps you need someone to connect the dots for you.",
      ],
      solution:
        "The Coordinator reads your story, your journal, and your goals. It generates an alignment score and an actionable checklist. It connects the dots you could not see on your own. It alerts your accountability partner so you are never alone in your journey.",
      howItWorks: [
        "First, the Coordinator reads your past, present, and future.",
        "Second, it generates an alignment score.",
        "Third, it creates an actionable checklist.",
        "Fourth, it alerts your accountability partner.",
      ],
      benefits: [
        "You see how your past, present, and future connect.",
        "You get a clear alignment score.",
        "You receive a personalized action plan.",
        "You are supported by an accountability partner.",
      ],
      invitation:
        "Intention without accountability is just wishful thinking. The Coordinator gently persists — not to shame, but to shepherd. The Good Shepherd goes after the one who wandered. And He finds you every time.",
    },
  },
  {
    slug: "encounter",
    number: 5,
    emoji: "🎥🤝🛡️🔒",
    navLabel: "Encounter",
    title: "Encounter",
    tagline: "Meet your people. Find your tribe.",
    shortBody:
      "The most honest conversations happen with strangers. A stranger does not know your story. Perhaps you can say what you cannot say to your small group. Random. Anonymous. One-time connections for prayer. Just two humans, one conversation.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80&auto=format&fit=crop",
    detail: {
      intro: "Meet Your People. Find Your Tribe.",
      problem: [
        "Perhaps you are isolated.",
        "Perhaps you have no one who truly understands you.",
        "Perhaps the people in your life do not share your faith, your struggles, or your values.",
        "Perhaps you have tried to connect, but you keep coming up empty.",
        "Perhaps you are tired of being alone.",
      ],
      solution:
        "A purpose-driven way to meet others who share your interests and your faith. You are matched with someone on a similar journey. AI breaks the ice. You have a real conversation. You reflect and grow. It is safe. It is anonymous. It is intentional.",
      howItWorks: [
        "First, you are matched with someone on a similar journey.",
        "Second, AI suggests conversation starters.",
        "Third, you have a real conversation.",
        "Fourth, you reflect on what you learned.",
      ],
      benefits: [
        "You meet people who truly understand you.",
        "You break out of isolation.",
        "You have real, honest conversations.",
        "You grow through reflection.",
      ],
      invitation:
        "One conversation can change everything. Sometimes the person you need to meet is not in your church. Sometimes they are a stranger who understands because they have walked the same road. Camera off is always an option. No face required. No name required. Just your heart.",
    },
  },
];

export const HERO_SLIDES = [
  "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542202229-7d93c33f5d07?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1920&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1920&q=80&auto=format&fit=crop",
];
