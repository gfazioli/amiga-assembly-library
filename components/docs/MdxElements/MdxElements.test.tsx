import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { mdxElements } from './MdxElements';

// The code blocks load Shiki, an ES module Jest does not run; headings never use them.
jest.mock('../CodeBlock/CodeBlock', () => ({ CodeBlock: () => null }));

// MDX hands a heading its content as elements of the same components: `### [Exec](/docs/exec)`
// becomes an `h3` whose child is an `a`.
const H3 = mdxElements.h3 as React.ComponentType<React.ComponentPropsWithoutRef<'h3'>>;
const A = mdxElements.a as React.ComponentType<React.ComponentPropsWithoutRef<'a'>>;
const Strong = mdxElements.strong as
  | React.ComponentType<React.ComponentPropsWithoutRef<'strong'>>
  | undefined;

function html(node: React.ReactNode) {
  return renderToString(<MantineProvider>{node}</MantineProvider>);
}

const nestedAnchors = /<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a\b/;

describe('MDX headings', () => {
  it('link to themselves', () => {
    const out = html(<H3 id="registers">Registers</H3>);
    expect(out).toMatch(
      /<h3[^>]*id="registers"[^>]*><a[^>]*href="#registers"[^>]*>Registers<\/a><\/h3>/
    );
  });

  it('keep the link they hold, with no self-link around it', () => {
    const out = html(
      <H3 id="exec">
        <A href="/docs/exec">Exec</A>
      </H3>
    );
    expect(out).toContain('id="exec"');
    expect(out).toContain('href="/docs/exec"');
    expect(out).not.toContain('href="#exec"');
    expect(out).not.toMatch(nestedAnchors);
  });

  it('find a link nested in other inline elements', () => {
    const Bold = Strong ?? 'strong';
    const out = html(
      <H3 id="dos">
        The{' '}
        <Bold>
          <A href="https://example.com/dos">DOS</A>
        </Bold>{' '}
        library
      </H3>
    );
    expect(out).not.toContain('href="#dos"');
    expect(out).not.toMatch(nestedAnchors);
  });
});
