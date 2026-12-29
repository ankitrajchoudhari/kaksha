// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Carousel } from "@/components/ui/carousel";
import { CAROUSEL_INTERVAL_MS } from "@/config/promotions";
import { useAutoAdvance } from "@/lib/use-carousel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useAutoAdvance", () => {
  let carousel: ReturnType<typeof useAutoAdvance>;
  const Probe = ({ count }: { count: number }) => {
    carousel = useAutoAdvance(count, true);
    return null;
  };

  it("wraps round at both ends", () => {
    act(() => root.render(createElement(Probe, { count: 3 })));
    expect(carousel.index).toBe(0);
    act(() => carousel.go(-1));
    expect(carousel.index).toBe(2);
    act(() => carousel.go(3));
    expect(carousel.index).toBe(0);
  });

  it("doesn't point past the end when slides are taken away", () => {
    act(() => root.render(createElement(Probe, { count: 3 })));
    act(() => carousel.go(2));
    act(() => root.render(createElement(Probe, { count: 2 })));
    expect(carousel.index).toBeLessThan(2);
  });
});

describe("Carousel", () => {
  const draw = (count: number) =>
    act(() => root.render(createElement(Carousel, { label: "Featured", slides: Array.from({ length: count }, (_, at) => ({ id: `s${at}`, content: `Slide ${at + 1}` })) })));
  const button = (label: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  const shown = () => [...host.querySelectorAll('[aria-roledescription="slide"]')].filter((slide) => !slide.hasAttribute("inert")).map((slide) => slide.textContent);
  const press = (key: string) => act(() => void button("Next slide")!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })));
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  it("moves with the arrow keys and wraps round", () => {
    draw(3);
    expect(shown()).toEqual(["Slide 1"]);
    press("ArrowRight");
    expect(shown()).toEqual(["Slide 2"]);
    press("ArrowLeft");
    press("ArrowLeft");
    expect(shown()).toEqual(["Slide 3"]);
    press("a");
    expect(shown()).toEqual(["Slide 3"]);
  });

  it("moves with the arrows and dots, and marks the current dot", () => {
    draw(3);
    act(() => button("Previous slide")!.click());
    expect(shown()).toEqual(["Slide 3"]);
    act(() => button("Go to slide 2")!.click());
    expect(shown()).toEqual(["Slide 2"]);
    expect(button("Go to slide 2")!.getAttribute("aria-current")).toBe("true");
    expect(button("Go to slide 1")!.hasAttribute("aria-current")).toBe(false);
  });

  it("still moves by itself when the system asks for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
    draw(2);
    wait(CAROUSEL_INTERVAL_MS);
    expect(shown()).toEqual(["Slide 2"]);
    wait(CAROUSEL_INTERVAL_MS);
    expect(shown()).toEqual(["Slide 1"]);
  });

  it("moves by itself in a loop, and waits only while the mouse is over it", () => {
    draw(3);
    const stage = button("Next slide")!.parentElement!;
    // React listens for "over" and "out" and works out "enter" and "leave" from them.
    const mouse = (type: string) => act(() => void stage.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", bubbles: true })));
    wait(CAROUSEL_INTERVAL_MS);
    expect(shown()).toEqual(["Slide 2"]);
    wait(CAROUSEL_INTERVAL_MS);
    wait(CAROUSEL_INTERVAL_MS);
    expect(shown()).toEqual(["Slide 1"]);
    mouse("pointerover");
    wait(CAROUSEL_INTERVAL_MS * 2);
    expect(shown()).toEqual(["Slide 1"]);
    mouse("pointerout");
    wait(CAROUSEL_INTERVAL_MS);
    expect(shown()).toEqual(["Slide 2"]);
    expect(button("Pause")).toBeNull();
  });

  it("has no controls with one slide", () => {
    draw(1);
    expect(shown()).toEqual(["Slide 1"]);
    expect(host.querySelectorAll("button")).toHaveLength(0);
  });
});
