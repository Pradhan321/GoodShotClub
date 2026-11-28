const games = [
  {
    name: 'Snooker',
    description: 'Experience precision and professional table play.',
    inventory: '1 Table',
  },
  {
    name: 'Pool',
    description: 'Enjoy competitive and casual pool sessions.',
    inventory: '1 Table',
  },
  {
    name: 'PlayStation 5',
    description: 'Discover next-generation console gaming.',
    inventory: '1 Station',
  },
];

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-brand-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <span className="text-xl font-bold text-brand-primary">GoodShotClub</span>

          <span className="text-sm text-brand-muted">Jamshedpur, India</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center px-6 py-20">
        <section className="max-w-3xl text-center">
          <p className="mb-5 text-sm font-semibold tracking-widest text-brand-primary uppercase">
            Welcome to GoodShotClub
          </p>

          <h1 className="text-4xl leading-tight font-bold sm:text-6xl">
            Precision. Passion.
            <span className="block text-brand-primary">Performance.</span>
          </h1>

          <p className="mt-6 text-lg text-brand-muted">
            Your destination for snooker, pool and PlayStation gaming.
          </p>

          <a
            href="#games"
            className="mt-8 inline-block rounded-lg bg-brand-primary px-7 py-3 font-semibold text-black transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            Explore Our Games
          </a>
        </section>

        <section
          id="games"
          aria-label="Available games"
          className="mt-16 grid w-full scroll-mt-8 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {games.map((game) => (
            <article
              key={game.name}
              className="rounded-xl border border-brand-border bg-brand-surface p-6 transition-colors hover:border-brand-primary"
            >
              <p className="mb-3 text-sm font-medium text-brand-primary">{game.inventory}</p>

              <h2 className="text-2xl font-semibold">{game.name}</h2>

              <p className="mt-3 text-brand-muted">{game.description}</p>
            </article>
          ))}
        </section>

        <p className="mt-12 text-center text-sm text-brand-muted">
          Open every day · 10:00 AM – 11:00 PM
        </p>
      </main>

      <footer className="border-t border-brand-border px-6 py-5 text-center text-sm text-brand-muted">
        GoodShotClub · Development Preview
      </footer>
    </div>
  );
}

export default App;
