import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS, SECTION_IDS, siteMeta } from '../../data/site';
import { useActiveSection } from '../../lib/useActiveSection';
import { Magnetic } from '../ui/Magnetic';

const NO_SECTIONS: string[] = [];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = useActiveSection(
    location.pathname === '/' ? SECTION_IDS : NO_SECTIONS,
  );
  const currentSection = activeSection;

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const header = headerRef.current;
      if (
        header &&
        event.target instanceof Node &&
        !header.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);

    if (location.pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView();
      }
      return;
    }

    navigate(`/#${sectionId}`);
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40">
      <div aria-hidden="true" className="nav-veil" />

      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            if (location.pathname === '/') {
              window.scrollTo({ top: 0 });
            }
          }}
          className="text-text-primary hover:text-accent text-[15px] font-semibold tracking-[-0.01em] transition-colors duration-200"
        >
          {siteMeta.wordmark}
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive =
                location.pathname === '/' && currentSection === item.sectionId;
              return (
                <li key={item.sectionId}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.sectionId);
                    }}
                    className={`group/nav relative py-1.5 text-sm transition-colors duration-200 ${
                      isActive
                        ? 'text-text-primary'
                        : 'text-text-tertiary hover:text-text-primary'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`bg-accent absolute inset-x-0 -bottom-0.5 h-px origin-left transition-transform duration-300 ease-out ${
                        isActive
                          ? 'scale-x-100'
                          : 'scale-x-0 group-hover/nav:scale-x-100'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <Magnetic className="inline-flex">
            <a
              data-cursor="button"
              href={siteMeta.resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group border-border bg-surface/45 text-text-primary hover:border-accent/50 hover:bg-surface-elevated inline-flex min-h-[34px] items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200"
            >
              <span>{siteMeta.resumeLabel}</span>
              <ArrowUpRight
                className="text-text-tertiary group-hover:text-accent h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </Magnetic>
        </nav>

        {/* Mobile Menu Trigger (44x44px touch target) */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={
            mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          className="text-text-primary hover:bg-surface/70 border-border-subtle hover:border-border inline-flex h-11 w-11 items-center justify-center border border-transparent transition-colors duration-200 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Collapsing Mobile Navigation */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-border-subtle bg-surface relative z-10 border-t px-5 py-4 shadow-[0_24px_48px_-32px_rgba(0,0,0,0.8)] md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                location.pathname === '/' && currentSection === item.sectionId;

              return (
                <li key={item.sectionId}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.sectionId);
                    }}
                    className={`hover:text-text-primary flex min-h-[44px] items-center justify-between text-sm transition-colors duration-150 ${
                      isActive ? 'text-text-primary' : 'text-text-secondary'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="bg-accent h-1.5 w-1.5 rounded-full"
                      />
                    )}
                  </a>
                </li>
              );
            })}
            <li className="pt-2">
              <a
                data-cursor="button"
                href={siteMeta.resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border text-text-primary hover:border-accent/50 hover:bg-surface-elevated flex min-h-[44px] w-full items-center justify-between border px-3.5 py-2.5 text-xs font-medium transition-colors duration-200"
              >
                <span>{siteMeta.resumeActionLabel}</span>
                <ArrowUpRight
                  className="text-text-tertiary h-3.5 w-3.5"
                  aria-hidden="true"
                />
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
