import React from 'react';
import { MapPin, Navigation, Phone, User } from 'lucide-react';
import { useVisitorDistance } from '../../utils/geolocation';
import { useDynamicCraneSvg } from '../../hooks/useDynamicCraneSvg';
import { openWhatsApp } from '../../utils/whatsapp';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';

interface DesktopCraneHotlineProps {
  isActive?: boolean;
  onOpenConsultation?: () => void;
}

export const DesktopCraneHotline: React.FC<DesktopCraneHotlineProps> = ({ isActive }) => {
  const distanceInfo = useVisitorDistance();
  const craneSvgUrl = useDynamicCraneSvg(distanceInfo.city);

  return (
    <div className={`relative w-full min-h-screen flex items-stretch overflow-hidden select-none ${isActive ? 'section-active' : ''}`}>
      {/* ========================================================= */}
      {/* LEFT COLUMN: Large Industrial Crane Bleeding Left Edge    */}
      {/* ========================================================= */}
      <div className="relative w-[70%] xl:w-[72%] 2xl:w-[73%] h-full flex items-start justify-start pt-10 lg:pt-14 xl:pt-16 pointer-events-none overflow-visible">
        <div className="relative w-[108%] lg:w-[112%] xl:w-[115%] max-w-none -ml-[8%] lg:-ml-[9%] xl:-ml-[10%] -mt-2 lg:-mt-4 xl:-mt-6">
          <img
            src={craneSvgUrl}
            alt={`Industrial Crane Lifting Container with Freight Route from ${distanceInfo.city} to Zira Campus`}
            className="w-full h-auto object-contain select-none transform-gpu"
          />
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT COLUMN: Senior Dispatch Trainer & Campus Direct Line*/}
      {/* ========================================================= */}
      <div className="relative w-[30%] xl:w-[28%] 2xl:w-[27%] -translate-x-5 lg:-translate-x-8 xl:-translate-x-10 flex flex-col justify-end pb-12 lg:pb-16 xl:pb-20 pr-6 lg:pr-10 xl:pr-14 pl-2 z-10">
        {/* Header Typography */}
        <div className="reveal-item delay-1 space-y-1 mb-3.5 lg:mb-4 text-left">
          <h2 className="text-lg sm:text-xl xl:text-2xl font-extrabold tracking-tightest text-white leading-[1.15]">
            Direct Line To Your <br />
            <span className="text-dispatch-yellow">Senior Dispatch Trainer</span>
          </h2>

          <p className="reveal-item delay-2 text-[10px] sm:text-[11px] xl:text-xs text-dispatch-muted leading-relaxed max-w-xs mt-1">
            Direct telephone lines, WhatsApp consultation, and driving directions to the Zira academy campus.
          </p>
        </div>

        {/* Compact Spaced Rows with Outlined Yellow Icons */}
        <div className="reveal-item delay-3 space-y-2.5 lg:space-y-3">
          {/* 1. Campus Location Row */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dispatch-yellow stroke-[2] shrink-0 mt-0.5" />
              <div>
                <a
                  href={distanceInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-[13px] xl:text-sm font-bold text-white hover:text-dispatch-yellow tracking-tight leading-snug transition-colors inline-block"
                >
                  Mallawala Road, Zira Campus
                </a>
                <p className="text-[9.5px] sm:text-[10px] xl:text-[10.5px] text-white/60 leading-tight mt-0.5">
                  District Ferozepur, Punjab 142047
                </p>
                <a
                  href={distanceInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[9.5px] sm:text-[10px] xl:text-[10.5px] font-mono text-dispatch-yellow font-semibold mt-0.5 hover:underline cursor-pointer"
                >
                  ~{distanceInfo.roadDistanceKm} km • {distanceInfo.drivingTime} from {distanceInfo.city}
                </a>
              </div>
            </div>

            <a
              href={distanceInfo.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-white hover:text-dispatch-yellow transition-colors shrink-0"
              aria-label="Get Directions to BBJ Dispatch Academy on Google Maps"
            >
              <Navigation className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Directions</span>
            </a>
          </div>

          <div className="border-t border-white/10" />

          {/* 2. Trainer 1 Row (Harry Dhillon) */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dispatch-yellow stroke-[2] shrink-0 mt-0.5" />
              <div>
                <a
                  href="tel:+917888825122"
                  className="text-xs sm:text-[13px] xl:text-sm font-bold text-white hover:text-dispatch-yellow transition-colors block"
                >
                  Harry Dhillon • +91 78888 25122
                </a>
                <span className="text-[9.5px] sm:text-[10px] xl:text-[10.5px] text-white/60 block mt-0.5">
                  Senior Dispatch Trainer • Admissions &amp; Batches
                </span>
              </div>
            </div>

            <button
              onClick={() => openWhatsApp('talk', 'Senior Trainer Harry Dhillon')}
              className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-white hover:text-white/70 transition-colors shrink-0"
              aria-label="Chat with Harry Dhillon on WhatsApp"
            >
              <WhatsAppIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
              <span>WhatsApp</span>
            </button>
          </div>

          <div className="border-t border-white/10" />

          {/* 3. Trainer 2 Row (Jazz Dhillon) */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dispatch-yellow stroke-[2] shrink-0 mt-0.5" />
              <div>
                <a
                  href="tel:+919814379035"
                  className="text-xs sm:text-[13px] xl:text-sm font-bold text-white hover:text-dispatch-yellow transition-colors block"
                >
                  Jazz Dhillon • +91 98143 79035
                </a>
                <span className="text-[9.5px] sm:text-[10px] xl:text-[10.5px] text-white/60 block mt-0.5">
                  Course Enquiry &amp; ₹49 Demo Class Booking
                </span>
              </div>
            </div>

            <a
              href="tel:+919814379035"
              className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-white hover:text-white/70 transition-colors shrink-0"
              aria-label="Call Jazz Dhillon"
            >
              <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
              <span>Call</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
