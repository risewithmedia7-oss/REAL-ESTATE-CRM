import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDown, ArrowRight, ChevronDown } from 'lucide-react';

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'estate-luxe-theme';

export function WonderLogo() {
  return (
    <span className="wm-logo-mark" aria-hidden="true">
      <span />
    </span>
  );
}

export function WonderThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  return (
    <div className="wm-theme-toggle" role="group" aria-label="Theme">
      <button
        type="button"
        className={theme === 'light' ? 'is-active' : ''}
        onClick={() => setTheme('light')}
      >
        Light
      </button>
      <button
        type="button"
        className={theme === 'dark' ? 'is-active' : ''}
        onClick={() => setTheme('dark')}
      >
        Dark
      </button>
      <span className="wm-theme-toggle__indicator" />
    </div>
  );
}

interface WonderMarqueeProps {
  items?: string[];
}

export function WonderMarquee({
  items = ['TOTAL LEADS', 'ACTIVE LISTINGS', 'DEALS CLOSED THIS MONTH', 'PIPELINE VALUE', 'FOLLOW-UPS DUE TODAY'],
}: WonderMarqueeProps) {
  const line = items.join(' / ');

  return (
    <div className="wm-marquee" data-wm-reveal>
      <div className="wm-marquee__track">
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index}>{line} / </span>
        ))}
      </div>
    </div>
  );
}

interface WonderCounterProps {
  value: string | number;
  to?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export function WonderCounter({
  value,
  to,
  prefix = '',
  suffix = '',
  decimals = 0,
  className,
}: WonderCounterProps) {
  const [displayValue, setDisplayValue] = useState<string | number>(value);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (to === undefined || Number.isNaN(to) || hasAnimated) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let start = 0;
        const duration = 2000; // 2 seconds
        const startTime = performance.now();

        const animate = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          
          // Ease out expo
          const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          
          const currentCount = start + (to - start) * easeProgress;
          
          setDisplayValue(
            prefix + 
            currentCount.toLocaleString(undefined, {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            }) + 
            suffix
          );

          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            setHasAnimated(true);
          }
        };

        requestAnimationFrame(animate);
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    const element = document.getElementById(`counter-${to}-${className}`);
    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, [to, hasAnimated, prefix, suffix, decimals, className]);

  if (to === undefined || Number.isNaN(to)) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span
      id={`counter-${to}-${className}`}
      className={className}
      data-counter-to={to}
    >
      {displayValue}
    </span>
  );
}

interface WonderStatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  counterTo?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  index?: number;
}

export function WonderStatCard({
  label,
  value,
  icon: Icon,
  counterTo,
  prefix,
  suffix,
  decimals,
  index = 0,
}: WonderStatCardProps) {
  return (
    <div className="wm-stat-card wm-card" data-wm-reveal style={{ transitionDelay: `${index * 80}ms` }}>
      <div className="wm-stat-card__top">
        {Icon && (
          <span className="wm-stat-card__icon">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
        <span className="wm-card-number">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <p className="wm-section-label">{label}</p>
      <p className="wm-stat-value">
        <WonderCounter
          value={value}
          to={counterTo}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
        />
      </p>
    </div>
  );
}

interface WonderAccordionProps {
  value: string;
  advantage: string;
  tools?: string;
}

export function WonderAccordion({ value, advantage, tools }: WonderAccordionProps) {
  return (
    <div className="wm-accordion-list">
      <details className="wm-accordion">
        <summary>
          Business Value
          <ChevronDown size={14} />
        </summary>
        <div className="wm-accordion__body">{value}</div>
      </details>
      <details className="wm-accordion">
        <summary>
          Our Advantage
          <ChevronDown size={14} />
        </summary>
        <div className="wm-accordion__body">{advantage}</div>
      </details>
      {tools && (
        <details className="wm-accordion">
          <summary>
            Tools Used
            <ChevronDown size={14} />
          </summary>
          <div className="wm-accordion__body">{tools}</div>
        </details>
      )}
    </div>
  );
}

export function WonderHeroMark() {
  return (
    <div className="wm-hero-mark" data-wm-parallax aria-hidden="true">
      <div className="wm-hero-mark__core" />
      <div className="wm-hero-mark__ring wm-hero-mark__ring--one" />
      <div className="wm-hero-mark__ring wm-hero-mark__ring--two" />
    </div>
  );
}

export function WonderScrollButton() {
  return (
    <a className="wm-scroll-cta" href="#dashboard-intelligence" aria-label="Scroll to dashboard intelligence">
      <ArrowDown size={28} strokeWidth={2.5} />
    </a>
  );
}

interface WonderTextCtaProps {
  children: string;
  href?: string;
  onClick?: () => void;
}

export function WonderTextCta({ children, href = '#', onClick }: WonderTextCtaProps) {
  return (
    <a className="wm-text-cta" href={href} onClick={onClick}>
      {children}
      <ArrowRight size={16} />
    </a>
  );
}

interface AccordionServiceProps {
  number: string;
  title: string;
  value: string;
  advantage: string;
  tools: string;
}

export function AccordionService({ number, title, value, advantage, tools }: AccordionServiceProps) {
  return (
    <article className="wm-card wm-service-card" data-wm-reveal>
      <span className="wm-card-number">{number}</span>
      <div className="wm-service-card__heading">
        <span className="wm-service-card__number">{number}</span>
        <h3>{title}</h3>
      </div>
      <WonderAccordion value={value} advantage={advantage} tools={tools} />
    </article>
  );
}
