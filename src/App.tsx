import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeatureCallout } from './components/FeatureCallout';
import { ExperienceMetrics } from './components/ExperienceMetrics';
import { GeometricGallery } from './components/GeometricGallery';
import { CoursesAccordion } from './components/CoursesAccordion';
import { MobileCallerIdSection } from './components/MobileCallerIdSection';
import { Testimonials } from './components/Testimonials';
import { SpotlightCTA } from './components/SpotlightCTA';
import { ContactBanners } from './components/ContactBanners';
import { CourseQuerySection } from './components/CourseQuerySection';
import { CampusDirectionsSection } from './components/CampusDirectionsSection';
import { Footer } from './components/Footer';
import { EnrollModal } from './components/EnrollModal';
import { MobileBottomDock } from './components/mobile/MobileBottomDock';
import { SectionPagination, SECTIONS } from './components/SectionPagination';
import { TermsPage } from './pages/TermsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TruckerServicesPage } from './pages/TruckerServicesPage';
import { RealVsDummySection } from './components/RealVsDummySection';
import { TruckerServicesSection } from './components/TruckerServicesSection';
import { openDialer } from './utils/whatsapp';

type Route = 'home' | 'terms' | 'privacy' | 'services';

function getRouteFromHash(): Route {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.toLowerCase();
  if (hash === '#services' || hash.startsWith('#services')) return 'services';
  if (hash === '#terms' || hash.startsWith('#terms')) return 'terms';
  if (hash === '#privacy' || hash.startsWith('#privacy')) return 'privacy';
  return 'home';
}

function fastSmoothScrollTo(targetY: number, duration: number = 260, callback?: () => void) {
  if (typeof window === 'undefined') return;
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) {
    if (callback) callback();
    return;
  }
  const startTime = performance.now();
  // High-velocity quartic ease-out: explosive initial acceleration, silky smooth cushioned landing
  const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

  const step = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = easeOutQuart(progress);
    window.scrollTo(0, startY + distance * ease);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      window.scrollTo(0, targetY);
      if (callback) callback();
    }
  };

  requestAnimationFrame(step);
}

export const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<Route>(getRouteFromHash());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('45-Day Truck Dispatch Course');
  const [isSyllabusMode, setIsSyllabusMode] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const isAnimatingRef = useRef(false);
  const scrollLockTimeoutRef = useRef<number | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    // Immediately lock out IntersectionObserver so it doesn't flicker intermediate dots!
    isAnimatingRef.current = true;
    if (scrollLockTimeoutRef.current) {
      window.clearTimeout(scrollLockTimeoutRef.current);
    }

    // Immediately reflect active section in sidebar and navbar
    setActiveSection(id);

    // Calculate exact target position centered inside the viewport
    const rect = el.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const elementCenterY = window.scrollY + rect.top + (rect.height - windowHeight) / 2;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - windowHeight);
    const targetY = Math.max(0, Math.min(maxScroll, Math.round(elementCenterY)));

    // Fast, crisp 260ms smooth scroll with quartic easing
    fastSmoothScrollTo(targetY, 260, () => {
      scrollLockTimeoutRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, 50);
    });
  };

  // Track currently active section in viewport
  useEffect(() => {
    if (currentRoute !== 'home') return;

    const options: IntersectionObserverInit = {
      root: null,
      rootMargin: '-20% 0px -20% 0px',
      threshold: [0.1, 0.4],
    };

    const handleIntersect: IntersectionObserverCallback = (entries) => {
      // Disregard observer updates while programmatic section transitions are in flight
      if (isAnimatingRef.current) return;

      let maxRatio = 0;
      let mostVisibleId = '';

      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
          maxRatio = entry.intersectionRatio;
          mostVisibleId = entry.target.id;
        }
      });

      if (mostVisibleId) {
        setActiveSection(mostVisibleId);
      }
    };

    const observer = new IntersectionObserver(handleIntersect, options);
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentRoute]);

  // True Section-by-Section Presentation Controller (Desktop Wheel, Keyboard)
  useEffect(() => {
    if (currentRoute !== 'home' || modalOpen) return;

    const lastScrollTimeRef = { current: 0 };

    const getClosestSectionIndex = (): number => {
      const windowCenter = window.scrollY + window.innerHeight / 2;
      let closestIdx = 0;
      let minDistance = Infinity;

      SECTIONS.forEach(({ id }, idx) => {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          const elementCenter = window.scrollY + rect.top + rect.height / 2;
          const dist = Math.abs(windowCenter - elementCenter);
          if (dist < minDistance) {
            minDistance = dist;
            closestIdx = idx;
          }
        }
      });

      return closestIdx;
    };

    const triggerSectionTransition = (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= SECTIONS.length) return;
      isAnimatingRef.current = true;
      lastScrollTimeRef.current = Date.now();
      setActiveSection(SECTIONS[targetIndex].id);
      scrollToSection(SECTIONS[targetIndex].id);

      // Snappy lockout matches the 260ms smooth scroll
      window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, 290);
    };

    // 1. Desktop Wheel & Trackpad Interceptor
    const handleWheel = (e: WheelEvent) => {
      if (modalOpen) return;
      
      // Stop native free-scroll on desktop mouse/trackpad
      e.preventDefault();

      const now = Date.now();
      if (isAnimatingRef.current || now - lastScrollTimeRef.current < 320) {
        return;
      }

      // Normalize delta across mice lines and trackpad pixels
      const delta = e.deltaMode === 1 ? e.deltaY * 35 : e.deltaY;
      if (Math.abs(delta) < 30) return; // Disregard micro-drift

      const currentIndex = getClosestSectionIndex();

      if (delta > 0 && currentIndex < SECTIONS.length - 1) {
        triggerSectionTransition(currentIndex + 1);
      } else if (delta < 0 && currentIndex > 0) {
        triggerSectionTransition(currentIndex - 1);
      }
    };

    // 2. Mobile Touch Swipe Controller (Instant Mid-Motion Triggering & Micro-Flick Fallback)
    const touchStartXRef = { current: 0 };
    const touchStartYRef = { current: 0 };
    const touchStartTimeRef = { current: 0 };
    const hasMovedRef = { current: false };
    const hasTriggeredRef = { current: false };

    const handleTouchStart = (e: TouchEvent) => {
      if (modalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.overflow-y-auto, header, nav, [data-nav-drawer]')) {
        return;
      }
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
      touchStartTimeRef.current = Date.now();
      hasMovedRef.current = false;
      hasTriggeredRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (modalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.overflow-y-auto, header, nav, [data-nav-drawer]')) {
        return; // Allow native interaction/scroll in navbar & modal drawers
      }
      // Prevent browser default free-scrolling / momentum drift
      if (e.cancelable) {
        e.preventDefault();
      }
      hasMovedRef.current = true;

      // If transition is already running or already triggered on this touch gesture, exit
      if (isAnimatingRef.current || hasTriggeredRef.current) return;

      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const deltaX = touchStartXRef.current - currentX;
      const deltaY = touchStartYRef.current - currentY;

      // Instant Trigger: fire as soon as vertical displacement reaches 28px and intent is vertical
      if (Math.abs(deltaY) >= 28 && Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
        const currentIndex = getClosestSectionIndex();
        if (deltaY > 0 && currentIndex < SECTIONS.length - 1) {
          hasTriggeredRef.current = true;
          triggerSectionTransition(currentIndex + 1);
        } else if (deltaY < 0 && currentIndex > 0) {
          hasTriggeredRef.current = true;
          triggerSectionTransition(currentIndex - 1);
        } else {
          // Boundary swipe: snap back current section immediately
          hasTriggeredRef.current = true;
          triggerSectionTransition(currentIndex);
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (modalOpen) return;
      // If already triggered during touchmove, reset flag and skip
      if (hasTriggeredRef.current) {
        hasTriggeredRef.current = false;
        return;
      }
      if (isAnimatingRef.current || !hasMovedRef.current) return;

      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchStartXRef.current - touchEndX;
      const deltaY = touchStartYRef.current - touchEndY;
      const duration = Date.now() - touchStartTimeRef.current;

      // Disregard predominantly horizontal gestures
      if (Math.abs(deltaY) < Math.abs(deltaX) * 1.1) return;

      // Quick flick fallback: user swiped and lifted finger fast (< 280ms)
      const isQuickFlick = duration < 280 && Math.abs(deltaY) >= 16;
      const isDeliberateSwipe = Math.abs(deltaY) >= 28;

      const currentIndex = getClosestSectionIndex();

      if (isQuickFlick || isDeliberateSwipe) {
        if (deltaY > 0 && currentIndex < SECTIONS.length - 1) {
          triggerSectionTransition(currentIndex + 1);
        } else if (deltaY < 0 && currentIndex > 0) {
          triggerSectionTransition(currentIndex - 1);
        } else {
          // At edge: re-center current section
          triggerSectionTransition(currentIndex);
        }
      } else {
        // Micro-drift: snap cleanly back to current section
        triggerSectionTransition(currentIndex);
      }
    };

    // 3. Keyboard Controller
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) return;
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const currentIndex = getClosestSectionIndex();

      if (['ArrowDown', 'PageDown'].includes(e.key)) {
        if (currentIndex < SECTIONS.length - 1) {
          e.preventDefault();
          triggerSectionTransition(currentIndex + 1);
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (currentIndex > 0) {
          e.preventDefault();
          triggerSectionTransition(currentIndex - 1);
        }
      } else if (e.key === 'Home') {
        e.preventDefault();
        triggerSectionTransition(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        triggerSectionTransition(SECTIONS.length - 1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentRoute, modalOpen]);

  useEffect(() => {
    const handleHashChange = () => {
      const nextRoute = getRouteFromHash();
      setCurrentRoute(nextRoute);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Dynamic SEO metadata updates for browser tabs and crawlers
  useEffect(() => {
    const metaDescription = document.querySelector('meta[name="description"]');
    if (currentRoute === 'terms') {
      document.title = 'Terms of Service | BBJ Dispatch Academy';
      if (metaDescription) {
        metaDescription.setAttribute('content', 'Terms of Service, curriculum policies, and enrollment guidelines for BBJ Dispatch Academy truck dispatch training.');
      }
    } else if (currentRoute === 'privacy') {
      document.title = 'Privacy Policy | BBJ Dispatch Academy';
      if (metaDescription) {
        metaDescription.setAttribute('content', 'Privacy Policy and student data protection standards for BBJ Dispatch Academy.');
      }
    } else if (currentRoute === 'services') {
      document.title = 'Truck Dispatch & Freight Brokerage Services | BBJ Dispatch';
      if (metaDescription) {
        metaDescription.setAttribute('content', 'Commercial Freight Brokerage and Dedicated Truck Dispatch services for active carriers, fleet owners, and owner-operators across North America.');
      }
    } else {
      document.title = 'BBJ Dispatch Academy | 45-Day US Truck Dispatch Training';
      if (metaDescription) {
        metaDescription.setAttribute('content', 'Master U.S. freight dispatching in 45 days with BBJ Dispatch Academy. Hands-on training on DAT One, Truckstop, rate negotiations, carrier packets, and job placement assistance. Online & offline classes in Zira, Punjab.');
      }
    }
  }, [currentRoute]);

  const navigateTo = (route: Route) => {
    if (route === 'home') {
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.location.hash = `#${route}`;
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    setCurrentRoute(route);
  };

  const handleOpenEnroll = (courseName?: string) => {
    setSelectedCourse(courseName || '45-Day Truck Dispatch Course');
    setIsSyllabusMode(false);
    setModalOpen(true);
  };

  const handleOpenSyllabus = () => {
    setSelectedCourse('Complete Dispatch Masterclass');
    setIsSyllabusMode(true);
    setModalOpen(true);
  };

  const handleOpenContact = () => {
    setSelectedCourse('Admissions Consultation');
    setIsSyllabusMode(false);
    setModalOpen(true);
  };

  // Dedicated Theme-Based Terms of Service Page
  if (currentRoute === 'terms') {
    return <TermsPage onBack={() => navigateTo('home')} />;
  }

  // Dedicated Theme-Based Privacy Policy Page
  if (currentRoute === 'privacy') {
    return <PrivacyPage onBack={() => navigateTo('home')} />;
  }

  // Dedicated Trucker & Commercial Fleet Services Page
  if (currentRoute === 'services') {
    return <TruckerServicesPage onBack={() => navigateTo('home')} />;
  }

  // Main Single-Page Experience
  return (
    <div className="relative min-h-screen bg-[#081017] text-white selection:bg-dispatch-yellow selection:text-[#081017]">
      {/* Navigation */}
      <Navbar
        onOpenEnrollModal={handleOpenEnroll}
        onOpenContactModal={handleOpenContact}
        onNavigate={scrollToSection}
        onNavigateRoute={(route) => navigateTo(route)}
      />

      {/* Desktop Floating Right-Side Section Pagination Dots */}
      <SectionPagination
        activeSection={activeSection}
        onSelectSection={scrollToSection}
      />

      {/* Main Page Flow */}
      <main className="pb-16 md:pb-0">
        {/* 1. Hero Section (Headline, Subtitle, 3D Truck, Concentric Radar, Outlined Typography & Mobile Slide to Get Started) */}
        <Hero
          isActive={activeSection === 'hero'}
          onOpenEnrollModal={() => handleOpenEnroll('Comprehensive Dispatch')}
        />

        {/* 2. Feature Callout (Badge highlight [Solve] and narrative) */}
        <FeatureCallout
          isActive={activeSection === 'features'}
          onOpenEnrollModal={() => handleOpenEnroll('Curriculum Deep Dive')}
        />

        {/* 3. Real Practical Training vs Dummy Simulations Section */}
        <RealVsDummySection
          isActive={activeSection === 'real-vs-dummy'}
        />

        {/* 4. Experience Metrics (Desktop: 13+ stat & 3/4 truck rear | Mobile: "Out For Delivery" Transit Card) */}
        <ExperienceMetrics
          isActive={activeSection === 'step-by-step-course'}
          onOpenEnrollModal={() => handleOpenEnroll('Industry Placement')}
        />

        {/* 5. Multi-Shape Geometric Photo Gallery (4 signature cutout frames, outline TRAINING text) */}
        <GeometricGallery
          isActive={activeSection === 'gallery'}
          onOpenEnrollModal={(topic) => handleOpenEnroll(topic)}
        />

        {/* 6. Interactive Courses Accordion with 3D Vehicle Hover reveals */}
        <CoursesAccordion
          isActive={activeSection === 'courses'}
          onOpenEnrollModal={(course) => handleOpenEnroll(course)}
        />

        {/* 7. Dedicated Trucker Services (Freight Brokerage & Fleet Dispatch for Active Truckers) */}
        <TruckerServicesSection
          isActive={activeSection === 'trucker-services'}
          onExploreServices={() => navigateTo('services')}
        />

        {/* 8. Admissions Hotline & Caller ID Section (Profile Card, Dark GPS Route Map, Make a Call Slider) */}
        <MobileCallerIdSection
          isActive={activeSection === 'caller-id'}
          onOpenConsultation={() => openDialer('+917888825122')}
        />

        {/* 7. Testimonials & Student Feedback Carousel with Tilted Badge */}
        <Testimonials
          isActive={activeSection === 'reviews'}
        />

        {/* 8. Spotlight CTA with 3D Yellow Container and Tilted Badge button */}
        <SpotlightCTA
          isActive={activeSection === 'spotlight'}
          onOpenEnrollModal={() => handleOpenEnroll('Spotlight Certification')}
        />

        {/* 9. Full-Width Interactive Contact & Syllabus Action Banners */}
        <ContactBanners
          isActive={activeSection === 'contact-banners'}
          onOpenContactModal={handleOpenContact}
          onOpenSyllabusModal={handleOpenSyllabus}
        />

        {/* 10. Dedicated Course Query Section */}
        <CourseQuerySection
          isActive={activeSection === 'query'}
        />

        {/* 11. Dedicated Campus Directions Section */}
        <CampusDirectionsSection
          isActive={activeSection === 'directions'}
        />
      </main>

      {/* 12. Simple, Practical & Elegant Footer */}
      <Footer
        isActive={activeSection === 'footer'}
        onOpenEnrollModal={handleOpenEnroll}
        onOpenContactModal={handleOpenContact}
        onNavigate={(route) => navigateTo(route)}
      />

      {/* Lead Capture / Cohort Enrollment Modal */}
      <EnrollModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultCourse={selectedCourse}
        isSyllabusMode={isSyllabusMode}
      />

      {/* Persistent Floating iOS Bottom Navigation Dock on Mobile Viewports */}
      <MobileBottomDock
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenEnrollModal={() => handleOpenEnroll('Admissions Consultation')}
      />
    </div>
  );
};

export default App;
