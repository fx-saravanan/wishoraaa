import { ASSETS } from "./assets";

export const CATEGORIES = ["All", "Romantic", "Friendship", "Family", "Celebration", "Elegant", "Magical"] as const;
export type Category = Exclude<(typeof CATEGORIES)[number], "All">;

export type Template = {
  id: string;
  name: string;
  subtitle: string;
  category: Category;
  quote: string;
  description: string;
  image?: string;
  /** CSS gradient used as the card/greeting backdrop */
  gradient: string;
  /** Visual identity: accent colour, text alignment, heading style, floating-particle style, frame */
  accent: string;
  align: "center" | "left";
  headingClass: string;
  ambient: "embers" | "sparkles" | "hearts" | "stars" | "confetti" | "bells";
  frameClass: string;
};

export const TEMPLATES: Template[] = [
  { id: "midnight-gala", name: "Midnight Gala", subtitle: "Champagne & Gold", category: "Elegant",
    quote: "To midnight toasts & timeless beginnings.",
    description: "Champagne gold foil accents paired with deep nocturnal glassmorphism for formal New Year wishes.",
    image: ASSETS.gala, gradient: "radial-gradient(circle at 50% 0%, #3b2f12 0%, #101222 70%)",
    accent: "#f2ca50", align: "center", headingClass: "tracking-[0.04em]", ambient: "sparkles", frameClass: "border border-primary/40 shadow-[inset_0_0_0_6px_rgba(16,18,34,0.9),inset_0_0_0_7px_rgba(242,202,80,0.35)]" },
  { id: "golden-hour", name: "Golden Hour", subtitle: "Warm Candlelight", category: "Friendship",
    quote: "Here’s to another year of shared adventures.",
    description: "Warm amber gradients and luminous serif typography designed for close friends and confidants.",
    image: ASSETS.sparklers, gradient: "radial-gradient(circle at 50% 0%, #4a3204 0%, #101222 70%)",
    accent: "#ffb454", align: "left", headingClass: "italic", ambient: "embers", frameClass: "border-l-4 border-[#ffb454]/70" },
  { id: "velvet-rose", name: "Velvet Rose", subtitle: "Plum & Rose",  category: "Romantic",
    quote: "Every midnight feels brighter with you.",
    description: "Soft plum-purple ambient glow and poetic framing crafted for intimate New Year declarations.",
    gradient: "radial-gradient(circle at 50% 0%, #553489 0%, #101222 70%)",
    accent: "#f4a6c8", align: "center", headingClass: "italic", ambient: "hearts", frameClass: "border border-[#f4a6c8]/30" },
  { id: "starlight-minimal", name: "Starlight Minimal", subtitle: "Quietly Luminous", category: "Magical",
    quote: "2027 — Quietly Luminous.",
    description: "Generous negative space, crisp editorial hierarchy, and a whisper of gold for modern minimalists.",
    image: ASSETS.celestial, gradient: "radial-gradient(circle at 50% 0%, #272939 0%, #0b0d1c 70%)",
    accent: "#d5bbff", align: "left", headingClass: "uppercase tracking-[0.18em] !text-[26px]", ambient: "stars", frameClass: "border-t border-secondary/40" },
  { id: "confetti-pop", name: "Confetti Pop", subtitle: "Gold & Lavender", category: "Celebration",
    quote: "Pop the cork, let’s make it iconic!",
    description: "Spirited metallic shimmer and buoyant celebratory energy for lively group and party greetings.",
    image: ASSETS.confetti, gradient: "radial-gradient(circle at 50% 0%, #3d1b71 0%, #101222 70%)",
    accent: "#ffe088", align: "center", headingClass: "font-semibold", ambient: "confetti", frameClass: "border-2 border-dashed border-[#ffe088]/50" },
  { id: "royal-heritage", name: "Royal Heritage", subtitle: "Royal Purple & Stars", category: "Family",
    quote: "Warmth, gratitude & home for the New Year.",
    description: "Heirloom-inspired framing with warm candlelight tones, crafted for family milestones and traditions.",
    image: ASSETS.envelope, gradient: "radial-gradient(circle at 50% 0%, #574500 0%, #101222 70%)",
    accent: "#e9c349", align: "center", headingClass: "", ambient: "bells", frameClass: "border-y-2 border-[#e9c349]/50" },
  { id: "rosewater-dawn", name: "Rosewater Dawn", subtitle: "Blush & Moonlight", category: "Romantic",
    quote: "My favourite first of the year is you.",
    description: "A blush-and-plum dawn glow with gentle sparkle, made for tender, heartfelt New Year notes.",
    gradient: "radial-gradient(circle at 50% 0%, #6b2a4a 0%, #14101f 72%)",
    accent: "#ffb3c1", align: "left", headingClass: "italic", ambient: "sparkles", frameClass: "border border-[#ffb3c1]/35" },
  { id: "cheers-crew", name: "Cheers Crew", subtitle: "Teal & Confetti", category: "Friendship",
    quote: "Cheers to the people who make every year better.",
    description: "Fresh teal energy and falling confetti for the group chat, the squad and the ride-or-dies.",
    gradient: "radial-gradient(circle at 50% 0%, #0f4a47 0%, #0d1220 72%)",
    accent: "#7ee8c6", align: "center", headingClass: "font-semibold", ambient: "confetti", frameClass: "border-2 border-[#7ee8c6]/40" },
  { id: "hearth-lantern", name: "Hearth Lantern", subtitle: "Amber & Home", category: "Family",
    quote: "May our home stay full of light and laughter.",
    description: "Glowing lantern amber and drifting embers for family dinners, grandparents and old traditions.",
    gradient: "radial-gradient(circle at 50% 0%, #5a2d0c 0%, #14101a 72%)",
    accent: "#ffcf8a", align: "center", headingClass: "", ambient: "embers", frameClass: "border border-[#ffcf8a]/40" },
  { id: "fireworks-finale", name: "Fireworks Finale", subtitle: "Magenta & Sparks", category: "Celebration",
    quote: "Three, two, one — let the sky light up!",
    description: "A bold magenta night sky with bursting sparks, built for the loudest countdown of the year.",
    gradient: "radial-gradient(circle at 50% 0%, #4a1260 0%, #0e0f1f 72%)",
    accent: "#ff7ab8", align: "center", headingClass: "font-semibold uppercase tracking-[0.08em]", ambient: "sparkles", frameClass: "border-2 border-[#ff7ab8]/40" },
  { id: "obsidian-pearl", name: "Obsidian & Pearl", subtitle: "Black Tie", category: "Elegant",
    quote: "A new year, quietly extraordinary.",
    description: "Deep obsidian with pearl-white typography — restrained, formal and effortlessly refined.",
    gradient: "radial-gradient(circle at 50% 0%, #26283a 0%, #080910 75%)",
    accent: "#e6e6f0", align: "left", headingClass: "uppercase tracking-[0.14em] !text-[26px]", ambient: "stars", frameClass: "border-b border-[#e6e6f0]/40" },
  { id: "aurora-borealis", name: "Aurora Borealis", subtitle: "Northern Lights", category: "Magical",
    quote: "May this year shimmer with wonder.",
    description: "Shifting aurora greens over a polar night sky, for wishes that feel like a little bit of magic.",
    gradient: "radial-gradient(circle at 30% 0%, #0f5c5c 0%, #101a33 55%, #0a0c18 100%)",
    accent: "#8af5d0", align: "center", headingClass: "italic", ambient: "stars", frameClass: "border-t-2 border-[#8af5d0]/40" },
];

export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

export type QuickMessage = { label: string; text: string; rel?: readonly string[] };
export const QUICK_MESSAGES: QuickMessage[] = [
  { label: "Warm & Luminous", text: "As midnight chimes, may this new year bring you quiet moments of joy, bold adventures, and dreams that unfold like starlight." },
  { label: "Bold Beginnings", text: "New year, new chapter. May you chase every big idea and say yes to the brave things ahead." },
  { label: "Grateful Heart", text: "Thank you for being part of my year. Wishing you health, peace and a heart full of gratitude in the year to come." },
  { label: "Midnight Toast", text: "Here is to everything we are yet to discover together. Happy New Year!" },
  { label: "Love Note", rel: ["Romantic"], text: "Every year with you feels like the best one yet. Here is to more late nights, early mornings and a lifetime of us." },
  { label: "My Person", rel: ["Romantic"], text: "You turned my ordinary days into my favourite memories. Happy New Year, my love — I can’t wait for everything ahead." },
  { label: "Still Here", rel: ["Friend", "Classmate"], text: "Another year of inside jokes, terrible ideas and great memories. Thanks for always being there. Happy New Year!" },
  { label: "Next Adventure", rel: ["Friend", "Classmate"], text: "New year, same chaos, better plans. Let’s make this one our most unforgettable yet." },
  { label: "Home & Heart", rel: ["Family"], text: "Thank you for every meal, every hug and every lesson. May the new year fill our home with health and happiness." },
  { label: "With Gratitude", rel: ["Family"], text: "You have always been my safe place. Wishing you a year of peace, good health and everything that makes you smile." },
  { label: "Team Spirit", rel: ["Colleague", "Classmate"], text: "Thank you for a year of great teamwork. Wishing you success, balance and plenty of well-earned breaks in the new year." },
  { label: "Fresh Start", rel: ["Colleague"], text: "May the new year bring you new opportunities, growth and the recognition you deserve. Happy New Year!" },
];
