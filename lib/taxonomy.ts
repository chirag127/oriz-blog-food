// Food hub taxonomy, accepted in grill round 20 (blog16/taxonomy.md). Order here is the sidebar order.

export interface Subcategory {
  readonly slug: string;
  readonly title: string;
}

export interface Category {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly subcategories: readonly Subcategory[];
}

function sub(slug: string, title: string): Subcategory {
  return { slug, title };
}

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'technique',
    title: 'Cooking technique',
    description: 'Cooking technique and the science of Indian food.',
    subcategories: [
      sub('pressure-cooking', 'Pressure cooking'),
      sub('tadka-oils-and-fats', 'Tadka, oils and fats'),
      sub('spices-and-flavour', 'Spices and flavour'),
      sub('rice-grains-and-millets', 'Rice, grains and millets'),
      sub('dals-and-legumes', 'Dals and legumes'),
      sub('gravies-and-sauces', 'Gravies and sauces'),
      sub('scaling-and-conversions', 'Scaling and conversions'),
      sub('altitude-and-climate', 'Altitude and climate'),
    ],
  },
  {
    slug: 'indian-regional',
    title: 'Indian regional food',
    description: 'Indian regional and festive food.',
    subcategories: [
      sub('south-indian', 'South Indian'),
      sub('north-indian', 'North Indian'),
      sub('east-and-northeast', 'East and Northeast'),
      sub('west-indian', 'West Indian'),
      sub('festival-foods', 'Festival foods'),
      sub('street-food-at-home', 'Street food at home'),
      sub('heritage-and-gi-foods', 'Heritage and GI foods'),
    ],
  },
  {
    slug: 'baking',
    title: 'Baking and desserts',
    description: 'Baking and desserts in Indian kitchens.',
    subcategories: [
      sub('bread-and-sourdough', 'Bread and sourdough'),
      sub('cakes-and-eggless', 'Cakes and eggless baking'),
      sub('ovens-otg-air-fryer', 'Ovens, OTG and air fryer'),
      sub('flours-and-ingredients', 'Flours and ingredients'),
      sub('chocolate-and-confectionery', 'Chocolate and confectionery'),
      sub('indian-mithai', 'Indian mithai'),
    ],
  },
  {
    slug: 'fermentation-and-drinks',
    title: 'Fermentation and drinks',
    description: 'Fermentation, dairy and drinks.',
    subcategories: [
      sub('batters-idli-dosa', 'Idli and dosa batters'),
      sub('pickles-and-achaar', 'Pickles and achaar'),
      sub('curd-paneer-and-dairy', 'Curd, paneer and dairy'),
      sub('kanji-and-probiotic-drinks', 'Kanji and probiotic drinks'),
      sub('global-ferments-kimchi-kombucha', 'Kimchi, kombucha and global ferments'),
      sub('coffee', 'Coffee'),
      sub('tea-and-matcha', 'Tea and matcha'),
    ],
  },
  {
    slug: 'kitchen-gear',
    title: 'Kitchen gear',
    description: 'Kitchen gear and cookware safety.',
    subcategories: [
      sub('cookware-materials', 'Cookware materials'),
      sub('non-stick-and-pfas', 'Non-stick and PFAS'),
      sub('pressure-cookers', 'Pressure cookers'),
      sub('mixers-and-appliances', 'Mixers and appliances'),
      sub('knives-and-tools', 'Knives and tools'),
      sub('kitchen-setup-and-storage', 'Kitchen setup and storage'),
      sub('bis-marks-and-standards', 'BIS marks and standards'),
    ],
  },
  {
    slug: 'labels-and-safety',
    title: 'Labels and food safety',
    description: 'Food labels and food safety.',
    subcategories: [
      sub('reading-food-labels', 'Reading food labels'),
      sub('front-of-pack-warnings', 'Front-of-pack warnings'),
      sub('additives-ins-e-numbers', 'Additives, INS and E numbers'),
      sub('allergens', 'Allergens'),
      sub('adulteration-tests', 'Adulteration tests'),
      sub('storage-and-leftovers', 'Storage and leftovers'),
      sub('contaminants-and-recalls', 'Contaminants and recalls'),
      sub('organic-and-health-claims', 'Organic and health claims'),
    ],
  },
  {
    slug: 'everyday-eating',
    title: 'Everyday eating',
    description: 'Meal prep, protein and budget cooking.',
    subcategories: [
      sub('meal-prep-and-batch-cooking', 'Meal prep and batch cooking'),
      sub('high-protein-vegetarian', 'High-protein vegetarian'),
      sub('budget-cooking', 'Budget cooking'),
      sub('tiffin-and-kids-meals', 'Tiffin and kids meals'),
      sub('diet-styles-veg-vegan-jain', 'Veg, vegan and Jain'),
      sub('cooking-for-one-and-hostels', 'Cooking for one and hostels'),
    ],
  },
  {
    slug: 'dining-out',
    title: 'Dining out',
    description: 'Dining out, delivery and food bills.',
    subcategories: [
      sub('service-charge-and-tipping', 'Service charge and tipping'),
      sub('restaurant-bills-and-gst', 'Restaurant bills and GST'),
      sub('food-delivery-apps', 'Food delivery apps'),
      sub('restaurant-hygiene-and-licences', 'Restaurant hygiene and licences'),
      sub('food-complaints-and-refunds', 'Food complaints and refunds'),
      sub('dining-abroad-etiquette', 'Dining abroad etiquette'),
    ],
  },
];

export function findCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function findSubcategory(categorySlug: string, subSlug: string): Subcategory | undefined {
  return findCategory(categorySlug)?.subcategories.find((s) => s.slug === subSlug);
}
