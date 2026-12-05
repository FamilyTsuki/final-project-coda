const KEYWORDS: [RegExp, string][] = [
  [/masque/, 'masque-gaz'],
  [/arbalet/, 'arbalete'],
  [/casque|scaphandr/, 'casque'],
  [/plastron|armure/, 'plastron'],
  [/machette|couteau|lame/, 'machette'],
  [/carreau|fleche/, 'carreaux'],
  [/bouclier|disque|vinyle/, 'bouclier'],
  [/engrenage|rouage|\bdes\b/, 'engrenage'],
  [/cle\b|cle |cliquet|molette/, 'cle-molette'],
  [/manometre|chronometre|sablier|monocle|horlog/, 'manometre'],
  [/soupape|sifflet|tube|valve/, 'soupape'],
  [/cable|fil /, 'cable'],
  [/ampoule|briquet/, 'ampoule'],
  [/lampe|lanterne/, 'lampe-dynamo'],
  [/sac/, 'sac-a-dos'],
  [/boussole/, 'boussole'],
  [/carte|manuel|tampon|livre/, 'carte-zone'],
  [/gourde/, 'gourde'],
  [/bidon|huile|eau/, 'bidon-eau'],
  [/pastille|sirop|elixir|tonique/, 'pastilles'],
  [/conserve|haricot|chocolat|cafe|miel/, 'conserves'],
  [/viande/, 'viande-sechee'],
  [/champignon/, 'champignons'],
  [/sel\b|bocal/, 'sel'],
  [/oiseau|automate/, 'engrenage'],
]

const ALL_MODELS = [
  'masque-gaz',
  'lampe-dynamo',
  'sac-a-dos',
  'boussole',
  'carte-zone',
  'gourde',
  'bidon-eau',
  'pastilles',
  'conserves',
  'viande-sechee',
  'champignons',
  'sel',
  'arbalete',
  'casque',
  'plastron',
  'machette',
  'carreaux',
  'bouclier',
  'engrenage',
  'cle-molette',
  'manometre',
  'soupape',
  'cable',
  'ampoule',
]

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function assignModels(names: string[]): (string | null)[] {
  const used = new Set<string>()
  const result: (string | null)[] = names.map((name) => {
    const text = normalize(name)
    for (const [pattern, model] of KEYWORDS) {
      if (pattern.test(text) && !used.has(model)) {
        used.add(model)
        return model
      }
    }
    return null
  })
  const free = ALL_MODELS.filter((model) => !used.has(model))
  return result.map((model) => model ?? free.shift() ?? null)
}
