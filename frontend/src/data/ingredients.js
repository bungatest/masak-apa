export const ingredientCategories = [
  {
    name: 'Protein & Daging',
    icon: 'set_meal',
    tabKey: 'protein',
    items: [
      'ayam potong', 'daging sapi', 'telur ayam', 'tahu putih', 'tempe',
      'ikan nila', 'ikan lele', 'udang', 'cumi-cumi', 'daging kambing',
      'sosis', 'nugget', 'daging bebek', 'bakso sapi', 'kepiting',
      'ikan mas', 'kerang dara', 'telur bebek', 'telur puyuh', 'oncom',
      'ikan patin', 'ikan bandeng', 'ikan gurame', 'ikan bawal', 'ikan tongkol',
      'ikan kembung', 'ikan teri', 'ikan asin', 'ikan tenggiri', 'ikan salmon',
      'ikan tuna', 'ikan kakap', 'belut', 'lobster', 'kerang hijau',
      'bakso ikan', 'bakso ayam', 'siomay', 'pempek', 'daging cincang',
      'iga sapi', 'buntut sapi', 'hati ayam', 'ceker ayam', 'telur asin',
      'keju cheddar', 'keju mozzarella', 'susu cair', 'yoghurt', 'tuna kaleng',
    ],
  },
  {
    name: 'Karbohidrat',
    icon: 'rice_bowl',
    tabKey: 'karbo',
    items: [
      'beras putih', 'mie telur', 'kentang', 'ubi jalar', 'pasta makaroni',
      'roti tawar', 'bihun', 'singkong', 'jagung manis', 'tepung terigu',
      'sagu', 'beras merah', 'beras hitam', 'beras ketan', 'mie instan',
      'mie basah', 'kwetiau', 'soun', 'ramen', 'udon',
      'spaghetti', 'penne', 'tepung beras', 'tepung ketan', 'tepung tapioka',
      'tepung maizena', 'tepung roti', 'roti gandum', 'ubi ungu', 'talas',
      'kerupuk udang', 'oatmeal', 'sereal', 'granola', 'kulit lumpia',
      'kulit pangsit', 'tortilla', 'quinoa', 'biskuit marie', 'agar-agar bubuk',
    ],
  },
  {
    name: 'Sayur Mayur',
    icon: 'eco',
    tabKey: 'sayur',
    items: [
      'wortel', 'bayam', 'brokoli', 'tomat', 'daun bawang',
      'sawi hijau', 'kol', 'kangkung', 'terong', 'buncis',
      'kembang kol', 'labu siam', 'kacang panjang', 'pakcoy', 'selada',
      'sawi putih', 'daun singkong', 'daun pepaya', 'daun kelor', 'daun melinjo',
      'nangka muda', 'rebung', 'jantung pisang', 'kucai', 'daun kemangi',
      'daun ketumbar', 'daun mint', 'daun katuk', 'daun kunyit', 'daun pandan',
      'timun', 'labu kuning', 'pare', 'paprika merah', 'paprika hijau',
      'cabai merah besar', 'cabai hijau besar', 'bawang bombay', 'jamur tiram',
      'jamur kancing', 'jamur kuping', 'jamur enoki', 'taoge', 'asparagus',
      'lobak putih', 'zucchini', 'okra', 'petai', 'jengkol',
      'kacang polong', 'kacang merah', 'tomat ceri', 'selada keriting', 'daun rosemary',
    ],
  },
  {
    name: 'Bumbu & Lainnya',
    icon: 'local_dining',
    tabKey: 'bumbu',
    items: [
      'bawang merah', 'bawang putih', 'cabai rawit', 'kunyit', 'serai',
      'santan', 'madu', 'saus tiram', 'terasi', 'kecap manis',
      'garam', 'jahe', 'lengkuas', 'ketumbar', 'merica',
      'pala', 'daun salam', 'daun jeruk', 'cengkeh', 'kayu manis',
      'saus sambal', 'kecap asin', 'saus tomat', 'minyak wijen', 'cuka makan',
      'asam jawa', 'kencur', 'kapulaga', 'jintan', 'kemiri',
      'kunyit bubuk', 'jahe bubuk', 'merica hitam', 'pasta tomat', 'minyak goreng',
      'minyak zaitun', 'margarin', 'gula pasir', 'gula merah', 'gula aren',
      'vanili bubuk', 'baking powder', 'kaldu bubuk ayam', 'kaldu jamur', 'oregano',
      'thyme', 'rosemary kering', 'bumbu kari bubuk', 'mayones', 'mustard',
      'minyak babi', 'angciu', 'saus hoisin', 'gochujang', 'kecap ikan',
    ],
  },
]

export const popularIngredients = [
  'bawang merah',
  'bawang putih',
  'telur ayam',
  'ayam potong',
  'cabai rawit',
  'wortel',
  'beras putih',
]

export const starterIngredients = [
  'ayam potong',
  'beras putih',
  'kol',
  'bawang putih',
  'bawang merah',
  'cabai rawit',
  'serai',
]

export function capitalizeWords(value) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase())
}

export function isMainIngredient(item) {
  return ingredientCategories
    .filter((category) => category.tabKey !== 'bumbu')
    .some((category) => category.items.includes(item))
}

export function getIngredientConflict(item) {
  let dietPrefs = { halalOnly: false, vegetarian: false, glutenFree: false }
  let userAllergies = []

  try {
    dietPrefs = JSON.parse(localStorage.getItem('user_diet')) || dietPrefs
    userAllergies = JSON.parse(localStorage.getItem('user_allergies')) || []
  } catch {
    return { hasConflict: false }
  }

  const value = item.toLowerCase()
  const conflictText = capitalizeWords(item)

  if (dietPrefs.halalOnly) {
    const keywords = ['babi', 'arak', 'alkohol', 'rum', 'angciu', 'pork', 'lard', 'bacon', 'minyak babi']
    if (keywords.some((keyword) => value.includes(keyword))) {
      return {
        hasConflict: true,
        type: 'halal',
        message: `${conflictText} mengandung unsur non-halal, sedangkan preferensi Halal Only aktif.`,
      }
    }
  }

  if (dietPrefs.glutenFree) {
    const keywords = ['terigu', 'gandum', 'makaroni', 'pasta', 'mie', 'roti', 'tepung terigu']
    if (keywords.some((keyword) => value.includes(keyword))) {
      return {
        hasConflict: true,
        type: 'gluten',
        message: `${conflictText} mengandung gluten, sedangkan preferensi Bebas Gluten aktif.`,
      }
    }
  }

  const allergy = userAllergies.find((entry) => entry && value.includes(entry.toLowerCase()))
  if (allergy) {
    return {
      hasConflict: true,
      type: 'allergy',
      message: `${conflictText} cocok dengan pantangan alergi Anda: ${capitalizeWords(allergy)}.`,
    }
  }

  return { hasConflict: false }
}
