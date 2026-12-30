import { whatsapp } from "./business";
import { fleet, formatDisplayPrice } from "./fleet";
import type { InfoSection } from "./info-pages";
import type { Locale } from "./locales";
import { pageCopy } from "./page-copy";

/** Service and vehicle pages, each written for one search topic. */
export const landingPages = [
  "airport-transfer",
  "car-rental-with-driver",
  "alphard-rental-bali",
  "hiace-rental-bali",
  "ubud-day-tour",
] as const;
export type LandingPage = (typeof landingPages)[number];

/** Languages these pages are written in. Other languages have no landing pages. */
export const landingLocales = ["en", "id"] as const satisfies readonly Locale[];
export type LandingLocale = (typeof landingLocales)[number];

export const isLandingPage = (value: string): value is LandingPage =>
  landingPages.includes(value as LandingPage);

export const isLandingLocale = (value: string): value is LandingLocale =>
  landingLocales.includes(value as LandingLocale);

export const landingLabels: Record<LandingLocale, Record<LandingPage, string>> = {
  en: {
    "airport-transfer": "Bali Airport Transfer",
    "car-rental-with-driver": "Car Rental With Driver",
    "alphard-rental-bali": "Alphard Rental",
    "hiace-rental-bali": "Hiace Rental",
    "ubud-day-tour": "Ubud Day Tour",
  },
  id: {
    "airport-transfer": "Antar Jemput Bandara Bali",
    "car-rental-with-driver": "Sewa Mobil dengan Sopir",
    "alphard-rental-bali": "Sewa Alphard Bali",
    "hiace-rental-bali": "Sewa Hiace Bali",
    "ubud-day-tour": "Tur Harian Ubud",
  },
};

export const landingHeadings: Record<LandingLocale, { menu: string; faq: string; related: string }> = {
  en: { menu: "Services & vehicles", faq: "Frequently asked questions", related: "Related services" },
  id: { menu: "Layanan & kendaraan", faq: "Pertanyaan yang sering ditanyakan", related: "Layanan terkait" },
};

/** Row titles of the summary at the top of each page, in the order of `summary`. */
export const landingSummaryLabels: Record<LandingLocale, [string, string, string, string]> = {
  en: ["Pickup", "Best for", "Duration", "How to get a quote"],
  id: ["Penjemputan", "Cocok untuk", "Durasi", "Cara minta penawaran"],
};

type FleetName = (typeof fleet)[number][0];

const alphards: FleetName[] = ["Toyota All New Alphard", "Toyota Alphard Transformer Facelift"];
const hiaces: FleetName[] = [
  "Toyota Hiace Premio Luxury",
  "Toyota Hiace Premio Standard",
  "Toyota Hiace Commuter Luxury",
  "Toyota Hiace Commuter Standard",
  "President Suite Hiace",
];
const mixed: FleetName[] = [
  "Toyota All New Avanza / Daihatsu All New Xenia",
  "Toyota Kijang Innova Reborn",
  "Toyota Kijang Innova Zenix G",
  "Toyota All New Alphard",
  "Toyota Hiace Premio Standard",
  "Toyota Hiace Commuter Standard",
];

const vehiclesByPage: Record<LandingPage, FleetName[]> = {
  "airport-transfer": mixed,
  "car-rental-with-driver": fleet.map(([name]) => name),
  "alphard-rental-bali": alphards,
  "hiace-rental-bali": hiaces,
  "ubud-day-tour": mixed,
};

export type LandingVehicle = {
  name: string;
  image: string;
  use: string;
  seats: string;
  /** Left out where the published daily rate does not apply. */
  price?: string;
};

type LandingText = {
  metaTitle: string;
  description: string;
  title: string;
  intro: string;
  /** Pickup, best for, duration and how to get a quote. */
  summary: [pickup: string, bestFor: string, duration: string, quote: string];
  vehiclesHeading: string;
  vehiclesNote: string;
  sections: InfoSection[];
  faq: [question: string, answer: string][];
};

export type LandingContent = LandingText & {
  label: string;
  vehicles: LandingVehicle[];
  whatsappUrl: string;
};

const priceOf = (name: FleetName, locale: Locale) =>
  formatDisplayPrice(fleet.find((vehicle) => vehicle[0] === name)![3], locale);

function englishText(page: LandingPage): LandingText {
  const price = (name: FleetName) => priceOf(name, "en");

  switch (page) {
    case "airport-transfer":
      return {
        metaTitle: "Bali Airport Transfer | Private Car for Families & Groups",
        description:
          "Private transfer between Bali airport (DPS) and your hotel or villa, in a vehicle matched to your passengers and luggage. Get a quotation on WhatsApp.",
        title: "Private Bali Airport Transfer",
        intro:
          "Travel between I Gusti Ngurah Rai International Airport (DPS) and your hotel or villa in a private vehicle. Tell us how many people and suitcases you have, and we will recommend a car or van that fits both.",
        summary: [
          "Bali airport (DPS), or your hotel or villa for departures",
          "Families and groups of up to 15, matched to your luggage",
          "One-way or both directions. Drive times by area are below",
          "Send your flight, hotel, passengers and suitcases on WhatsApp",
        ],
        vehiclesHeading: "Vehicles for airport transfers",
        vehiclesNote:
          "Seat counts do not include space for suitcases. Transfers are quoted for your route, so the daily rates on our homepage do not apply here.",
        sections: [
          {
            heading: "Drive times from DPS to Kuta, Seminyak, Sanur, Canggu and Ubud",
            paragraphs: [
              "The airport is in south Bali, close to Kuta. These are typical daytime driving times. Traffic, ceremonies and rain can add a lot, so allow extra time before a departing flight.",
            ],
            items: [
              "Kuta and Legian: about 15 to 30 minutes",
              "Jimbaran and Nusa Dua: about 20 to 40 minutes",
              "Seminyak: about 30 to 50 minutes",
              "Sanur: about 25 to 45 minutes",
              "Canggu: about 45 to 90 minutes",
              "Ubud: about 1 hour 15 minutes to 2 hours",
            ],
          },
          {
            heading: "Which vehicle do you need?",
            paragraphs: [
              "Luggage usually decides the vehicle, not seats. A seven-seat car rarely has room for seven people and seven large suitcases. Groups often travel more comfortably in a Hiace, or in two smaller cars.",
            ],
          },
          {
            heading: "What to send us",
            items: [
              "Arrival or departure date, and flight number",
              "Landing or take-off time",
              "Number of passengers, including children",
              "Number and size of suitcases, surfboards or strollers",
              "Name and area of your hotel or villa",
            ],
          },
        ],
        faq: [
          ["How much does a Bali airport transfer cost?", "The price depends on your destination, vehicle and luggage. Send us those details on WhatsApp and we will reply with a written quotation before you pay anything."],
          ["Can you arrange a late-night or early-morning transfer?", "We take enquiries 24 hours a day. Send your flight time and we will confirm whether a vehicle is available."],
          ["Can I book transfers in both directions?", "Yes. Send both your arrival and departure details and we will quote them together."],
          ["Can I add sightseeing on the way to my hotel?", "Yes, but that is normally booked as a car with driver for up to 12 hours instead of a transfer. Tell us where you would like to stop."],
        ],
      };
    case "car-rental-with-driver":
      return {
        metaTitle: `Bali Car Rental With Driver | From ${price("Toyota All New Avanza / Daihatsu All New Xenia")} for 12 Hours`,
        description:
          "Rent a private car with driver in Bali for up to 12 hours, fuel included. Compare prices and seats for the Avanza, Innova, Alphard, Hiace and SUVs.",
        title: "Bali Car Rental With Driver",
        intro:
          "Hire a private driver in Bali, with a car for your group, for up to 12 hours. Fuel, mineral water and standard Bali routes are included, and you choose where to go.",
        summary: [
          "Your hotel, villa or Bali airport (DPS)",
          "Couples, families and groups of up to 15",
          "Up to 12 hours a day, for one day or several",
          "Send your date, pickup area, group size and route on WhatsApp",
        ],
        vehiclesHeading: "Prices and seats",
        vehiclesNote: "Starting prices for up to 12 hours with driver and fuel.",
        sections: [
          {
            heading: "Choosing a car by group size",
            items: [
              "1 to 4 guests: Avanza or Xenia for simple day trips, or an Alphard for a premium car",
              "4 to 6 guests: Innova Reborn, Innova Zenix, Fortuner or Pajero Sport",
              "7 to 10 guests: Hiace Premio",
              "11 to 15 guests: Hiace Commuter Standard",
            ],
            paragraphs: ["If you are carrying suitcases, choose a larger vehicle than the seat count suggests."],
          },
          {
            heading: "How far can you go in 12 hours?",
            paragraphs: [
              "Bali looks small on a map, but roads are narrow and often busy. Two to four stops in one part of the island is a comfortable day. Combining the far south with the north usually means spending most of the day in the car.",
            ],
            items: [
              "South: Uluwatu Temple, the Bukit beaches and sunset in Jimbaran",
              "Centre: Ubud, Tegallalang and Tirta Empul",
              "Highlands: Kintamani and Mount Batur, or Bedugul",
              "West coast: Tanah Lot",
            ],
          },
          {
            heading: "Car with driver or self-drive?",
            paragraphs: [
              "With a driver, you do not have to deal with traffic, parking or navigation, and nobody in the group has to drive back after a long day. All our prices include a driver. We do not publish self-drive rates.",
            ],
          },
        ],
        faq: [
          ["Is fuel included?", "Yes. The daily rate includes the driver, fuel, an air-conditioned vehicle, mineral water and up to 12 hours of use."],
          ["What happens if we need more than 12 hours?", "Each additional hour is charged at 10% of the vehicle's daily rate."],
          ["Can I book the same car for several days?", "Yes. Send your dates and rough plan and we will prepare one quotation for the whole stay."],
          ["Can we change the route during the day?", "Tell your driver or message us. Small changes are usually simple, but distant areas or extra hours can change the price."],
        ],
      };
    case "alphard-rental-bali":
      return {
        metaTitle: `Alphard Rental Bali With Driver | From ${price("Toyota Alphard Transformer Facelift")}`,
        description:
          "Rent a Toyota Alphard with driver in Bali for up to 12 hours, fuel included. Compare two Alphard models and see photos of the actual car before booking.",
        title: "Toyota Alphard Rental in Bali",
        intro:
          "Hire a Toyota Alphard with a professional driver for airport arrivals, family days out, weddings or business travel. We send photos of the actual car before you pay a deposit.",
        summary: [
          "Your hotel, villa or Bali airport (DPS)",
          "Up to 5 passengers: families, weddings and business travel",
          "Up to 12 hours a day. Airport transfers are quoted separately",
          "Send your date, pickup area, luggage and preferred color on WhatsApp",
        ],
        vehiclesHeading: "Alphard models and prices",
        vehiclesNote: "Starting prices for up to 12 hours with driver and fuel.",
        sections: [
          {
            heading: "All New Alphard or Alphard Transformer?",
            paragraphs: [
              `The All New Alphard is the newer body shape and starts from ${price("Toyota All New Alphard")}. The Alphard Transformer Facelift is the previous shape and starts from ${price("Toyota Alphard Transformer Facelift")}. Both are listed with 5 passenger seats.`,
              "Choose the All New Alphard when the latest model matters, such as for a wedding or a VIP guest. Choose the Transformer if you want Alphard comfort at a lower price.",
            ],
          },
          {
            heading: "Will your group and luggage fit?",
            paragraphs: [
              "An Alphard suits up to 5 passengers on a day trip. For an airport transfer with several large suitcases, tell us the number and size first. We may suggest a second car for luggage, or a Hiace Premio.",
            ],
          },
          {
            heading: "Check the actual car before you book",
            paragraphs: ["Cars of the same model can differ. Before you pay, ask us to confirm:"],
            items: ["Exterior color", "Production year", "Interior and seat layout", "Availability on your date"],
          },
        ],
        faq: [
          ["How much is it to rent an Alphard in Bali?", `Prices start from ${price("Toyota Alphard Transformer Facelift")} for the Alphard Transformer Facelift and ${price("Toyota All New Alphard")} for the All New Alphard. This covers up to 12 hours with driver and fuel.`],
          ["Can I rent an Alphard without a driver?", "Our published Alphard prices are for a car with driver."],
          ["Can I choose a white or black Alphard?", "Tell us your preferred color. We will send photos of the cars available on your date so you can confirm before paying."],
          ["Can I use an Alphard only for an airport transfer?", "Yes. Send your flight details, hotel and luggage, and we will quote the transfer separately."],
        ],
      };
    case "hiace-rental-bali":
      return {
        metaTitle: `Hiace Rental Bali With Driver | From ${price("Toyota Hiace Commuter Standard")}, Up to 15 Seats`,
        description:
          "Rent a Toyota Hiace with driver in Bali for groups of up to 15. Compare Hiace Commuter, Premio and luxury vans by seats and price, with fuel included.",
        title: "Toyota Hiace Rental in Bali",
        intro:
          "Keep your whole group in one vehicle. We arrange Toyota Hiace vans with driver for families, wedding guests, company trips and golf groups of up to 15 people.",
        summary: [
          "Your hotel, villa or Bali airport (DPS)",
          "Groups of up to 15: families, wedding guests, company trips and golf",
          "Up to 12 hours a day, for one day or several",
          "Send your date, pickup area, group size and suitcase count on WhatsApp",
        ],
        vehiclesHeading: "Hiace models and prices",
        vehiclesNote: "Starting prices for up to 12 hours with driver and fuel.",
        sections: [
          {
            heading: "Commuter, Premio or luxury?",
            items: [
              "Commuter Standard: 15 seats and the lowest price per person for a large group",
              "Premio Standard: 10 seats, for families and medium-sized groups",
              "Premio Luxury: 9 seats, for smaller groups wanting a premium van",
              "Commuter Luxury and President Suite: seat layouts vary, so we confirm capacity with you first",
            ],
          },
          {
            heading: "Leave room for luggage",
            paragraphs: [
              "A full Hiace has limited space for suitcases. A 15-seat van works well for a day trip with small bags, but not for 15 people arriving with large luggage. For airport transfers, send us your suitcase count and we may suggest a separate luggage car.",
            ],
          },
          {
            heading: "One Hiace or two smaller cars?",
            paragraphs: [
              "One van keeps everyone together and is easier to coordinate. Two cars make sense if your group wants to split up during the day, or if you have a lot of luggage. We can quote both so you can compare.",
            ],
          },
        ],
        faq: [
          ["How much is Hiace rental in Bali?", `The Hiace Commuter Standard starts from ${price("Toyota Hiace Commuter Standard")}, the Premio Standard from ${price("Toyota Hiace Premio Standard")} and the Premio Luxury from ${price("Toyota Hiace Premio Luxury")}. Prices cover up to 12 hours with driver and fuel.`],
          ["How many people fit in a Hiace?", "Our Commuter Standard has 15 seats, the Premio Standard has 10 and the Premio Luxury has 9. Plan for fewer people if you are carrying suitcases."],
          ["What if our group is larger than 15?", "Tell us your group size. We can quote more than one vehicle for the same trip."],
          ["Can we rent a Hiace for several days?", "Yes. Send your dates and planned route and we will prepare one quotation."],
        ],
      };
    case "ubud-day-tour":
      return {
        metaTitle: "Ubud Day Tour With Private Driver | Flexible Itinerary",
        description:
          "Plan a private Ubud day tour with driver: Tegallalang rice terraces, Monkey Forest, Tirta Empul and waterfalls. Up to 12 hours, with fuel included.",
        title: "Private Ubud Day Tour",
        intro:
          "See Ubud at your own pace with a private car and driver for up to 12 hours. Use the sample route below, or send us the places you want to visit.",
        summary: [
          "Your hotel or villa. The sample route starts from south Bali",
          "Couples, families and groups of up to 15",
          "Up to 12 hours, including the drive to and from Ubud",
          "Send your date, hotel, group size and places to visit on WhatsApp",
        ],
        vehiclesHeading: "Choose a vehicle for your tour",
        vehiclesNote: "Starting prices per vehicle, not per person, for up to 12 hours with driver and fuel.",
        sections: [
          {
            heading: "Sample one-day route",
            paragraphs: ["This order suits a start from south Bali. Your driver can adjust it to traffic and your interests."],
            items: [
              "8:00 am: Pickup from your hotel",
              "9:30 am: Tegenungan Waterfall",
              "11:00 am: Sacred Monkey Forest in Ubud",
              "12:30 pm: Lunch in Ubud",
              "2:00 pm: Tegallalang rice terraces",
              "3:30 pm: Tirta Empul water temple",
              "5:00 pm: Drive back to your hotel",
            ],
          },
          {
            heading: "Other places you can add",
            items: [
              "Ubud Palace and Ubud Art Market, in the town centre",
              "Goa Gajah, a temple with a carved cave entrance",
              "Kintamani, for views of Mount Batur. Leave out one or two other stops to make time.",
            ],
          },
          {
            heading: "Tips for the day",
            items: [
              "Start early. The rice terraces and main roads get busier towards midday.",
              "Cover your shoulders and knees at temples, and wear a sarong.",
              "At the Monkey Forest, keep food, glasses and phones out of reach.",
              "Bring cash for entrance tickets, parking and small shops.",
              "Bring a change of clothes if you plan to enter the water at Tirta Empul.",
            ],
          },
        ],
        faq: [
          ["How much does a private Ubud tour cost?", `You pay for the vehicle, not per person. Prices start from ${price("Toyota All New Avanza / Daihatsu All New Xenia")} for up to 12 hours with driver and fuel. Entrance tickets, parking and meals are extra.`],
          ["Are entrance tickets included?", "No. You pay for tickets at each place, so you only pay for what you visit."],
          ["Is Ubud good for children or older travelers?", "Yes, with the right stops. Tegenungan Waterfall and the rice terraces have many steps. Tell us about your group and we can suggest an easier route."],
          ["Is a tour guide included?", "The price includes a professional driver, not a licensed guide. Ask us if you would like a guide and we will tell you what is possible."],
        ],
      };
  }
}

function indonesianText(page: LandingPage): LandingText {
  const price = (name: FleetName) => priceOf(name, "id");

  switch (page) {
    case "airport-transfer":
      return {
        metaTitle: "Antar Jemput Bandara Bali | Mobil Pribadi Keluarga & Grup",
        description:
          "Antar jemput pribadi dari Bandara Ngurah Rai Bali ke hotel atau vila, dengan kendaraan sesuai jumlah penumpang dan koper. Minta penawaran via WhatsApp.",
        title: "Antar Jemput Bandara Bali",
        intro:
          "Perjalanan pribadi antara Bandara Internasional I Gusti Ngurah Rai (DPS) dan hotel atau vila Anda. Beri tahu jumlah penumpang dan koper, lalu kami rekomendasikan mobil atau van yang muat untuk keduanya.",
        summary: [
          "Bandara Bali (DPS), atau hotel dan vila Anda untuk kepulangan",
          "Keluarga dan rombongan hingga 15 orang, disesuaikan dengan koper",
          "Sekali jalan atau dua arah. Waktu tempuh per area ada di bawah",
          "Kirim jadwal penerbangan, hotel, jumlah penumpang, dan koper via WhatsApp",
        ],
        vehiclesHeading: "Kendaraan untuk antar jemput bandara",
        vehiclesNote:
          "Jumlah kursi belum memperhitungkan ruang koper. Harga antar jemput dihitung sesuai rute, jadi tarif harian di halaman utama tidak berlaku di sini.",
        sections: [
          {
            heading: "Waktu tempuh dari bandara ke Kuta, Seminyak, Sanur, Canggu, dan Ubud",
            paragraphs: [
              "Bandara berada di Bali selatan, dekat Kuta. Berikut perkiraan waktu tempuh pada siang hari. Kemacetan, upacara adat, dan hujan bisa menambah waktu cukup banyak, jadi siapkan waktu lebih sebelum penerbangan pulang.",
            ],
            items: [
              "Kuta dan Legian: sekitar 15 sampai 30 menit",
              "Jimbaran dan Nusa Dua: sekitar 20 sampai 40 menit",
              "Seminyak: sekitar 30 sampai 50 menit",
              "Sanur: sekitar 25 sampai 45 menit",
              "Canggu: sekitar 45 sampai 90 menit",
              "Ubud: sekitar 1 jam 15 menit sampai 2 jam",
            ],
          },
          {
            heading: "Kendaraan mana yang Anda butuhkan?",
            paragraphs: [
              "Biasanya yang menentukan adalah koper, bukan jumlah kursi. Mobil tujuh kursi jarang muat untuk tujuh orang dengan tujuh koper besar. Rombongan sering lebih nyaman naik Hiace atau memakai dua mobil yang lebih kecil.",
            ],
          },
          {
            heading: "Informasi yang perlu dikirim",
            items: [
              "Tanggal kedatangan atau keberangkatan, dan nomor penerbangan",
              "Jam mendarat atau lepas landas",
              "Jumlah penumpang, termasuk anak-anak",
              "Jumlah dan ukuran koper, papan selancar, atau stroller",
              "Nama dan area hotel atau vila",
            ],
          },
        ],
        faq: [
          ["Berapa harga antar jemput bandara Bali?", "Harga tergantung tujuan, kendaraan, dan jumlah koper. Kirim detailnya lewat WhatsApp dan kami balas dengan penawaran tertulis sebelum Anda membayar."],
          ["Bisa dijemput larut malam atau pagi sekali?", "Kami menerima pertanyaan 24 jam. Kirim jam penerbangan Anda dan kami konfirmasi ketersediaan kendaraannya."],
          ["Bisa pesan untuk kedatangan dan kepulangan sekaligus?", "Bisa. Kirim detail kedatangan dan kepulangan, lalu kami buatkan satu penawaran."],
          ["Bisa mampir jalan-jalan sebelum ke hotel?", "Bisa, tetapi biasanya dipesan sebagai sewa mobil dengan sopir hingga 12 jam, bukan antar jemput. Beri tahu tempat yang ingin Anda singgahi."],
        ],
      };
    case "car-rental-with-driver":
      return {
        metaTitle: `Sewa Mobil Bali dengan Sopir | Mulai ${price("Toyota All New Avanza / Daihatsu All New Xenia")}`,
        description:
          "Sewa mobil di Bali dengan sopir hingga 12 jam, sudah termasuk BBM. Bandingkan harga dan jumlah kursi Avanza, Innova, Alphard, Hiace, dan SUV.",
        title: "Sewa Mobil Bali dengan Sopir",
        intro:
          "Sewa mobil pribadi dengan sopir profesional hingga 12 jam. BBM, air mineral, dan rute standar Bali sudah termasuk, dan Anda bebas menentukan tujuan.",
        summary: [
          "Hotel, vila, atau Bandara Bali (DPS)",
          "Pasangan, keluarga, dan rombongan hingga 15 orang",
          "Hingga 12 jam per hari, untuk satu atau beberapa hari",
          "Kirim tanggal, area jemput, jumlah tamu, dan rute via WhatsApp",
        ],
        vehiclesHeading: "Harga dan jumlah kursi",
        vehiclesNote: "Harga mulai untuk pemakaian hingga 12 jam, termasuk sopir dan BBM.",
        sections: [
          {
            heading: "Memilih mobil sesuai jumlah tamu",
            items: [
              "1 sampai 4 tamu: Avanza atau Xenia untuk perjalanan harian, atau Alphard untuk mobil premium",
              "4 sampai 6 tamu: Innova Reborn, Innova Zenix, Fortuner, atau Pajero Sport",
              "7 sampai 10 tamu: Hiace Premio",
              "11 sampai 15 tamu: Hiace Commuter Standard",
            ],
            paragraphs: ["Jika membawa koper, pilih kendaraan yang lebih besar daripada jumlah kursi yang dibutuhkan."],
          },
          {
            heading: "Sejauh apa perjalanan dalam 12 jam?",
            paragraphs: [
              "Bali terlihat kecil di peta, tetapi jalannya sempit dan sering padat. Dua sampai empat tempat di satu wilayah sudah cukup untuk sehari yang santai. Menggabungkan Bali selatan dan utara biasanya membuat sebagian besar hari habis di mobil.",
            ],
            items: [
              "Selatan: Pura Uluwatu, pantai di Bukit, dan matahari terbenam di Jimbaran",
              "Tengah: Ubud, Tegallalang, dan Tirta Empul",
              "Dataran tinggi: Kintamani dan Gunung Batur, atau Bedugul",
              "Pantai barat: Tanah Lot",
            ],
          },
          {
            heading: "Dengan sopir atau lepas kunci?",
            paragraphs: [
              "Dengan sopir, Anda tidak perlu memikirkan macet, parkir, atau rute, dan tidak ada anggota rombongan yang harus menyetir pulang setelah seharian. Semua harga kami sudah termasuk sopir. Kami tidak mencantumkan tarif lepas kunci.",
            ],
          },
        ],
        faq: [
          ["Apakah BBM sudah termasuk?", "Ya. Tarif harian termasuk sopir, BBM, kendaraan ber-AC, air mineral, dan pemakaian hingga 12 jam."],
          ["Bagaimana jika lebih dari 12 jam?", "Setiap jam tambahan dikenakan 10% dari tarif harian kendaraan."],
          ["Bisa sewa untuk beberapa hari?", "Bisa. Kirim tanggal dan rencana perjalanan, lalu kami buatkan satu penawaran untuk seluruh perjalanan."],
          ["Bisa mengubah rute di tengah perjalanan?", "Sampaikan ke sopir atau kirim pesan kepada kami. Perubahan kecil biasanya mudah, tetapi area jauh atau jam tambahan dapat mengubah harga."],
        ],
      };
    case "alphard-rental-bali":
      return {
        metaTitle: `Sewa Alphard Bali dengan Sopir | Mulai ${price("Toyota Alphard Transformer Facelift")}`,
        description:
          "Sewa Toyota Alphard di Bali dengan sopir hingga 12 jam, termasuk BBM. Bandingkan dua model Alphard dan lihat foto unit aktual sebelum booking.",
        title: "Sewa Toyota Alphard di Bali",
        intro:
          "Sewa Toyota Alphard dengan sopir profesional untuk penjemputan bandara, liburan keluarga, pernikahan, atau perjalanan bisnis. Kami kirim foto unit aktual sebelum Anda membayar deposit.",
        summary: [
          "Hotel, vila, atau Bandara Bali (DPS)",
          "Maksimal 5 penumpang: keluarga, pernikahan, dan perjalanan bisnis",
          "Hingga 12 jam per hari. Antar jemput bandara dihitung terpisah",
          "Kirim tanggal, area jemput, koper, dan warna pilihan via WhatsApp",
        ],
        vehiclesHeading: "Model dan harga Alphard",
        vehiclesNote: "Harga mulai untuk pemakaian hingga 12 jam, termasuk sopir dan BBM.",
        sections: [
          {
            heading: "All New Alphard atau Alphard Transformer?",
            paragraphs: [
              `All New Alphard adalah model bodi yang lebih baru, mulai ${price("Toyota All New Alphard")}. Alphard Transformer Facelift adalah model sebelumnya, mulai ${price("Toyota Alphard Transformer Facelift")}. Keduanya tercantum dengan 5 kursi penumpang.`,
              "Pilih All New Alphard jika model terbaru penting, misalnya untuk pernikahan atau tamu VIP. Pilih Transformer jika ingin kenyamanan Alphard dengan harga lebih rendah.",
            ],
          },
          {
            heading: "Apakah muat untuk rombongan dan koper?",
            paragraphs: [
              "Alphard cocok untuk maksimal 5 penumpang dalam perjalanan harian. Untuk antar jemput bandara dengan beberapa koper besar, beri tahu jumlah dan ukurannya lebih dulu. Kami mungkin menyarankan mobil tambahan untuk koper atau Hiace Premio.",
            ],
          },
          {
            heading: "Cek unit aktual sebelum booking",
            paragraphs: ["Mobil dengan model yang sama bisa berbeda. Sebelum membayar, minta kami mengonfirmasi:"],
            items: ["Warna eksterior", "Tahun produksi", "Interior dan susunan kursi", "Ketersediaan pada tanggal Anda"],
          },
        ],
        faq: [
          ["Berapa harga sewa Alphard di Bali?", `Alphard Transformer Facelift mulai ${price("Toyota Alphard Transformer Facelift")} dan All New Alphard mulai ${price("Toyota All New Alphard")}. Harga berlaku untuk pemakaian hingga 12 jam, termasuk sopir dan BBM.`],
          ["Bisa sewa Alphard lepas kunci?", "Harga Alphard yang kami cantumkan adalah untuk sewa dengan sopir."],
          ["Bisa pilih Alphard putih atau hitam?", "Beri tahu warna pilihan Anda. Kami kirim foto unit yang tersedia pada tanggal Anda agar bisa dikonfirmasi sebelum membayar."],
          ["Bisa sewa Alphard hanya untuk antar jemput bandara?", "Bisa. Kirim detail penerbangan, hotel, dan koper, lalu kami buatkan penawaran terpisah."],
        ],
      };
    case "hiace-rental-bali":
      return {
        metaTitle: `Sewa Hiace Bali dengan Sopir | Mulai ${price("Toyota Hiace Commuter Standard")}`,
        description:
          "Sewa Toyota Hiace di Bali dengan sopir untuk rombongan hingga 15 orang. Bandingkan Hiace Commuter, Premio, dan Luxury dari kursi dan harga, termasuk BBM.",
        title: "Sewa Toyota Hiace di Bali",
        intro:
          "Satu kendaraan untuk seluruh rombongan. Kami menyediakan Toyota Hiace dengan sopir untuk keluarga, tamu pernikahan, perjalanan kantor, dan grup golf hingga 15 orang.",
        summary: [
          "Hotel, vila, atau Bandara Bali (DPS)",
          "Rombongan hingga 15 orang: keluarga, tamu pernikahan, kantor, dan golf",
          "Hingga 12 jam per hari, untuk satu atau beberapa hari",
          "Kirim tanggal, area jemput, jumlah tamu, dan jumlah koper via WhatsApp",
        ],
        vehiclesHeading: "Model dan harga Hiace",
        vehiclesNote: "Harga mulai untuk pemakaian hingga 12 jam, termasuk sopir dan BBM.",
        sections: [
          {
            heading: "Commuter, Premio, atau Luxury?",
            items: [
              "Commuter Standard: 15 kursi, harga per orang paling hemat untuk rombongan besar",
              "Premio Standard: 10 kursi, untuk keluarga dan rombongan sedang",
              "Premio Luxury: 9 kursi, untuk rombongan kecil yang ingin van premium",
              "Commuter Luxury dan President Suite: susunan kursi berbeda-beda, jadi kapasitas kami konfirmasi lebih dulu",
            ],
          },
          {
            heading: "Sisakan ruang untuk koper",
            paragraphs: [
              "Hiace yang terisi penuh hanya punya sedikit ruang koper. Van 15 kursi cocok untuk perjalanan harian dengan tas kecil, tetapi tidak untuk 15 orang yang datang dengan koper besar. Untuk antar jemput bandara, kirim jumlah koper dan kami mungkin menyarankan mobil terpisah untuk bagasi.",
            ],
          },
          {
            heading: "Satu Hiace atau dua mobil kecil?",
            paragraphs: [
              "Satu van membuat semua orang tetap bersama dan lebih mudah diatur. Dua mobil lebih tepat jika rombongan ingin berpisah tujuan atau membawa banyak koper. Kami bisa menghitung keduanya agar Anda dapat membandingkan.",
            ],
          },
        ],
        faq: [
          ["Berapa harga sewa Hiace di Bali?", `Hiace Commuter Standard mulai ${price("Toyota Hiace Commuter Standard")}, Premio Standard mulai ${price("Toyota Hiace Premio Standard")}, dan Premio Luxury mulai ${price("Toyota Hiace Premio Luxury")}. Harga berlaku hingga 12 jam, termasuk sopir dan BBM.`],
          ["Hiace muat berapa orang?", "Commuter Standard kami memiliki 15 kursi, Premio Standard 10 kursi, dan Premio Luxury 9 kursi. Kurangi jumlah penumpang jika membawa koper."],
          ["Bagaimana jika rombongan lebih dari 15 orang?", "Beri tahu jumlah rombongan Anda. Kami bisa menghitung beberapa kendaraan untuk perjalanan yang sama."],
          ["Bisa sewa Hiace untuk beberapa hari?", "Bisa. Kirim tanggal dan rencana rute, lalu kami buatkan satu penawaran."],
        ],
      };
    case "ubud-day-tour":
      return {
        metaTitle: "Tur Harian Ubud dengan Sopir Pribadi | Rute Fleksibel",
        description:
          "Tur harian Ubud dengan mobil dan sopir pribadi: sawah Tegallalang, Monkey Forest, Tirta Empul, dan air terjun. Hingga 12 jam, sudah termasuk BBM.",
        title: "Tur Harian Ubud Pribadi",
        intro:
          "Jelajahi Ubud dengan santai menggunakan mobil dan sopir pribadi hingga 12 jam. Pakai contoh rute di bawah, atau kirim daftar tempat yang ingin Anda kunjungi.",
        summary: [
          "Hotel atau vila Anda. Contoh rute dimulai dari Bali selatan",
          "Pasangan, keluarga, dan rombongan hingga 15 orang",
          "Hingga 12 jam, termasuk perjalanan pergi dan pulang dari Ubud",
          "Kirim tanggal, hotel, jumlah tamu, dan tempat tujuan via WhatsApp",
        ],
        vehiclesHeading: "Pilih kendaraan untuk tur",
        vehiclesNote: "Harga mulai per kendaraan, bukan per orang, hingga 12 jam termasuk sopir dan BBM.",
        sections: [
          {
            heading: "Contoh rute satu hari",
            paragraphs: ["Urutan ini cocok jika berangkat dari Bali selatan. Sopir dapat menyesuaikannya dengan lalu lintas dan minat Anda."],
            items: [
              "08.00: Penjemputan di hotel",
              "09.30: Air Terjun Tegenungan",
              "11.00: Monkey Forest Ubud",
              "12.30: Makan siang di Ubud",
              "14.00: Sawah terasering Tegallalang",
              "15.30: Pura Tirta Empul",
              "17.00: Perjalanan kembali ke hotel",
            ],
          },
          {
            heading: "Tempat lain yang bisa ditambahkan",
            items: [
              "Puri Ubud dan Pasar Seni Ubud di pusat kota",
              "Goa Gajah, pura dengan pintu gua berukir",
              "Kintamani untuk pemandangan Gunung Batur. Kurangi satu atau dua tempat lain agar waktunya cukup.",
            ],
          },
          {
            heading: "Tips perjalanan",
            items: [
              "Berangkat pagi. Sawah terasering dan jalan utama makin ramai menjelang siang.",
              "Tutup bahu dan lutut saat ke pura, dan kenakan kain atau sarung.",
              "Di Monkey Forest, jauhkan makanan, kacamata, dan ponsel dari jangkauan monyet.",
              "Bawa uang tunai untuk tiket masuk, parkir, dan toko kecil.",
              "Bawa baju ganti jika ingin masuk ke kolam Tirta Empul.",
            ],
          },
        ],
        faq: [
          ["Berapa harga tur Ubud pribadi?", `Anda membayar per kendaraan, bukan per orang. Harga mulai ${price("Toyota All New Avanza / Daihatsu All New Xenia")} hingga 12 jam, termasuk sopir dan BBM. Tiket masuk, parkir, dan makan dibayar terpisah.`],
          ["Apakah tiket masuk sudah termasuk?", "Belum. Tiket dibayar di setiap lokasi, jadi Anda hanya membayar tempat yang dikunjungi."],
          ["Apakah cocok untuk anak-anak atau lansia?", "Cocok, asalkan tempatnya dipilih dengan tepat. Air Terjun Tegenungan dan sawah terasering memiliki banyak anak tangga. Ceritakan kondisi rombongan dan kami sarankan rute yang lebih mudah."],
          ["Apakah termasuk pemandu wisata?", "Harga termasuk sopir profesional, bukan pemandu wisata berlisensi. Tanyakan kepada kami jika Anda membutuhkan pemandu."],
        ],
      };
  }
}

/** Content of a service or vehicle page, used for HTML, Markdown and JSON-LD. */
export function getLandingContent(page: LandingPage, locale: LandingLocale): LandingContent {
  const copy = pageCopy[locale];
  const { labels, uses } = copy.fleetSection.items;
  const label = landingLabels[locale][page];
  const text = locale === "en" ? englishText(page) : indonesianText(page);

  const vehicles = vehiclesByPage[page].map((vehicleName) => {
    const index = fleet.findIndex(([name]) => name === vehicleName);
    const [, , seats, price, image] = fleet[index];

    return {
      // Model names, so cards match the text that compares models
      name: vehicleName,
      image,
      use: uses[index],
      seats: seats === "confirm" ? labels.confirmSeats : `${seats} ${labels.seats}`,
      ...(page !== "airport-transfer" && {
        price: price === "quote" ? labels.requestQuotation : `${labels.from} ${formatDisplayPrice(price, locale)}`,
      }),
    };
  });

  const { details, policy, wa } = copy;
  const booking: InfoSection = {
    heading: policy.items[0][0],
    paragraphs: policy.items.map(([, body]) => body),
  };
  // Inclusions and overtime are for daily rentals, not one-way transfers
  const daily: InfoSection[] = page === "airport-transfer" ? [] : [
    { heading: details.includedTitle, items: details.included },
    {
      heading: details.costsTitle,
      items: [
        ...details.costs,
        ...details.charges.map(([name, value, note]) => `${name}: ${value}${note ? ` (${note})` : ""}`),
      ],
      paragraphs: [details.chargeNote],
    },
  ];

  const isVehiclePage = page === "alphard-rental-bali" || page === "hiace-rental-bali";
  const message = isVehiclePage
    ? wa.fleet(page === "alphard-rental-bali" ? "Toyota Alphard" : "Toyota Hiace")
    : wa.recommendation({ guests: "", luggage: "", service: label, color: "" });

  return {
    ...text,
    label,
    vehicles,
    sections: [...text.sections, ...daily, booking],
    whatsappUrl: whatsapp(message),
  };
}
