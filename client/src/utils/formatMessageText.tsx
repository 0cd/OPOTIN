import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type JSX } from "react";

/**
 * Pre-processes raw chatbot text before markdown rendering:
 * - Replaces " [at] " with "@" so obfuscated emails render correctly
 * - Replaces "[dot]" with "." in obfuscated addresses
 * - Strips redundant parenthesised obfuscated duplicates like (email[dot]tamk[at]tuni[dot]fi)
 *   that Copilot appends right after a real mailto: link
 * - Removes single-character markdown links like [1](...) or [x](...) that lead nowhere
 */
function preprocessText(text: string): string {
  return (
    text
      // Remove redundant obfuscated email duplicates in parentheses FIRST,
      // before we expand [at]/[dot] — so the pattern still matches them
      // e.g. " (parvi[dot]tamk[at]tuni[dot]fi)" → ""
      .replace(/\s*\([^)]*\[(?:dot|at)\][^)]*\)/g, "")
      // Replace obfuscated [at] notation
      .replace(/ \[at\] /g, "@")
      // Replace obfuscated [dot] notation (with or without surrounding spaces)
      .replace(/ ?\[dot\] ?/g, ".")
      // Remove junk single-character links e.g. [1](https://...) or [x](...)
      .replace(/\[.\]\([^)]*\)/g, "")
  );
}

/**
 * @param {string} text The markdown text to format
 * @returns {JSX.Element} A JSX element containing the formatted content
 * @description Formats markdown text from chatbot responses into React components
 *              Supports headings, paragraphs, bold, italics, lists, links, code blocks,
 *              blockquotes, tables, horizontal rules, strikethrough, and line breaks.
 */
export function formatMessageText(text: string): JSX.Element {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // Headings
        h1: ({ children }) => (
          <h1 className="text-lg font-bold mt-3 mb-2">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-base font-bold mt-2 mb-1">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-sm font-bold mt-2 mb-1">{children}</h3>
        ),
        h4: ({ children }) => (
          <h4 className="text-sm font-semibold mt-1 mb-1">{children}</h4>
        ),
        h5: ({ children }) => (
          <h5 className="text-xs font-semibold mt-1 mb-1">{children}</h5>
        ),
        h6: ({ children }) => (
          <h6 className="text-xs font-semibold mt-1 mb-1">{children}</h6>
        ),

        // Paragraphs
        p: ({ children }) => <p className="my-1">{children}</p>,

        // Strong (bold)
        strong: ({ children }) => (
          <strong className="font-semibold">{children}</strong>
        ),

        // Emphasis (italic)
        em: ({ children }) => <em className="italic">{children}</em>,

        // Lists
        ul: ({ children }) => (
          <ul className="list-disc list-outside pl-4 my-1 space-y-1">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-outside pl-4 my-1 space-y-1">
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="leading-snug">{children}</li>,

        // Links — filter out junk single-character links that slipped through,
        // and render mailto: links as plain styled anchors
        a: ({ href, children }) => {
          const label = String(children).trim();

          // Drop any link whose visible text is a single character (digit or letter)
          // These are Copilot citation artifacts with no user value
          if (label.length === 1) {
            return null;
          }

          return (
            <a
              href={href}
              target={href?.startsWith("mailto:") ? "_self" : "_blank"}
              rel="noopener noreferrer"
              className="text-(--primary-light) hover:text-(--primary-muted) underline"
            >
              {children}
            </a>
          );
        },

        // Inline code
        code: ({ children, className }) => {
          if (!className) {
            return (
              <code className="bg-gray-100 text-pink-600 px-1 py-0.5 rounded text-xs font-mono">
                {children}
              </code>
            );
          }
          // Block code
          const language = className?.replace("language-", "") || "";
          return (
            <div className="my-2">
              {language && (
                <div className="bg-gray-700 text-gray-200 text-xs px-2 py-1 rounded-t font-mono">
                  {language}
                </div>
              )}
              <pre
                className={`bg-gray-800 text-gray-100 p-2 overflow-x-auto text-xs font-mono ${language ? "rounded-b" : "rounded"}`}
              >
                <code>{children}</code>
              </pre>
            </div>
          );
        },

        // Blockquotes
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-gray-300 pl-3 my-2 italic text-gray-600">
            {children}
          </blockquote>
        ),

        // Tables
        table: ({ children }) => (
          <div className="w-full overflow-x-auto my-2">
            <table className="w-max min-w-full border-collapse border border-gray-300 text-xs">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-gray-100">{children}</thead>
        ),
        tbody: ({ children }) => <tbody>{children}</tbody>,
        tr: ({ children }) => (
          <tr className="border-b border-gray-300">{children}</tr>
        ),
        th: ({ children }) => (
          <th className="border border-gray-300 max-w-44 px-2 py-1 text-left font-semibold">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border border-gray-300 max-w-44 px-2 py-1">
            {children}
          </td>
        ),

        // Horizontal rule
        hr: () => <hr className="my-2 border-gray-300" />,

        // Strikethrough (via remark-gfm)
        del: ({ children }) => (
          <del className="line-through text-gray-500">{children}</del>
        ),

        // Line breaks
        br: () => <br />,
      }}
    >
      {preprocessText(text)}
    </ReactMarkdown>
  );
}
