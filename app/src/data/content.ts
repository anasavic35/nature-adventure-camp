import { publicAsset } from "./publicAsset";

/**
 * Site content lives here. The public pages and the admin screens read this
 * data instead of Supabase. Bump CONTENT_VERSION when you change the seed so
 * browsers drop an older local copy.
 */
export const CONTENT_VERSION = 4;

export interface TagRecord {
  id: string;
  name: string;
  name_sr: string;
  name_bs: string;
  name_de: string;
  name_en: string;
  created_at: string;
}

export interface TourRecord {
  id: string;
  name: string;
  name_sr: string;
  name_bs: string;
  name_de: string;
  name_en: string;
  description: string;
  description_sr: string;
  description_bs: string;
  description_de: string;
  description_en: string;
  location: string;
  location_sr: string;
  location_bs: string;
  location_de: string;
  location_en: string;
  image_url: string;
  price: string;
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface ActivityRecord {
  id: string;
  name: string;
  name_sr: string;
  name_bs: string;
  name_de: string;
  name_en: string;
  description: string;
  description_sr: string;
  description_bs: string;
  description_de: string;
  description_en: string;
  location: string;
  location_sr: string;
  location_bs: string;
  location_de: string;
  location_en: string;
  image_url: string;
  price: string;
  date: string;
  created_at: string;
}

export interface JoinRecord {
  id: string;
  tour_id?: string;
  activity_id?: string;
  tag_id: string;
}

export interface TeamRecord {
  id: string;
  nameSurname: string;
  description: string;
  description_sr: string;
  description_bs: string;
  description_de: string;
  description_en: string;
  image_url: string;
  created_at: string;
}

export interface FaqRecord {
  id: string;
  question_sr: string;
  question_bs: string;
  question_de: string;
  question_en: string;
  answer_sr: string;
  answer_bs: string;
  answer_de: string;
  answer_en: string;
  created_at: string;
}

export interface ValueRecord {
  id: string;
  value: string;
  value_bs: string;
  value_de: string;
  value_en: string;
  description: string;
  description_bs: string;
  description_de: string;
  description_en: string;
  created_at: string;
}

export interface GalleryImage {
  name: string;
  url: string;
  created_at: string;
}

const camp1 = publicAsset("/camp1.webp");
const camp2 = publicAsset("/camp2.webp");
const camp3 = publicAsset("/camp3.webp");
const camp4 = publicAsset("/camp4.webp");
const hero = publicAsset("/hero-image.webp");
const heroCamp = publicAsset("/hero-image-camp.JPG");
const ferata = publicAsset("/ferata.webp");
const hiking = publicAsset("/hiking.webp");
const climbing = publicAsset("/climbing.webp");

export const tags: TagRecord[] = [
  {
    id: "tag-rafting",
    name: "Rafting",
    name_sr: "Rafting",
    name_bs: "Rafting",
    name_de: "Rafting",
    name_en: "Rafting",
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tag-hiking",
    name: "Planinarenje",
    name_sr: "Planinarenje",
    name_bs: "Planinarenje",
    name_de: "Wandern",
    name_en: "Hiking",
    created_at: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "tag-camp",
    name: "Kamp",
    name_sr: "Kamp",
    name_bs: "Kamp",
    name_de: "Camp",
    name_en: "Camp",
    created_at: "2026-01-03T00:00:00.000Z",
  },
  {
    id: "tag-mountains",
    name: "Planine",
    name_sr: "Planine",
    name_bs: "Planine",
    name_de: "Berge",
    name_en: "Mountains",
    created_at: "2026-01-04T00:00:00.000Z",
  },
  {
    id: "tag-climbing",
    name: "Penjanje",
    name_sr: "Penjanje",
    name_bs: "Penjanje",
    name_de: "Klettern",
    name_en: "Climbing",
    created_at: "2026-01-05T00:00:00.000Z",
  },
];

export const tours: TourRecord[] = [
  {
    id: "tour-tara",
    name: "Rafting na Tari",
    name_sr: "Rafting na Tari",
    name_bs: "Rafting na Tari",
    name_de: "Rafting auf der Tara",
    name_en: "Rafting on the Tara",
    description:
      "Dva dana na najdubljem kanjonu Evrope. Vožnja gumenim čamcem, kamp uz reku i večera kraj vatre.",
    description_sr:
      "Dva dana na najdubljem kanjonu Evrope. Vožnja gumenim čamcem, kamp uz reku i večera kraj vatre.",
    description_bs:
      "Dva dana na najdubljem kanjonu Evrope. Vožnja gumenim čamcem, kamp uz rijeku i večera kraj vatre.",
    description_de:
      "Zwei Tage in der tiefsten Schlucht Europas. Schlauchbootfahrt, Camp am Fluss und Abendessen am Feuer.",
    description_en:
      "Two days in Europe's deepest canyon. A rafting run, a riverside camp, and dinner by the fire.",
    location: "Kanjon Tare",
    location_sr: "Kanjon Tare",
    location_bs: "Kanjon Tare",
    location_de: "Tara-Schlucht",
    location_en: "Tara Canyon",
    image_url: hero,
    price: "89",
    start_date: "2027-06-12",
    end_date: "2027-06-13",
    created_at: "2026-03-01T00:00:00.000Z",
  },
  {
    id: "tour-durmitor",
    name: "Uspon na Durmitor",
    name_sr: "Uspon na Durmitor",
    name_bs: "Uspon na Durmitor",
    name_de: "Aufstieg auf den Durmitor",
    name_en: "Durmitor ascent",
    description:
      "Planinarska tura do vidikovaca Durmitora. Tempo je umeren, a staze vode preko livada i krečnjačkih vrhova.",
    description_sr:
      "Planinarska tura do vidikovaca Durmitora. Tempo je umeren, a staze vode preko livada i krečnjačkih vrhova.",
    description_bs:
      "Planinarska tura do vidikovaca Durmitora. Tempo je umjeren, a staze vode preko livada i krečnjačkih vrhova.",
    description_de:
      "Wanderung zu den Aussichtspunkten des Durmitor. Gemäßigtes Tempo über Wiesen und Kalkgipfel.",
    description_en:
      "A hike to Durmitor's viewpoints. A moderate pace across meadows and limestone peaks.",
    location: "Durmitor",
    location_sr: "Durmitor",
    location_bs: "Durmitor",
    location_de: "Durmitor",
    location_en: "Durmitor",
    image_url: hiking,
    price: "65",
    start_date: "2027-07-04",
    end_date: "2027-07-05",
    created_at: "2026-03-02T00:00:00.000Z",
  },
  {
    id: "tour-weekend",
    name: "Vikend u kampu",
    name_sr: "Vikend u kampu",
    name_bs: "Vikend u kampu",
    name_de: "Wochenende im Camp",
    name_en: "Weekend at camp",
    description:
      "Dva dana u kampu: šator, zajednički obroci, kratke šetnje i veče uz vatru. Pogodno i za prvi izlazak u prirodu.",
    description_sr:
      "Dva dana u kampu: šator, zajednički obroci, kratke šetnje i veče uz vatru. Pogodno i za prvi izlazak u prirodu.",
    description_bs:
      "Dva dana u kampu: šator, zajednički obroci, kratke šetnje i večer uz vatru. Pogodno i za prvi izlazak u prirodu.",
    description_de:
      "Zwei Tage im Camp: Zelt, gemeinsame Mahlzeiten, kurze Wanderungen und ein Abend am Feuer. Auch für den ersten Ausflug geeignet.",
    description_en:
      "Two days at camp: a tent, shared meals, short walks, and an evening by the fire. A good first trip outdoors.",
    location: "Nature Adventure Camp",
    location_sr: "Nature Adventure Camp",
    location_bs: "Nature Adventure Camp",
    location_de: "Nature Adventure Camp",
    location_en: "Nature Adventure Camp",
    image_url: camp1,
    price: "55",
    start_date: "2027-05-22",
    end_date: "2027-05-23",
    created_at: "2026-03-03T00:00:00.000Z",
  },
];

export const activities: ActivityRecord[] = [
  {
    id: "activity-hiking",
    name: "Planinarska tura",
    name_sr: "Planinarska tura",
    name_bs: "Planinarska tura",
    name_de: "Wanderung",
    name_en: "Guided hike",
    description:
      "Poludnevni uspon sa vodičem. Staza je označena, a grupa ide tempom koji odgovara početnicima.",
    description_sr:
      "Poludnevni uspon sa vodičem. Staza je označena, a grupa ide tempom koji odgovara početnicima.",
    description_bs:
      "Poludnevni uspon sa vodičem. Staza je označena, a grupa ide tempom koji odgovara početnicima.",
    description_de:
      "Halbtägiger Aufstieg mit Guide. Der Weg ist markiert, das Tempo passt für Einsteiger.",
    description_en:
      "A half-day guided climb. The trail is marked and the pace suits beginners.",
    location: "Durmitor",
    location_sr: "Durmitor",
    location_bs: "Durmitor",
    location_de: "Durmitor",
    location_en: "Durmitor",
    image_url: camp3,
    price: "30",
    date: "2027-07-11",
    created_at: "2026-04-02T00:00:00.000Z",
  },
  {
    id: "activity-climbing",
    name: "Penjanje po stenama",
    name_sr: "Penjanje po stenama",
    name_bs: "Penjanje po stijenama",
    name_de: "Felsklettern",
    name_en: "Rock climbing",
    description:
      "Poludnevno penjanje sa instruktorom na stenama za početnike. Užad, pojas, kaciga i penjačice su obezbeđeni.",
    description_sr:
      "Poludnevno penjanje sa instruktorom na stenama za početnike. Užad, pojas, kaciga i penjačice su obezbeđeni.",
    description_bs:
      "Poludnevno penjanje sa instruktorom na stijenama za početnike. Užad, pojas, kaciga i penjačice su obezbijeđeni.",
    description_de:
      "Halbtägiges Klettern mit Instruktor an einsteigerfreundlichen Felsen. Seil, Gurt, Helm und Kletterschuhe werden gestellt.",
    description_en:
      "A half-day climb with an instructor on beginner-friendly rock. Ropes, harness, helmet, and climbing shoes are provided.",
    location: "Kanjon Tare",
    location_sr: "Kanjon Tare",
    location_bs: "Kanjon Tare",
    location_de: "Tara-Schlucht",
    location_en: "Tara Canyon",
    image_url: climbing,
    price: "35",
    date: "2027-08-07",
    created_at: "2026-04-01T00:00:00.000Z",
  },
  {
    id: "activity-via-ferrata",
    name: "Via ferata",
    name_sr: "Via ferata",
    name_bs: "Via ferata",
    name_de: "Klettersteig",
    name_en: "Via ferrata",
    description:
      "Penjanje osiguranom stazom uz čeličnu sajlu, sa vodičem i kompletnom opremom.",
    description_sr:
      "Penjanje osiguranom stazom uz čeličnu sajlu, sa vodičem i kompletnom opremom.",
    description_bs:
      "Penjanje osiguranom stazom uz čeličnu sajlu, sa vodičem i kompletnom opremom.",
    description_de:
      "Klettern auf einem gesicherten Steig am Stahlseil, mit Guide und kompletter Ausrüstung.",
    description_en:
      "Climbing a protected route along a steel cable, with a guide and full equipment.",
    location: "Durmitor",
    location_sr: "Durmitor",
    location_bs: "Durmitor",
    location_de: "Durmitor",
    location_en: "Durmitor",
    image_url: ferata,
    price: "40",
    date: "2027-07-18",
    created_at: "2026-04-04T00:00:00.000Z",
  },
];

export const tourTags: JoinRecord[] = [
  { id: "tt-1", tour_id: "tour-tara", tag_id: "tag-rafting" },
  { id: "tt-2", tour_id: "tour-tara", tag_id: "tag-camp" },
  { id: "tt-3", tour_id: "tour-durmitor", tag_id: "tag-hiking" },
  { id: "tt-4", tour_id: "tour-durmitor", tag_id: "tag-mountains" },
  { id: "tt-5", tour_id: "tour-weekend", tag_id: "tag-camp" },
];

export const activityTags: JoinRecord[] = [
  { id: "at-2", activity_id: "activity-hiking", tag_id: "tag-hiking" },
  { id: "at-3", activity_id: "activity-hiking", tag_id: "tag-mountains" },
  { id: "at-4", activity_id: "activity-climbing", tag_id: "tag-climbing" },
  { id: "at-5", activity_id: "activity-via-ferrata", tag_id: "tag-mountains" },
];

export const team: TeamRecord[] = [
  {
    id: "team-marko",
    nameSurname: "Marko Petrović",
    description:
      "Vodič i osnivač kampa sa 10 godina iskustva u planinarenju i avanturističkim aktivnostima.",
    description_sr:
      "Vodič i osnivač kampa sa 10 godina iskustva u planinarenju i avanturističkim aktivnostima.",
    description_bs:
      "Vodič i osnivač kampa sa 10 godina iskustva u planinarenju i avanturističkim aktivnostima.",
    description_de:
      "Guide und Gründer des Camps mit 10 Jahren Erfahrung im Wandern und bei Abenteueraktivitäten.",
    description_en:
      "Guide and founder of the camp, with 10 years of hiking and adventure experience.",
    image_url: camp1,
    created_at: "2026-02-01T00:00:00.000Z",
  },
  {
    id: "team-ana",
    nameSurname: "Ana Jovanović",
    description:
      "Stručnjak za sigurnost i prvu pomoć. Certifikovani instruktor za aktivnosti na vodi.",
    description_sr:
      "Stručnjak za sigurnost i prvu pomoć. Certifikovani instruktor za aktivnosti na vodi.",
    description_bs:
      "Stručnjak za sigurnost i prvu pomoć. Certifikovani instruktor za aktivnosti na vodi.",
    description_de:
      "Expertin für Sicherheit und Erste Hilfe. Zertifizierte Instruktorin für Aktivitäten auf dem Wasser.",
    description_en:
      "Safety and first-aid lead. A certified instructor for activities on the water.",
    image_url: camp3,
    created_at: "2026-02-02T00:00:00.000Z",
  },
];

export const faq: FaqRecord[] = [
  {
    id: "faq-1",
    question_sr: "Šta treba da ponesem?",
    question_bs: "Šta treba da ponesem?",
    question_de: "Was soll ich mitbringen?",
    question_en: "What should I bring?",
    answer_sr:
      "Ruksak od 20–30 litara, vodu, užinu, slojevitu odeću i patike ili planinarske cipele. Tehničku opremu za rafting dajemo mi.",
    answer_bs:
      "Ruksak od 20–30 litara, vodu, užinu, slojevitu odjeću i patike ili planinarske cipele. Tehničku opremu za rafting dajemo mi.",
    answer_de:
      "Einen Rucksack mit 20–30 Litern, Wasser, einen Snack, Kleidung in Schichten und Turnschuhe oder Wanderschuhe. Die technische Raftingausrüstung stellen wir.",
    answer_en:
      "A 20–30 L backpack, water, a snack, layered clothes, and sneakers or hiking shoes. We provide the technical rafting gear.",
    created_at: "2026-02-10T00:00:00.000Z",
  },
  {
    id: "faq-2",
    question_sr: "Da li je iskustvo potrebno?",
    question_bs: "Da li je iskustvo potrebno?",
    question_de: "Ist Erfahrung nötig?",
    question_en: "Do I need experience?",
    answer_sr:
      "Ne. Ture su osmišljene i za početnike. Vodič objašnjava tempo, opremu i pravila na startu.",
    answer_bs:
      "Ne. Ture su osmišljene i za početnike. Vodič objašnjava tempo, opremu i pravila na startu.",
    answer_de:
      "Nein. Die Touren sind auch für Einsteiger gedacht. Der Guide erklärt Tempo, Ausrüstung und Regeln am Start.",
    answer_en:
      "No. The trips are set up for beginners too. The guide explains the pace, the gear, and the rules before you start.",
    created_at: "2026-02-11T00:00:00.000Z",
  },
  {
    id: "faq-3",
    question_sr: "Kako se rezerviše mesto?",
    question_bs: "Kako se rezerviše mjesto?",
    question_de: "Wie reserviere ich einen Platz?",
    question_en: "How do I reserve a spot?",
    answer_sr:
      "Na stranici ture kliknite „Pridruži se“ i ostavite ime, telefon i email. Javljamo se sa potvrdom.",
    answer_bs:
      "Na stranici ture kliknite „Pridruži se“ i ostavite ime, telefon i email. Javljamo se sa potvrdom.",
    answer_de:
      "Klicken Sie auf der Tourenseite auf „Mitmachen“ und hinterlassen Sie Name, Telefon und E-Mail. Wir bestätigen den Platz.",
    answer_en:
      "Open the tour and choose Join, then leave your name, phone, and email. We confirm the spot.",
    created_at: "2026-02-12T00:00:00.000Z",
  },
  {
    id: "faq-4",
    question_sr: "Šta ako je loše vreme?",
    question_bs: "Šta ako je loše vrijeme?",
    question_de: "Was passiert bei schlechtem Wetter?",
    question_en: "What if the weather is bad?",
    answer_sr:
      "Ako uslovi nisu bezbedni, pomeramo termin ili vraćamo uplatu. Odluku donosi vodič pre polaska.",
    answer_bs:
      "Ako uslovi nisu sigurni, pomjeramo termin ili vraćamo uplatu. Odluku donosi vodič prije polaska.",
    answer_de:
      "Wenn die Bedingungen nicht sicher sind, verschieben wir den Termin oder erstatten die Zahlung. Der Guide entscheidet vor dem Start.",
    answer_en:
      "If conditions are not safe, we move the date or refund the payment. The guide decides before departure.",
    created_at: "2026-02-13T00:00:00.000Z",
  },
];

export const values: ValueRecord[] = [
  {
    id: "value-nature",
    value: "Priroda",
    value_bs: "Priroda",
    value_de: "Natur",
    value_en: "Nature",
    description: "Odlazimo u planinu tako da za nama ostane samo staza.",
    description_bs: "Odlazimo u planinu tako da za nama ostane samo staza.",
    description_de: "Wir gehen in die Berge und lassen nur den Weg zurück.",
    description_en: "We head into the mountains and leave only the trail behind.",
    created_at: "2026-02-20T00:00:00.000Z",
  },
  {
    id: "value-community",
    value: "Zajednica",
    value_bs: "Zajednica",
    value_de: "Gemeinschaft",
    value_en: "Community",
    description: "Kamp drži grupu na okupu, od prve kafe do večere kraj vatre.",
    description_bs: "Kamp drži grupu na okupu, od prve kafe do večere kraj vatre.",
    description_de:
      "Das Camp hält die Gruppe zusammen, vom ersten Kaffee bis zum Essen am Feuer.",
    description_en:
      "Camp holds the group together, from the first coffee to dinner by the fire.",
    created_at: "2026-02-21T00:00:00.000Z",
  },
  {
    id: "value-safety",
    value: "Sigurnost",
    value_bs: "Sigurnost",
    value_de: "Sicherheit",
    value_en: "Safety",
    description: "Vodič, oprema i jasan plan pre svakog polaska.",
    description_bs: "Vodič, oprema i jasan plan prije svakog polaska.",
    description_de: "Guide, Ausrüstung und ein klarer Plan vor jedem Start.",
    description_en: "A guide, the right gear, and a clear plan before every start.",
    created_at: "2026-02-22T00:00:00.000Z",
  },
  {
    id: "value-adventure",
    value: "Avantura",
    value_bs: "Avantura",
    value_de: "Abenteuer",
    value_en: "Adventure",
    description: "Rafting, usponi i noći u kampu, tempom koji grupa može da prati.",
    description_bs:
      "Rafting, usponi i noći u kampu, tempom koji grupa može da prati.",
    description_de:
      "Rafting, Aufstiege und Nächte im Camp, in einem Tempo, dem die Gruppe folgen kann.",
    description_en:
      "Rafting, climbs, and nights at camp, at a pace the group can keep.",
    created_at: "2026-02-23T00:00:00.000Z",
  },
];

export const instagramImages: GalleryImage[] = [
  { name: "camp1.webp", url: camp1, created_at: "2026-05-01T00:00:00.000Z" },
  { name: "camp2.webp", url: camp2, created_at: "2026-05-02T00:00:00.000Z" },
  { name: "camp3.webp", url: camp3, created_at: "2026-05-03T00:00:00.000Z" },
  { name: "camp4.webp", url: camp4, created_at: "2026-05-04T00:00:00.000Z" },
  { name: "hero-image.webp", url: hero, created_at: "2026-05-05T00:00:00.000Z" },
  {
    name: "hero-image-camp.JPG",
    url: heroCamp,
    created_at: "2026-05-06T00:00:00.000Z",
  },
];

export interface LocalTables {
  tags: TagRecord[];
  tours: TourRecord[];
  activities: ActivityRecord[];
  tour_tags: JoinRecord[];
  activity_tags: JoinRecord[];
  team: TeamRecord[];
  faq: FaqRecord[];
  values: ValueRecord[];
}

export function createSeedTables(): LocalTables {
  return {
    tags: tags.map((row) => ({ ...row })),
    tours: tours.map((row) => ({ ...row })),
    activities: activities.map((row) => ({ ...row })),
    tour_tags: tourTags.map((row) => ({ ...row })),
    activity_tags: activityTags.map((row) => ({ ...row })),
    team: team.map((row) => ({ ...row })),
    faq: faq.map((row) => ({ ...row })),
    values: values.map((row) => ({ ...row })),
  };
}
