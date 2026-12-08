import type { InvitationContent, InvitationEvent } from "./schema";

const DEFAULT_INVITE =
  "Dengan segala hormatnya kami mempersilakan Dato' | Datin | Tuan | Puan | Encik | Cik seisi keluarga ke majlis perkahwinan anakanda kami";
const GREETING = "Assalamualaikum Warahmatullahi Wabarakatuh";

const gallery = Array.from(
  { length: 6 },
  (_, i) => `https://walimatul.my/demo/gallery/${i + 1}.jpg`,
);

export const sampleContent: InvitationContent = {
  greeting: GREETING,
  couple: {
    groomShort: "Aiman",
    groomFull: "Muhammad Aiman bin Rahman",
    brideShort: "Aisyah",
    brideFull: "Nur Aisyah binti Ismail",
  },
  hosts: { names: ["Encik Rahman bin Yusof", "Puan Salmah binti Hassan"], side: "lelaki" },
  inviteText: DEFAULT_INVITE,
  events: [
    {
      id: "majlis-resepsi",
      title: "Majlis Resepsi",
      date: "2027-03-20",
      startTime: "11:00",
      endTime: "16:00",
      venue: {
        name: "Dewan Seri Melati, Muar",
        address: "Jalan Sultanah, 84000 Muar, Johor",
        wazeUrl: "https://waze.com/ul?q=Dewan+Seri+Melati+Muar",
        mapsUrl: "https://maps.google.com/?q=Dewan+Seri+Melati+Muar",
      },
      schedule: [
        { time: "11:00", label: "Ketibaan tetamu" },
        { time: "12:30", label: "Jamuan makan tengah hari" },
        { time: "14:00", label: "Ketibaan pengantin" },
      ],
    },
  ],
  contacts: [
    { name: "Rahman", relation: "Bapa pengantin lelaki", phone: "+60121234567" },
    { name: "Ismail", relation: "Bapa pengantin perempuan", phone: "+60127654321" },
  ],
  extras: {
    musicUrl: "https://walimatul.my/demo/music/nasyid.mp3",
    gallery,
    salamKaut: {
      bankName: "Maybank",
      accountName: "Muhammad Aiman bin Rahman",
      accountNumber: "1234567890",
    },
  },
};

export const minimalContent: InvitationContent = {
  greeting: GREETING,
  couple: {
    groomShort: "Hafiz",
    groomFull: "Hafiz bin Abdullah",
    brideShort: "Sofea",
    brideFull: "Sofea binti Kamal",
  },
  hosts: { names: ["Encik Abdullah"], side: "perempuan" },
  inviteText: DEFAULT_INVITE,
  events: [
    {
      id: "majlis-perkahwinan",
      title: "Majlis Perkahwinan",
      date: "2027-05-08",
      startTime: "12:00",
      endTime: "15:00",
      venue: { name: "Rumah Pengantin", address: "No. 1, Jalan Mawar, 40000 Shah Alam, Selangor" },
      schedule: [],
    },
  ],
  contacts: [],
  extras: { gallery: [] },
};

export const longNamesContent: InvitationContent = {
  greeting: GREETING,
  couple: {
    groomShort: "Muhammad Syed",
    groomFull: "Syed Muhammad Abdul Rahman Al-Hafiz bin Syed Abdullah Al-Attas",
    brideShort: "Nur Sharifah",
    brideFull: "Sharifah Nur Fatimah Az-Zahra binti Syed Mohd Zulkifli Al-Habshi",
  },
  hosts: {
    names: [
      "Dato' Seri Syed Abdullah Al-Attas bin Syed Muhammad Al-Attas",
      "Datin Seri Sharifah Aminah binti Syed Hussein Al-Habshi",
    ],
    side: "lelaki",
  },
  inviteText: DEFAULT_INVITE,
  events: [
    {
      id: "majlis-perkahwinan",
      title: "Majlis Perkahwinan",
      date: "2027-06-12",
      startTime: "11:00",
      endTime: "17:00",
      venue: {
        name: "Dewan Besar Seri Perdana Kompleks Konvensyen Antarabangsa Putrajaya Presint Pentadbiran Kerajaan Persekutuan",
        address: "Presint 5, 62000 Putrajaya, Wilayah Persekutuan Putrajaya",
      },
      schedule: [],
    },
  ],
  contacts: [],
  extras: { gallery: [] },
};

const event = (
  id: string,
  title: string,
  date: string,
  startTime: string,
  endTime: string,
  venueName: string,
  address: string,
): InvitationEvent => ({
  id,
  title,
  date,
  startTime,
  endTime,
  venue: { name: venueName, address },
  schedule: [],
});

export const threeEventsContent: InvitationContent = {
  ...sampleContent,
  // Deliberately stored out of date order: sanding, nikah, bertandang.
  events: [
    event("bersanding", "Majlis Bersanding", "2027-03-20", "11:00", "16:00", "Dewan Seri Melati, Muar", "Jalan Sultanah, 84000 Muar, Johor"),
    event("akad-nikah", "Majlis Akad Nikah", "2027-03-19", "09:00", "11:00", "Masjid Jamek Sultan Ibrahim, Muar", "Jalan Petri, 84000 Muar, Johor"),
    event("bertandang", "Majlis Bertandang", "2027-03-27", "11:00", "15:00", "Rumah Pengantin Lelaki, Batu Pahat", "No. 5, Jalan Kenanga, 83000 Batu Pahat, Johor"),
  ],
};
