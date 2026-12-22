import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageScroller } from '@utils/page-scroller';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('PageScroller', () => {
  let layout: HTMLElement;

  /** O jsdom não tem layout: a rolagem vira só a gravação da posição. */
  const mockScrollTo = (element: Element) => {
    element.scrollTo = vi.fn(({ left, top }: ScrollToOptions) => {
      element.scrollLeft = left ?? 0;
      element.scrollTop = top ?? 0;
    }) as Element['scrollTo'];
  };

  beforeEach(() => {
    layout = document.createElement('layout');
    document.body.append(layout);
    mockScrollTo(layout);
    mockScrollTo(document.documentElement);
    TestBed.configureTestingModule({ providers: [PageScroller] });
  });

  afterEach(() => {
    layout.remove();
    document.documentElement.scrollTop = 0;
  });

  it('lê a posição do layout quando é ele que rola', () => {
    layout.scrollTop = 300;

    expect(TestBed.inject(PageScroller).getScrollPosition()).toEqual([0, 300]);
  });

  it('lê a posição do documento quando é ele que rola', () => {
    document.documentElement.scrollTop = 200;

    expect(TestBed.inject(PageScroller).getScrollPosition()).toEqual([0, 200]);
  });

  it('rola com a animação pedida', () => {
    TestBed.inject(PageScroller).scrollToPosition([0, 120], { behavior: 'smooth' });

    expect(layout.scrollTo).toHaveBeenCalledWith({ left: 0, top: 120, behavior: 'smooth' });
    expect(layout.scrollTop).toBe(120);
  });

  it('não toca no documento no servidor', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const scroller = TestBed.inject(PageScroller);
    scroller.scrollToPosition([0, 120]);

    expect(layout.scrollTo).not.toHaveBeenCalled();
    expect(scroller.getScrollPosition()).toEqual([0, 0]);
  });
});
