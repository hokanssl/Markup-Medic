export interface TranslationPattern {
  matcher: (message: string, context?: any) => boolean;
  title: string;
  explanation: string;
  fix: string;
  snippet?: string;
}

export const cssTranslationMap: TranslationPattern[] = [
  {
    matcher: (msg) => msg.includes("Property") && (msg.includes("doesn't exist") || msg.includes("Unknown property")),
    title: "Unrecognized CSS property",
    explanation: "This CSS property name isn't valid. It might be misspelled or not supported.",
    fix: "Check the spelling or use a valid CSS property name.",
    snippet: undefined
  },
  {
    matcher: (msg) => msg.includes("Parse Error") || msg.includes("parse error") || msg.includes("Missing a semicolon"),
    title: "CSS syntax error",
    explanation: "There's a syntax error in your CSS, likely a missing semicolon, comma, or closing brace.",
    fix: "Check for missing semicolons, commas, or braces around the highlighted line.",
    snippet: undefined
  },
  {
    matcher: (msg) => msg.includes("color") && msg.includes("colour"),
    title: "Incorrect color spelling",
    explanation: "CSS uses American spelling for 'color', not British spelling 'colour'.",
    fix: "Change 'colour' to 'color' in your CSS.",
    snippet: "color: #333;"
  },
  {
    matcher: (msg) => msg.includes("Value Error") || msg.includes("is not a valid value") || msg.includes("Too many values"),
    title: "Invalid CSS value",
    explanation: "The value you provided for this CSS property is not valid.",
    fix: "Use a valid value for this CSS property. For spacing properties (margin, padding), use 1-4 values. For display, use: block, inline, flex, grid, none.",
    snippet: undefined
  },
  {
    matcher: (msg) => msg.includes("Lexical error") || msg.includes("unexpected character"),
    title: "Unexpected character",
    explanation: "There's an unexpected character in your CSS that's causing parsing issues.",
    fix: "Remove or escape the unexpected character. Valid CSS characters include: letters, numbers, hyphens, underscores, and special characters in strings.",
    snippet: undefined
  },
  {
    matcher: (msg) => msg.includes("Unknown pseudo-element") || msg.includes("Unknown pseudo-class"),
    title: "Unknown pseudo-element or pseudo-class",
    explanation: "The pseudo-element or pseudo-class you used is not recognized.",
    fix: "Use valid pseudo-elements (::before, ::after) or pseudo-classes (:hover, :focus, :active, :nth-child(), :first-child).",
    snippet: undefined
  },
  {
    matcher: (msg) => msg.includes("At-rule") && msg.includes("unknown"),
    title: "Unknown CSS at-rule",
    explanation: "The @-rule you used is not recognized or supported.",
    fix: "Use valid CSS at-rules like: @media, @keyframes, @import, @font-face, @supports.",
    snippet: undefined
  }
];
