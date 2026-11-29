import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { AppTab } from '../lib/navigation';

const REVIEWS = [
  {
    name: 'Ananya Verma',
    role: 'Product Designer · Bengaluru',
    flavour: 'Hubba Grape',
    quote:
      'Replaced my 4 PM cold brew completely. Crisp concord grape flavour with zero artificial aftertaste, and I still fall asleep easily at night.',
  },
  {
    name: 'Kabir Malhotra',
    role: 'Padel Coach · Mumbai',
    flavour: 'Lemon Love',
    quote:
      'We keep chilled Lemon Love cans courtside after evening matches. Super bright citrus fizz without the sugar crash of regular sodas.',
  },
  {
    name: 'Meera Nair',
    role: 'Founder · Kochi',
    flavour: 'Poppy Passion Fruit',
    quote:
      'Started with the Discovery 4-pack and immediately ordered a 12-pack of Passion Fruit. The 8 B-vitamins actually make long studio days feel steady.',
  },
] as const;

const FAQS = [
  {
    q: 'Does BEVGRU contain any sugar or caffeine?',
    a: 'Zero sugar and zero caffeine in every flavour. Each 320 ml can is naturally sweetened with stevia leaf extract and delivers 100% RDA of all eight B-vitamins for steady everyday lift without jitters.',
  },
  {
    q: 'How fast is delivery and how does billing work?',
    a: 'Prepaid orders via UPI or Credit/Debit Card ship free across India and dispatch within 24 hours with a GST-inclusive tax invoice. Cash on Delivery is also available for a flat ₹49 handling fee.',
  },
  {
    q: 'Can I mix flavours in a single box?',
    a: 'Yes—start with the Discovery Variety 4-Pack (₹799) to try all four cans, or switch to the "Build Custom 6-Pack" tab above to customize your own 6-can carrier for ₹949.',
  },
] as const;

interface StorefrontFooterProps {
  onSelectTab?: (tab: AppTab) => void;
}

export function StorefrontFooter({ onSelectTab }: StorefrontFooterProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <section id="reviews" className="border-t border-neutral-200 bg-white py-20 text-neutral-900">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              Verified Drinkers
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 [text-wrap:balance]">
              Built for courtside breaks and deep-focus afternoons.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((review) => (
              <figure
                key={review.name}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-6"
              >
                <blockquote className="text-sm leading-relaxed text-neutral-800">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 border-t border-neutral-200/80 pt-4">
                  <p className="text-sm font-bold text-neutral-950">{review.name}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {review.role} · {review.flavour}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Concise FAQ Accordion */}
          <div className="mt-16 border-t border-neutral-200 pt-14">
            <h3 className="text-xl font-bold text-neutral-950">Common Questions</h3>
            <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-neutral-950 hover:text-neutral-700"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-neutral-600">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-[#FAF9F6] py-10 text-neutral-600">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-4">
            <img src="/assets/bevgru-logo.png" alt="BEVGRU" className="h-6 w-auto" />
            <span className="text-xs text-neutral-500">
              BEVGRU LLP · Zero Sugar · Zero Caffeine Functional Drinks
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-neutral-600">
            <button
              type="button"
              onClick={() => onSelectTab?.('hero')}
              className="hover:text-neutral-950"
            >
              Hero Slider
            </button>
            <button
              type="button"
              onClick={() => onSelectTab?.('shop')}
              className="hover:text-neutral-950"
            >
              Shop Flavours
            </button>
            <button
              type="button"
              onClick={() => onSelectTab?.('drink')}
              className="hover:text-neutral-950"
            >
              Drink Info
            </button>
            <button
              type="button"
              onClick={() => onSelectTab?.('cart')}
              className="hover:text-neutral-950"
            >
              Cart &amp; Billing
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
