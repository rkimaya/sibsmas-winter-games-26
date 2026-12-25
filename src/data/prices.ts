// Guess the Price deck — host-editable. Prices are in US dollars, from the
// host's own list (December 2026). Put the brand in `name`: it's a big part of
// the clue. `store` is only for things sold somewhere other than the brand's own
// shop. `icon` picks a drawing in GuessPrice.tsx.

export type PriceIcon =
  | 'air' | 'bag' | 'beauty' | 'bike' | 'bottle' | 'can' | 'candy' | 'car' | 'card' | 'chair'
  | 'coffee' | 'cookie' | 'glasses' | 'icecream' | 'jewelry' | 'laptop' | 'mixer'
  | 'pot' | 'robot' | 'speaker' | 'toy' | 'tv' | 'watch';

export interface PriceProduct {
  id: string;
  name: string;
  category: string;
  store?: string;
  detail: string; // shown under the name
  icon: PriceIcon;
  price: number;
}

export const PRICE_PRODUCTS: PriceProduct[] = [
  { id: 'oreo', name: 'Oreo Family Size Cookies', category: 'Everyday', store: 'Walmart', icon: 'cookie', price: 5.98,
    detail: 'The big pack of the classic chocolate sandwich cookies' },
  { id: 'lindt', name: 'Lindt Excellence Dark Chocolate', category: 'Everyday', store: 'Walmart', icon: 'candy', price: 3.48,
    detail: 'One bar of smooth dark chocolate' },
  { id: 'redbull', name: 'Red Bull 4-Pack', category: 'Everyday', store: 'Walmart', icon: 'can', price: 6.98,
    detail: 'Four cans of the original energy drink' },
  { id: 'laneige', name: 'LANEIGE Lip Sleeping Mask', category: 'Beauty', store: 'Sephora', icon: 'beauty', price: 24,
    detail: 'An overnight lip mask in a little 20 g jar' },
  { id: 'elf', name: 'e.l.f. Halo Glow Liquid Filter', category: 'Beauty', store: 'Ulta', icon: 'beauty', price: 15,
    detail: 'A glowy skin tint you can wear under, over or instead of foundation' },
  { id: 'owala', name: 'Owala FreeSip Water Bottle', category: 'Lifestyle', store: 'Target', icon: 'bottle', price: 29.99,
    detail: 'A 24 oz insulated bottle you can sip or swig from' },
  { id: 'pretzels', name: 'Trader Joe’s Peanut Butter Filled Pretzel Nuggets', category: 'Snacks', store: 'Trader Joe’s', icon: 'cookie', price: 2.69,
    detail: 'A bag of crunchy pretzel bites stuffed with peanut butter' },
  { id: 'squishmallows', name: 'Squishmallows 12-Inch Plush', category: 'Toys', store: 'Target', icon: 'toy', price: 22.49,
    detail: 'A super-soft, squishy stuffed animal, 12 inches tall' },
  { id: 'creami', name: 'Ninja CREAMi Deluxe', category: 'Appliances', icon: 'icecream', price: 249.99,
    detail: 'A countertop machine that turns frozen tubs into ice cream' },
  { id: 'kitchenaid', name: 'KitchenAid Artisan 5-Quart Stand Mixer', category: 'Appliances', icon: 'mixer', price: 349.99,
    detail: 'The classic tilt-head mixer for cakes, cookies and bread' },
  { id: 'airwrap', name: 'Dyson Airwrap i.d.', category: 'Beauty tech', icon: 'air', price: 649,
    detail: 'A hair styler that curls, smooths and dries using air' },
  { id: 'v15', name: 'Dyson V15 Detect Vacuum', category: 'Appliances', icon: 'air', price: 599.99,
    detail: 'A cordless vacuum with a light that shows up hidden dust' },
  { id: 'lecreuset', name: 'Le Creuset 6.5-Quart Round Deep Oven', category: 'Kitchen', icon: 'pot', price: 460,
    detail: 'An extra-deep, enameled cast iron pot for stews, soups and bread' },
  { id: 'rayban', name: 'Ray-Ban Meta Wayfarer Gen 2', category: 'Tech', icon: 'glasses', price: 379,
    detail: 'Smart glasses with a camera, speakers and AI built in' },
  { id: 'macbook', name: 'Apple MacBook Air 13-Inch', category: 'Tech', icon: 'laptop', price: 999,
    detail: 'Apple’s thin, light, everyday laptop' },
  { id: 'jura', name: 'JURA E8 Automatic Coffee Machine', category: 'Coffee', icon: 'coffee', price: 2999,
    detail: 'Grinds the beans and makes espresso at the touch of a button' },
  { id: 'coach', name: 'Coach Tabby Shoulder Bag 26', category: 'Designer', icon: 'bag', price: 475,
    detail: 'A leather shoulder bag with a big “C” clasp' },
  { id: 'polene', name: 'Polène Numéro Dix Bag', category: 'Designer', icon: 'bag', price: 316,
    detail: 'A curvy, half-moon leather bag from a Paris label' },
  { id: 'tsmile', name: 'Tiffany & Co. T Smile Pendant', category: 'Jewelry', icon: 'jewelry', price: 1300,
    detail: 'A necklace with a curved “smile” in 18K gold' },
  { id: 'marmont', name: 'Gucci GG Marmont Small Shoulder Bag', category: 'Designer', icon: 'bag', price: 2350,
    detail: 'A quilted leather bag with the double G on the front' },
  { id: 'neverfull', name: 'Louis Vuitton Neverfull MM', category: 'Designer', icon: 'bag', price: 2170,
    detail: 'The famous everyday tote, in the medium size' },
  { id: 'reedition', name: 'Prada Re-Edition 2005 Re-Nylon Bag', category: 'Designer', icon: 'bag', price: 2100,
    detail: 'A little shoulder bag in recycled nylon, brought back from the 2000s' },
  { id: 'love', name: 'Cartier Love Bracelet, Small Model', category: 'Jewelry', icon: 'jewelry', price: 4450,
    detail: 'The slimmer version of the bracelet with the famous screw design' },
  { id: 'hardwear', name: 'Tiffany & Co. HardWear Small Link Bracelet', category: 'Jewelry', icon: 'jewelry', price: 5000,
    detail: 'A bold chain-link bracelet inspired by New York City' },
  { id: 'oraclejet', name: 'Breville Oracle Jet Espresso Machine', category: 'Appliances', icon: 'coffee', price: 1999.95,
    detail: 'A touchscreen espresso machine with a built-in grinder' },
  { id: 'visnav', name: 'Dyson 360 Vis Nav Robot Vacuum', category: 'Appliances', icon: 'robot', price: 1199,
    detail: 'A robot vacuum that finds its way with a 360° camera' },
  { id: 'arcultra', name: 'Sonos Arc Ultra Soundbar', category: 'Tech', icon: 'speaker', price: 1099,
    detail: 'A soundbar that gives your TV home-theater surround sound' },
  { id: 'aeron', name: 'Herman Miller Aeron Chair', category: 'Furniture', icon: 'chair', price: 1695,
    detail: 'The famous mesh office chair' },
  { id: 'peloton', name: 'Peloton Bike+', category: 'Fitness', icon: 'bike', price: 2495,
    detail: 'An indoor bike with a big swiveling screen for live classes' },
  { id: 'frame', name: 'Samsung 85-Inch The Frame TV', category: 'Tech', icon: 'tv', price: 3999,
    detail: 'A huge TV that looks like framed art when you’re not watching' },
  { id: 'rolex', name: 'Rolex Oyster Perpetual 36', category: 'Watches', icon: 'watch', price: 6750,
    detail: 'A classic 36 mm watch that shows just the time, with no date' },
  { id: 'madone', name: 'Trek Madone SLR 7', category: 'Sports', icon: 'bike', price: 9999,
    detail: 'A carbon road bike built for racing' },
  { id: 'glc', name: 'Mercedes-Benz GLC 300 SUV', category: 'Cars', icon: 'car', price: 49500,
    detail: 'A brand-new compact luxury SUV' },
  { id: 'macan', name: 'Porsche Macan', category: 'Cars', icon: 'car', price: 65400,
    detail: 'A brand-new compact SUV from the sports car maker' },
  { id: 'rangerover', name: 'Land Rover Range Rover Sport', category: 'Cars', icon: 'car', price: 83700,
    detail: 'A brand-new luxury SUV made for city streets and muddy hills' },
  { id: '911', name: 'Porsche 911 Carrera', category: 'Cars', icon: 'car', price: 132300,
    detail: 'A brand-new version of the classic two-door sports car' },
  { id: 'charizard', name: '1999 First Edition Charizard Pokémon Card (PSA 10)', category: 'Collectibles', icon: 'card', price: 990000,
    detail: 'Card #4 in the original set, graded a 10, the highest score there is' },
];
