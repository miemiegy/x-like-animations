// Shared presets for both content script and popup UI
globalThis.X_LIKE_PRESETS = [
  {
    id: 'christmas-2026',
    emoji: '🦌',
    name: 'Christmas Reindeer',
    nameZh: '2026 圣诞小驯鹿',
    tag: '2026 Holiday',
    lottieUrl: 'https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026_sakura_0.json',
    iconUrl: 'https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026.png',
  },
  {
    id: 'newyear-2027',
    emoji: '🎉',
    name: 'New Year 2027',
    nameZh: '2027 新年限定',
    tag: '2027',
    lottieUrl: 'https://raw.githubusercontent.com/miemiegy/x-like-animations/main/animations/newyear-2027.json',
    iconUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024.png',
  },
  {
    id: 'newyear-2024',
    emoji: '🎆',
    name: 'New Year Fireworks',
    nameZh: '跨年烟花',
    tag: 'New Year',
    lottieUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024_sakura_0.json',
    iconUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024.png',
  },
  {
    id: 'football-2026',
    emoji: '🏈',
    name: 'Football',
    nameZh: '橄榄球限定',
    tag: 'Sports',
    lottieUrl: 'https://abs.twimg.com/hashflags/2026FootballCustomLikeEvergreenv3/2026FootballCustomLikeEvergreenv3_sakura_0.json',
    iconUrl: 'https://abs.twimg.com/hashflags/2026FootballCustomLikeEvergreenv3/2026FootballCustomLikeEvergreenv3.png',
  },
];

globalThis.X_LIKE_DEFAULTS = {
  enabled: true,
  activeId: 'christmas-2026',
  useCustomStaticIcon: false,
  customSource: '',
};
