import React, { useEffect, useRef, useState } from 'react';
import {
  User,
  Heart,
  ShoppingCart,
  Menu,
  X,
  Store,
  Search,
  Building2,
  HelpCircle,
  BadgePercent,
  AlertTriangle,
  Images,
  PhoneCall,
  Globe2,
  LogIn,
  UserPlus,
  PackageCheck,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import SearchFunctionality from '../navbar/search/SearchFunctionality';
import { useCart } from '../../context/CartContext';
import useFavorites from '../../hooks/useFavorites';
// import useOrders from '../../hooks/useOrders';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, buildApiUrl } from '../../config/api';
import couponService from '../../services/couponService';
import { fetchLoyaltyStatus, getLoyaltyStatusClass } from '../../utils/loyaltyStatus';
import './Header.css';
import '../christmas/christmas.css';

const ACTIVE_COUPON_CACHE_KEY = 'sf_active_coupon_cache';
const ACTIVE_COUPON_CACHE_TTL = 10 * 60 * 1000;

const Header = ({ isMobileMenuOpen = false, setIsMobileMenuOpen }) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [activeCoupon, setActiveCoupon] = useState(null);
  const [loyaltyStatus, setLoyaltyStatus] = useState(null);
  const userMenuRef = useRef(null);
  const userMenuCloseTimerRef = useRef(null);
  const navigate = useNavigate();
  const { getCartItemsCount } = useCart();
  const { favoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    let isMounted = true;

    fetchLoyaltyStatus({
      id: user?.id || user?.user_id,
      email: user?.email,
      totalSpend: user?.total_spend || user?.totalSpend
    })
      .then((status) => {
        if (isMounted) setLoyaltyStatus(status);
      })
      .catch(() => {
        if (isMounted) {
          setLoyaltyStatus({
            status: 'Registered',
            status_key: 'registered',
            eligible_for_loyalty: false
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user]);

  useEffect(() => {
    let isMounted = true;

    const getCouponDiscount = (coupon) => Number(
      coupon.discount_percentage ?? coupon.discount_value ?? coupon.discount ?? 0
    );

    const isActiveValue = (value) => (
      value === undefined ||
      value === null ||
      value === true ||
      value === 1 ||
      value === '1' ||
      String(value).toLowerCase() === 'true' ||
      String(value).toLowerCase() === 'active'
    );

    const isNotExpired = (expiryDate) => {
      if (!expiryDate) return true;

      const dateOnlyMatch = String(expiryDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (dateOnlyMatch) {
        const [, year, month, day] = dateOnlyMatch;
        const endOfDay = new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
        return endOfDay >= new Date();
      }

      return new Date(expiryDate) >= new Date();
    };

    const isCouponLive = (coupon) => {
      const isActive = isActiveValue(coupon.is_active ?? coupon.status);
      const hasNotExpired = isNotExpired(coupon.expiry_date ?? coupon.expires_at ?? coupon.valid_until);
      return isActive && hasNotExpired && coupon.code && getCouponDiscount(coupon) > 0;
    };

    const pickBestCoupon = (coupons) => coupons
        .filter(isCouponLive)
        .sort((a, b) => getCouponDiscount(b) - getCouponDiscount(a))[0] || null;

    const normalizeCouponList = (data) => {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.coupons)) return data.coupons;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.items)) return data.items;
      return [];
    };

    const loadActiveCoupon = async () => {
      try {
        const cachedCoupon = JSON.parse(localStorage.getItem(ACTIVE_COUPON_CACHE_KEY) || 'null');
        if (
          cachedCoupon?.coupon &&
          cachedCoupon?.savedAt &&
          Date.now() - Number(cachedCoupon.savedAt) < ACTIVE_COUPON_CACHE_TTL &&
          isCouponLive(cachedCoupon.coupon)
        ) {
          if (isMounted) setActiveCoupon(cachedCoupon.coupon);
          return;
        }
      } catch {
        localStorage.removeItem(ACTIVE_COUPON_CACHE_KEY);
      }

      try {
        const response = await fetch(buildApiUrl(`/api/products/coupons/active?fresh=1&t=${Date.now()}`), {
          cache: 'no-store',
        });

        if (response.ok) {
          const data = await response.json();
          if (isMounted && data?.coupon && isCouponLive(data.coupon)) {
            setActiveCoupon(data.coupon);
            localStorage.setItem(ACTIVE_COUPON_CACHE_KEY, JSON.stringify({
              coupon: data.coupon,
              savedAt: Date.now()
            }));
            return;
          }
        }
      } catch (error) {
        console.warn('Active coupon endpoint failed, falling back to coupon list:', error);
      }

      let result = { success: false };
      try {
        result = await couponService.getAllCoupons({ fresh: true });
      } catch {
        result = { success: false };
      }
      if (!isMounted || !result.success) return;

      const bestCoupon = pickBestCoupon(normalizeCouponList(result.data));
      if (bestCoupon) {
        setActiveCoupon(bestCoupon);
        localStorage.setItem(ACTIVE_COUPON_CACHE_KEY, JSON.stringify({
          coupon: bestCoupon,
          savedAt: Date.now()
        }));
        return;
      }

      setActiveCoupon(null);
      localStorage.removeItem(ACTIVE_COUPON_CACHE_KEY);
    };

    loadActiveCoupon();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadActiveCoupon();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (userMenuCloseTimerRef.current) {
        window.clearTimeout(userMenuCloseTimerRef.current);
      }
    };
  }, []);

  const getProfileImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${API_BASE_URL}${path}`;
  };

  const getAllProducts = () => [];
  const activeDiscount = activeCoupon ? Math.round(Number(
    activeCoupon.discount_percentage ?? activeCoupon.discount_value ?? activeCoupon.discount ?? 0
  )) : null;
  const displayName = user?.name || user?.first_name || 'Customer';
  const displayEmail = user?.email || 'Manage your Sindureghari account';

  const openUserMenu = () => {
    if (userMenuCloseTimerRef.current) {
      window.clearTimeout(userMenuCloseTimerRef.current);
    }
    setShowUserDropdown(true);
  };

  const closeUserMenuSoon = () => {
    userMenuCloseTimerRef.current = window.setTimeout(() => {
      setShowUserDropdown(false);
    }, 140);
  };

  return (
    <header className={`premium-header ${isMobileSearchOpen ? 'mobile-search-active' : ''}`}>
      <div className="header-utility-row desktop-only">
        <div className="header-utility-inner">
          <div className="header-utility-offer">
            <BadgePercent size={15} />
            <span>{activeCoupon ? `${activeDiscount}% discount` : 'Diwali Offer'}</span>
            <strong>{activeCoupon ? `Use code ${activeCoupon.code}` : '5% OFF: DIWALI5'}</strong>
          </div>

          <nav className="header-utility-links" aria-label="Quick header links">
            <Link to="/become-a-franchise" className="header-utility-link">
              <Building2 size={14} />
              <span>Become a Franchise</span>
            </Link>
            <Link to="/international-shipping" className="header-utility-link">
              <Globe2 size={14} />
              <span>International Shipping</span>
            </Link>
            <Link to="/order-request" className="header-utility-link header-utility-link-strong">
              <PackageCheck size={14} />
              <span>Order Request</span>
            </Link>
            <Link to="/complaint-box" className="header-utility-link">
              <AlertTriangle size={14} />
              <span>Complaint Box</span>
            </Link>
            <Link to="/product-gallery" className="header-utility-link">
              <Images size={14} />
              <span>Gallery</span>
            </Link>
            <Link to="/orders" className="header-utility-link">
              <Store size={14} />
              <span>Track Order</span>
            </Link>
            <Link to="/help-and-support" className="header-utility-link">
              <HelpCircle size={14} />
              <span>Help Center</span>
            </Link>
            <Link to="/contact" className="header-utility-link header-utility-link-strong">
              <PhoneCall size={14} />
              <span>Contact Us</span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="header-main">
        <div className="header-container-fluid">
          {/* Left: Mobile Nav Toggle */}
          <div className="header-left-area">
            <button
              className="mobile-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            
            {/* Mobile Search Toggle */}
            <button 
              className="mobile-search-toggle"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              aria-label="Toggle Search"
            >
              <Search size={22} />
            </button>
          </div>

          {/* Center: Logo Section */}
          <Link to="/" className="brand-logo" aria-label="Sindureghari Furniture home" onClick={() => setIsMobileMenuOpen(false)}>
            <span className="brand-logo-mark-wrap">
              <img src="/logo.png" alt="Sindureghari Furniture" className="brand-logo-mark" />
              <svg className="santa-cap" viewBox="0 0 80 64" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="capRed" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#e53935" />
                    <stop offset="0.55" stopColor="#c62828" />
                    <stop offset="1" stopColor="#8e1515" />
                  </linearGradient>
                  <radialGradient id="capFur" cx="0.5" cy="0.35" r="0.75">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.7" stopColor="#f4f1ec" />
                    <stop offset="1" stopColor="#d9d3ca" />
                  </radialGradient>
                  <radialGradient id="capPom" cx="0.4" cy="0.35" r="0.7">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#d6d0c6" />
                  </radialGradient>
                  <filter id="capShadow" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#2a0a0a" floodOpacity="0.35" />
                  </filter>
                </defs>
                <g filter="url(#capShadow)">
                  <path
                    d="M10 46C12 24 26 9 46 8c9-.5 17 4 22 12 3 5 5 10 6 15-9-6-18-6-25 1-6 6-14 10-39 10z"
                    fill="url(#capRed)"
                  />
                  <path d="M16 44c3-15 13-27 28-32-9 9-14 20-15 33z" fill="#7d1111" opacity="0.28" />
                  <path d="M50 12c9 1 16 7 19 16-5-5-12-8-19-8z" fill="#ff7a73" opacity="0.35" />
                  <path
                    d="M5 46c0-5 4-8 9-7l50 10c5 1 8 5 6 9-2 4-7 5-11 4L12 55c-4-1-7-4-7-9z"
                    fill="url(#capFur)"
                    stroke="#cfc8bd"
                    strokeWidth="0.6"
                  />
                  <g fill="#e2dcd2" opacity="0.8">
                    <circle cx="16" cy="48" r="2.2" />
                    <circle cx="28" cy="51" r="2.4" />
                    <circle cx="41" cy="54" r="2.3" />
                    <circle cx="54" cy="56" r="2.2" />
                  </g>
                  <circle cx="71" cy="36" r="8" fill="url(#capPom)" stroke="#cfc8bd" strokeWidth="0.6" />
                  <circle cx="68.5" cy="33.5" r="2.4" fill="#ffffff" opacity="0.9" />
                </g>
              </svg>
            </span>
            <div className="logo-wrapper">
              <span className="logo-text">
                <span className="logo-brand-primary">Sindureghari</span>
                <span className="logo-brand-secondary">Furniture</span>
              </span>
              <div className="logo-badge">Furniture... bonded with love</div>
            </div>
          </Link>

          {/* Large Screen Search */}
          <div className="search-wrapper-center desktop-only">
            <SearchFunctionality apiBaseUrl={API_BASE_URL} getAllProducts={getAllProducts} />
          </div>

          {/* Right: Action Icons */}
          <div className="header-actions">
            {/* Store - Hidden on small mobile */}
            <Link to="/stores" className="action-item desktop-only">
              <div className="action-icon-wrapper">
                <Store size={18} strokeWidth={1.5} className="action-icon" />
              </div>
            </Link>

            {/* User Account */}
            <div
              className="action-item user-account"
              ref={userMenuRef}
              onMouseEnter={openUserMenu}
              onMouseLeave={closeUserMenuSoon}
            >
              <button
                type="button"
                className={`action-icon-wrapper user-menu-trigger ${showUserDropdown ? 'active' : ''}`}
                onClick={() => setShowUserDropdown(current => !current)}
                aria-expanded={showUserDropdown}
                aria-label="Open account menu"
              >
                {isAuthenticated && user?.profile_picture ? (
                  <img
                    src={getProfileImageUrl(user.profile_picture)}
                    alt="Profile"
                    className="avatar-img"
                  />
                ) : (
                  <User size={18} strokeWidth={1.5} className="action-icon" />
                )}
              </button>
              {isAuthenticated && loyaltyStatus?.status && (
                <span className={`header-loyalty-pill ${getLoyaltyStatusClass(loyaltyStatus.status_key || loyaltyStatus.status)}`}>
                  {loyaltyStatus.status}
                </span>
              )}

              {showUserDropdown && (
                  <div className="premium-dropdown">
                    <div className="dropdown-header account-menu-header">
                      <div className="account-menu-avatar">
                        {isAuthenticated && user?.profile_picture ? (
                          <img src={getProfileImageUrl(user.profile_picture)} alt="Profile" />
                        ) : (
                          <User size={22} />
                        )}
                      </div>
                      <div className="account-menu-identity">
                        <strong>{isAuthenticated ? displayName : 'Welcome'}</strong>
                        <span>{isAuthenticated ? displayEmail : 'Sign in for orders, wishlist and faster checkout'}</span>
                        {isAuthenticated && loyaltyStatus?.status && (
                          <em className={`account-status-badge ${getLoyaltyStatusClass(loyaltyStatus.status_key || loyaltyStatus.status)}`}>
                            {loyaltyStatus.status}
                            {loyaltyStatus.discount_percent ? ` - ${loyaltyStatus.discount_percent}% loyalty` : ''}
                          </em>
                        )}
                      </div>
                    </div>
                    <div className="dropdown-links">
                      {!isAuthenticated ? (
                        <>
                          <Link to="/login" className="drop-link account-menu-primary" onClick={() => setShowUserDropdown(false)}>
                            <LogIn size={17} />
                            <span>Login</span>
                            <ChevronRight size={15} />
                          </Link>
                          <Link to="/register" className="drop-link" onClick={() => setShowUserDropdown(false)}>
                            <UserPlus size={17} />
                            <span>Create account</span>
                            <ChevronRight size={15} />
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link to="/profile" className="drop-link" onClick={() => setShowUserDropdown(false)}>
                            <User size={17} />
                            <span>My Profile</span>
                            <ChevronRight size={15} />
                          </Link>
                          <Link to="/orders" className="drop-link" onClick={() => setShowUserDropdown(false)}>
                            <PackageCheck size={17} />
                            <span>Orders</span>
                            <ChevronRight size={15} />
                          </Link>
                          <Link to="/favorites" className="drop-link" onClick={() => setShowUserDropdown(false)}>
                            <Heart size={17} />
                            <span>Wishlist</span>
                            <ChevronRight size={15} />
                          </Link>
                          <button onClick={() => { logout(); setShowUserDropdown(false); navigate('/'); }} className="drop-link logout">
                            <LogOut size={17} />
                            <span>Logout</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
            </div>

            {/* Wishlist */}
            <Link to="/favorites" className="action-item">
              <div className="action-icon-wrapper">
                <Heart size={18} strokeWidth={1.5} className="action-icon" />
                {favoritesCount > 0 && <span className="badge-count">{favoritesCount}</span>}
              </div>
            </Link>

            {/* Cart */}
            <Link to="/cart" className="action-item">
              <div className="action-icon-wrapper">
                <ShoppingCart size={18} strokeWidth={1.5} className="action-icon" />
                {getCartItemsCount() > 0 && <span className="badge-count">{getCartItemsCount()}</span>}
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="mobile-utility-row">
        <nav className="mobile-utility-links" aria-label="Mobile quick header links">
          <Link to="/become-a-franchise" className="mobile-utility-link">
            <Building2 size={13} />
            <span>Franchise</span>
          </Link>
          <Link to="/international-shipping" className="mobile-utility-link">
            <Globe2 size={13} />
            <span>Global</span>
          </Link>
          <Link to="/order-request" className="mobile-utility-link mobile-utility-link-strong">
            <PackageCheck size={13} />
            <span>Order Request</span>
          </Link>
          <Link to="/complaint-box" className="mobile-utility-link">
            <AlertTriangle size={13} />
            <span>Complaint Box</span>
          </Link>
          <Link to="/product-gallery" className="mobile-utility-link">
            <Images size={13} />
            <span>Gallery</span>
          </Link>
          <Link to="/orders" className="mobile-utility-link">
            <Store size={13} />
            <span>Track</span>
          </Link>
          <Link to="/help-and-support" className="mobile-utility-link">
            <HelpCircle size={13} />
            <span>Help</span>
          </Link>
          <Link to="/contact" className="mobile-utility-link mobile-utility-link-strong">
            <PhoneCall size={13} />
            <span>Contact Us</span>
          </Link>
        </nav>
      </div>

      {/* Mobile Search Overlay */}
      {isMobileSearchOpen && (
          <div 
            className="mobile-search-overlay"
          >
            <div className="mobile-search-container">
              <SearchFunctionality 
                apiBaseUrl={API_BASE_URL} 
                getAllProducts={getAllProducts} 
                isMobile={true} 
                onClose={() => setIsMobileSearchOpen(false)} 
              />
            </div>
          </div>
        )}
    </header>
  );
};

export default Header;
