/**
 * Centralized Image Placeholder Configuration for About Me (Dhanush V.)
 *
 * Replace any path below with your actual final photographs (`./images/...` inside `public/`)
 * without modifying any scroll choreography, GSAP ScrollTrigger logic, or layout code.
 */
export const ABOUT_PLACEHOLDER_ASSETS = {
  /**
   * 1. Main Portrait Placeholder (4:4.6 Polaroid Frame, intended 800x920 or 3:4 portrait).
   */
  mainPortrait: {
    src: "./images/collage/dhanush-portrait.jpg",
    alt: "Dhanush V. — Main Portrait Placeholder",
    caption: "Me, between two deadlines · Photo Placeholder (3:4)",
    recommendedDimensions: "900 x 1100 px (3:4 portrait)",
  },

  /**
   * 2. Full-Body Human Portrait Placeholder (Stage 3: What I Do For The Web, transparent PNG/WebP).
   */
  fullBodyPortrait: {
    src: "./assets/character/toji-standing.webp",
    alt: "Dhanush V. — Full Body Anime Fighter Placeholder",
    recommendedDimensions: "960 x 1440 px transparent PNG/WebP",
  },

  /**
   * 3. Floating Objects Around Portrait in Stage 2 (Organised Chaos).
   */
  floatingObjects: {
    animeCollectible: {
      src: "./assets/character/toji-standing.webp",
      label: "Toji Standing Cutout",
    },
    morningWalkPhoto: {
      src: "./images/wallpapers/wp-coastal-train.jpg",
      label: "Camera · Morning Walk Frame",
    },
    sunglasses: {
      src: "./images/collage/prop-sunglasses.png",
      label: "Sunglasses",
    },
    controller: {
      src: "./images/collage/prop-controller.png",
      label: "Gaming Controller",
    },
    plant: {
      src: "./images/collage/prop-plant.png",
      label: "Studio Plant",
    },
    notebookPhoto: {
      src: "./images/editorial/workspace-code.jpg",
      label: "Laptop & Code Desk",
    },
  },

  /**
   * 4. Off The Screen (Stage 4) Balanced 2x3 Interest Grid (Real Photos + Anime).
   */
  interests: [
    {
      num: "01",
      title: "Gym & Muscle Building",
      voice: "Strength training and progressive overload — show up, track the reps, and let consistency compound.",
      reels: [
        "./images/hobbies/gym-dumbbells.jpg",
        "./images/hobbies/gym-barbell.jpg",
      ],
      hasLightbox: false,
    },
    {
      num: "02",
      title: "Sports & Basketball",
      voice: "Competitive pickup games and teamwork on the court — CHRISPO inter-collegiate captaincy built calm focus under pressure.",
      reels: [
        "./images/hobbies/sports-court.jpg",
        "./images/hobbies/sports.jpg",
      ],
      hasLightbox: false,
    },
    {
      num: "03",
      title: "Gaming",
      voice: "Fast reflexes, sharp level design, and noticing every frame of responsiveness between work sprints.",
      reels: [
        "./images/hobbies/gaming-desk.jpg",
      ],
      hasLightbox: false,
    },
    {
      num: "04",
      title: "Anime",
      voice: "Disciplined character arcs, bold framing, and relentless protagonists — Attack on Titan, One Piece, Naruto & Jujutsu Kaisen.",
      reels: [
        "./images/quotes/quote-self-belief.jpg",
        "./images/quotes/quote-future-horizon.jpg",
        "./images/quotes/quote-surpass-limits.jpg",
      ],
      hasLightbox: false,
    },
    {
      num: "05",
      title: "Creativity",
      voice: "Sketching layouts, framing bold manga typography, and turning raw concepts into sharp visual experiences.",
      reels: [
        "./images/hobbies/creativity-desk.jpg",
        "./images/editorial/process-understand.jpg",
      ],
      hasLightbox: false,
    },
    {
      num: "06",
      title: "Technology",
      voice: "Exploring applied AI agents, SQL automation, and clean full-stack architectures built to solve real bottlenecks.",
      reels: [
        "./images/editorial/workspace-code.jpg",
        "./images/hobbies/gaming-desk.jpg",
      ],
      hasLightbox: false,
    },
  ],
} as const;
