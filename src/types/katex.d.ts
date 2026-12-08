declare module "katex" {
  interface KatexOptions {
    displayMode?: boolean;
    throwOnError?: boolean;
    strict?: boolean | string;
    output?: "html" | "mathml" | "htmlAndMathml";
  }
  function renderToString(tex: string, options?: KatexOptions): string;
  export default { renderToString };
}
