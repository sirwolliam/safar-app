/**
 * media-content.js — Safar
 * Single source of truth for the Media library. 49 items.
 * Every URL link-checked 2026-12-09. Saudi Ministry /-/media/ PDF deep links were all
 * found dead — never reintroduce them; link the stable haj.gov.sa pages instead.
 * `yt` holds the YouTube id where there is one; MediaScreen loads the real thumbnail
 * from https://img.youtube.com/vi/<yt>/ and falls back when it cannot.
 * `image` is present only where a chosen photograph exists. Items without one render a
 * generated tile. To promote an item, just add image: require("./assets/<file>").
 */

export const TOPIC_ORDER = [
  "umrah", "hajj", "planning", "documents",
  "packing", "spiritual", "during", "after",
];

export const MEDIA = [
  // ── umrah ─────────────────────────────────────────────────────────────
  {
    id: "how-to-perform-umrah-step-by-step-guide", topic: "umrah", type: "video", featured: true,
    title: "How to Perform Umrah: Step By Step Guide",
    source: "Dr. Mufti Abdur-Rahman ibn Yusuf Mangera (YouTube)",
    url: "https://www.youtube.com/watch?v=p63hNPOsoyk",
    desc: "A credentialed Hanafi scholar walks the whole Umrah in order, from the miqat to trimming the hair.",
    yt: "p63hNPOsoyk", checkedAt: "2026-12-09",
  },
  {
    id: "ihram-tutorial-how-to-wear-ihram", topic: "umrah", type: "video",
    title: "Ihram Tutorial: How to Wear Ihram",
    source: "Mufti Menk (YouTube)",
    url: "https://www.youtube.com/watch?v=xDwEERkD50U",
    desc: "Menk physically demonstrates wearing ihram to his own Umrah group, which is the step first-timers worry about most.",
    yt: "xDwEERkD50U", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-guide-official-pdf", topic: "umrah", type: "guide",
    title: "Umrah Guide (official PDF)",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/api/pdf/EN-Umrah-Guide.pdf?u=Ly0vbWVkaWEvUHJvamVjdC9IQUpKL1BERi1hbmQtRklMRVMvVW1yYWgtUGFnZS91bXJhaC1oZXJvLWd1aWRlL0VOLVVtcmFoLUd1aWRlLnBkZg==",
    desc: "The Ministry's own Umrah guide. Note this is a wrapped /api/pdf/ link - if it ever breaks, fall back to the Umrah pages below.",
    image: require("./assets/media/umrah-guide-official-pdf.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "umrah-official-ministry-pages", topic: "umrah", type: "guide",
    title: "Umrah - official Ministry pages",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Umrah",
    desc: "Stable official landing page for Umrah guidance, permits and services. Safe to ship because it does not rot like the PDF paths.",
    image: require("./assets/media/umrah-official-ministry-pages.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "how-to-perform-umrah", topic: "umrah", type: "article",
    title: "How to Perform 'Umrah'",
    source: "Islamweb",
    url: "https://islamweb.net/en/article/136133/how-to-perform-umrah",
    desc: "Sets out the four pillars of Umrah plainly, in the order a pilgrim performs them.",
    image: require("./assets/media/how-to-perform-umrah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "can-i-perform-multiple-umrahs", topic: "umrah", type: "article",
    title: "Can I Perform Multiple Umrahs?",
    source: "SeekersGuidance",
    url: "https://seekersguidance.org/answers/hanafi-fiqh/can-i-perform-multiple-umrahs/",
    desc: "Answers the question nearly everyone asks once they are in Makkah, including entering ihram from Masjid Aisha.",
    image: require("./assets/media/can-i-perform-multiple-umrahs.jpg"), checkedAt: "2026-12-09",
  },
  // ── hajj ──────────────────────────────────────────────────────────────
  {
    id: "what-is-hajj-understanding-the-muslim-pilgrimage", topic: "hajj", type: "article", featured: true,
    title: "What Is Hajj? Understanding the Muslim Pilgrimage",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/read/blog/what-is-hajj-understanding-the-muslim-pilgrimage",
    desc: "A clear, current overview of Hajj as the fifth pillar and what happens across the days of Dhul Hijjah.",
    image: require("./assets/media/what-is-hajj-understanding-the-muslim-pilgrimage.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "hajj-official-ministry-pages", topic: "hajj", type: "guide",
    title: "Hajj - official Ministry pages",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Hajj",
    desc: "Stable official landing page for Hajj guidance, visas and permits. Replaces the Hajj Awareness Guide and UK Handbook PDFs, both of which are dead.",
    image: require("./assets/media/hajj-official-ministry-pages.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "pillar-5-what-is-hajj-pilgrimage", topic: "hajj", type: "video",
    title: "Pillar 5: What is Hajj (Pilgrimage)?",
    source: "Yaqeen Institute / Sh. Abdullah Oduro",
    url: "https://yaqeeninstitute.org/watch/series/dhul-hijjah-playlist/pillar-5-what-is-hajj-pilgrimage",
    desc: "Short, well-produced explainer on what Hajj means and why Muslims travel for it.",
    image: require("./assets/media/pillar-5-what-is-hajj-pilgrimage.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "pillar-5-introduction-to-hajj-pilgrimage", topic: "hajj", type: "video",
    title: "Pillar 5: Introduction to Hajj (Pilgrimage)",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/watch/series/pillar-5-introduction-to-hajj-pilgrimage",
    desc: "Covers Hajj as a life-changing journey, Malcolm X's experience and the etiquette of Hajj.",
    image: require("./assets/media/pillar-5-introduction-to-hajj-pilgrimage.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "living-abrahams-legacy-of-hajj-relevance-of-rites-an", topic: "hajj", type: "article",
    title: "Living Abraham's Legacy of Hajj: Relevance of Rites and Rituals in the Modern Age",
    source: "Yaqeen Institute / Sh. Ibrahim Hindy and Dr. Nazir Khan",
    url: "https://yaqeeninstitute.org/read/paper/living-abrahams-legacy-relevance-of-rites-and-rituals-in-the-modern-age",
    desc: "A full scholarly paper on why the rites are not empty ritual, for pilgrims who want depth rather than instructions.",
    image: require("./assets/media/living-abrahams-legacy-of-hajj-relevance-of-rites-an.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "the-sirah-podcast-ep185-the-farewell-hajj", topic: "hajj", type: "podcast",
    title: "The Sirah Podcast EP185: The Farewell Hajj",
    source: "Qalam Institute / Shaykh Abdul Nasir Jangda",
    url: "https://www.qalaminstitute.org/2019/01/seerah-life-of-the-prophet-the-farewell-hajj/",
    desc: "Opens a ten-episode arc walking the Prophet's own Hajj step by step - the single best long-form Hajj listen in English.",
    image: require("./assets/media/the-sirah-podcast-ep185-the-farewell-hajj.jpg"), checkedAt: "2026-12-09",
  },
  // ── planning ──────────────────────────────────────────────────────────
  {
    id: "hajj-and-umrah-pilgrimage-travelers", topic: "planning", type: "guide",
    title: "Hajj and Umrah Pilgrimage Travelers",
    source: "U.S. Embassy and Consulates in Saudi Arabia",
    url: "https://sa.usembassy.gov/hajj-and-umrah-pilgrimage-travelers/",
    desc: "The US government's own page for American pilgrims, confirming Nusuk Hajj is the only official booking route.",
    // Shares the CDC image deliberately: passport, visa and vaccination
    // requirements are the subject of both items. One file, required twice.
    image: require("./assets/media/saudi-arabia-traveler-view.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "nusuk-hajj-official-booking-and-permit-platform", topic: "planning", type: "guide",
    title: "Nusuk Hajj - official booking and permit platform",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://hajj.nusuk.sa/",
    desc: "The only official platform for Hajj packages, permits and visas; named as such by both the Ministry and the US Embassy.",
    image: require("./assets/media/nusuk-hajj-official-booking-and-permit-platform.jpg"), checkedAt: "2026-12-09",
  },
  // ── documents ─────────────────────────────────────────────────────────
  {
    id: "saudi-arabia-hajj-and-umrah-pilgrimages-cdc-yellow-b", topic: "documents", type: "guide",
    title: "Saudi Arabia: Hajj and Umrah Pilgrimages (CDC Yellow Book 2026)",
    source: "US Centers for Disease Control and Prevention",
    url: "https://www.cdc.gov/yellow-book/hcp/africa-middle-east/saudi-arabia-hajj-and-umrah-pilgrimages.html",
    desc: "The authoritative US source on what vaccinations Saudi Arabia requires at the visa stage.",
    image: require("./assets/media/saudi-arabia-hajj-and-umrah-pilgrimages-cdc-yellow-b.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "saudi-arabia-traveler-view", topic: "documents", type: "guide",
    title: "Saudi Arabia - Traveler View",
    source: "US Centers for Disease Control and Prevention",
    url: "https://wwwnc.cdc.gov/travel/destinations/traveler/none/saudi-arabia",
    desc: "Plain-language version of the same requirements, including the ACWY meningococcal rule and its timing window.",
    image: require("./assets/media/saudi-arabia-traveler-view.jpg"), checkedAt: "2026-12-09",
  },
  // ── spiritual ─────────────────────────────────────────────────────────
  {
    id: "how-to-make-the-most-of-dhul-hijjah-webinar", topic: "spiritual", type: "video",
    title: "How to Make the Most of Dhul Hijjah (Webinar)",
    source: "Yaqeen Institute / Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.ca/watch/webinar-video/how-to-make-the-most-of-dhul-hijjah-webinar",
    desc: "A practical game plan for the ten days, useful whether or not the listener is travelling this year.",
    image: require("./assets/media/how-to-make-the-most-of-dhul-hijjah-webinar.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "dhul-hijjah-dont-miss-the-point-khutbah", topic: "spiritual", type: "video",
    title: "Dhul Hijjah: Don't Miss The Point (Khutbah)",
    source: "Yaqeen Institute / Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.org/watch/series/khutbahs/dhul-hijjah-dont-miss-the-point-khutbah-by-dr-omar-suleiman",
    desc: "On sincerity and why the outward act is not the point - the right corrective before departure.",
    image: require("./assets/media/dhul-hijjah-dont-miss-the-point-khutbah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "the-hajj-of-the-heart-virtual-khutbah", topic: "spiritual", type: "video",
    title: "The Hajj of the Heart (Virtual Khutbah)",
    source: "Yaqeen Institute / Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.org/watch/reflection-video/the-hajj-of-the-heart-virtual-khutbah",
    desc: "Speaks directly to those who long to go but cannot yet, which is a real part of Safar's audience.",
    image: require("./assets/media/the-hajj-of-the-heart-virtual-khutbah.jpg"), yt: "2_SKI5DxbJs", checkedAt: "2026-12-09",
  },
  {
    id: "a-sacred-invitation-what-to-do-in-the-first-10-days", topic: "spiritual", type: "article",
    title: "A Sacred Invitation: What to Do in the First 10 Days of Dhul Hijjah",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/read/blog/a-sacred-invitation-what-to-do-in-the-first-10-days-of-dhul-hijjah",
    desc: "Eleven concrete practices drawn from prophetic guidance, each with its source.",
    image: require("./assets/media/a-sacred-invitation-what-to-do-in-the-first-10-days.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "imam-al-haddads-counsels-on-hajj-and-umrah", topic: "spiritual", type: "article",
    title: "Imam al-Haddad's Counsels on Hajj and 'Umrah",
    source: "SeekersGuidance / Muwasala",
    url: "https://seekersguidance.org/articles/general-artices/haddad_hajj_umrah/",
    desc: "Classical counsel on travelling and worship on the road, from a tradition of spiritual guidance rather than fiqh alone.",
    image: require("./assets/media/imam-al-haddads-counsels-on-hajj-and-umrah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "khutbah-preparing-for-the-10-days-of-dhul-hijjah", topic: "spiritual", type: "podcast",
    title: "Khutbah: Preparing for the 10 Days of Dhul Hijjah",
    source: "Qalam Institute Podcast",
    url: "https://podcasts.apple.com/us/podcast/khutbah-preparing-for-the-10-days-of-dhul-hijjah/id424397634?i=1000709067086",
    desc: "A single, self-contained episode rather than a series - easy to finish on one commute.",
    image: require("./assets/media/khutbah-preparing-for-the-10-days-of-dhul-hijjah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "spiritual-benefits-of-hajj-rituals-animation", topic: "spiritual", type: "video",
    title: "Spiritual Benefits of Hajj Rituals (Animation)",
    source: "Yaqeen Institute / Dr. Nazir Khan and Sh. Ibrahim Hindy",
    url: "https://yaqeeninstitute.org/watch/animation/spiritual-benefits-of-hajj-rituals-infographic-video",
    desc: "Very short animated piece linking each rite to what it is meant to cultivate - good for families and children.",
    image: require("./assets/media/spiritual-benefits-of-hajj-rituals-animation.jpg"), yt: "a8SIL-_f21k", checkedAt: "2026-12-09",
  },
  // ── during ────────────────────────────────────────────────────────────
  {
    id: "official-awareness-guides-library", topic: "during", type: "guide",
    title: "Official Awareness Guides library",
    source: "Saudi Ministry of Hajj and Umrah",
    url: "https://haj.gov.sa/en/Awareness-Center/Awareness-Guides",
    desc: "One card covering the Ministry's whole guide library - Mina, Jamarat, Al-Masjid Al-Haram, Makkah and Madinah landmarks, financial and cyber awareness. Replaces the three dead per-site PDFs.",
    image: require("./assets/media/official-awareness-guides-library.jpg"), checkedAt: "2026-12-09",
  },
  // ── after ─────────────────────────────────────────────────────────────
  {
    id: "signs-of-an-accepted-hajj", topic: "after", type: "article",
    title: "Signs of an Accepted Hajj",
    source: "Fatwa-Online / Shaykh 'Abdur-Razzaaq al-Badr",
    url: "https://www.fatwa-online.com/signs-of-an-accepted-hajj/",
    desc: "The two signs - one during the Hajj, one after it - stated plainly and without sentimentality.",
    image: require("./assets/media/signs-of-an-accepted-hajj.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "signs-of-an-accepted-hajj-or-umrah", topic: "after", type: "article",
    title: "Signs of an Accepted Hajj or 'Umrah",
    source: "Fatwa-Online / Shaykh Ibn Uthaymeen",
    url: "https://www.fatwa-online.com/signs-of-an-accepted-hajj-or-umrah/",
    desc: "Companion piece on the inward signs of acceptance, for pilgrims anxious about whether theirs counted.",
    image: require("./assets/media/signs-of-an-accepted-hajj-or-umrah.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "the-pinnacle-of-hajj-myhajjstory", topic: "after", type: "video", featured: true,
    title: "The Pinnacle of Hajj (#MyHajjStory)",
    source: "Yaqeen Institute / Sh. Yasir Fahmy",
    url: "https://yaqeeninstitute.org/watch/series/my-hajj-story/the-pinnacle-of-hajj-myhajjstory",
    desc: "A first-person account of the walk back from Arafah - the emotional register most 'how to' content misses.",
    image: require("./assets/media/the-pinnacle-of-hajj-myhajjstory.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "convert-connection-dhul-hijjah-reflections-with-sh-a", topic: "after", type: "article",
    title: "Convert Connection: Dhul Hijjah Reflections with Sh. Abdullah Oduro",
    source: "Yaqeen Institute",
    url: "https://yaqeeninstitute.org/read/blog/convert-connection-dhul-hijjah-reflections-with-sh-abdullah-oduro",
    desc: "Written for converts observing Dhul Hijjah without Muslim family - a real and underserved slice of the US audience.",
    image: require("./assets/media/convert-connection-dhul-hijjah-reflections-with-sh-a.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "seerah-ep189-the-farewell-hajj-the-sermon-part-1", topic: "after", type: "podcast",
    title: "Seerah EP189: The Farewell Hajj - The Sermon, Part 1",
    source: "Qalam Institute / Shaykh Abdul Nasir Jangda",
    url: "https://www.qalaminstitute.org/2019/02/seerah-life-of-the-prophet-the-farewell-hajj-the-sermon-part-1/",
    desc: "The Farewell Sermon unpacked - the natural thing to sit with after returning home.",
    image: require("./assets/media/seerah-ep189-the-farewell-hajj-the-sermon-part-1.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "3-signs-of-an-accepted-hajj", topic: "after", type: "article",
    title: "3 Signs of an Accepted Hajj",
    source: "AboutIslam",
    url: "https://aboutislam.net/reading-islam/living-islam/3-signs-of-an-accepted-hajj/",
    desc: "Gentler, more pastoral treatment of the same theme. Still awaiting your call - AboutIslam is mainstream but not an institution of the same standing as the others.",
    image: require("./assets/media/3-signs-of-an-accepted-hajj.jpg"), checkedAt: "2026-12-09",
  },
  {
    id: "lessons-from-hajj-2025", topic: "after", type: "video",
    title: "Lessons from Hajj 2025",
    source: "Mufti Menk",
    url: "https://www.youtube.com/watch?v=LdVyP-YU1fk",
    desc: "Jumu'ah lecture at Masjid Al Falaah, Harare, drawing out what the Hajj season leaves behind.",
    duration: "21:56", yt: "LdVyP-YU1fk", checkedAt: "2026-12-09",
  },
  // ── hajj ──────────────────────────────────────────────────────────────
  {
    id: "why-the-day-of-arafah-is-unlike-any-other", topic: "hajj", type: "video",
    title: "Why the Day of Arafah Is Unlike Any Other",
    source: "Yaqeen Institute / Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=KgMiS4lYehQ",
    desc: "Three minutes on why Arafah is the heart of Hajj and the day Allah frees most from the Fire.",
    duration: "3:25", yt: "KgMiS4lYehQ", checkedAt: "2026-12-09",
  },
  // ── during ────────────────────────────────────────────────────────────
  {
    id: "i-captured-the-journey-of-a-lifetime-the-hajj-docume", topic: "during", type: "video", featured: true,
    title: "I CAPTURED the Journey of a LIFETIME: The Hajj Documentary",
    source: "OnePath Network",
    url: "https://www.youtube.com/watch?v=OhsVEqFxC4E",
    desc: "Follows a pilgrim from Australia through Ihram, Mina, Arafah, Muzdalifah and the Jamarat - the best look at what the days actually feel like.",
    duration: "36:44", yt: "OhsVEqFxC4E", checkedAt: "2026-12-09",
  },
  // ── hajj ──────────────────────────────────────────────────────────────
  {
    id: "how-5-days-of-hajj-transforms-you", topic: "hajj", type: "video",
    title: "How 5 Days of Hajj Transforms You",
    source: "Mufti Menk",
    url: "https://www.youtube.com/watch?v=_Dlqh6vUmko",
    desc: "Recorded in Harare in 2026 - the most recent of Menk's Hajj talks.",
    duration: "24:52", yt: "_Dlqh6vUmko", checkedAt: "2026-12-09",
  },
  // ── spiritual ─────────────────────────────────────────────────────────
  {
    id: "the-best-duas-for-the-day-of-arafah", topic: "spiritual", type: "video",
    title: "The Best Du'as for the Day of Arafah",
    source: "Yaqeen Institute / Dr. Omar Suleiman",
    url: "https://yaqeeninstitute.org/watch/series/the-best-duas-for-the-day-of-arafah-a-dua-away",
    desc: "Ep.9 of the A Du'a Away series. Opens by making clear the Day of Arafah is not only for those on Hajj.",
    image: require("./assets/media/the-best-duas-for-the-day-of-arafah.jpg"), duration: "10:22", yt: "tvrw_BGNiro", checkedAt: "2026-12-09",
  },
  {
    id: "the-best-dua-on-arafah", topic: "spiritual", type: "video",
    title: "The Best Dua On Arafah",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=VmK-LX-MZIU",
    desc: "A 38-second version of the above - useful as a quick prompt on the day itself.",
    duration: "0:38", yt: "VmK-LX-MZIU", checkedAt: "2026-12-09",
  },
  {
    id: "the-most-important-day-of-your-life", topic: "spiritual", type: "video",
    title: "The Most Important Day of Your Life",
    source: "Dr. Omar Suleiman & Mufti Menk",
    url: "https://www.youtube.com/watch?v=GuUMcijelm8",
    desc: "Built on Aisha's narration that there is no day on which Allah frees more people from the Fire than Arafah.",
    duration: "17:17", yt: "GuUMcijelm8", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-1-renew-your-intentions", topic: "spiritual", type: "video", featured: true,
    title: "Umrah and Hajj 101 (1): Renew Your Intentions",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=S8U4GyPK4SY",
    desc: "Part 1 of an eleven-part step-by-step series. Starts where it should - with intention.",
    duration: "5:24", yt: "S8U4GyPK4SY", checkedAt: "2026-12-09",
  },
  // ── packing ───────────────────────────────────────────────────────────
  {
    id: "umrah-and-hajj-101-2-what-to-bring-preparing-your-wi", topic: "packing", type: "video",
    title: "Umrah and Hajj 101 (2): What To Bring & Preparing Your Will",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=q9fKw81oTp8",
    desc: "Part 2. Covers what to pack, what not to, settling debts and preparing a will. The only credible packing guidance from a scholar rather than a travel blog.",
    duration: "12:47", yt: "q9fKw81oTp8", checkedAt: "2026-12-09",
  },
  // ── spiritual ─────────────────────────────────────────────────────────
  {
    id: "umrah-and-hajj-101-3-a-test-of-your-patience", topic: "spiritual", type: "video",
    title: "Umrah and Hajj 101 (3): A Test of Your Patience",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=7kq9tZ0Sdtc",
    desc: "Part 3. Short and worth it - sets expectations about crowds and frustration before you go.",
    duration: "2:51", yt: "7kq9tZ0Sdtc", checkedAt: "2026-12-09",
  },
  // ── umrah ─────────────────────────────────────────────────────────────
  {
    id: "umrah-and-hajj-101-4-the-fiqh-vocabulary", topic: "umrah", type: "video",
    title: "Umrah and Hajj 101 (4): The Fiqh & Vocabulary",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=TcFKEEwE_b8",
    desc: "Part 4. Defines the terms every pilgrim hears but few have had explained.",
    duration: "9:27", yt: "TcFKEEwE_b8", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-5-how-to-start", topic: "umrah", type: "video",
    title: "Umrah and Hajj 101 (5): How to Start",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=0ZQHvQK4E7Y",
    desc: "Part 5. Entering ihram and the first steps on arrival.",
    duration: "8:06", yt: "0ZQHvQK4E7Y", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-6-the-dos-and-donts", topic: "umrah", type: "video",
    title: "Umrah and Hajj 101 (6): The Do's and Don'ts",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=Bddm7fTNjGE",
    desc: "Part 6. What breaks ihram and what does not.",
    duration: "13:37", yt: "Bddm7fTNjGE", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-7-how-to-perform-tawaf", topic: "umrah", type: "video",
    title: "Umrah and Hajj 101 (7): How To Perform Tawaf",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=7DezT6AEnmA",
    desc: "Part 7. Tawaf step by step, filmed on location.",
    duration: "12:01", yt: "7DezT6AEnmA", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-8-finishing-your-umrah", topic: "umrah", type: "video",
    title: "Umrah and Hajj 101 (8): Finishing Your Umrah",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=SkGfdaISom4",
    desc: "Part 8. Sa'y, trimming and coming out of ihram.",
    duration: "10:50", yt: "SkGfdaISom4", checkedAt: "2026-12-09",
  },
  // ── hajj ──────────────────────────────────────────────────────────────
  {
    id: "umrah-and-hajj-101-9-arafah-a-day-of-dua", topic: "hajj", type: "video",
    title: "Umrah and Hajj 101 (9): Arafah, A Day of Du'a",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=kOGzTd2v78U",
    desc: "Part 9. The day of Arafah and how to spend it.",
    duration: "10:12", yt: "kOGzTd2v78U", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-10-eid-day-through-the-days-of-ta", topic: "hajj", type: "video",
    title: "Umrah and Hajj 101 (10): Eid Day Through the Days of Tashreeq",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=onriPh18GR8",
    desc: "Part 10. The order of acts on Eid day and the days that follow.",
    duration: "11:18", yt: "onriPh18GR8", checkedAt: "2026-12-09",
  },
  {
    id: "umrah-and-hajj-101-11-farewell-tawaf", topic: "hajj", type: "video",
    title: "Umrah and Hajj 101 (11): Farewell Tawaf",
    source: "Dr. Omar Suleiman",
    url: "https://www.youtube.com/watch?v=_0APbUNmdSM",
    desc: "Part 11, the finale. Leaving Makkah properly.",
    duration: "8:11", yt: "_0APbUNmdSM", checkedAt: "2026-12-09",
  },
  {
    id: "this-is-why-you-must-go-for-hajj", topic: "hajj", type: "video",
    title: "This is why you MUST go for HAJJ",
    source: "Mufti Menk",
    url: "https://www.youtube.com/watch?v=JgPrbZ8HcAc",
    desc: "Menk on why the obligation is worth rearranging your life for - the motivational entry point for someone still deciding.",
    duration: "21:06", yt: "JgPrbZ8HcAc", checkedAt: "2026-12-09",
  },
];

export function getMediaById(id) {
  return MEDIA.find((m) => m.id === id) ?? null;
}
