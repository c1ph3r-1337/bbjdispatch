import React from 'react';
import { Clock, ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  ACADEMY_LOCATION,
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_PLACE_URL,
  useVisitorDistance,
} from '../utils/geolocation';

interface CampusDirectionsSectionProps {
  isActive?: boolean;
}

const GOOGLE_MAPS_EMBED_URL = `https://maps.google.com/maps?q=${ACADEMY_LOCATION.latitude},${ACADEMY_LOCATION.longitude}&z=16&output=embed`;

export const CampusDirectionsSection: React.FC<CampusDirectionsSectionProps> = ({
  isActive,
}) => {
  const distanceInfo = useVisitorDistance();

  return (
    <section
      id="directions"
      className={`snap-section relative z-20 min-h-[100dvh] min-h-screen flex flex-col justify-center items-center pt-16 pb-16 sm:pt-20 sm:pb-12 md:py-20 px-4 sm:px-6 md:px-12 lg:px-16 bg-[#081017] border-t border-white/10 overflow-hidden ${
        isActive ? 'section-active' : ''
      }`}
    >
      <div className="w-full max-w-6xl mx-auto">
        {/* Minimalist Section Header */}
        <div className="reveal-item delay-1 text-center mb-4 sm:mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tightest text-white leading-tight">
            Campus <span className="text-dispatch-yellow">Directions</span>
          </h2>
          <p className="text-xs sm:text-sm text-dispatch-muted mt-1.5 max-w-md mx-auto">
            Find our Zira training campus and open turn-by-turn directions directly in Google Maps.
          </p>
        </div>

        {/* 2-Column Split: Embedded Map Left, Directions Info Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-center">
          {/* Interactive Google Map Embed */}
          <div className="reveal-item delay-2 lg:col-span-7 w-full">
            <div className="relative w-full h-48 sm:h-64 md:h-72 lg:h-[360px] rounded-2xl overflow-hidden border border-white/10 bg-[#0e1720]">
              <iframe
                title="BBJ Dispatch Academy Location Map"
                src={GOOGLE_MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-full h-full border-0 brightness-[0.92] contrast-[1.05]"
              />
            </div>
          </div>

          {/* Location Details & Action Buttons */}
          <div className="reveal-item delay-3 lg:col-span-5 flex flex-col justify-center space-y-3.5 sm:space-y-5 text-left">
            <div className="space-y-2.5 sm:space-y-4">
              {/* Address */}
              <div className="flex items-start gap-2.5 sm:gap-3">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-dispatch-yellow shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white leading-snug">
                    Mallawala Road, Zira Campus
                  </h3>
                  <p className="text-xs sm:text-sm text-white/60 mt-0.5">
                    District Ferozepur, Punjab 142047, India
                  </p>
                  <p className="text-[11px] sm:text-xs font-mono text-dispatch-yellow font-semibold mt-1">
                    ~{distanceInfo.roadDistanceKm} km • {distanceInfo.drivingTime} from {distanceInfo.city}
                  </p>
                </div>
              </div>

              {/* Exact Coordinates (hidden on very small phones for tight 100dvh fit) */}
              <div className="hidden sm:flex items-start gap-3 pt-3 border-t border-white/10">
                <Navigation className="w-4 h-4 text-dispatch-yellow shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-white/50 font-semibold block">
                    Exact GPS Pin
                  </span>
                  <span className="text-xs sm:text-sm font-mono text-white/85 mt-0.5 block">
                    30°58&apos;19.9&quot;N 74°59&apos;04.5&quot;E ({ACADEMY_LOCATION.latitude}, {ACADEMY_LOCATION.longitude})
                  </span>
                </div>
              </div>

              {/* Opening Hours (hidden on very small phones for tight 100dvh fit) */}
              <div className="hidden sm:flex items-start gap-3 pt-3 border-t border-white/10">
                <Clock className="w-4 h-4 text-dispatch-yellow shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-white/50 font-semibold block">
                    Campus Hours
                  </span>
                  <span className="text-xs sm:text-sm text-white/85 mt-0.5 block">
                    Monday – Saturday • 09:00 AM – 07:00 PM
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Map Actions */}
            <div className="flex flex-row items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-dispatch-yellow hover:bg-dispatch-yellowLight text-[#081017] font-bold text-xs sm:text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Get Directions</span>
              </a>

              <a
                href={GOOGLE_MAPS_PLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 hover:border-dispatch-yellow/60 text-white hover:text-dispatch-yellow font-semibold text-xs sm:text-sm transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Open Pin</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
