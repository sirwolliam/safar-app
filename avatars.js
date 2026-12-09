/**
 * avatars.js — Safar
 * Shared avatar image set. Single source of truth for the user profile
 * picture (ProfileScreen) AND group avatars (GroupsScreen / GroupDetailScreen),
 * so the two never drift. Moved out of ProfileScreen.jsx where it used to live
 * inline. Image requires resolve from the repo root here.
 */
export const AVATARS = [
  { key: "kaabah",   src: require("./assets/avatars/avatar-kaabah.png")   },
  { key: "moon",     src: require("./assets/avatars/avatar-moon.png")     },
  { key: "mosque",   src: require("./assets/avatars/avatar-mosque.png")   },
  { key: "beads",    src: require("./assets/avatars/avatar-beads.png")    },
  { key: "compass",  src: require("./assets/avatars/avatar-compass.png")  },
  { key: "book",     src: require("./assets/avatars/avatar-book.png")     },
  { key: "lantern",  src: require("./assets/avatars/avatar-lantern.png")  },
  { key: "hands",    src: require("./assets/avatars/avatar-hands.png")    },
  { key: "leaf",     src: require("./assets/avatars/avatar-leaf.png")     },
  { key: "mountain", src: require("./assets/avatars/avatar-mountain.png") },
  { key: "star",     src: require("./assets/avatars/avatar-star.png")     },
  { key: "heart",    src: require("./assets/avatars/avatar-heart.png")    },
  { key: "sun",      src: require("./assets/avatars/avatar-sun.png")      },
  { key: "dove",     src: require("./assets/avatars/avatar-dove.png")     },
  { key: "flower",   src: require("./assets/avatars/avatar-flower.png")   },
  { key: "wave",     src: require("./assets/avatars/avatar-wave.png")     },
];

export function getAvatarSrc(key) {
  const found = AVATARS.find(a => a.key === key);
  return found ? found.src : null;
}
