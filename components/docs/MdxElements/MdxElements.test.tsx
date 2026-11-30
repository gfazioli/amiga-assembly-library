import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { mdxElements } from './MdxElements';

// The code blocks load Shiki, an ES module Jest does not run; headings never use them.
jest.mock('../CodeBlock/CodeBlock', () => ({ CodeBlock: () => null }));

// MDX hands a heading its content as elements of the same components: `### [Exec](/docs/exec)`
// becomes an `h3` whose child is an `a`.
const H3 = mdxElements.h3 as React.ComponentType<React.ComponentPropsWithoutRef<'h3'>>;
const A = mdxElements.a as React.ComponentType<React.ComponentPropsWithoutRef<'a'>>;

function html(node: React.ReactNode) {
  return renderToString(<MantineProvider>{node}</MantineProvider>);
}

const anchors = (out: string) => out.match(/<a\b/g)?.length ?? 0;

describe('MDX headings', () => {
  it('link to themselves', () => {
    const out = html(<H3 id="registers">Registers</H3>);
    expect(out).toContain('href="#registers"');
    expect(anchors(out)).toBe(1);
  });

  it('keep the link they hold, with no self-link around it', () => {
    const out = html(
      <H3 id="exec">
        <A href="/docs/exec">Exec</A>
      </H3>
    );
    expect(out).toContain('id="exec"');
    expect(out).toContain('href="/docs/exec"');
    expect(anchors(out)).toBe(1);
  });

  it('find a link nested in other inline elements', () => {
    const out = html(
      <H3 id="dos">
        The{' '}
        <strong>
          <A href="https://example.com/dos">DOS</A>
        </strong>{' '}
        library
      </H3>
    );
    expect(out).toContain('href="https://example.com/dos"');
    expect(anchors(out)).toBe(1);
  });
});
