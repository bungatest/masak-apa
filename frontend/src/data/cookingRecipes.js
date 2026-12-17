import { capitalizeWords } from './ingredients'

export const cookingRecipes = [
  {
    id: 1,
    name: 'Soto Ayam Lamongan',
    img: 'https://images.unsplash.com/photo-1627052994073-1cd8a5a4c95d?auto=format&fit=crop&w=600&q=80',
    ingredients: ['ayam potong', 'bawang putih', 'bawang merah', 'kunyit', 'serai', 'kol', 'daun bawang', 'telur ayam', 'santan', 'soun', 'cabai rawit', 'lengkuas'],
    time: '45 Min',
    rating: '4.8',
    tags: ['Tradisional', 'Berkuah'],
  },
  {
    id: 2,
    name: 'Rendang Daging Sapi',
    img: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=600&q=80',
    ingredients: ['daging sapi', 'santan', 'bawang merah', 'bawang putih', 'cabai rawit', 'serai', 'lengkuas', 'jahe', 'daun salam', 'kemiri', 'cabai merah besar', 'daun kunyit'],
    time: '120 Min',
    rating: '4.9',
    tags: ['Tradisional', 'Daging'],
  },
  {
    id: 3,
    name: 'Ayam Bakar Taliwang',
    img: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&w=600&q=80',
    ingredients: ['ayam potong', 'bawang putih', 'bawang merah', 'cabai rawit', 'terasi', 'garam', 'madu'],
    time: '50 Min',
    rating: '4.7',
    tags: ['Spesial', 'Daging'],
  },
  {
    id: 4,
    name: 'Tumis Sayur Sehat',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    ingredients: ['wortel', 'brokoli', 'bawang putih', 'garam', 'saus tiram', 'daun bawang'],
    time: '10 Min',
    rating: '4.5',
    tags: ['Sehat', 'Sayuran'],
  },
  {
    id: 5,
    name: 'Nasi Goreng Kampung',
    img: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
    ingredients: ['beras putih', 'telur ayam', 'bawang merah', 'bawang putih', 'cabai rawit', 'kecap manis', 'garam'],
    time: '15 Min',
    rating: '4.9',
    tags: ['Cepat', 'Nasi'],
  },
]

export function buildCookingSteps(recipe) {
  if (recipe.id === 1) {
    return [
      {
        title: 'Siapkan Bahan Utama',
        instruction: 'Rebus ayam potong dengan air hingga empuk. Sambil menunggu rebusan, siapkan bumbu harum.',
        ingredients: [
          { name: 'Ayam Potong', qty: '1/2 ekor, cuci bersih' },
          { name: 'Serai & Daun Salam', qty: 'Secukupnya' },
        ],
      },
      {
        title: 'Tumis Bumbu Halus',
        instruction: 'Tumis bumbu halus bawang putih, bawang merah, dan kunyit bersama serai hingga harum kekuningan.',
        ingredients: [
          { name: 'Bawang Putih', qty: '5 siung' },
          { name: 'Bawang Merah', qty: '8 butir' },
          { name: 'Kunyit', qty: '2 cm' },
        ],
      },
      {
        title: 'Campur Bumbu & Sajikan',
        instruction: 'Campurkan tumisan bumbu halus ke kaldu ayam. Tata soun, kol, telur ayam rebus, lalu siram kaldu panas.',
        ingredients: [
          { name: 'Soun & Kol', qty: 'Secukupnya' },
          { name: 'Telur Ayam', qty: 'Rebus matang' },
          { name: 'Santan', qty: 'Sesuai selera' },
        ],
      },
    ]
  }

  if (recipe.id === 2) {
    return [
      {
        title: 'Siapkan Daging Sapi',
        instruction: 'Potong daging sapi ukuran sedang seragam. Siapkan jahe, lengkuas, serai, kemiri, dan daun kunyit.',
        ingredients: [
          { name: 'Daging Sapi', qty: '500 gr, potong dadu' },
          { name: 'Jahe & Lengkuas', qty: 'Memarkan' },
          { name: 'Daun Kunyit & Serai', qty: 'Secukupnya' },
        ],
      },
      {
        title: 'Tumis Bumbu Halus & Masak',
        instruction: 'Tumis bumbu halus bawang merah, bawang putih, cabai rawit, kemiri, dan cabai merah besar hingga harum.',
        ingredients: [
          { name: 'Cabai Merah & Rawit', qty: 'Sesuai selera pedas' },
          { name: 'Bawang Putih & Merah', qty: 'Haluskan' },
          { name: 'Kemiri', qty: '5 butir' },
        ],
      },
      {
        title: 'Pematangan Slow-Cook',
        instruction: 'Tuangkan santan sedikit demi sedikit. Masak dengan api kecil hingga santan menyusut kecokelatan gelap.',
        ingredients: [{ name: 'Santan Kelapa', qty: '1 liter' }],
      },
    ]
  }

  const half = Math.ceil(recipe.ingredients.length / 2)
  const firstPart = recipe.ingredients.slice(0, half)
  const secondPart = recipe.ingredients.slice(half)

  return [
    {
      title: `Siapkan Bahan Utama ${recipe.name}`,
      instruction: `Cuci bersih dan potong kecil bahan utama: ${firstPart.map(capitalizeWords).join(', ')}.`,
      ingredients: firstPart.map((ingredient) => ({ name: capitalizeWords(ingredient), qty: 'Secukupnya' })),
    },
    {
      title: 'Tumis & Bumbui Hidangan',
      instruction: `Panaskan wajan, tambahkan bumbu aromatik serta bahan pelengkap: ${secondPart.map(capitalizeWords).join(', ')}.`,
      ingredients: secondPart.map((ingredient) => ({ name: capitalizeWords(ingredient), qty: 'Secukupnya' })),
    },
    {
      title: `Sajikan ${recipe.name} Hangat`,
      instruction: `Koreksi rasa hidangan, matikan kompor, lalu tata rapi ${recipe.name} di piring saji terbaik Anda.`,
      ingredients: [],
    },
  ]
}
