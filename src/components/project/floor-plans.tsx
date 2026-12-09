"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Arrow } from "@/components/ui";
import { track } from "@/lib/analytics";
import type { Configuration } from "@/lib/content";

/**
 * Floor plans, which are drawings and therefore useless when shrunk. The sheet
 * is shown as large as the column allows, and opens into a full-screen viewer
 * that shows the file at its own size inside a scrollable frame — so a phone
 * can pinch and pan around a plan rather than squint at the whole sheet.
 *
 * Configurations come from the data. A project that has published one plan
 * shows one; a project that has published none does not reach this component.
 */
export function FloorPlans({
  configurations,
  projectName,
  projectSlug,
}: {
  configurations: Configuration[];
  projectName: string;
  projectSlug: string;
}) {
  const withPlans = configurations.filter((config) => config.floorPlan);
  const [activeId, setActiveId] = useState(withPlans[0]?.id);
  const dialog = useRef<HTMLDialogElement>(null);
  const plate = useRef<HTMLElement>(null);
  const [actualSize, setActualSize] = useState(false);

  const active =
    withPlans.find((config) => config.id === activeId) ?? withPlans[0];
  if (!active?.floorPlan) return null;
  const plan = active.floorPlan;
  // Several plans can share a label ("4 BHK"); facing and plot tell them apart.
  const name = [active.label, active.facing, active.plotSize]
    .filter(Boolean)
    .join(", ");

  function close() {
    dialog.current?.close();
    document.body.style.overflow = "";
    setActualSize(false);
  }

  return (
    <div className="plans">
      {/* The configurations table is also the switch: a buyer compares the
          figures and opens a plan in the same place. Areas keep the term the
          catalogue uses, built-up or super built-up, and never mix the two. */}
      {withPlans.length > 1 && (
        <div
          className="plans-schedule"
          role="group"
          aria-label={`${projectName} configurations`}
        >
          <div className="plans-row plans-row-head label muted" aria-hidden="true">
            <span>Home</span>
            <span>Facing</span>
            <span>Plot</span>
            <span>Plot area</span>
            <span>{areaTerm(withPlans)}</span>
          </div>
          {withPlans.map((config) => (
            <button
              key={config.id}
              className="plans-row"
              onClick={() => {
                setActiveId(config.id);
                // Below the table on a phone, the plan is a long way down:
                // bring it to the reader rather than leave them guessing.
                if (window.matchMedia("(max-width: 1100px)").matches)
                  plate.current?.scrollIntoView({
                    block: "start",
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "auto"
                      : "smooth",
                  });
              }}
              aria-pressed={config.id === active.id}
              aria-label={`${config.label}, ${[config.facing, config.plotSize, config.plotArea].filter(Boolean).join(", ")}`}
            >
              <span className="plans-row-name">{config.label}</span>
              <span data-label="Facing">{config.facing}</span>
              <span data-label="Plot">{config.plotSize}</span>
              <span data-label="Plot area">{config.plotArea}</span>
              <span data-label={areaTerm(withPlans)}>
                {config.builtUpArea ?? config.superBuiltUpArea}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="plans-body">
        <figure className="plans-plate" ref={plate}>
          <button
            className="plans-open"
            aria-label={`View ${name} floor plan full screen`}
            onClick={() => {
              dialog.current?.showModal();
              document.body.style.overflow = "hidden";
            }}
          >
            <Image
              src={plan.src}
              alt={plan.alt}
              width={plan.width}
              height={plan.height}
              sizes="(max-width: 899px) 100vw, 50vw"
              loading="lazy"
            />
            <span className="plans-zoom label">Zoom</span>
          </button>
        </figure>

        <div className="plans-meta">
          <p className="label muted">{active.label}</p>
          <dl>
            {active.facing && (
              <div>
                <dt className="label muted">Facing</dt>
                <dd>
                  {active.facing}
                  {active.plotSize && `, ${active.plotSize}`}
                </dd>
              </div>
            )}
            {active.superBuiltUpArea && (
              <div>
                <dt className="label muted">Super built-up area</dt>
                <dd>{active.superBuiltUpArea}</dd>
              </div>
            )}
            {active.builtUpArea && (
              <div>
                <dt className="label muted">Built-up area</dt>
                <dd>{active.builtUpArea}</dd>
              </div>
            )}
            {active.plotArea && (
              <div>
                <dt className="label muted">Plot area</dt>
                <dd>{active.plotArea}</dd>
              </div>
            )}
            {active.plots && (
              <div>
                <dt className="label muted">Plot numbers</dt>
                <dd>{active.plots}</dd>
              </div>
            )}
            {active.priceFrom && (
              <div>
                <dt className="label muted">From</dt>
                <dd>{active.priceFrom.display}</dd>
              </div>
            )}
          </dl>

          <a
            className="text-link"
            href={plan.src}
            download
            onClick={() =>
              track({
                event: "floorplan_download",
                project: projectSlug,
                configuration: name,
              })
            }
          >
            Download plan <Arrow diagonal />
          </a>

          {active.brochure && (
            <a
              className="text-link"
              href={active.brochure.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                track({
                  event: "brochure_download",
                  project: projectSlug,
                  document: active.brochure!.label,
                })
              }
            >
              {active.brochure.label} <Arrow diagonal />
            </a>
          )}
        </div>
      </div>

      <dialog
        ref={dialog}
        className="plan-viewer"
        aria-label={`${projectName} ${name} floor plan`}
        onClose={close}
        onCancel={close}
      >
        <div className="lightbox-top">
          <span>
            {projectName} · {name}
          </span>
          <div className="plan-viewer-tools">
            <button
              onClick={() => setActualSize((v) => !v)}
              aria-pressed={actualSize}
            >
              {actualSize ? "Fit to screen" : "Actual size"}
            </button>
            <button
              onClick={close}
              className="menu-close"
              aria-label="Close floor plan"
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div className="plan-viewer-frame" data-actual={actualSize}>
          <Image
            src={plan.src}
            alt={plan.alt}
            width={plan.width}
            height={plan.height}
            sizes="100vw"
          />
        </div>
      </dialog>
    </div>
  );
}

/** The column heading for areas, in the catalogue's own term. */
function areaTerm(configurations: Configuration[]) {
  return configurations.some((config) => config.superBuiltUpArea)
    ? "Super built-up"
    : "Built-up";
}
