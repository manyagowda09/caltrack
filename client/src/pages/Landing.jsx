import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="max-w-3xl mx-auto px-6 pt-24 pb-16">
      <p className="text-sm uppercase tracking-wide text-leaf-dark mb-4">
        Nutrition tracking, built around how you actually eat
      </p>
      <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] text-ink">
        Track calories your way — everyday meals, dal and rice included.
      </h1>
      <p className="mt-6 text-lg text-ink/60 max-w-xl">
        CalTrack gives everyday eaters, strength trainers and athletes a
        dashboard built for them, with a real generic food database and
        curated Indian regional dishes, not just the usual granola bars.
      </p>

      <div className="mt-10 flex items-center gap-4">
        <Link
          to="/register"
          className="bg-leaf text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-leaf-dark transition-colors"
        >
          Get started
        </Link>
        <Link to="/login" className="text-sm text-ink/60 hover:text-ink">
          I already have an account
        </Link>
      </div>

      <div className="mt-20 grid sm:grid-cols-3 gap-8 border-t border-line pt-10">
        <div>
          <p className="font-display text-2xl text-turmeric">01</p>
          <p className="mt-2 text-ink font-medium">Pick your mode</p>
          <p className="text-sm text-ink/50 mt-1">
            Everyday, Strength or Athlete — one engine, three dashboards.
          </p>
        </div>
        <div>
          <p className="font-display text-2xl text-turmeric">02</p>
          <p className="mt-2 text-ink font-medium">Log meals in seconds</p>
          <p className="text-sm text-ink/50 mt-1">
            Generic foods plus idli, dosa, sambar and more, ready to go.
          </p>
        </div>
        <div>
          <p className="font-display text-2xl text-turmeric">03</p>
          <p className="mt-2 text-ink font-medium">See your day clearly</p>
          <p className="text-sm text-ink/50 mt-1">
            Calories and macros that update the moment you log something.
          </p>
        </div>
      </div>
    </div>
  );
}
