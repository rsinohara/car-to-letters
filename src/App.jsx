import { useEffect, useState } from 'react'
import { CARS, pickRandom } from './cars'
import Confetti from './Confetti'
import Memory from './Memory'

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5)

const newRound = () => {
  const car = pickRandom(CARS)
  // Deduplicate by name: only one entry per unique car name
  const uniqueCars = [...new Map(CARS.map((c) => [c.name, c])).values()]
  const others = uniqueCars.filter((c) => c.name !== car.name)
  const choices = shuffle([car, ...shuffle(others).slice(0, 2)])
  
  // Pre-shuffle each column independently so they don't re-shuffle on re-render
  const letterChoices = shuffle([...new Map(choices.map((car) => [car.name[0].toUpperCase(), car])).values()])
  const brandChoices = shuffle([...new Map(choices.map((car) => [car.brand, car])).values()])
  
  return {
    car,
    image: pickRandom(car.images),
    choices,
    letterChoices,
    brandChoices,
    pictures: Object.fromEntries(choices.map((c) => [c.id, pickRandom(c.images)])),
  }
}

const NEXT_DELAY_MS = 2500
const CHOICE_BORDERS = ['border-sky-500', 'border-orange-500', 'border-violet-500']

function Game({ mode, onExit }) {
  const [round, setRound] = useState(newRound)
  const [won, setWon] = useState(false)
  const [wrong, setWrong] = useState(null)
  const [selections, setSelections] = useState({})
  const { choices, letterChoices, brandChoices, pictures } = round
  
  const isMultiStep = mode === 'car to letters' || mode === 'brand'
  const selectedMainCard = selections.mainCard ? CARS.find(c => c.id === selections.mainCard) : null
  const selectedLetter = selections.letterCard ? CARS.find(c => c.id === selections.letterCard) : null
  const selectedBrand = selections.brandCard ? CARS.find(c => c.id === selections.brandCard) : null

  useEffect(() => {
    if (!won) return
    const t = setTimeout(() => {
      setRound(newRound())
      setWon(false)
      setWrong(null)
      setSelections({})
    }, NEXT_DELAY_MS)
    return () => clearTimeout(t)
  }, [won])

  const validateMultiStep = () => {
    if (!selectedMainCard || !selectedLetter || !selectedBrand) return false
    const mainCardMatch = selectedMainCard.name === round.car.name
    const letterCardMatch = selectedLetter.name[0].toUpperCase() === round.car.name[0].toUpperCase()
    const brandCardMatch = selectedBrand.brand === round.car.brand
    
    return mainCardMatch && letterCardMatch && brandCardMatch
  }

  const guess = (id, step = 'mainCard') => {
    if (won) return
    
    if (!isMultiStep) {
      const selectedCar = CARS.find((car) => car.id === id)
      if (selectedCar?.name === round.car.name) {
        setWon(true)
        setWrong(null)
      } else {
        setWrong({ id, n: Date.now() })
      }
    } else {
      const selectedCar = CARS.find((car) => car.id === id)
      
      if (step === 'mainCard' && selectedCar?.name === round.car.name) {
        setSelections(s => ({ ...s, mainCard: id }))
        setWrong(null)
      } else if (step === 'letterCard' && selectedCar && selectedCar.name[0].toUpperCase() === round.car.name[0].toUpperCase()) {
        setSelections(s => ({ ...s, letterCard: id }))
        setWrong(null)
      } else if (step === 'brandCard' && selectedCar?.brand === round.car.brand) {
        setSelections(s => ({ ...s, brandCard: id }))
        // Check if all three are now selected and correct
        const mainMatches = selectedMainCard?.name === round.car.name
        const letterMatches = selectedLetter?.name[0].toUpperCase() === round.car.name[0].toUpperCase()
        if (mainMatches && letterMatches) {
          setWon(true)
          setWrong(null)
        } else {
          setWrong(null)
        }
      } else {
        setWrong({ id, n: Date.now(), step })
      }
    }
  }

  const shake = (id, step) => {
    if (!isMultiStep) {
      return wrong?.id === id ? 'animate-shake bg-red-200' : ''
    }
    return wrong?.id === id && wrong?.step === step ? 'animate-shake bg-red-200' : ''
  }

  return (
    <div className="flex min-h-screen flex-col items-center gap-4 p-4 sm:gap-6">
      <button onClick={onExit} className="self-start text-lg text-sky-700 underline">← Back</button>
      {won && <Confetti />}
      {mode === 'picture' ? (
        <div className="flex max-w-full flex-wrap justify-center gap-1 text-3xl font-extrabold text-sky-800 sm:gap-2 sm:text-6xl">
          {[...round.car.name.toUpperCase()].map((ch, i) => (
            <span key={i} className="rounded-xl bg-yellow-200 px-2 py-2 shadow sm:px-3">{ch === ' ' ? '\u00a0' : ch}</span>
          ))}
        </div>
      ) : mode === 'car to letters' ? (
        <div className="text-center text-2xl font-bold text-gray-700 sm:text-3xl">Guess the car from these letters!</div>
      ) : (
        <img src={round.image} alt="Which car is this?" className="w-full max-w-md rounded-2xl shadow-lg" />
      )}
      
      {isMultiStep ? (
        // Three-column layout for multi-step modes
        <div className="w-full max-w-6xl">
          <div className="grid gap-6 sm:grid-cols-3">
            {/* Car Names Column */}
            <div>
              <p className="mb-2 text-sm font-bold text-gray-600">Select the car:</p>
              <div className="grid gap-3 sm:gap-4">
                {choices.map((car, index) => (
                  <button
                    key={`name-${car.id}-${wrong?.n ?? 0}`}
                    onClick={() => guess(car.id, 'mainCard')}
                    className={`min-w-0 h-14 sm:h-16 rounded-2xl border-4 bg-white p-2 text-lg font-bold shadow transition sm:p-3 sm:text-xl sm:hover:scale-105 flex items-center justify-center ${
                      won && car.name === round.car.name ? 'animate-pop border-green-500 bg-green-200' : CHOICE_BORDERS[index]
                    } ${selections.mainCard === car.id ? 'ring-4 ring-offset-2 ring-sky-400' : ''} ${shake(car.id, 'mainCard')}`}
                  >
                    {car.name}
                  </button>
                ))}
              </div>
            </div>

            {/* First Letter Column */}
            <div>
              <p className="mb-2 text-sm font-bold text-gray-600">First letter:</p>
              <div className="grid gap-3 sm:gap-4">
                {letterChoices.map((car, index) => (
                  <button
                    key={`letter-${car.id}-${wrong?.n ?? 0}`}
                    onClick={() => guess(car.id, 'letterCard')}
                    className={`min-w-0 h-14 sm:h-16 rounded-2xl border-4 bg-white p-2 text-lg font-bold shadow transition sm:p-3 sm:text-xl sm:hover:scale-105 flex items-center justify-center ${
                      won && car.name[0].toUpperCase() === round.car.name[0].toUpperCase() ? 'animate-pop border-green-500 bg-green-200' : CHOICE_BORDERS[index]
                    } ${selections.letterCard === car.id ? 'ring-4 ring-offset-2 ring-orange-400' : ''} ${shake(car.id, 'letterCard')}`}
                  >
                    <span className="flex h-10 w-full items-center justify-center rounded-lg bg-yellow-200 text-xl font-extrabold text-sky-800 shadow sm:h-12 sm:text-2xl">
                      {[...car.name][0].toUpperCase()}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Brand Logo Column */}
            <div>
              <p className="mb-2 text-sm font-bold text-gray-600">Brand logo:</p>
              <div className="grid gap-3 sm:gap-4">
                {brandChoices.map((car, index) => (
                  <button
                    key={`brand-${car.id}-${wrong?.n ?? 0}`}
                    onClick={() => guess(car.id, 'brandCard')}
                    className={`min-w-0 h-14 sm:h-16 rounded-2xl border-4 bg-white p-2 text-lg font-bold shadow transition sm:p-3 sm:text-xl sm:hover:scale-105 flex items-center justify-center ${
                      won && car.brand === round.car.brand ? 'animate-pop border-green-500 bg-green-200' : CHOICE_BORDERS[index]
                    } ${selections.brandCard === car.id ? 'ring-4 ring-offset-2 ring-violet-400' : ''} ${shake(car.id, 'brandCard')}`}
                  >
                    <div className="flex h-10 w-full items-center justify-center rounded-lg bg-blue-100 p-2 sm:h-12">
                      <img src={car.logo} alt={car.brand} className="max-h-full max-w-full object-contain" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Single column layout for other modes
        <div className="w-full max-w-3xl">
          <div className={`grid w-full gap-3 sm:gap-4 ${mode === 'picture' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
            {choices.map((car, index) => (
              <button
                key={`${car.id}-${wrong?.n ?? 0}`}
                onClick={() => guess(car.id, 'mainCard')}
                className={`min-w-0 rounded-2xl border-4 bg-white p-2 text-xl font-bold shadow transition sm:p-3 sm:text-3xl sm:hover:scale-105 ${
                  won && car.name === round.car.name ? 'animate-pop border-green-500 bg-green-200' : CHOICE_BORDERS[index]
                } ${shake(car.id, 'mainCard')}`}
              >
                {mode === 'picture' ? (
                  <img src={pictures[car.id]} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
                ) : mode === 'hints' ? (
                  <div className="flex flex-col items-center justify-center gap-1.5 sm:gap-2">
                    <div className="flex items-center justify-center gap-3">
                      <img src={car.logo} alt={car.brand} className="h-10 max-w-20 object-contain sm:h-12 sm:max-w-24" />
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-200 text-2xl font-extrabold text-sky-800 shadow sm:h-12 sm:w-12 sm:text-3xl">
                        {[...car.name][0].toUpperCase()}
                      </span>
                    </div>
                    <span>{car.name}</span>
                  </div>
                ) : (
                  car.name
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {wrong && !won && <p className="text-3xl">Try again! 💪</p>}
      {won && (
        <div className="flex flex-col items-center gap-3">
          <p className="animate-pop text-center text-3xl font-extrabold text-green-600 sm:text-5xl">🎉 You win! 🎉</p>
        </div>
      )}
    </div>
  )
}

function Audit({ onExit }) {
  return (
    <div className="flex min-h-screen flex-col gap-6 p-4">
      <button onClick={onExit} className="self-start text-lg text-sky-700 underline">← Back</button>
      {CARS.map((car) => (
        <section key={car.id}>
          <h2 className="flex items-center gap-2 text-xl font-bold text-sky-800">
            <img src={car.logo} alt={car.brand} title={car.logo} className="h-7 w-7 object-contain" />
            {car.name} <span className="font-mono text-sm text-gray-500">({car.brand} · {car.id})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {car.images.map((src) => (
              <img key={src} src={src} alt={`${car.name} ${src}`} title={src} className="h-40 max-w-full rounded-lg object-contain shadow" />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default function App() {
  const [mode, setMode] = useState(() => (new URLSearchParams(location.search).has('audit') ? 'audit' : null))
  const [taps, setTaps] = useState(0)
  if (mode === 'audit') return <Audit onExit={() => setMode(null)} />
  if (mode === 'memory') return <Memory onExit={() => setMode(null)} />
  if (mode) return <Game mode={mode} onExit={() => setMode(null)} />
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
      <h1
        onClick={() => (taps + 1 >= 5 ? (setTaps(0), setMode('audit')) : setTaps(taps + 1))}
        className="text-center text-4xl font-extrabold text-sky-800 sm:text-5xl"
      >🚗 Guess the Car!</h1>
      <button onClick={() => setMode('name')} className="w-full max-w-72 rounded-2xl bg-sky-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🖼️ See the car → pick the name
      </button>
      <button onClick={() => setMode('car to letters')} className="w-full max-w-72 rounded-2xl bg-orange-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🔤 Car to Letters (Read name → car, letter, brand)
      </button>
      <button onClick={() => setMode('brand')} className="w-full max-w-72 rounded-2xl bg-pink-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🏷️ Brand Mode (See car → car, letter, brand)
      </button>
      <button onClick={() => setMode('hints')} className="w-full max-w-72 rounded-2xl bg-violet-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🏷️ See the car → logo &amp; letter
      </button>
      <button onClick={() => setMode('picture')} className="w-full max-w-72 rounded-2xl bg-indigo-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🖼️ Picture mode
      </button>
      <button onClick={() => setMode('memory')} className="w-full max-w-72 rounded-2xl bg-emerald-500 px-6 py-5 text-2xl font-bold text-white shadow">
        🧠 Memory game
      </button>
    </div>
  )
}
