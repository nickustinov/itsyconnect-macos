import { describe, it, expect } from "vitest";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { GuidanceField } from "@/components/guidance-field";
import { DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const LONG_GUIDANCE =
  'never "us", always "me" (in correct form). informal, friendly.. Stop using "kind words", and "really appreciate" in every single reply – keep it short and natural.';

function findByDataSlot(node: ReactNode, slot: string): ReactElement<{ className?: string; children?: ReactNode }> | null {
  if (!isValidElement(node)) return null;
  const el = node as ReactElement<{ "data-slot"?: string; className?: string; children?: ReactNode }>;
  if (el.props["data-slot"] === slot) return el;
  const children = el.props.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      const found = findByDataSlot(child, slot);
      if (found) return found;
    }
  } else if (children) {
    return findByDataSlot(children, slot);
  }
  return null;
}

describe("GuidanceField and Dialog overflow constraints", () => {
  it("prevents long collapsed guidance from expanding flex/grid parents", () => {
    const markup = renderToStaticMarkup(
      <LocaleProvider initialLocale="en">
        <GuidanceField value={LONG_GUIDANCE} onChange={() => {}} />
      </LocaleProvider>,
    );

    expect(markup).toMatch(/<div[^>]*class="[^"]*\bmin-w-0\b[^"]*"/);
    expect(markup).toMatch(/<button[^>]*class="[^"]*\bmin-w-0\b[^"]*"/);
    expect(markup).toMatch(/<span[^>]*class="[^"]*\bshrink-0\b[^"]*"[^>]*>AI guidance<\/span>/);
    expect(markup).toMatch(/<span[^>]*class="[^"]*\bmin-w-0\b[^"]*\bflex-1\b[^"]*\btruncate\b[^"]*"/);
  });

  it("constrains DialogContent to a single minmax(0, 1fr) grid column", () => {
    const tree = DialogContent({ children: null });
    const content = findByDataSlot(tree, "dialog-content");
    expect(content).not.toBeNull();
    expect(content?.props.className).toMatch(/\bgrid-cols-1\b/);
  });

  it("allows Textarea with field-sizing-content to shrink and wrap horizontally", () => {
    const markup = renderToStaticMarkup(<Textarea value={LONG_GUIDANCE} onChange={() => {}} />);
    expect(markup).toMatch(/<textarea[^>]*class="[^"]*\bmin-w-0\b[^"]*\bw-full\b[^"]*"/);
  });
});
