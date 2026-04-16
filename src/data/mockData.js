export const mockArticles = [
    {
        id: "1", title: "Le PSG s'impose en Ligue des Champions face à Barcelone",
        summary: "Une victoire historique du Paris Saint-Germain qui bat le FC Barcelone 3-1 au Parc des Princes. Dembélé auteur d'un doublé spectaculaire.",
        source: "L'Équipe", sport: "Football", date: "2026-04-16", importance: "haute", aiScore: 95,
        tags: ["PSG", "Ligue des Champions", "Dembélé"],
    },
    {
        id: "2", title: "Roland-Garros : le tableau dévoilé, Djokovic tête de série n°1",
        summary: "Le tirage au sort de Roland-Garros a été effectué. Djokovic pourrait affronter Alcaraz en demi-finale.",
        source: "Eurosport", sport: "Tennis", date: "2026-04-16", importance: "haute", aiScore: 88,
        tags: ["Roland-Garros", "Djokovic", "Alcaraz"],
    },
    {
        id: "3", title: "NBA : les Lakers éliminent les Warriors en playoffs",
        summary: "LeBron James réalise un triple-double historique pour envoyer les Lakers au second tour des playoffs.",
        source: "ESPN", sport: "Basketball", date: "2026-04-15", importance: "haute", aiScore: 92,
        tags: ["NBA", "Lakers", "LeBron James"],
    },
    {
        id: "4", title: "Tournoi des Six Nations : la France vise le Grand Chelem",
        summary: "Le XV de France affronte l'Angleterre à Twickenham avec l'objectif du Grand Chelem en ligne de mire.",
        source: "Midi Olympique", sport: "Rugby", date: "2026-04-15", importance: "moyenne", aiScore: 78,
        tags: ["Six Nations", "XV de France", "Grand Chelem"],
    },
    {
        id: "5", title: "Athlétisme : nouveau record du monde du 100m en salle",
        summary: "L'athlète jamaïcain Thompson bat le record du monde du 100m en salle avec un temps de 9.78s.",
        source: "World Athletics", sport: "Athlétisme", date: "2026-04-14", importance: "haute", aiScore: 85,
        tags: ["Record", "100m", "Athlétisme"],
    },
    {
        id: "6", title: "Ligue 1 : l'OM recrute un attaquant prometteur",
        summary: "L'Olympique de Marseille officialise le transfert d'un jeune attaquant brésilien pour 25M€.",
        source: "RMC Sport", sport: "Football", date: "2026-04-14", importance: "moyenne", aiScore: 72,
        tags: ["OM", "Transfert", "Ligue 1"],
    },
    {
        id: "7", title: "Tour de France 2026 : le parcours officiel révélé",
        summary: "L'ASO dévoile le tracé du Tour de France 2026 avec 5 arrivées au sommet dans les Alpes et les Pyrénées.",
        source: "Cyclism'Actu", sport: "Cyclisme", date: "2026-04-13", importance: "moyenne", aiScore: 68,
        tags: ["Tour de France", "Cyclisme", "ASO"],
    },
    {
        id: "8", title: "Natation : Marchand pulvérise son propre record",
        summary: "Léon Marchand améliore son record du monde du 400m 4 nages lors des championnats de France.",
        source: "France TV Sport", sport: "Natation", date: "2026-04-13", importance: "haute", aiScore: 90,
        tags: ["Marchand", "Record", "Natation"],
    },
    {
        id: "9", title: "Euro 2028 : les qualifications commencent",
        summary: "Le tirage au sort des éliminatoires de l'Euro 2028 place la France dans un groupe relevé.",
        source: "UEFA", sport: "Football", date: "2026-04-12", importance: "basse", aiScore: 55,
        tags: ["Euro 2028", "Qualifications", "France"],
    },
    {
        id: "10", title: "Wimbledon : rénovation du Court Central achevée",
        summary: "Le All England Club annonce la fin des travaux de modernisation du Court Central de Wimbledon.",
        source: "BBC Sport", sport: "Tennis", date: "2026-04-12", importance: "basse", aiScore: 45,
        tags: ["Wimbledon", "Court Central"],
    },
];
export const mockSources = [
    { id: "1", name: "L'Équipe", url: "https://lequipe.fr/rss", type: "rss", sport: "Football", active: true, lastCollect: "2026-04-16 08:30", articlesCount: 342 },
    { id: "2", name: "Eurosport", url: "https://eurosport.com/api", type: "api", sport: "Tennis", active: true, lastCollect: "2026-04-16 09:00", articlesCount: 218 },
    { id: "3", name: "ESPN", url: "https://espn.com", type: "scraping", sport: "Basketball", active: true, lastCollect: "2026-04-16 07:45", articlesCount: 456 },
    { id: "4", name: "RMC Sport", url: "https://rmcsport.bfmtv.com/rss", type: "rss", sport: "Football", active: true, lastCollect: "2026-04-16 08:15", articlesCount: 189 },
    { id: "5", name: "Midi Olympique", url: "https://midi-olympique.fr/rss", type: "rss", sport: "Rugby", active: false, lastCollect: "2026-04-15 22:00", articlesCount: 97 },
    { id: "6", name: "World Athletics", url: "https://worldathletics.org/api", type: "api", sport: "Athlétisme", active: true, lastCollect: "2026-04-16 06:00", articlesCount: 134 },
];
export const mockUsers = [
    { id: "1", name: "Ahmed Benali", email: "ahmed@isic.ma", role: "admin", lastLogin: "2026-04-16 09:30", active: true },
    { id: "2", name: "Fatima Zahra", email: "fatima@isic.ma", role: "editor", lastLogin: "2026-04-16 08:15", active: true },
    { id: "3", name: "Youssef Amrani", email: "youssef@isic.ma", role: "viewer", lastLogin: "2026-04-15 17:45", active: true },
    { id: "4", name: "Sara Idrissi", email: "sara@isic.ma", role: "editor", lastLogin: "2026-04-14 10:00", active: false },
];
export const mockLogs = [
    { id: "1", timestamp: "2026-04-16 09:30:12", type: "success", message: "Collecte L'Équipe terminée — 12 nouveaux articles", source: "Collecteur RSS" },
    { id: "2", timestamp: "2026-04-16 09:15:45", type: "info", message: "Analyse IA lancée sur 25 articles", source: "Module IA" },
    { id: "3", timestamp: "2026-04-16 08:45:03", type: "warning", message: "Source Midi Olympique indisponible — retry dans 30min", source: "Collecteur RSS" },
    { id: "4", timestamp: "2026-04-16 08:30:00", type: "success", message: "Revue de presse du jour générée", source: "Générateur" },
    { id: "5", timestamp: "2026-04-16 07:00:00", type: "error", message: "Échec de connexion à ESPN — timeout", source: "Scraper" },
    { id: "6", timestamp: "2026-04-15 23:59:59", type: "info", message: "Sauvegarde quotidienne effectuée", source: "Système" },
];
export const mockSchedules = [
    { id: "1", name: "Collecte L'Équipe", cron: "*/30 * * * *", source: "L'Équipe", active: true, lastRun: "2026-04-16 09:30", nextRun: "2026-04-16 10:00" },
    { id: "2", name: "Collecte Eurosport", cron: "0 */1 * * *", source: "Eurosport", active: true, lastRun: "2026-04-16 09:00", nextRun: "2026-04-16 10:00" },
    { id: "3", name: "Collecte ESPN", cron: "0 */2 * * *", source: "ESPN", active: true, lastRun: "2026-04-16 08:00", nextRun: "2026-04-16 10:00" },
    { id: "4", name: "Analyse IA quotidienne", cron: "0 6 * * *", source: "Module IA", active: true, lastRun: "2026-04-16 06:00", nextRun: "2026-04-17 06:00" },
    { id: "5", name: "Génération revue de presse", cron: "30 8 * * *", source: "Générateur", active: true, lastRun: "2026-04-16 08:30", nextRun: "2026-04-17 08:30" },
];
export const mockDailyStats = [
    { date: "10 Avr", articles: 28, sources: 6, sports: 5 },
    { date: "11 Avr", articles: 35, sources: 6, sports: 7 },
    { date: "12 Avr", articles: 42, sources: 5, sports: 6 },
    { date: "13 Avr", articles: 31, sources: 6, sports: 5 },
    { date: "14 Avr", articles: 38, sources: 6, sports: 6 },
    { date: "15 Avr", articles: 45, sources: 6, sports: 7 },
    { date: "16 Avr", articles: 52, sources: 6, sports: 7 },
];
