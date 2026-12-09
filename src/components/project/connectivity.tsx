import Image from "next/image";
import { Reveal } from "@/components/motion/primitives";
import type {
  ConnectivityCategory,
  ConnectivityItem,
  MediaItem,
} from "@/lib/content";

/**
 * What is near the community, grouped the way people actually ask: schools,
 * hospitals, the station, the office.
 *
 * Distances are printed only where SLN has measured and supplied them. An
 * entry without one still earns its place — knowing a school is nearby is
 * useful — but it is shown without a figure rather than with an invented one.
 */
const ORDER: ConnectivityCategory[] = [
  "transport",
  "highways",
  "business",
  "schools",
  "hospitals",
  "retail",
  "other",
];

const LABEL: Record<ConnectivityCategory, string> = {
  schools: "Schools",
  hospitals: "Hospitals",
  retail: "Shopping & leisure",
  transport: "Transport",
  highways: "Highways",
  business: "IT parks",
  other: "Nearby",
};

export function Connectivity({
  items,
  map,
}: {
  items: ConnectivityItem[];
  /** SLN's illustrated map, held beside the lists and opened full size. */
  map?: MediaItem;
}) {
  if (!items.length) return null;

  const groups = ORDER.map((category) => ({
    category,
    entries: items.filter((item) => item.category === category),
  })).filter((group) => group.entries.length > 0);

  const lists = (
    <Reveal>
      {/* A swipe row on phones, so it is focusable for keyboard scrolling. */}
      <div className="connectivity" role="region" aria-label="Travel times" tabIndex={0}>
      {groups.map((group) => (
        <section key={group.category} data-stagger>
          <h3 className="label">{LABEL[group.category]}</h3>
          <ul>
            {group.entries.map((entry) => (
              <li key={`${group.category}-${entry.name}`}>
                <span className="connectivity-name">{entry.name}</span>
                {(entry.distanceKm !== undefined || entry.travelTime) && (
                  <span className="connectivity-measure">
                    {entry.distanceKm !== undefined && (
                      <span>{entry.distanceKm} km</span>
                    )}
                    {entry.travelTime && <span>{entry.travelTime}</span>}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
    </Reveal>
  );

  if (!map) return lists;

  return (
    <div className="connectivity-layout">
      <a
        className="connectivity-map"
        href={map.src}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open the connectivity map full size"
      >
        <Image
          src={map.src}
          alt={map.alt}
          width={map.width}
          height={map.height}
          sizes="(max-width: 1100px) 100vw, 54vw"
          loading="lazy"
        />
        <span className="plans-zoom label">Open map</span>
      </a>
      {lists}
    </div>
  );
}
