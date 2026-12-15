'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Link, usePathname, useRouter, localizeHref } from '@/navigation';
import { useTranslations, useLocale } from 'next-intl';

import { getMainNavigation, NavItem } from '@/data/navigation';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useDrawer } from '@/context/DrawerContext';
import brand from '@/lib/brand';

// ── Cart badge ─────────────────────────────────────────────────────────────
function CartBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 leading-none">
      {count > 99 ? '99+' : count}
    </span>
  );
}

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const mainNavigation = getMainNavigation(t);

  const [switchingLocale, setSwitchingLocale] = useState<string | null>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const handleLocaleChange = (newLocale: string) => {
    setLangOpen(false);
    if (newLocale === locale) return;
    setSwitchingLocale(newLocale);
    try {
      document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
    const targetUrl = localizeHref(pathname, newLocale);
    window.location.href = targetUrl;
  };

  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [_loginDropdown, _setLoginDropdown] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const { totalItems } = useCart();
  const { totalFavorites } = useFavorites();
  const { openDrawer } = useDrawer();
  const searchRef = useRef<HTMLInputElement>(null);

  // Tashqariga bosganda til menyusini yopish
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    if (langOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [langOpen]);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
        setCallbackModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Header */}
      <header className="header-wrapper bg-white sticky top-0 z-50 shadow-md pb-2 md:pb-4">
        {/* Top bar */}
        <div className="header-top py-3">
          <div className="container mx-auto px-4" style={{ maxWidth: '1200px' }}>
            <div className="flex items-center justify-between">
              {/* Logo */}
              <Link href="/" className="flex-shrink-0">
                <img
                  src={brand.logo}
                  alt={brand.fullName}
                  className="h-24 w-auto"
                  style={{ maxHeight: '96px' }}
                />
              </Link>

              {/* City */}
              <div className="hidden md:flex items-center text-[13px] font-semibold text-gray-800 tracking-wide">
                <span className="mr-1 text-gray-500 font-medium">{t('location_label')}:</span>
                <a href="#" className="hover:text-accent transition-colors">
                  {brand.city}
                </a>
              </div>

              {/* Work hours */}
              <div className="hidden lg:flex flex-col items-start gap-[2px] text-[13px] font-semibold text-gray-800 tracking-wide">
                <span>{t('work_hours_1')}</span>
                <span>{t('work_hours_2')}</span>
              </div>

              {/* Email */}
              <div className="hidden lg:flex items-center text-[13px] font-semibold text-gray-800 tracking-wide">
                <span className="text-gray-500 font-medium mr-1">{t('email_label')}:</span>
                <a href={brand.emailHref} className="hover:text-accent transition-colors">
                  {brand.email}
                </a>
              </div>

              {/* Phones */}
              <div className="hidden md:flex flex-col items-start gap-[2px] text-[14px] font-extrabold text-gray-900 tracking-wide">
                <a href={brand.phoneHref} className="hover:text-accent transition-colors">
                  {brand.phone}
                </a>
                <a href={brand.phoneHref2} className="hover:text-accent transition-colors">
                  {brand.phone2}
                </a>
              </div>

              {/* Right buttons */}
              <div className="flex items-center gap-1 md:gap-4">
                {/* Til tanlash — telefon */}
                <div ref={langRef} className="relative md:hidden">
                  <button
                    onClick={() => setLangOpen(!langOpen)}
                    className="flex items-center justify-center h-11 px-2 text-[13px] font-bold text-gray-700"
                    aria-label="Til / Язык / Language"
                    aria-expanded={langOpen}
                  >
                    {switchingLocale ? switchingLocale.toUpperCase() : locale.toUpperCase()}
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      className="ml-1"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 3.5l3 3 3-3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      />
                    </svg>
                  </button>
                  {langOpen && (
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 shadow-lg z-50">
                      {[
                        { code: 'uz', label: "O'zbekcha" },
                        { code: 'ru', label: 'Русский' },
                        { code: 'en', label: 'English' },
                      ].map((l) => (
                        <button
                          key={l.code}
                          onClick={() => handleLocaleChange(l.code)}
                          className={`block w-full text-left px-4 h-11 text-sm font-semibold ${locale === l.code ? 'bg-[#174872] text-white' : 'text-gray-700 hover:bg-gray-50'}`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Language Switcher */}
                <div className="hidden md:flex items-center text-[12px] font-bold border border-gray-200 rounded leading-none transition-all">
                  <button
                    onClick={() => handleLocaleChange('uz')}
                    className={`px-3 py-1.5 transition-colors ${locale === 'uz' ? 'bg-[#174872] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    UZ
                  </button>
                  <button
                    onClick={() => handleLocaleChange('ru')}
                    className={`px-3 py-1.5 border-l border-r border-gray-200 transition-colors ${locale === 'ru' ? 'bg-[#174872] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    RU
                  </button>
                  <button
                    onClick={() => handleLocaleChange('en')}
                    className={`px-3 py-1.5 transition-colors ${locale === 'en' ? 'bg-[#174872] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    EN
                  </button>
                </div>

                {/* Search */}
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="flex items-center justify-center w-11 h-11 md:w-8 md:h-8 text-gray-700 hover:text-accent transition-colors"
                  aria-label={t('search_aria')}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>

                {/* Favorites (Like) icon link */}
                <Link
                  href="/favorites"
                  className="relative flex items-center justify-center w-11 h-11 md:w-8 md:h-8 text-gray-700 hover:text-accent transition-colors"
                  aria-label="Favorites"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill={totalFavorites > 0 ? '#e11d48' : 'none'}
                    stroke={totalFavorites > 0 ? '#e11d48' : 'currentColor'}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <CartBadge count={totalFavorites} />
                </Link>

                {/* Cart icon button */}
                <button
                  onClick={openDrawer}
                  className="relative flex items-center justify-center w-11 h-11 md:w-8 md:h-8 text-gray-700 hover:text-accent transition-colors"
                  aria-label="Cart"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <CartBadge count={totalItems} />
                </button>

                {/* Hamburger */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex flex-col justify-center items-center gap-1.5 p-1 md:hidden w-11 h-11"
                  aria-label={t('menu_aria')}
                >
                  <span className="block w-6 h-0.5 bg-gray-700"></span>
                  <span className="block w-6 h-0.5 bg-gray-700"></span>
                  <span className="block w-6 h-0.5 bg-gray-700"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-b border-gray-200 bg-white">
            <div className="container mx-auto px-4" style={{ maxWidth: '1200px' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    setSearchOpen(false);
                    router.push(`/search/?q=${encodeURIComponent(searchQuery.trim())}`);
                  }
                }}
                className="flex items-center py-2 gap-2"
              >
                <input
                  ref={searchRef}
                  type="text"
                  name="q"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="bg-primary text-white px-4 py-2 rounded text-sm hover:bg-primary-dark transition-colors"
                >
                  {t('search_btn')}
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Navigation menu */}
        <nav className="hidden md:block border-t-2 border-b-2 border-accent bg-white mt-4 relative">
          <div className="container mx-auto px-4" style={{ maxWidth: '1200px' }}>
            <ul className="flex items-center justify-between">
              {mainNavigation.map((item) => (
                <li
                  key={item.title}
                  className="relative group block"
                  onMouseEnter={() => item.hasSubmenu && setActiveSubmenu(item.title)}
                  onMouseLeave={() => setActiveSubmenu(null)}
                >
                  <Link
                    href={item.href}
                    className="flex items-center gap-1 py-4 text-[17px] text-gray-900 hover:text-accent transition-colors whitespace-nowrap font-bold"
                  >
                    {item.title}
                    {item.hasSubmenu && (
                      <svg
                        width="10"
                        height="6"
                        viewBox="0 0 10 6"
                        fill="none"
                        className="mt-0.5 opacity-70"
                      >
                        <path
                          d="M1 1l4 4 4-4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </Link>
                  {item.hasSubmenu && item.children && activeSubmenu === item.title && (
                    <div
                      className="absolute top-full left-0 bg-white border border-gray-200 shadow-lg z-50 min-w-[200px] py-2"
                      style={{ columns: item.children.length > 12 ? 2 : 1, columnGap: '0' }}
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block px-4 py-1.5 text-sm text-gray-700 hover:text-accent hover:bg-gray-50 transition-colors whitespace-nowrap"
                        >
                          {child.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute top-0 left-0 w-80 max-w-full h-full bg-white overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <img src={brand.logo} alt={brand.name} className="h-10 w-auto" />
              </Link>
              <button onClick={() => setMobileMenuOpen(false)} className="text-gray-500">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-500 mb-1">
                {t('your_city')}: <span className="text-gray-800">{brand.city}</span>
              </p>
              <p className="text-sm font-medium mb-1">
                <a href={brand.phoneHref}>{brand.phone}</a>
              </p>
              <p className="text-xs text-gray-500 mb-4">
                {t('work_hours_1')} | {t('work_hours_2')}
              </p>
            </div>
            <nav>
              {mainNavigation.map((item) => (
                <MobileNavItem
                  key={item.title}
                  item={item}
                  onClose={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>
            <div className="p-4 border-t">
              <button
                onClick={() => {
                  setCallbackModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-primary text-white py-2 rounded text-sm font-medium hover:bg-primary-dark transition-colors"
              >
                {t('callback_btn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Callback Modal */}
      {callbackModalOpen && <CallbackModal onClose={() => setCallbackModalOpen(false)} />}
    </>
  );
}

function MobileNavItem({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100">
      <div className="flex items-center justify-between">
        <Link
          href={item.href}
          className="flex-1 px-4 py-3 text-sm text-gray-700 font-medium"
          onClick={onClose}
        >
          {item.title}
        </Link>
        {item.hasSubmenu && (
          <button onClick={() => setOpen(!open)} className="px-4 py-3 text-gray-500">
            <svg
              width="12"
              height="8"
              viewBox="0 0 12 8"
              fill="none"
              className={`transition-transform ${open ? 'rotate-180' : ''}`}
            >
              <path
                d="M1 1l5 5 5-5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
      {open && item.children && (
        <div className="bg-gray-50 pl-4">
          {item.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              className="block px-4 py-2 text-sm text-gray-600 hover:text-accent"
              onClick={onClose}
            >
              {child.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CallbackModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('Header');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendError, setSendError] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; agreed?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = t('form_err_name');
    if (!phone.trim()) newErrors.phone = t('form_err_phone');
    if (!agreed) newErrors.agreed = t('form_err_agree');
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setLoading(true);
    setSendError('');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ism: name.trim(),
          telefon: phone.trim(),
          website: '',
          manba: "Qayta qo'ng'iroq oynasi (sarlavha)",
          sahifa_url: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) setSubmitted(true);
      else setSendError(`${t('form_err_send')} [${data.code ?? res.status}]`);
    } catch {
      setSendError(`${t('form_err_send')} [tarmoq]`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        {submitted ? (
          <div className="text-center py-8">
            <div className="text-accent text-5xl mb-4">✓</div>
            <h3 className="text-xl font-semibold mb-2">{t('form_success_title')}</h3>
            <p className="text-gray-600">{t('form_success_msg')}</p>
          </div>
        ) : (
          <>
            <h3 className="text-xl font-semibold mb-4">{t('callback_title')}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">{t('form_name_label')}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('form_name_placeholder')}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-primary"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">{t('form_phone_label')}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('form_phone_placeholder')}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-primary"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="modal-agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5"
                />
                <label htmlFor="modal-agree" className="text-xs text-gray-500">
                  {t('form_agree')}{' '}
                  <Link
                    href="/information_for_client/7951/"
                    className="text-green-600 hover:underline"
                  >
                    {t('form_privacy_link')}
                  </Link>
                </label>
              </div>
              {errors.agreed && <p className="text-red-500 text-xs">{errors.agreed}</p>}
              {sendError && (
                <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded">
                  {sendError}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-3 rounded font-medium hover:bg-primary-dark transition-colors disabled:opacity-60"
              >
                {loading ? '...' : t('form_submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
