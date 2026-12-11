import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, CarFront, Check, CookingPot, Facebook, Instagram, Menu, MessageCircle, Phone, Snowflake, Sparkles, Wifi, X, Zap } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionButton } from './ActionButton';
import { RoomGallery, type GalleryCategory } from './RoomGallery';
import './styles.css';

const pages = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Features' },
  { href: '/contact', label: 'Contact' },
] as const;

function propertyPhoto(file: string, alt: string) {
  return { image: '/images/' + file, alt };
}

const featureSpaces: GalleryCategory[] = [
  {
    id: 'living', title: 'Living room',
    description: 'A place to settle in after a day out.',
    photos: [
      propertyPhoto('sittingroom8.webp', 'Living room with red and beige seating and a glass coffee table'),
      propertyPhoto('sittingroom6.webp', 'Wide view of the living room under blue and yellow ceiling lights'),
      propertyPhoto('sittingroom5.webp', 'Living room seating and coffee table under pink lighting'),
      propertyPhoto('sittingroom4.webp', 'Living room media wall and coffee table under pink lighting'),
      propertyPhoto('sittingroom3.webp', 'Wall-mounted TV above a white media console'),
    ],
  },
  {
    id: 'bedroom', title: 'Bedroom',
    description: 'A furnished bedroom with a wardrobe and air conditioning.',
    photos: [
      propertyPhoto('bedroom4.webp', 'Bed with patterned bedding, red curtains, and air conditioning'),
      propertyPhoto('bedroom1.webp', 'View of the bed from beside the wardrobe'),
      propertyPhoto('bedroom11.webp', 'Bed and bedside table viewed from the foot of the bed'),
      propertyPhoto('bedroom12.webp', 'Bedroom headboard beneath a blue ceiling light'),
      propertyPhoto('bedroom8.webp', 'Bedroom wardrobe, red curtains, and air conditioning'),
      propertyPhoto('bedroom6.webp', 'Bedroom wardrobe and door viewed across the bed'),
    ],
  },
  {
    id: 'kitchen', title: 'Kitchen',
    description: 'Space to make coffee, cook, and eat at your own pace.',
    photos: [
      propertyPhoto('kitchen2.webp', 'Kitchen worktop, cookware rack, cooktop, and extractor hood'),
      propertyPhoto('kitchen1.webp', 'Kitchen sink and worktop below wood-grain cabinets'),
    ],
  },
  {
    id: 'bathroom', title: 'Bathroom',
    description: 'A tiled bathroom with a rainfall shower.',
    photos: [
      propertyPhoto('bathroom2.webp', 'Rainfall shower and handheld showerhead against veined tiles'),
      propertyPhoto('bathroom4.webp', 'Showerhead beside the bathroom window'),
      propertyPhoto('bathroom3.webp', 'White pedestal sink in the bathroom'),
      propertyPhoto('bathroom1.webp', 'Toilet below the bathroom window'),
    ],
  },
  {
    id: 'compound', title: 'Compound',
    description: 'A look at the apartment entrance and paved courtyard.',
    photos: [
      propertyPhoto('compound3.webp', 'Paved courtyard and steps leading to the apartment entrances'),
      propertyPhoto('compound1.webp', 'Apartment entrance and side walkway'),
      propertyPhoto('compound2.webp', 'Apartment exterior across the paved courtyard'),
    ],
  },
  {
    id: 'power', title: 'Power setup',
    description: 'A look at the power equipment inside the property.',
    photos: [
      propertyPhoto('power2.webp', 'Wall-mounted power equipment near the entry door'),
      propertyPhoto('power1.webp', 'Power equipment seen from farther down the hallway'),
    ],
  },
];

const spaces = featureSpaces.slice(0, 3);
const contactPhoto = featureSpaces[0].photos[0];

const services = [
  { label: 'Wi-Fi', icon: Wifi },
  { label: '24/7 Power', icon: Zap },
  { label: 'Air Conditioning', icon: Snowflake },
  { label: 'Fitted Kitchen', icon: CookingPot },
  { label: 'Housekeeping', icon: Sparkles },
  { label: 'Secure Parking', icon: CarFront },
];

const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
const brandName = 'BGC Signature';

function Wordmark() {
  return (
    <a className="wordmark" href="/">
      <img src="/navbar-logo-signature.webp" alt={brandName} width={720} height={157} />
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <Wordmark />
      <button ref={menuButton} type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="primary-navigation" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <nav id="primary-navigation" className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} aria-label="Main navigation">
        {pages.filter(({ href }) => href !== '/contact').map(({ href, label }) => <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>{label}</a>)}
        <ActionButton className="header-cta" href="/contact">Inquire <ArrowUpRight size={14} aria-hidden="true" /></ActionButton>
      </nav>
    </header>
  );
}

function Services() {
  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="services-heading">
        <h2 id="services-title">Services &amp; amenities</h2>
        <p>Ask us what’s available for your stay.</p>
      </div>
      <ul className="services-list">
        {services.map(({ icon: Icon, label }) => (
          <li key={label}><span className="service-icon"><Icon strokeWidth={1.4} size={26} aria-hidden="true" /></span><span>{label}</span></li>
        ))}
      </ul>
    </section>
  );
}

function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <Header />
        <div className="hero-copy">
          <p className="eyebrow">Short-let apartments</p>
          <h1 id="home-title" tabIndex={-1}>Make yourself<br /><em>at home.</em></h1>
          <p className="hero-description">Furnished apartments for a few nights or a little longer.</p>
          <ActionButton href="/contact">Inquire about a stay <ArrowRight size={17} aria-hidden="true" /></ActionButton>
          <a className="scroll-link" href="#services" aria-label="Explore services and amenities"><ArrowDown size={17} aria-hidden="true" /></a>
        </div>
        <div className="hero-gallery">
          {spaces.map(({ id, title, photos: [{ image, alt }] }, index) => (
            <a className="hero-panel" key={id} href={'/features#' + id}>
              <img src={image} alt={alt} fetchPriority={index === 0 ? 'high' : 'auto'} />
              <span className="panel-label">{title}<ArrowUpRight size={16} aria-hidden="true" /></span>
            </a>
          ))}
        </div>
      </section>
      <Services />
    </>
  );
}

function Features() {
  return (
    <>
      <RoomGallery categories={featureSpaces} header={<Header />} />
      <section className="stay-details" aria-labelledby="stay-details-title">
        <h2 id="stay-details-title">Before your stay</h2>
        <dl className="stay-details-list">
          <div>
            <dt>Price per night (₦)</dt>
            <dd><strong className="stay-amount">₦100,000</strong> per night<span className="rate-note">Sample rate · Confirm when booking.</span></dd>
          </div>
          <div>
            <dt>Refundable caution deposit</dt>
            <dd><strong className="stay-amount">₦50,000</strong> payable in advance and returned after your stay, subject to deductions for any damages.<span className="rate-note">Sample deposit · Confirm when booking.</span></dd>
          </div>
          <div>
            <dt>Additional charges</dt>
            <dd>Extra services or costs incurred during your stay may be charged separately.</dd>
          </div>
        </dl>
        <ActionButton href="/contact">Inquire about a stay <ArrowRight size={17} aria-hidden="true" /></ActionButton>
      </section>
    </>
  );
}

function Contact() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [notice, setNotice] = useState('');
  const [arrival, setArrival] = useState('');
  const attempt = useRef<{ body: string; id: string } | null>(null);
  const sending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const body = JSON.stringify(fields);
    if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() };
    sending.current = true;
    setState('sending');
    setNotice('');
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, id: attempt.current.id }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setNotice(result.message || 'We couldn’t send your inquiry. Please try again.');
        setState('error');
        return;
      }
      form.reset();
      setArrival('');
      attempt.current = null;
      setState('sent');
    } catch {
      setNotice('We couldn’t send your inquiry. Please try again.');
      setState('error');
    } finally {
      sending.current = false;
    }
  }

  return (
    <section className="contact-page" aria-labelledby="contact-title">
      <div className="contact-image">
        <img src={contactPhoto.image} alt={contactPhoto.alt} />
      </div>
      <div className="contact-content">
        <h1 id="contact-title">Plan your stay</h1>
        <p>Send us your dates or ask a question about {brandName}.</p>
        <div className="contact-direct" aria-label="Phone and social media">
          <div className="contact-phone"><Phone size={18} aria-hidden="true" /><span>+234 XXX XXX XXXX<small>Phone number coming soon</small></span></div>
          <div className="contact-socials" role="group" aria-label="Social profiles coming soon">
            <span className="contact-social" role="img" aria-label="Instagram profile coming soon" title="Instagram profile coming soon"><Instagram size={21} aria-hidden="true" /></span>
            <span className="contact-social" role="img" aria-label="Facebook profile coming soon" title="Facebook profile coming soon"><Facebook size={21} aria-hidden="true" /></span>
            <span className="contact-social" role="img" aria-label="WhatsApp contact coming soon" title="WhatsApp contact coming soon"><MessageCircle size={21} aria-hidden="true" /></span>
          </div>
        </div>
        <form className="contact-form" onSubmit={submit} aria-busy={state === 'sending'}>
          <fieldset disabled={state === 'sending'}>
            <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
            <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            <label>Phone <span>(optional)</span><input type="tel" name="phone" autoComplete="tel" maxLength={32} /></label>
            <div className="date-fields">
              <label>Check-in <span>(optional)</span><input type="date" name="arrival" value={arrival} onChange={(event) => setArrival(event.currentTarget.value)} /></label>
              <label>Check-out <span>(optional)</span><input type="date" name="departure" min={arrival || undefined} /></label>
            </div>
            <label>Message<textarea name="message" rows={4} maxLength={2000} required /></label>
            <div className="contact-trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            <ActionButton type="submit">{state === 'sending' ? 'Sending…' : 'Send inquiry'}<ArrowDownRight size={17} aria-hidden="true" /></ActionButton>
          </fieldset>
          {state === 'sent' && <p className="form-success" role="status"><Check size={18} aria-hidden="true" /> Thanks. Your inquiry has been received.</p>}
          {state === 'error' && <p className="form-error" role="alert">{notice}</p>}
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} {brandName}</span>
      <nav aria-label="Footer navigation">
        {pages.map(({ href, label }) => <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>{label}</a>)}
      </nav>
    </footer>
  );
}

const page = pages.find(({ href }) => href === currentPath);
if (page?.href !== '/') document.title = `${page?.label ?? 'Page not found'} | ${brandName}`;

createRoot(document.getElementById('root')!).render(
  <>
    <a className="skip-link" href={currentPath === '/' ? '#home-title' : currentPath === '/features' ? '#features-title' : '#main'}>Skip to content</a>
    <div className="site-shell">
      {currentPath !== '/' && currentPath !== '/features' && <Header />}
      <main id="main" tabIndex={-1}>
        {currentPath === '/' && <Home />}
        {currentPath === '/features' && <Features />}
        {currentPath === '/contact' && <Contact />}
        {!page && <section className="not-found"><h1>Page not found</h1><ActionButton href="/">Back to home <ArrowRight size={17} aria-hidden="true" /></ActionButton></section>}
      </main>
      <Footer />
    </div>
  </>,
);

if (window.location.hash) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }));
}

