import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Navbar } from '../../components/Navbar'
import { CheckIcon } from '../../components/Icons'
import { Button } from '../../components/ui/button'
import { cn } from '../../lib/utils'

const PLANS = [
  {
    name: 'Free',
    monthly: 0,
    yearly: 0,
    desc: 'Start building and remixing community apps immediately.',
    features: ['Daily builder credits', 'Public projects & remixes', 'Live preview & code editor', 'HTML export'],
    cta: 'Start free',
    featured: false,
  },
  {
    name: 'Pro',
    monthly: 25,
    yearly: 20,
    desc: 'For indie makers and teams shipping apps every week.',
    features: ['Unlimited private projects', 'Custom domains & publish', 'GitHub two-way sync', 'Snapshot history & restore'],
    cta: 'Upgrade to Pro',
    featured: true,
  },
  {
    name: 'Teams',
    monthly: 60,
    yearly: 48,
    desc: 'Shared design systems, role access, and priority builds.',
    features: ['Centralized UI tokens', 'Shared team workspace', 'SSO & audit logs', 'Priority support SLA'],
    cta: 'Contact sales',
    featured: false,
  },
]

export const PricingPage: React.FC = () => {
  const navigate = useNavigate()
  const [yearly, setYearly] = useState(true)

  return (
    <div className="home-shell">
      <Navbar />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 py-14">
        <div className="text-center mb-10">
          <h1 className="text-[40px] font-bold tracking-[-0.04em] leading-tight">
            Simple, transparent pricing
          </h1>
          <p className="mt-2.5 text-[16px] text-[var(--ink-55)]">
            Sample pricing page styled after Lovable’s editorial system.
          </p>

          <div className="mt-6 inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                'rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition',
                !yearly ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-xs' : 'text-[var(--ink-55)]'
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                'rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition',
                yearly ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-xs' : 'text-[var(--ink-55)]'
              )}
            >
              Yearly <span className="ml-1 text-emerald-600">-20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                'relative flex flex-col rounded-2xl border p-6 bg-[var(--bg-elevated)]',
                plan.featured
                  ? 'border-[#4f46e5] shadow-[0_20px_50px_-20px_rgba(79,70,229,0.28)]'
                  : 'border-[var(--border)]'
              )}
            >
              {plan.featured && (
                <span className="absolute -top-3 right-5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed] px-3 py-0.5 text-[11px] font-semibold text-white">
                  Most popular
                </span>
              )}
              <h2 className="text-[18px] font-bold">{plan.name}</h2>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-[42px] font-extrabold tracking-[-0.04em]">
                  ${yearly ? plan.yearly : plan.monthly}
                </span>
                <span className="text-[13px] text-[var(--ink-55)]">/month</span>
              </div>
              <p className="mt-2 text-[13px] text-[var(--ink-55)]">{plan.desc}</p>
              <ul className="my-6 flex flex-col gap-2.5 text-[13px]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <CheckIcon size={14} className="text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.featured ? 'publish' : 'secondary'}
                className="mt-auto w-full"
                onClick={() => navigate('/')}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
