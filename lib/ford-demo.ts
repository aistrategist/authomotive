export const retailer = {
  name: 'Ford Demo',
  domain: 'forddemo.example',
  market: 'Cleveland, Ohio market',
  marketShort: 'Cleveland, Ohio',
  tagline: 'New vehicles · Model research',
  monogram: 'FD',
} as const

export const manufacturer = {
  name: 'Ford',
} as const

export const searchQuery = 'Best family SUVs for Cleveland winters'
export const searchAddress = 'search.example/search?q=best+family+suvs+for+cleveland+winters'

export const researchGuide = {
  kicker: 'Ford model research',
  title: 'Best Family SUVs for Cleveland Winters',
  lede: 'From snowy commutes to weekend getaways, find the Ford SUV that fits your family.',
  shopCta: 'Shop New 4x4 & 4WD SUVs',
  roomHeading: 'How much room does your family need?',
  roomCopy:
    'The Bronco Sport seats five in two rows. For a bigger crew, the Explorer gives you a third row.',
  fiveSeatsCta: 'Five seats work',
  threeRowsCta: 'I need three rows',
  bothCta: 'Shop both SUVs',
  answerHeading: 'Which Ford SUV is right for your winter?',
  answer:
    'Choose a Bronco Sport if you want a compact five-seat SUV. Consider an Explorer if your family needs three rows. Four-wheel drive can help with traction, but it does not replace suitable tires or careful driving.',
  compareHeading: 'Bronco Sport or Explorer',
  faqHeading: 'Winter SUV FAQs',
  closeKicker: 'Matching inventory',
  closeTitle: 'See the new 4x4 and 4WD SUVs behind this guide',
  closeCopy: 'Compare the Bronco Sport Big Bend and Explorer Active now listed for this demonstration.',
} as const

export const imagery = {
  bronco: {
    src: '/images/ford-bronco-sport-big-bend.webp',
    width: 1280,
    height: 930,
    alt: 'Oxford White Ford Bronco Sport Big Bend photographed in a late-winter parking lot.',
    caption: 'Representative Bronco Sport Big Bend photography. Not a photograph of stock FD-1907.',
  },
  explorer: {
    src: '/images/ford-explorer-active.webp',
    width: 1460,
    height: 942,
    alt: 'Gray Ford Explorer Active photographed from the front three-quarter view.',
    caption:
      'Representative Explorer Active photography. The simulated listing specifies Vapor Blue Metallic; this photograph shows a gray Explorer Active.',
  },
} as const

export type VehicleId = 'white-compact' | 'silver-family'
export type SeatingKey = 'three-row' | 'five-seat'
export type GuideChoice = SeatingKey | 'both'
export type ModelKey = 'bronco-sport' | 'explorer'
export type DrivetrainKey = '4x4' | '4wd'

export type DemoVehicle = {
  id: VehicleId
  modelKey: ModelKey
  year: number
  make: string
  model: string
  trim: string
  name: string
  shortName: string
  stock: string
  price: number
  destination: number
  color: string
  colorNote: string
  image: string
  imageWidth: number
  imageHeight: number
  alt: string
  photoCaption: string
  condition: 'New'
  availability: string
  drivetrain: string
  drivetrainKey: DrivetrainKey
  seating: string
  seatingKey: SeatingKey
  engine: string
  horsepower: string
  transmission: string
  features: string[]
  summary: string
  distinction: string
  highlights: { label: string; value: string; note: string }[]
}

export const vehicles: DemoVehicle[] = [
  {
    id: 'white-compact',
    modelKey: 'bronco-sport',
    year: 2026,
    make: 'Ford',
    model: 'Bronco Sport',
    trim: 'Big Bend 4x4',
    name: '2026 Ford Bronco Sport Big Bend 4x4',
    shortName: 'Bronco Sport Big Bend 4x4',
    stock: 'FD-1907',
    price: 31845,
    destination: 1995,
    color: 'Oxford White',
    colorNote: 'Oxford White is a no-cost color on this configuration.',
    image: imagery.bronco.src,
    imageWidth: imagery.bronco.width,
    imageHeight: imagery.bronco.height,
    alt: imagery.bronco.alt,
    photoCaption: imagery.bronco.caption,
    condition: 'New',
    availability: 'New',
    drivetrain: 'Standard 4x4',
    drivetrainKey: '4x4',
    seating: '5 passengers',
    seatingKey: 'five-seat',
    engine: '1.5L EcoBoost',
    horsepower: '180 hp',
    transmission: '8-speed automatic',
    features: ['1.5L EcoBoost', '180 hp', 'Standard 4x4', '5 passengers'],
    summary:
      'A compact five-seat Ford SUV with standard 4x4, a 1.5L EcoBoost engine and an eight-speed automatic.',
    distinction: 'A smaller footprint for everyday Cleveland driving.',
    highlights: [
      { label: 'Designed for', value: 'everyday driving', note: 'Compact five-seat SUV' },
      { label: '180 hp', value: 'EcoBoost engine', note: '1.5L EcoBoost' },
      { label: '4x4', value: 'Four-wheel drive', note: 'Standard 4x4' },
      { label: '5 seats', value: 'Two-row cabin', note: 'Five-passenger seating' },
    ],
  },
  {
    id: 'silver-family',
    modelKey: 'explorer',
    year: 2026,
    make: 'Ford',
    model: 'Explorer',
    trim: 'Active 4WD',
    name: '2026 Ford Explorer Active 4WD',
    shortName: 'Explorer Active 4WD',
    stock: 'FD-1842',
    price: 42585,
    destination: 1795,
    color: 'Vapor Blue Metallic',
    colorNote: 'Vapor Blue Metallic is an extra-cost color on this configuration.',
    image: imagery.explorer.src,
    imageWidth: imagery.explorer.width,
    imageHeight: imagery.explorer.height,
    alt: imagery.explorer.alt,
    photoCaption: imagery.explorer.caption,
    condition: 'New',
    availability: 'New',
    drivetrain: 'Four-wheel drive',
    drivetrainKey: '4wd',
    seating: 'Three-row seating',
    seatingKey: 'three-row',
    engine: '2.3L EcoBoost',
    horsepower: '300 hp',
    transmission: '10-speed automatic',
    features: ['2.3L EcoBoost', '300 hp', 'Four-wheel drive', 'Three-row seating'],
    summary:
      'A three-row Ford SUV with four-wheel drive, a 2.3L EcoBoost engine and a ten-speed automatic.',
    distinction: 'Three-row seating for families who travel together.',
    highlights: [
      { label: 'Designed for', value: 'family travel', note: 'Three-row SUV' },
      { label: '300 hp', value: 'EcoBoost engine', note: '2.3L EcoBoost' },
      { label: '4WD', value: 'Four-wheel drive', note: 'Active 4WD' },
      { label: '3 rows', value: 'Family seating', note: 'Three-row seating' },
    ],
  },
]

export const priceDisclaimer =
  'Manufacturer’s suggested retail price for the listed configuration. Destination, options, premium colors and taxes are extra. These figures are reference prices, not dealership offers.'

export const considerations = [
  {
    id: 'weather',
    index: '01',
    title: 'Four-wheel drive',
    copy: '4x4 and 4WD help a vehicle accelerate on wet, slushy or partly cleared Cleveland streets. They do not replace careful winter driving.',
  },
  {
    id: 'tires',
    index: '02',
    title: 'Winter tires',
    copy: 'Tires do the braking and cornering. Winter tires matter on a 4x4 or 4WD SUV as much as they do on any other vehicle.',
  },
  {
    id: 'space',
    index: '03',
    title: 'Passenger space',
    copy: 'Five seats can cover daily driving. Three-row seating helps when the household travels together.',
  },
  {
    id: 'daily',
    index: '04',
    title: 'Daily driving',
    copy: 'A compact Bronco Sport can be easier for everyday errands. An Explorer gives a family more room when everyone rides together.',
  },
] as const

export const faqs = [
  {
    id: 'fwd-snow',
    question: 'Does four-wheel drive help in snow?',
    answer:
      'Yes. Four-wheel drive can help a vehicle accelerate on snow-covered or partly cleared roads. It does not improve braking or cornering by itself, and it is not a substitute for suitable tires or careful driving.',
  },
  {
    id: 'bronco-vs-explorer',
    question: 'What is the difference between the Bronco Sport and Explorer?',
    answer:
      'The Bronco Sport Big Bend is a compact five-seat SUV with standard 4x4, a 1.5L EcoBoost engine and 180 horsepower. The Explorer Active 4WD is a three-row SUV with a 2.3L EcoBoost engine and 300 horsepower. Choose by passengers, cargo and the trips you actually take.',
  },
  {
    id: 'three-rows',
    question: 'Which Ford SUV has three rows?',
    answer:
      'In this guide, the Explorer Active 4WD is the three-row option. The Bronco Sport Big Bend is a five-passenger SUV.',
  },
  {
    id: 'winter-tires',
    question: 'Do I still need suitable winter tires with 4WD?',
    answer:
      'Yes. Four-wheel drive can help a vehicle get moving. Suitable winter tires improve grip for braking and cornering in cold weather. A 4WD SUV on worn all-season tires can still struggle to stop or turn on snow and ice.',
  },
  {
    id: 'family-needs',
    question: 'Which Ford SUV is best suited to my family’s needs?',
    answer:
      'Start with passengers and cargo. A Bronco Sport is often the better fit for daily driving with five seats. An Explorer is the better fit when three-row seating is used regularly. Then compare the matching inventory and open a vehicle for the stock number.',
  },
] as const

export const supportingResults = [
  {
    mark: 'E',
    source: 'Edmunds',
    path: 'edmunds.com › SUVs',
    title: 'Best SUVs: compare models and ratings',
    snippet: 'Find family-friendly SUVs and compare available features.',
  },
  {
    mark: 'AT',
    source: 'Autotrader',
    path: 'autotrader.com',
    title: 'Shop new and used SUVs',
    snippet: 'Explore SUV models, listings and shopping guides.',
  },
  {
    mark: 'CD',
    source: 'Car and Driver',
    path: 'caranddriver.com › features',
    title: 'AWD vs. 4WD Explained',
    snippet:
      'Four-wheel drive can help a vehicle keep moving on snow-covered or rain-slicked pavement. Tires still do the stopping.',
  },
  {
    mark: 'KBB',
    source: 'Kelley Blue Book',
    path: 'kbb.com',
    title: 'Winter SUV ownership questions shoppers still ask',
    snippet: 'Shoppers often weigh traction, tires and long-term value before they visit a dealership lot.',
  },
  {
    mark: 'C',
    source: 'Cars.com',
    path: 'cars.com',
    title: 'Family SUVs worth comparing before a winter test drive',
    snippet: 'Local shoppers often narrow seating, cargo room and four-wheel drive before they check availability.',
  },
] as const

export function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function vehicleById(id: string | null) {
  return vehicles.find((vehicle) => vehicle.id === id) ?? null
}

export function pageTitle(stage: 'search' | 'guide' | 'inventory' | 'vehicle', vehicle: DemoVehicle | null) {
  if (stage === 'guide') return `${researchGuide.title} | ${retailer.name}`
  if (stage === 'inventory') return `New Ford 4x4 & 4WD SUVs | ${retailer.name}`
  if (stage === 'vehicle' && vehicle) return `${vehicle.name} | ${retailer.name}`
  return searchQuery
}

export function seatingLabel(seating: SeatingKey | null) {
  if (seating === 'three-row') return 'Three rows'
  if (seating === 'five-seat') return 'Five seats'
  return null
}

export function vehicleForSeating(seating: SeatingKey) {
  return vehicles.find((vehicle) => vehicle.seatingKey === seating) ?? null
}

export function pageAddress(
  stage: 'search' | 'guide' | 'inventory' | 'vehicle',
  vehicle: DemoVehicle | null,
  seating: SeatingKey | null = null,
) {
  if (stage === 'guide') return `${retailer.domain}/research/winter-suvs`
  if (stage === 'inventory') {
    const params = new URLSearchParams({ drivetrain: '4wd' })
    if (seating === 'three-row') params.set('seating', 'three-rows')
    if (seating === 'five-seat') params.set('seating', 'five-seats')
    return `${retailer.domain}/inventory?${params.toString()}`
  }
  if (stage === 'vehicle' && vehicle) return `${retailer.domain}/vehicle/${vehicle.stock}`
  return searchAddress
}
