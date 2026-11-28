const navigationItems = [
  'Overview',
  'Bookings',
  'Live Sessions',
  'Resources',
  'Members',
  'Tournaments',
  'Reports',
  'Settings',
];

const dashboardStats = [
  {
    label: 'Total Resources',
    value: '3',
    description: 'Initial planned inventory',
  },
  {
    label: "Today's Bookings",
    value: '—',
    description: 'Awaiting booking API',
  },
  {
    label: 'Active Sessions',
    value: '—',
    description: 'Awaiting session API',
  },
  {
    label: "Today's Revenue",
    value: '—',
    description: 'Awaiting payment API',
  },
];

function App() {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-brand-border bg-brand-surface p-6 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="mb-8">
          <span className="text-xl font-bold text-brand-primary">GoodShotClub</span>

          <p className="mt-1 text-sm text-brand-muted">Admin Portal</p>
        </div>

        <nav aria-label="Admin navigation">
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navigationItems.map((item) => (
              <li key={item}>
                {item === 'Overview' ? (
                  <span
                    aria-current="page"
                    className="block rounded-lg bg-brand-primary/10 px-4 py-3 text-sm font-medium text-brand-primary"
                  >
                    {item}
                  </span>
                ) : (
                  <span
                    aria-disabled="true"
                    className="block rounded-lg px-4 py-3 text-sm text-brand-muted"
                  >
                    {item}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-6 sm:p-8">
        <header className="mb-8">
          <p className="mb-2 text-sm font-medium text-brand-primary">Development Preview</p>

          <h1 className="text-3xl font-bold">Dashboard Overview</h1>

          <p className="mt-2 text-brand-muted">GoodShotClub management portal</p>
        </header>

        <section
          aria-label="Dashboard statistics"
          className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          {dashboardStats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-xl border border-brand-border bg-brand-surface p-6"
            >
              <h2 className="text-sm font-medium text-brand-muted">{stat.label}</h2>

              <p className="mt-3 text-3xl font-bold text-brand-primary">{stat.value}</p>

              <p className="mt-3 text-xs text-brand-muted">{stat.description}</p>
            </article>
          ))}
        </section>

        <section className="mt-8 rounded-xl border border-brand-border bg-brand-surface p-6">
          <h2 className="text-xl font-semibold">System Status</h2>

          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <span>Frontend initialized</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span>Backend integration pending</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span>Administrator authentication pending</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
