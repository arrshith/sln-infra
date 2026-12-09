"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Arrow } from "@/components/ui";
import { Magnetic } from "@/components/motion/primitives";
import {
  DUR,
  EASE,
  MQ,
  STAGGER,
  prefersReducedMotion,
  registerGsap,
} from "@/lib/motion";
import { PinHost } from "@/components/motion/pin-host";

/** How long each project holds the hero before the next one slides in. */
const SLIDE_MS = 7000;
/** Matches the wipe in globals.css; after it the outgoing slide is put away. */
const WIPE_MS = 1700;

type Slide = {
  slug: string;
  name: string;
  city: string;
  alt: string;
  /** Wide render, for desktop and any landscape screen. */
  src: string;
  /** Portrait (1:2) plate for phones and portrait tablets: the villa set
   * high, roof under the header, so the copy sits over its garden and street
   * as on desktop. */
  mobileSrc: string;
  /** object-position of the wide render on desktop / on tablets. */
  pos: string;
  posTablet: string;
  /** Bright daylight renders need more grade behind the white headline. */
  bright?: boolean;
  /** `sizes` for the wide render. `cover` fills the frame's height (102%,
   * see .hero-media's -1% overscan), so on any screen narrower than the
   * render the painted width is height × aspect, not 100vw. Saying 100vw made
   * the browser pick a candidate too short and stretch it — the blur. */
  sizes: string;
};

const slides: Slide[] = [
  {
    slug: "nidhi-palms",
    name: "SLN Nidhi Palms",
    city: "Bengaluru",
    alt: "Architectural visualisation of SLN Nidhi Palms at dusk — a contemporary villa with warm lit interiors, framed by jacaranda and bamboo",
    src: "/images/nidhi-palms.webp",
    mobileSrc: "/images/nidhi-palms-portrait.webp",
    pos: "50% 62%",
    posTablet: "54% 40%",
    sizes: "max(102vw, 149vh)", // 2400×1644
  },
  {
    slug: "nidhi-aura",
    name: "SLN Nidhi Aura",
    city: "Bengaluru",
    alt: "Architectural visualisation of an SLN Nidhi Aura villa at golden hour — a slate-clad facade with glass balconies, timber soffits and warm wall lights",
    // The render is nearly square, so on wide screens it is set into a
    // widened plate: the villa on the right at full height, its own sky,
    // tree line and street carried out to the left behind the headline.
    src: "/images/nidhi-aura-hero.webp",
    mobileSrc: "/images/nidhi-aura-portrait.webp",
    pos: "100% 30%",
    posTablet: "88% 30%",
    bright: true,
    sizes: "max(102vw, 221vh)", // 2600×1200
  },
];

/**
 * The hero is staged as an architect's elevation: the drawing sheet opens from a
 * horizontal band, the building is revealed inside it, and the annotation rail
 * draws itself down the left margin. Dusk was chosen because it is the one light
 * every SLN render shares — warm rooms against a cooling sky.
 *
 * On the way out the composition behaves like a gate: the two headline lines
 * separate vertically and the next section arrives through the gap, so the first
 * transition on the site is a move rather than a fade.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  /* ---- project carousel ------------------------------------------------- */
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const running = !userPaused && !hoverPaused && !offscreen && !tabHidden;
  // Time already spent on a slide, so a pause resumes rather than restarts.
  const spent = useRef({ index: 0, ms: 0 });

  const goTo = (next: number) => {
    if (next === active) return;
    setPrevious(active);
    setActive(next);
  };

  useEffect(() => {
    if (!running) return;
    const startedAt = performance.now();
    const already = spent.current.index === active ? spent.current.ms : 0;
    const timer = window.setTimeout(() => {
      setPrevious(active);
      setActive((active + 1) % slides.length);
    }, Math.max(0, SLIDE_MS - already));
    return () => {
      window.clearTimeout(timer);
      spent.current = { index: active, ms: already + performance.now() - startedAt };
    };
  }, [active, running]);

  // Once the wipe has covered it, the outgoing slide is hidden and reset, so
  // it can wipe in again from the edge next time round.
  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), WIPE_MS);
    return () => window.clearTimeout(timer);
  }, [previous]);

  // Hold the rotation while nobody can see it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), {
      threshold: 0.15,
    });
    io.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // A layout effect, not a passive one. The desktop exit pins this section,
  // and pinning wraps it in GSAP's pin-spacer. On navigation React removes the
  // section during commit, before passive cleanups run, so with useEffect the
  // spacer was still in place and React's removeChild threw ("the node to be
  // removed is not a child of this node"). Layout cleanups run first, so the
  // pin is reverted and the section is back where React left it.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = registerGsap();

    const q = gsap.utils.selector(el);
    const frame = q(".hero-frame");
    const media = q(".hero-media");
    const rail = q(".hero-rail-line");
    const lineOne = q(".hero-line-1");
    const lineTwo = q(".hero-line-2");

    // Skip the entrance only when playing it would actually be wrong — the
    // visitor has already scrolled past the hero and animating it in would
    // yank a composition they have left.
    //
    // This used to be a time threshold ("hydrated later than 2.5s"), which was
    // a mistake: on any real cold load — big bundle, cold cache, mid-range
    // machine — hydration runs past it and the hero's whole entrance was
    // silently dropped. It looked like the animation simply did not work,
    // while a warm dev machine sailed under the limit and looked fine.
    const alreadyScrolledPast = window.scrollY > 40;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || alreadyScrolledPast) {
        gsap.set([frame, media, rail], { clearProps: "all", opacity: 1 });
        el.dataset.ready = "true";
        return;
      }

      /* ---- entrance ------------------------------------------------------ */
      const intro = gsap.timeline({
        defaults: { ease: EASE.out },
        onStart: () => {
          el.dataset.ready = "true";
        },
      });

      intro
        .fromTo(
          frame,
          { clipPath: "inset(42% 0% 42% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.5,
            ease: EASE.inOut,
          },
          0.1,
        )
        .fromTo(
          media,
          { scale: 1.24, yPercent: 3 },
          { scale: 1, yPercent: 0, duration: 2.1, ease: EASE.inOut },
          0.1,
        )
        .fromTo(
          rail,
          { scaleY: 0 },
          { scaleY: 1, duration: 1.1, ease: EASE.inOut },
          0.75,
        )
        .fromTo(
          q(".hero-eyebrow"),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: DUR.base },
          0.7,
        )
        .fromTo(
          q(".hero-headline .hero-line span"),
          { yPercent: 112 },
          { yPercent: 0, duration: 1.35, stagger: STAGGER.line },
          0.8,
        )
        .fromTo(
          q(".hero-sub"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: DUR.slow },
          1.25,
        )
        .fromTo(
          q(".hero-actions"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: DUR.slow },
          1.4,
        )
        .fromTo(
          q(".hero-foot > *"),
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: DUR.slow, stagger: 0.1 },
          1.5,
        );

      /* ---- pointer depth -------------------------------------------------- */
      const mm = gsap.matchMedia();

      mm.add(`(hover: hover) and (pointer: fine) and ${MQ.motionOk}`, () => {
        const mediaX = gsap.quickTo(media, "xPercent", {
          duration: 1.2,
          ease: EASE.lerp,
        });
        const mediaY = gsap.quickTo(media, "yPercent", {
          duration: 1.2,
          ease: EASE.lerp,
        });
        const copyX = gsap.quickTo(q(".hero-copy"), "x", {
          duration: 1.4,
          ease: EASE.lerp,
        });

        const onMove = (event: PointerEvent) => {
          const x = event.clientX / window.innerWidth - 0.5;
          const y = event.clientY / window.innerHeight - 0.5;
          // Building and type drift against each other: parallax, not tilt.
          mediaX(x * -1.6);
          mediaY(y * -1.2);
          copyX(x * 14);
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });

      /* ---- exit ----------------------------------------------------------- */
      mm.add(
        {
          full: `${MQ.desktop} and ${MQ.motionOk}`,
          compact: `(max-width: 1023px) and ${MQ.motionOk}`,
        },
        (context) => {
          const full = context.conditions?.full;

          // Pinned without spacing: the hero is held while the next sheet
          // travels up over it. That overlap is the transition — the page never
          // cuts between two sections, one passes in front of the other.
          const exit = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
              pin: full,
              pinSpacing: false,
              anticipatePin: 1,
            },
          });

          // Every target here is a *container* of something the intro animates,
          // never the same element. A scrubbed tween renders its start values
          // the moment it is built, so sharing a target with the entrance
          // timeline would freeze the entrance at frame one.
          exit
            .to(media, { scale: 1.18, ease: "none" }, 0)
            .to(q(".hero-veil"), { opacity: 0.92, ease: "none" }, 0)
            // Supporting copy and annotation clear out first, quickly, so the
            // frame is left holding nothing but the headline.
            .to(
              [
                q(".hero-copy-top"),
                q(".hero-copy-bottom"),
                q(".hero-foot"),
                q(".hero-rail"),
              ],
              { opacity: 0, y: -24, ease: "none", duration: 0.3 },
              0,
            )
            // Then the two lines part like a gate, and the next section
            // arrives through the gap.
            .to(lineOne, { yPercent: -62, ease: "none" }, 0)
            .to(lineTwo, { yPercent: 62, ease: "none" }, 0)
            .to(
              q(".hero-headline"),
              { opacity: 0, ease: "none", duration: 0.42 },
              0.5,
            );

          return () => {
            exit.scrollTrigger?.kill();
            exit.kill();
          };
        },
      );

      return () => mm.revert();
    }, el);

    // Pinning changes document height; let ScrollTrigger settle after images.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return (
    // PinHost, not decoration: this hero is pinned, and a pinned element that
    // is also a component's outermost node breaks the next client-side
    // navigation. See components/motion/pin-host.tsx.
    <PinHost>
      <section className="hero" ref={root} aria-labelledby="hero-title">
        <div className="hero-frame">
          <div className="hero-media">
            {slides.map((slide, i) => {
              const mobile = getImageProps({
                src: slide.mobileSrc,
                alt: "",
                width: 1080,
                height: 2160,
                sizes: "100vw",
                // Next's dev LCP check keys images by src, and this call
                // registers one too: left lazy, it would flag the same file
                // the <Image> below already loads eagerly.
                loading: "eager",
              }).props;
              const state =
                i === active ? "is-active" : i === previous ? "is-previous" : "";
              return (
                <div
                  key={slide.slug}
                  className={`hero-slide ${state}`}
                  aria-hidden={i !== active}
                  style={
                    {
                      "--slide-pos": slide.pos,
                      "--slide-pos-tablet": slide.posTablet,
                    } as CSSProperties
                  }
                >
                  <picture>
                    <source
                      media="(max-width: 1023px) and (orientation: portrait)"
                      srcSet={mobile.srcSet}
                      sizes="100vw"
                    />
                    {/* No `preload` here: a preload link cannot carry the
                        <source> media condition, so it would fetch the wide
                        plate on phones that only ever paint the portrait one.
                        Every slide becomes the LCP candidate in turn, so all
                        are eager; only the first is high priority. */}
                    <Image
                      src={slide.src}
                      alt={slide.alt}
                      fill
                      sizes={slide.sizes}
                      quality={90}
                      loading="eager"
                      fetchPriority={i === 0 ? "high" : "low"}
                    />
                  </picture>
                  {slide.bright ? <div className="hero-slide-grade" /> : null}
                </div>
              );
            })}
          </div>
          <div className="hero-shade" />
          <div className="hero-veil" />
        </div>

        {/* Drawing-sheet annotation: the vertical rail that runs the left margin
            of every full-bleed frame on the site. */}
        <div className="hero-rail" aria-hidden="true">
          <span className="hero-rail-line" />
          <span className="rail-text">SLN INFRA — VILLA COMMUNITIES</span>
        </div>

        <div className="hero-copy">
          <div className="hero-copy-top">
            <p className="hero-eyebrow label">
              <span className="label-tick" />
              Est. 2018 <span className="label-sep">/</span> Bengaluru &amp;
              Hyderabad
            </p>
          </div>
          <h1 id="hero-title" className="hero-headline">
            <span className="hero-line hero-line-1">
              <span>Ultra-luxury</span>
            </span>
            <span className="hero-line hero-line-2">
              <span>
                <em>villas.</em>
              </span>
            </span>
          </h1>
          <div className="hero-copy-bottom">
            <p className="hero-sub">
              Modern villas designed for comfortable living.
              <br />
              Enjoy peaceful surroundings and spacious homes.
              <br />A perfect place for you and your family.
            </p>
            <div className="hero-actions">
              <Magnetic>
                <Link className="button button-amber" href="/projects">
                  <span>Explore our projects</span>
                  <Arrow diagonal />
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>

        <div className="hero-foot">
          <a href="#manifesto" className="hero-scroll">
            <span className="scroll-rule" />
            <span>Discover the SLN way</span>
          </a>
          <div
            className="hero-showcase"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHoverPaused(true);
            }}
            onPointerLeave={() => setHoverPaused(false)}
          >
            <div className="hero-pager" role="group" aria-label="Ongoing projects">
              {slides.map((slide, i) => (
                <button
                  key={slide.slug}
                  type="button"
                  className="hero-pager-item"
                  aria-label={`Show ${slide.name}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => goTo(i)}
                >
                  <span className="hero-pager-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="hero-pager-track">
                    {i === active ? (
                      <span
                        key={active}
                        className="hero-pager-fill"
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationPlayState: running ? "running" : "paused",
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="hero-pager-toggle"
                aria-label={userPaused ? "Play project slideshow" : "Pause project slideshow"}
                aria-pressed={userPaused}
                onClick={() => setUserPaused((p) => !p)}
              >
                {userPaused ? (
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </div>

            <Link
              href={`/projects/${slides[active].slug}`}
              className="hero-focus"
              aria-live={running ? "off" : "polite"}
            >
              <span key={active} className="hero-focus-text">
                <span className="hero-focus-meta label">
                  In focus <span className="label-sep">/</span> {slides[active].city}
                </span>
                <span className="hero-focus-name">{slides[active].name}</span>
              </span>
              <span className="hero-focus-arrow">
                <Arrow diagonal />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </PinHost>
  );
}
