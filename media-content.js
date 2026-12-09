/**
 * media-content.js — Safar
 * Single source of truth for the Media library.
 * Every URL below was link-checked on 2026-12-09. Saudi Ministry PDF deep links
 * (/-/media/...) were all found dead and must never be reintroduced — link the
 * stable haj.gov.sa pages instead.
 */

export const TOPIC_ORDER = [
  "umrah", "hajj", "planning", "documents",
  "packing", "spiritual", "during", "after",
];

export const MEDIA = [
  // ── Umrah ───────────────────────────────────────────────────────────────────
  {
    id: "umrah-mangera-stepbystep", topic: "umrah", type: "video", featured: true,
    title: "How to Perform Umrah: Step By Step Guide",
    source: "Dr. Mufti Abdur-Rahman ibn Yusuf Mangera",
    url: "https://www.youtube.com/watch?v=p63hNPOsoyk",
    desc: "A credentialed Hanafi scholar walks the whole Umrah in order, from the miqat to trimming the hair.",
    image: require("./assets/tawaf2.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-menk-ihram", topic: "umrah", type: "video",
    title: "Ihram Tutorial: How to Wear Ihram",
    source: "Mufti Menk",
    url: "https://www.youtube.com/watch?v=xDwEERkD50U",
    desc: "Menk physically demonstrates wearing ihram to his own Umrah group — the step first-timers worry about most.",
    image: require("./assets/kaaba_mixed.png"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-ministry-pdf", topic: "umrah", type: "guide",
    title: "Umrah Guide (official PDF)",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/api/pdf/EN-Umrah-Guide.pdf?u=Ly0vbWVkaWEvUHJvamVjdC9IQUpKL1BERi1hbmQtRklMRVMvVW1yYWgtUGFnZS91bXJhaC1oZXJvLWd1aWRlL0VOLVVtcmFoLUd1aWRlLnBkZg==",
    desc: "The Ministry's own Umrah guide, covering preparation, permits and the rites in order.",
    image: require("./assets/kaaba_map.png"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-ministry-pages", topic: "umrah", type: "guide",
    title: "Umrah — official Ministry pages",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Umrah",
    desc: "Official landing page for Umrah guidance, permits and services.",
    image: require("./assets/journey3.png"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-islamweb-howto", topic: "umrah", type: "article",
    title: "How to Perform 'Umrah'",
    source: "Islamweb",
    url: "https://islamweb.net/en/article/136133/how-to-perform-umrah",
    desc: "Sets out the four pillars of Umrah plainly, in the order a pilgrim performs them.",
    image: require("./assets/medina.png"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-seekers-multiple", topic: "umrah", type: "article",
    title: "Can I Perform Multiple Umrahs?",
    source: "SeekersGuidance",
    url: "https://seekersguidance.org/answers/hanafi-fiqh/can-i-perform-multiple-umrahs/",
    desc: "Answers the question nearly everyone asks once they are in Makkah, including entering ihram from Masjid Aisha.",
    image: require("./assets/what_to_expect.jpg"), checkedAt: "2026-12-09",
  },

  // ── Hajj ────────────────────────────────────────────────────────────────────
  {
    id: "hajj-yaqeen-whatishajj", topic: "hajj", type: "article", featured: true,
    title: "What Is Hajj? Understanding the Muslim Pilgrimage",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/read/blog/what-is-hajj-understanding-the-muslim-pilgrimage",
    desc: "A clear overview of Hajj as the fifth pillar and what happens across the days of Dhul Hijjah.",
    image: require("./assets/arafah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-ministry-pages", topic: "hajj", type: "guide",
    title: "Hajj — official Ministry pages",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Hajj",
    desc: "Official landing page for Hajj guidance, visas and permits.",
    image: require("./assets/kaaba_mixed.png"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-pillar5-what", topic: "hajj", type: "video",
    title: "Pillar 5: What is Hajj (Pilgrimage)?",
    source: "Yaqeen Institute · Sh. Abdullah Oduro",
    url: "https://yaqeeninstitute.org/watch/series/dhul-hijjah-playlist/pillar-5-what-is-hajj-pilgrimage",
    desc: "Short, well-produced explainer on what Hajj means and why Muslims travel for it.",
    image: require("./assets/journey3.png"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-pillar5-intro", topic: "hajj", type: "video",
    title: "Pillar 5: Introduction to Hajj (Pilgrimage)",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/watch/series/pillar-5-introduction-to-hajj-pilgrimage",
    desc: "Hajj as a life-changing journey, Malcolm X's experience, and the etiquette of the pilgrimage.",
    image: require("./assets/kaaba_map.png"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-yaqeen-abraham", topic: "hajj", type: "article",
    title: "Living Abraham's Legacy of Hajj",
    source: "Yaqeen Institute · Sh. Ibrahim Hindy & Dr. Nazir Khan",
    url: "https://yaqeeninstitute.org/read/paper/living-abrahams-legacy-relevance-of-rites-and-rituals-in-the-modern-age",
    desc: "A full scholarly paper on why the rites are not empty ritual — for pilgrims who want depth, not instructions.",
    image: require("./assets/medina.png"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-qalam-ep185", topic: "hajj", type: "podcast",
    title: "The Sīrah Podcast EP185: The Farewell Hajj",
    source: "Qalam Institute · Shaykh Abdul Nasir Jangda",
    url: "https://www.qalaminstitute.org/2019/01/seerah-life-of-the-prophet-the-farewell-hajj/",
    desc: "Opens a ten-episode arc walking the Prophet's own Hajj step by step.",
    image: require("./assets/what_to_expect.jpg"), checkedAt: "2026-12-09",
  },

  // ── Planning & Logistics ────────────────────────────────────────────────────
  {
    id: "plan-usembassy", topic: "planning", type: "guide",
    title: "Hajj and Umrah Pilgrimage Travelers",
    source: "U.S. Embassy in Saudi Arabia",
    url: "https://sa.usembassy.gov/hajj-and-umrah-pilgrimage-travelers/",
    desc: "The US government's own page for American pilgrims, confirming Nusuk Hajj is the only official booking route.",
    image: require("./assets/what_to_expect.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "plan-nusuk", topic: "planning", type: "guide",
    title: "Nusuk Hajj — official booking and permit platform",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://hajj.nusuk.sa/",
    desc: "The only official platform for Hajj packages, permits and visas.",
    image: require("./assets/kaaba_map.png"), checkedAt: "2026-12-09",
  },

  // ── Documents & Paperwork ───────────────────────────────────────────────────
  {
    id: "doc-cdc-yellowbook", topic: "documents", type: "guide",
    title: "Saudi Arabia: Hajj and Umrah Pilgrimages",
    source: "CDC Yellow Book 2026",
    url: "https://www.cdc.gov/yellow-book/hcp/africa-middle-east/saudi-arabia-hajj-and-umrah-pilgrimages.html",
    desc: "The authoritative US source on what vaccinations Saudi Arabia requires at the visa stage.",
    image: require("./assets/journey3.png"), checkedAt: "2026-12-09",
  },
  {
    id: "doc-cdc-traveler", topic: "documents", type: "guide",
    title: "Saudi Arabia — Traveler View",
    source: "US Centers for Disease Control and Prevention",
    url: "https://wwwnc.cdc.gov/travel/destinations/traveler/none/saudi-arabia",
    desc: "Plain-language version of the same requirements, including the ACWY meningococcal rule and its timing window.",
    image: require("./assets/medina.png"), checkedAt: "2026-12-09",
  },

  // ── Spiritual Prep ──────────────────────────────────────────────────────────
  {
    id: "spirit-dhulhijjah-webinar", topic: "spiritual", type: "video", featured: true,
    title: "How to Make the Most of Dhul Hijjah",
    source: "Yaqeen Institute · Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.ca/watch/webinar-video/how-to-make-the-most-of-dhul-hijjah-webinar",
    desc: "A practical game plan for the ten days, useful whether or not you are travelling this year.",
    image: require("./assets/arafah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-dontmissthepoint", topic: "spiritual", type: "video",
    title: "Dhul Hijjah: Don't Miss The Point",
    source: "Yaqeen Institute · Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.org/watch/series/khutbahs/dhul-hijjah-dont-miss-the-point-khutbah-by-dr-omar-suleiman",
    desc: "On sincerity, and why the outward act is not the point — the right corrective before departure.",
    image: require("./assets/medina.png"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-hajjoftheheart", topic: "spiritual", type: "video",
    title: "The Hajj of the Heart",
    source: "Yaqeen Institute · Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.org/watch/reflection-video/the-hajj-of-the-heart-virtual-khutbah",
    desc: "Speaks to those who long to go but cannot yet.",
    image: require("./assets/journey3.png"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-sacredinvitation", topic: "spiritual", type: "article",
    title: "A Sacred Invitation: The First 10 Days of Dhul Hijjah",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/read/blog/a-sacred-invitation-what-to-do-in-the-first-10-days-of-dhul-hijjah",
    desc: "Eleven concrete practices drawn from prophetic guidance, each with its source.",
    image: require("./assets/kaaba_mixed.png"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-haddad", topic: "spiritual", type: "article",
    title: "Imam al-Haddad's Counsels on Hajj and 'Umrah",
    source: "SeekersGuidance · Muwasala",
    url: "https://seekersguidance.org/articles/general-artices/haddad_hajj_umrah/",
    desc: "Classical counsel on travelling and worship on the road, from a tradition of spiritual guidance rather than fiqh alone.",
    image: require("./assets/what_to_expect.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-qalam-khutbah", topic: "spiritual", type: "podcast",
    title: "Khutbah: Preparing for the 10 Days of Dhul Hijjah",
    source: "Qalam Institute Podcast",
    url: "https://podcasts.apple.com/us/podcast/khutbah-preparing-for-the-10-days-of-dhul-hijjah/id424397634?i=1000709067086",
    desc: "A single self-contained episode rather than a series — easy to finish on one commute.",
    image: require("./assets/kaaba_map.png"), checkedAt: "2026-12-09",
  },
  {
    id: "spirit-benefits-animation", topic: "spiritual", type: "video",
    title: "Spiritual Benefits of Hajj Rituals",
    source: "Yaqeen Institute · Dr. Nazir Khan & Sh. Ibrahim Hindy",
    url: "https://yaqeeninstitute.org/watch/animation/spiritual-benefits-of-hajj-rituals-infographic-video",
    desc: "A short animation linking each rite to what it is meant to cultivate — good for families and children.",
    image: require("./assets/tawaf2.jpg"), checkedAt: "2026-12-09",
  },

  // ── During Your Trip ────────────────────────────────────────────────────────
  {
    id: "trip-awareness-guides", topic: "during", type: "guide",
    title: "Official Awareness Guides",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Awareness-Center/Awareness-Guides",
    desc: "The Ministry's full guide library — Mina, the Jamarat, Al-Masjid Al-Haram, Makkah and Madinah landmarks, financial and cyber awareness.",
    image: require("./assets/kaaba_map.png"), checkedAt: "2026-12-09",
  },

  // ── Reflection & After ──────────────────────────────────────────────────────
  {
    id: "after-badr-signs", topic: "after", type: "article",
    title: "Signs of an Accepted Hajj",
    source: "Shaykh 'Abdur-Razzaaq al-Badr · Fatwa-Online",
    url: "https://www.fatwa-online.com/signs-of-an-accepted-hajj/",
    desc: "The two signs — one during the Hajj, one after it — stated plainly and without sentimentality.",
    image: require("./assets/medina.png"), checkedAt: "2026-12-09",
  },
  {
    id: "after-uthaymeen-signs", topic: "after", type: "article",
    title: "Signs of an Accepted Hajj or 'Umrah",
    source: "Shaykh Ibn Uthaymeen · Fatwa-Online",
    url: "https://www.fatwa-online.com/signs-of-an-accepted-hajj-or-umrah/",
    desc: "Companion piece on the inward signs of acceptance, for pilgrims anxious about whether theirs counted.",
    image: require("./assets/journey3.png"), checkedAt: "2026-12-09",
  },
  {
    id: "after-pinnacle", topic: "after", type: "video", featured: true,
    title: "The Pinnacle of Hajj",
    source: "Yaqeen Institute · Sh. Yasir Fahmy",
    url: "https://yaqeeninstitute.org/watch/series/my-hajj-story/the-pinnacle-of-hajj-myhajjstory",
    desc: "A first-person account of the walk back from Arafah — the emotional register most how-to content misses.",
    image: require("./assets/arafah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "after-convert", topic: "after", type: "article",
    title: "Convert Connection: Dhul Hijjah Reflections",
    source: "Yaqeen Institute · Sh. Abdullah Oduro",
    url: "https://yaqeeninstitute.org/read/blog/convert-connection-dhul-hijjah-reflections-with-sh-abdullah-oduro",
    desc: "Written for converts observing Dhul Hijjah without Muslim family.",
    image: require("./assets/what_to_expect.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "after-qalam-ep189", topic: "after", type: "podcast",
    title: "Seerah EP189: The Farewell Hajj — The Sermon",
    source: "Qalam Institute · Shaykh Abdul Nasir Jangda",
    url: "https://www.qalaminstitute.org/2019/02/seerah-life-of-the-prophet-the-farewell-hajj-the-sermon-part-1/",
    desc: "The Farewell Sermon unpacked — the natural thing to sit with after returning home.",
    image: require("./assets/kaaba_mixed.png"), checkedAt: "2026-12-09",
  },
  {
    id: "after-aboutislam", topic: "after", type: "article",
    title: "3 Signs of an Accepted Hajj",
    source: "AboutIslam",
    url: "https://aboutislam.net/reading-islam/living-islam/3-signs-of-an-accepted-hajj/",
    desc: "A gentler, more pastoral treatment of the same theme.",
    image: require("./assets/tawaf2.jpg"), checkedAt: "2026-12-09",
  },
];

export function getMediaById(id) {
  return MEDIA.find((m) => m.id === id) ?? null;
}
