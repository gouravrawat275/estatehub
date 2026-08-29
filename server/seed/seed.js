require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Property = require('../models/Property');
const Favorite = require('../models/Favorite');
const Inquiry = require('../models/Inquiry');
const Category = require('../models/Category');
const { admin, owners, users, categories, cityData, amenityPool } = require('./data');

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[randInt(0, arr.length - 1)];
const pickMany = (arr, count) => [...arr].sort(() => 0.5 - Math.random()).slice(0, count);
const roundTo = (num, nearest) => Math.round(num / nearest) * nearest;

const typeConfig = {
  Apartment: { bedrooms: [1, 4], area: [550, 2200], sale: [2800000, 22000000], rent: [12000, 95000] },
  Villa: { bedrooms: [3, 5], area: [2200, 5500], sale: [9000000, 45000000], rent: [55000, 220000] },
  House: { bedrooms: [2, 4], area: [1200, 3200], sale: [4500000, 20000000], rent: [18000, 100000] },
  Plot: { bedrooms: [0, 0], area: [1000, 6000], sale: [2000000, 18000000], rent: null },
  Office: { bedrooms: [0, 0], area: [500, 5000], sale: [5000000, 30000000], rent: [25000, 300000] },
  Shop: { bedrooms: [0, 0], area: [150, 1200], sale: [1800000, 15000000], rent: [15000, 150000] },
  Warehouse: { bedrooms: [0, 0], area: [3000, 15000], sale: [8000000, 50000000], rent: [40000, 400000] },
};
const propertyTypes = Object.keys(typeConfig);
const tierMultiplier = { 1: 1.2, 2: 0.85 };

const bathroomsFor = (propertyType, bedrooms) => {
  if (propertyType === 'Plot') return 0;
  if (bedrooms > 0) return Math.max(1, bedrooms - randInt(0, 1));
  return randInt(1, 2);
};

const titleFor = ({ propertyType, listingType, bedrooms, locality }) => {
  const suffix = listingType === 'For Sale' ? 'for Sale' : 'for Rent';
  return bedrooms > 0
    ? `${bedrooms} BHK ${propertyType} ${suffix} in ${locality}`
    : `${propertyType} ${suffix} in ${locality}`;
};

const descriptionFor = ({ propertyType, listingType, locality, city, bedrooms, bathrooms, area, areaUnit, amenities }) => {
  const action = listingType === 'For Sale' ? 'available for purchase' : 'available for rent';
  const bedText = bedrooms > 0
    ? `${bedrooms} bedroom${bedrooms > 1 ? 's' : ''} and ${bathrooms} bathroom${bathrooms > 1 ? 's' : ''}`
    : 'a flexible open layout';
  const amenityText = amenities.slice(0, 4).join(', ').toLowerCase();

  const openers = [
    `This well-maintained ${propertyType.toLowerCase()} in ${locality}, ${city} is ${action}.`,
    `Located in the heart of ${locality}, ${city}, this ${propertyType.toLowerCase()} is ${action}.`,
    `A great opportunity in ${locality}, ${city} — this ${propertyType.toLowerCase()} is ${action}.`,
  ];

  const bodyByType = {
    Apartment: `The unit offers ${bedText} across ${area} ${areaUnit}, with good natural light and ventilation throughout.`,
    Villa: `Spread across ${area} ${areaUnit}, the villa offers ${bedText} along with dedicated outdoor space for family living.`,
    House: `The house sits on ${area} ${areaUnit} and offers ${bedText}, with room to expand or renovate.`,
    Plot: `This ${area} ${areaUnit} plot is a clear, ready-to-build parcel suited to residential or mixed-use construction.`,
    Office: `The space spans ${area} ${areaUnit} of open-plan floor area, suitable for teams looking to set up or expand operations.`,
    Shop: `This ${area} ${areaUnit} retail space sits on a high-footfall stretch, well suited to a showroom or storefront business.`,
    Warehouse: `Offering ${area} ${areaUnit} of clear storage and loading space, this facility suits logistics, distribution or light industrial use.`,
  };

  const closer = amenities.length
    ? `Notable features include ${amenityText}. Serious inquiries only — schedule a visit to see it in person.`
    : 'Schedule a visit to see the property in person.';

  return `${pick(openers)} ${bodyByType[propertyType]} ${closer}`;
};

// LoremFlickr serves Creative-Commons-licensed Flickr photos filtered by
// keyword, so seed properties get images that actually look like their
// property type (houses, apartments, offices...) instead of arbitrary,
// unrelated stock photography. Each property type maps to 1-2 keywords,
// and one interior shot is mixed in for galleries with 3+ images where an
// interior makes sense. A running `lock=<n>` counter gives every image
// slot across the whole seed run a distinct value, so the same photo
// doesn't turn up twice across different listings (the rest of this seed
// script already uses unseeded Math.random() throughout, so re-running it
// produces different data each time regardless — this isn't meant to make
// runs reproducible, just to avoid obviously-duplicated photos).
//
// Known caveat: LoremFlickr depends on Flickr's API and has intermittently
// been blocked/unblocked by Flickr over 2024-2026 (currently active as of
// this build). If it's ever down, swap PROPERTY_TYPE_KEYWORDS/buildImages
// below for another source — the real production path is unaffected
// either way, since owners upload their own photos via the working
// image-upload feature; this only affects out-of-the-box seed/demo data.
const PROPERTY_TYPE_KEYWORDS = {
  Apartment: 'apartment,building',
  Villa: 'villa,mansion',
  House: 'house,home',
  Plot: 'land,construction',
  Office: 'office,building',
  Shop: 'storefront,retail',
  Warehouse: 'warehouse,industrial',
};
// Interior shots are also type-specific — a shop or office doesn't have a
// "living room", so this isn't a single one-size-fits-all keyword.
const INTERIOR_KEYWORDS_BY_TYPE = {
  Apartment: 'interior,livingroom',
  Villa: 'interior,livingroom',
  House: 'interior,livingroom',
  Office: 'office,interior',
  Shop: 'store,retail',
};
let imageLockCounter = 1;

const buildImages = (propertyType, count) => {
  const exteriorKeywords = PROPERTY_TYPE_KEYWORDS[propertyType];
  const interiorKeywords = INTERIOR_KEYWORDS_BY_TYPE[propertyType];

  return Array.from({ length: count }, (_, i) => {
    const useInterior = interiorKeywords && count >= 3 && i === count - 1;
    const keywords = useInterior ? interiorKeywords : exteriorKeywords;
    imageLockCounter += 1;
    return `https://loremflickr.com/900/600/${keywords}?lock=${imageLockCounter}`;
  });
};

const buildProperty = (ownerId, index) => {
  const cityInfo = cityData[index % cityData.length];
  const locality = pick(cityInfo.localities);
  const propertyType = propertyTypes[index % propertyTypes.length];
  const config = typeConfig[propertyType];

  const canRent = !!config.rent;
  const listingType = canRent ? pick(['For Sale', 'For Rent', 'For Sale']) : 'For Sale';

  const bedrooms = randInt(config.bedrooms[0], config.bedrooms[1]);
  const bathrooms = bathroomsFor(propertyType, bedrooms);
  const area = roundTo(randInt(config.area[0], config.area[1]), 10);

  const base = listingType === 'For Sale' ? config.sale : config.rent;
  const price = roundTo(randInt(base[0], base[1]) * tierMultiplier[cityInfo.tier], listingType === 'For Sale' ? 5000 : 500);

  const amenities = pickMany(amenityPool, randInt(3, 7));
  const images = buildImages(propertyType, randInt(3, 5));

  const details = { propertyType, listingType, locality, city: cityInfo.city, bedrooms, bathrooms, area, areaUnit: 'sqft', amenities };

  // NOTE: status is intentionally NOT assigned via `index % cityData.length` (9) or
  // `index % propertyTypes.length` (7) — either would exactly collide with the
  // city/type cycling above and silently give one entire city or type a single
  // fixed status (found via real integration testing: Jaipur properties were
  // ALWAYS "Pending" because Jaipur is city index 0 and index % 9 === 0 for
  // every multiple of 9 — the same cycle length as the 9 cities). These index
  // sets are hand-picked to avoid any shared factor with 7 or 9.
  const PENDING_INDICES = [2, 11, 19, 25];
  const SOLD_INDICES = [6, 21];
  const RENTED_INDICES = [14];

  let status = 'Approved';
  if (PENDING_INDICES.includes(index)) status = 'Pending';
  else if (SOLD_INDICES.includes(index)) status = 'Sold';
  else if (RENTED_INDICES.includes(index)) status = 'Rented';

  return {
    title: titleFor(details),
    description: descriptionFor(details),
    price,
    propertyType,
    listingType,
    bedrooms,
    bathrooms,
    area,
    areaUnit: 'sqft',
    address: `${randInt(1, 999)}, ${locality}`,
    city: cityInfo.city,
    state: cityInfo.state,
    country: 'India',
    pincode: `${randInt(110000, 850000)}`,
    amenities,
    images,
    owner: ownerId,
    status,
    featured: index % 4 === 0,
    views: randInt(5, 400),
  };
};

const clearAll = () =>
  Promise.all([
    User.deleteMany({}),
    Property.deleteMany({}),
    Favorite.deleteMany({}),
    Inquiry.deleteMany({}),
    Category.deleteMany({}),
  ]);

const run = async () => {
  await connectDB();
  const destroyOnly = process.argv.includes('--destroy');

  console.log('Clearing existing EstateHub data...');
  await clearAll();

  if (destroyOnly) {
    console.log('All collections cleared. Exiting (--destroy mode).');
    await mongoose.connection.close();
    process.exit(0);
  }

  console.log('Seeding categories...');
  await Category.insertMany(categories);

  console.log('Seeding admin, owner and user accounts...');
  // User.create() (unlike insertMany) runs the pre-save bcrypt hook per document
  await User.create(admin);
  const createdOwners = await User.create(owners);
  const createdUsers = await User.create(users);

  console.log('Generating 30 properties across 9 Indian cities...');
  const propertiesData = [];
  for (let i = 0; i < 30; i += 1) {
    const owner = createdOwners[i % createdOwners.length];
    propertiesData.push(buildProperty(owner._id, i));
  }
  const createdProperties = await Property.insertMany(propertiesData);

  console.log('Seeding sample favorites...');
  const favoritesData = createdUsers.slice(0, 6).map((user, i) => ({
    user: user._id,
    property: createdProperties[(i * 3) % createdProperties.length]._id,
  }));
  await Favorite.insertMany(favoritesData, { ordered: false }).catch(() => {});

  console.log('Seeding sample inquiries...');
  const inquiriesData = createdUsers.slice(0, 5).map((user, i) => {
    const property = createdProperties[(i * 4 + 1) % createdProperties.length];
    return {
      user: user._id,
      owner: property.owner,
      property: property._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      message: 'Hi, I am interested in this property and would like to schedule a visit this week. Please let me know your availability.',
      status: ['New', 'Contacted', 'Closed'][i % 3],
    };
  });
  await Inquiry.insertMany(inquiriesData);

  console.log('\nSeed complete!');
  console.log('----------------------------------------------------');
  console.log('Admin  : admin@estatehub.com / Admin@12345');
  console.log('Owner  : rajesh.sharma@estatehub.com / Owner@1234  (5 owners, same password)');
  console.log('User   : aarav.gupta@example.com / User@1234       (10 users, same password)');
  console.log(`Properties seeded : ${createdProperties.length}`);
  console.log('----------------------------------------------------');

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
