import Image, { type StaticImageData } from 'next/image';
import { cn } from '@/lib/utils';
import emblem from '@/public/assets/vjit/emblem.png';
import lockup from '@/public/assets/vjit/lockup.png';
import seal from '@/public/assets/vjit/seal.png';
import crest from '@/public/assets/vjit/crest.png';
import stripes from '@/public/assets/vjit/stripes.png';
import dots from '@/public/assets/vjit/dots.png';
import corner from '@/public/assets/vjit/corner.png';
import skyline from '@/public/assets/vjit/skyline.png';
import bldgCampus from '@/public/assets/vjit/bldg-campus.png';
import bldgHall from '@/public/assets/vjit/bldg-hall.png';
import bldgGate from '@/public/assets/vjit/bldg-gate.png';
import bldgTower from '@/public/assets/vjit/bldg-tower.png';
import iconCap from '@/public/assets/vjit/icon-cap.png';
import iconBook from '@/public/assets/vjit/icon-book.png';
import iconBooks from '@/public/assets/vjit/icon-books.png';
import iconMicroscope from '@/public/assets/vjit/icon-microscope.png';
import iconLaptop from '@/public/assets/vjit/icon-laptop.png';
import iconGear from '@/public/assets/vjit/icon-gear.png';
import iconBulb from '@/public/assets/vjit/icon-bulb.png';
import iconPeople from '@/public/assets/vjit/icon-people.png';
import iconCalendar from '@/public/assets/vjit/icon-calendar.png';
import iconTrophy from '@/public/assets/vjit/icon-trophy.png';
import iconAward from '@/public/assets/vjit/icon-award.png';
import iconCampus from '@/public/assets/vjit/icon-campus.png';

/**
 * Artwork cut from the VJIT brand asset sheet (public/assets/vjit/*.png, transparent PNGs).
 * Decorative pieces render with an empty alt; meaningful ones carry a description.
 */

type Props = { className?: string; alt?: string; priority?: boolean };

function Art({ src, className, alt = '', priority }: Props & { src: StaticImageData }) {
  return <Image src={src} alt={alt} priority={priority} className={cn('h-auto w-full select-none', className)} draggable={false} />;
}

/* Brand marks */
export const BrandEmblem = (p: Props) => <Art src={emblem} alt="VJIT emblem" {...p} />;
export const BrandLockup = (p: Props) => <Art src={lockup} alt="Vidya Jyothi Institute of Technology, Autonomous" {...p} />;
export const BrandSeal = (p: Props) => <Art src={seal} alt="Seal of Vidya Jyothi Institute of Technology" {...p} />;
export const BrandCrest = (p: Props) => <Art src={crest} alt="VJIT crest with laurels" {...p} />;

/* Campus buildings */
export const CampusBuilding = (p: Props) => <Art src={bldgCampus} alt="The VJIT main academic building" {...p} />;
export const HallBuilding = (p: Props) => <Art src={bldgHall} alt="The VJIT auditorium and facilities hall" {...p} />;
export const GateBuilding = (p: Props) => <Art src={bldgGate} alt="The VJIT main gate" {...p} />;
export const TowerBuilding = (p: Props) => <Art src={bldgTower} alt="The VJIT clock tower building" {...p} />;
export const CampusSkyline = (p: Props) => <Art src={skyline} {...p} />;

/* Decorative accents */
export const BrandStripes = (p: Props) => <Art src={stripes} {...p} />;
export const BrandDots = (p: Props) => <Art src={dots} {...p} />;
export const BrandCorner = (p: Props) => <Art src={corner} {...p} />;

/* Illustrated icons */
export const BRAND_ICONS = {
  cap: iconCap,
  book: iconBook,
  books: iconBooks,
  microscope: iconMicroscope,
  laptop: iconLaptop,
  gear: iconGear,
  bulb: iconBulb,
  people: iconPeople,
  calendar: iconCalendar,
  trophy: iconTrophy,
  award: iconAward,
  campus: iconCampus,
} as const;

export type BrandIconName = keyof typeof BRAND_ICONS;

export function BrandIcon({ name, className }: { name: BrandIconName; className?: string }) {
  return <Image src={BRAND_ICONS[name]} alt="" className={cn('h-10 w-auto select-none object-contain', className)} draggable={false} />;
}
