// Pictures are numbered 1.jpg .. <count>.jpg in public/cars/<id>/
// Brand logos are in public/logos/<brand>.svg
const logoSlug = (brand) =>
  brand.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const make = (id, name, count, brand) => ({
  id,
  name,
  brand,
  logo: `${import.meta.env.BASE_URL}logos/${logoSlug(brand)}.svg`,
  images: Array.from({ length: count }, (_, i) => `${import.meta.env.BASE_URL}cars/${id}/${i + 1}.jpg`),
})

// To add a car: add a line here, put numbered photos in public/cars/<id>/,
// and ensure the brand logo exists in public/logos/<brand>.svg.
export const CARS = [
  make('t-cross', 'T-Cross', 5, 'Volkswagen'),
  make('toro', 'Toro', 6, 'Fiat'),
  make('citroen-jumpy', 'Jumpy', 5, 'Citroën'),
  make('fiat-doblo', 'Doblò', 5, 'Fiat'),
  make('renault-captur', 'Captur', 5, 'Renault'),
  make('honda-hr-v', 'HR-V', 5, 'Honda'),
  make('honda-wr-v', 'WR-V', 5, 'Honda'),
  make('nissan-kicks', 'Kicks', 5, 'Nissan'),
  make('fiat-strada', 'Strada', 5, 'Fiat'),
  make('byd-dolphin', 'BYD', 5, 'BYD'),
  make('byd-song-plus', 'BYD', 5, 'BYD'),
  make('byd-atto-3', 'BYD', 5, 'BYD'),
  make('fusca', 'Fusca', 5, 'Volkswagen'),
  make('suzuki-grand-vitara', 'Grand Vitara', 5, 'Suzuki'),
]

export const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]
