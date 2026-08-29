import { ShieldCheck, Search, Users, Lock, Compass } from 'lucide-react';

const stats = [
  { label: 'Properties', value: '10K+' },
  { label: 'Happy Users', value: '5K+' },
  { label: 'Verified Owners', value: '2K+' },
  { label: 'Cities', value: '50+' },
];

const points = [
  { icon: ShieldCheck, title: 'Verified properties', desc: 'Every listing goes through an approval step before it becomes visible to buyers and renters.' },
  { icon: Search, title: 'Easy search', desc: 'Granular filters — location, price, type, amenities — help you narrow down fast.' },
  { icon: Users, title: 'Trusted owners', desc: 'Owners and agents are registered users, so you always know who you\'re talking to.' },
  { icon: Lock, title: 'Secure communication', desc: 'Inquiries go through EstateHub, keeping your contact details private until you choose to share them.' },
  { icon: Compass, title: 'Simple discovery', desc: 'Curated categories and featured listings make it easy to explore what\'s available near you.' },
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <h1 className="section-heading">Why EstateHub</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink-light">
          We're building the most trustworthy way to buy, rent and list property in India — combining verified listings with a search
          experience that respects your time.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-display text-3xl text-brass-dark dark:text-brass-light sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm text-ink-light">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {points.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card flex items-start gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass/10 text-brass-dark dark:text-brass-light">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg text-ink dark:text-ivory">{title}</p>
              <p className="mt-1 text-sm text-ink-light">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
