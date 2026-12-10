// Build-time food & cooking glossary used for interactive term popovers in MDX posts.

export interface GlossaryEntry {
  readonly id: string;
  readonly term: string;
  readonly aliases?: readonly string[];
  readonly definition: string;
  readonly category: string;
}

export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    id: 'fssai',
    term: 'FSSAI',
    definition:
      'Food Safety and Standards Authority of India, the statutory regulator that sets food labelling, safety and hygiene standards in India.',
    category: 'Labels & safety',
  },
  {
    id: 'ins-number',
    term: 'INS',
    aliases: ['INS number', 'INS numbers'],
    definition:
      'International Numbering System for food additives maintained by Codex Alimentarius. An INS code identifies an additive class and substance; it does not mean the additive is synthetic or unsafe.',
    category: 'Labels & safety',
  },
  {
    id: 'hfss',
    term: 'HFSS',
    definition:
      'Foods High in Fat, Sugar or Salt. Used in front-of-pack warning label proposals to flag packaged foods that cross nutrient thresholds.',
    category: 'Labels & safety',
  },
  {
    id: 'rda',
    term: 'RDA',
    definition:
      'Recommended Dietary Allowance. On Indian nutrition panels, % RDA shows how much one serving contributes to a standard 2,000 kcal adult reference diet.',
    category: 'Labels & safety',
  },
  {
    id: 'pfas',
    term: 'PFAS',
    definition:
      'Per- and polyfluoroalkyl substances: a large family of synthetic carbon-fluorine chemicals valued for heat, oil and water resistance, sometimes called forever chemicals.',
    category: 'Kitchen gear',
  },
  {
    id: 'ptfe',
    term: 'PTFE',
    definition:
      'Polytetrafluoroethylene, the fluoropolymer coating used on most non-stick pans (best known by the brand Teflon). Inert at normal cooking heat; breaks down if overheated above about 260 degrees C.',
    category: 'Kitchen gear',
  },
  {
    id: 'pfoa',
    term: 'PFOA',
    definition:
      'Perfluorooctanoic acid, a legacy processing chemical once used to manufacture PTFE. Phased out globally under the Stockholm Convention.',
    category: 'Kitchen gear',
  },
  {
    id: 'bis',
    term: 'BIS',
    aliases: ['ISI mark'],
    definition:
      'Bureau of Indian Standards. Its ISI mark certifies that a product such as a domestic pressure cooker (IS 2347) or utensil meets mandatory Indian safety and quality rules.',
    category: 'Kitchen gear',
  },
  {
    id: 'ccpa',
    term: 'CCPA',
    definition:
      'Central Consumer Protection Authority under the Consumer Protection Act, 2019. Issued the July 2022 guidelines banning automatic restaurant service charges.',
    category: 'Dining out',
  },
  {
    id: 'gst',
    term: 'GST',
    definition:
      'Goods and Services Tax. In India most standalone restaurants charge 5% GST on food without input tax credit, while restaurants in higher-tariff hotels may charge 18%.',
    category: 'Dining out',
  },
  {
    id: 'lactic-acid-bacteria',
    term: 'lactic acid bacteria',
    definition:
      'Beneficial bacteria (such as Leuconostoc mesenteroides) that ferment carbohydrates into lactic acid and carbon dioxide, leavening batters like idli and dosa.',
    category: 'Fermentation',
  },
  {
    id: 'panch-phutana',
    term: 'panch phutana',
    definition:
      'Traditional Odia five-spice tempering blend of mustard, cumin, fenugreek, fennel and nigella (kalonji) seeds, used whole in hot oil or ghee.',
    category: 'Regional food',
  },
  {
    id: 'mahaprasad',
    term: 'Mahaprasad',
    definition:
      'Sacred food cooked in single-use clay pots over wood fires in the Jagannath Temple kitchen at Puri, offered to the deities and shared at Ananda Bazar.',
    category: 'Regional food',
  },
  {
    id: 'chhena',
    term: 'chhena',
    definition:
      'Fresh unpressed curdled milk solids (cottage cheese) drained in cloth and kneaded smooth, forming the base of Odia and Bengali sweets such as chhena poda and rasagola.',
    category: 'Regional food',
  },
  {
    id: 'vapour-pressure',
    term: 'vapour pressure',
    definition:
      'The pressure exerted by vapour in equilibrium with a liquid at a given temperature. A liquid boils when its vapour pressure equals the surrounding pressure.',
    category: 'Cooking technique',
  },
];

export interface GlossaryMatcher {
  readonly entry: GlossaryEntry;
  readonly regex: RegExp;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildGlossaryMatchers(): readonly GlossaryMatcher[] {
  const expanded: { entry: GlossaryEntry; phrase: string }[] = [];
  for (const entry of GLOSSARY) {
    expanded.push({ entry, phrase: entry.term });
    for (const alias of entry.aliases ?? []) {
      expanded.push({ entry, phrase: alias });
    }
  }
  // Longer phrases match first so "INS numbers" wins over "INS".
  expanded.sort((a, b) => b.phrase.length - a.phrase.length);

  return expanded.map(({ entry, phrase }) => {
    const isAllCapsAcronym = /^[A-Z0-9]{2,}$/.test(phrase);
    const flags = isAllCapsAcronym ? '' : 'i';
    return {
      entry,
      regex: new RegExp(`\\b(${escapeRegex(phrase)})\\b`, flags),
    };
  });
}
