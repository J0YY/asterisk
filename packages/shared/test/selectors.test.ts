import { describe, it, expect, beforeEach } from 'vitest';
import { toSelectors, resolveOnPage } from '../src/selectors/manager';

describe('selector manager', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <article id="a1">
        <p class="x">Hello <strong>world</strong> and everyone.</p>
        <p class="y">Another line follows here.</p>
      </article>
    `;
  });

  it('captures and resolves selection', () => {
    const p = document.querySelector('p.x')!;
    const textNode = p.firstChild as Text; // "Hello "
    const range = document.createRange();
    range.setStart(textNode, 0);
    range.setEnd(textNode, 5); // "Hello"

    const bundle = toSelectors(range);
    expect(bundle.quote.exact).toBe('Hello');

    const resolved = resolveOnPage(bundle);
    expect(resolved).not.toBeNull();
    const r = resolved!.node as Range;
    expect(r.toString()).toBe('Hello');
  });
});


