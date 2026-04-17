import { motion } from 'framer-motion';
import { Briefcase, Heart, Code2, Database, Cpu } from 'lucide-react';
import { SectionHeader } from './SectionHeader';

export function ProfileSection() {
  return (
    <section id="about" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="About"
          title="The people in these photos"
          subtitle="A short note on who we are, what we do, and why this gallery exists."
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Suresh */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 glass rounded-3xl p-8 sm:p-10"
          >
            <div className="eyebrow mb-3 flex items-center gap-2">
              <Heart className="w-3 h-3 text-accent-rose" /> Suresh
            </div>
            <h3 className="font-display text-3xl sm:text-4xl text-balance mb-5">
              Engineering leader by day, father <span className="italic text-accent-saffron">always</span>.
            </h3>
            <p className="text-ink-200 leading-relaxed text-pretty mb-4">
              Senior Associate Director at HSBC Global Technology, based in Pune and
              originally from Simhachalam, Visakhapatnam. Leads a global engineering
              organisation across Infrastructure, Data, and Middleware &amp; Messaging —
              but the photos here are mostly of weekends, long drives, and ordinary
              evenings with family.
            </p>
            <p className="text-ink-300 text-sm leading-relaxed">
              Outside work: two-wheelers, Telugu literature, and a slow devotion to
              photography that never quite turns into a practice.
            </p>
          </motion.div>

          {/* Family card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 glass rounded-3xl p-8 sm:p-10"
          >
            <div className="eyebrow mb-3">The three of us</div>
            <h3 className="font-display text-2xl sm:text-3xl mb-5">
              Suresh, Nagasireesha, Namish
            </h3>
            <dl className="space-y-4 text-sm">
              <div className="flex gap-3">
                <dt className="font-mono text-xs tracking-wider text-accent-saffron w-20 shrink-0 pt-1">
                  HOME
                </dt>
                <dd className="text-ink-100">Pune, Maharashtra — with roots in Simhachalam.</dd>
              </div>
              <div className="flex gap-3">
                <dt className="font-mono text-xs tracking-wider text-accent-saffron w-20 shrink-0 pt-1">
                  TRAVEL
                </dt>
                <dd className="text-ink-100">
                  Weekend drives around the Western Ghats. Annual pilgrimages home.
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="font-mono text-xs tracking-wider text-accent-saffron w-20 shrink-0 pt-1">
                  RITUAL
                </dt>
                <dd className="text-ink-100">
                  Sunday mornings, flower market, and a long coffee.
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Professional — full width */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-12 glass rounded-3xl p-8 sm:p-10"
          >
            <div className="flex items-center gap-3 mb-6">
              <Briefcase className="w-5 h-5 text-accent-saffron" />
              <span className="eyebrow">Professional</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl text-balance mb-6 max-w-3xl">
              Data, messaging, and the plumbing that keeps a bank running.
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Capability
                icon={<Database className="w-4 h-4" />}
                title="Data engineering"
                items={['Apache Kafka', 'Redpanda', 'Hadoop / Spark', 'InfluxDB', 'Splunk']}
              />
              <Capability
                icon={<Code2 className="w-4 h-4" />}
                title="Messaging"
                items={['IBM MQ', 'Solace', 'AMQ', 'Apache Pulsar', 'OTEL / KStreams']}
              />
              <Capability
                icon={<Cpu className="w-4 h-4" />}
                title="GenAI &amp; platforms"
                items={['Agentic AI', 'Claude &amp; API', 'GCP', 'OpenShift', '120k-edge OTEL']}
              />
            </div>

            <p className="mt-8 text-sm text-ink-300 leading-relaxed max-w-3xl">
              19+ years across HSBC, Barclays and Deutsche Bank. Currently building a
              large-scale observability platform — OTEL, Kafka, KStreams — feeding Splunk,
              InfluxDB and Grafana across 120,000+ edge servers.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Capability({
  icon,
  title,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-2xl border border-ink-600 bg-ink-900/50 p-5">
      <div className="flex items-center gap-2 text-ink-100 mb-3">
        <span className="text-accent-saffron">{icon}</span>
        <span className="font-medium text-sm">{title}</span>
      </div>
      <ul className="space-y-1.5">
        {items.map((it) => (
          <li key={it} className="text-xs font-mono text-ink-300 tracking-wide">
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
