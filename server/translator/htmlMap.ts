export interface TranslationPattern {
  matcher: (message: string, context?: any) => boolean;
  title: string;
  explanation: string;
  fix: string;
  snippet?: string;
  severity?: "error" | "warning" | "info";
}

export const htmlTranslationMap: TranslationPattern[] = [
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("lang") && lower.includes("html") && lower.includes("attribute");
    },
    title: "Add language attribute to HTML",
    explanation: "The lang attribute helps screen readers and translation tools understand the page language.",
    fix: "Add lang=\"en\" (or your page's language) to the <html> tag.",
    snippet: '<html lang="en">',
    severity: "warning"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("img") && lower.includes("alt") && lower.includes("attribute");
    },
    title: "Add alt text to images",
    explanation: "Screen readers use alt attributes to describe images to visually impaired users. Every image should have descriptive alt text.",
    fix: "Add alt=\"description\" to your <img> tag.",
    snippet: '<img src="photo.jpg" alt="Description of the image">',
    severity: "error"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("stray end tag") || lower.includes("unmatched closing tag") || 
             (lower.includes("end tag") && lower.includes("seen, but there were open elements")) ||
             lower.includes("unexpected end tag");
    },
    title: "Unmatched closing tag",
    explanation: "You closed a tag that was never opened, or closed tags in the wrong order.",
    fix: "Remove the closing tag, or add a matching opening tag earlier. Common pairs: <div>...</div>, <p>...</p>, <section>...</section>, <article>...</article>, <span>...</span>.",
    snippet: undefined,
    severity: "error"
  },
  {
    matcher: (msg, context) => {
      const lower = msg.toLowerCase();
      return (lower.includes("unclosed element") || lower.includes("end of file") || lower.includes("eof")) ||
             (context?.consolidatedCount && context.consolidatedCount > 1) ||
             (lower.includes("missing") && lower.includes("closing") && lower.includes("related errors")) ||
             (lower.includes("mismatched") && lower.includes("closing"));
    },
    title: "Missing closing tag",
    explanation: "You opened an HTML element but forgot to close it. This can break your page layout and cause other elements to display incorrectly. Multiple errors shown in the W3C message are all caused by this same problem.",
    fix: "Add the appropriate closing tag. Look for the last opened element that doesn't have a matching closing tag. Check containers like <div>, <section>, <article>, or <span>.",
    snippet: "<!-- Example: if you opened <div class=\"container\">, close with </div> -->\n<!-- Common missing tags: </div>, </section>, </article>, </p> -->",
    severity: "error"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("duplicate") && lower.includes("id");
    },
    title: "Duplicate id attribute",
    explanation: "Each id must be unique on a page. Having duplicate IDs can break JavaScript and CSS targeting.",
    fix: "Rename one of the IDs to make them unique.",
    snippet: '<!-- Change one of these: -->\n<div id="content">...</div>\n<div id="sidebar">...</div> <!-- Different id -->',
    severity: "error"
  },
  {
    matcher: (msg) => msg.includes("Start tag") && msg.includes("seen but an element of the same type was already open"),
    title: "Nested element not allowed",
    explanation: "You've nested an element inside another element of the same type, which isn't allowed in HTML.",
    fix: "Close the first element before opening the second one.",
    snippet: undefined,
    severity: "error"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("unclosed element") && !lower.includes("end of file") && !lower.includes("eof");
    },
    title: "Unclosed HTML element",
    explanation: "You opened an HTML element but forgot to close it. This can break your page layout.",
    fix: "Add the appropriate closing tag for the unclosed element.",
    snippet: undefined,
    severity: "error"
  },
  {
    matcher: (msg) => msg.includes("The document type does not allow element") || msg.includes("not allowed as child of element"),
    title: "Invalid element placement",
    explanation: "This HTML element cannot be placed inside its current parent element according to HTML rules.",
    fix: "Block elements like <div>, <p>, <section> should not be nested inside inline elements like <span>. Move the element outside the invalid parent or use appropriate containers.",
    snippet: undefined,
    severity: "error"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return (lower.includes("bad value") && lower.includes("for attribute")) ||
             (lower.includes("invalid") && lower.includes("attribute"));
    },
    title: "Invalid attribute value",
    explanation: "The value you provided for this HTML attribute is not valid.",
    fix: "Valid HTML attribute values: id (alphanumeric, no spaces), class (space-separated names), href (URL), src (image path), type (button, submit, text, email, password), rel (stylesheet, icon), charset (utf-8). Check the attribute's valid values.",
    snippet: undefined,
    severity: "error"
  },
  {
    matcher: (msg) => {
      const lower = msg.toLowerCase();
      return lower.includes("no space between attributes");
    },
    title: "Missing space between attributes",
    explanation: "HTML attributes need to be separated by spaces.",
    fix: "Add a space between your HTML attributes.",
    snippet: '<!-- Wrong: --><img src="photo.jpg"alt="text">\n<!-- Right: --><img src="photo.jpg" alt="text">',
    severity: "error"
  }
];
