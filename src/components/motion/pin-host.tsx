import type { ReactNode } from "react";

/**
 * A wrapper whose entire job is to be the node React removes.
 *
 * ── The bug this exists to prevent ──────────────────────────────────────────
 *
 * ScrollTrigger's `pin` does not just position an element: it **wraps it in a
 * `div.pin-spacer` and moves it inside**. That is a structural edit to DOM that
 * React believes it owns.
 *
 * When a pinned `<section>` is a component's outermost element, it is also the
 * topmost host node of that component's subtree — and on unmount React removes
 * exactly those, by calling `parent.removeChild(section)`. After ScrollTrigger
 * has re-parented it, the section's parent is the pin-spacer, not `<main>`, so
 * that call throws:
 *
 *     NotFoundError: Failed to execute 'removeChild' on 'Node':
 *     The node to be removed is not a child of this node.
 *
 * Every client-side navigation away from the page then dies on it. Effect
 * cleanup does not save you: React removes the topmost host nodes of a deleted
 * subtree as part of the same commit, so the unwrap can arrive too late.
 *
 * ── The fix ────────────────────────────────────────────────────────────────
 *
 * Put a plain element between `<main>` and anything that gets pinned. React
 * then only ever removes *this* div, which ScrollTrigger never touches, and the
 * pin-spacer lives harmlessly inside it. It is layout-neutral: a block box in a
 * block container, with the pinned section keeping its own height.
 *
 * ── The rule ───────────────────────────────────────────────────────────────
 *
 * Anything passed to ScrollTrigger's `pin` must sit inside one of these, never
 * be a component's outermost node. `tests/site.spec.ts` asserts that no
 * `.pin-spacer` is ever a direct child of `<main>`, which is the same rule
 * stated in a way that fails a build.
 */
export function PinHost({ children }: { children: ReactNode }) {
  return <div className="pin-host">{children}</div>;
}
