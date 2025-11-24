/**
 * 📎 Code Analysis Utilities - Supporting Functions for Clippy's Tools
 *
 * These utilities help Clippy analyze code, detect languages, and understand
 * code structure. They power the analysis that makes Clippy so helpful!
 */

/**
 * 📎 Detect programming language from filename and content
 */
export function detectLanguage(filePath: string, content?: string): string {
  const ext = filePath.split(".").pop()?.toLowerCase();

  const extensions: Record<string, string> = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    go: "go",
    rs: "rust",
    php: "php",
    rb: "ruby",
    swift: "swift",
    kt: "kotlin",
    html: "html",
    css: "css",
    scss: "scss",
    less: "less",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    toml: "toml",
    xml: "xml",
    md: "markdown",
  };

  return extensions[ext || ""] || "unknown";
}

/**
 * 📎 Estimate code complexity (simple heuristic)
 */
export function estimateComplexity(content: string): number {
  if (!content) return 0;

  const lines = content.split("\n");
  let complexity = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("#")) {
      continue;
    }

    // Add complexity for various constructs
    complexity += 1; // Base complexity per line

    if (trimmed.includes("if ") || trimmed.includes("else")) complexity += 2;
    if (trimmed.includes("for ") || trimmed.includes("while")) complexity += 2;
    if (trimmed.includes("function") || trimmed.includes("def "))
      complexity += 3;
    if (trimmed.includes("class ")) complexity += 4;
    if (trimmed.includes("try ") || trimmed.includes("catch")) complexity += 2;
    if (trimmed.includes("async")) complexity += 1;
    if (trimmed.includes("await")) complexity += 1;

    // Nested structures
    const nesting =
      (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    if (nesting > 0) complexity += nesting;
  }

  return Math.min(complexity, 100); // Cap at 100
}

/**
 * 📎 Extract function names from code (simple pattern matching)
 */
export function extractFunctions(content: string): string[] {
  const functions: string[] = [];

  // JavaScript/TypeScript patterns
  const jsFunctionPattern =
    /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:\([^)]*\)\s*=>|\([^)]*\)\s*{))/g;
  let match;
  while ((match = jsFunctionPattern.exec(content)) !== null) {
    const functionName = match[1] || match[2];
    if (functionName && !functions.includes(functionName)) {
      functions.push(functionName);
    }
  }

  // Python patterns
  const pyFunctionPattern = /def\s+(\w+)/g;
  while ((match = pyFunctionPattern.exec(content)) !== null) {
    const functionName = match[1];
    if (functionName && !functions.includes(functionName)) {
      functions.push(functionName);
    }
  }

  // Java patterns
  const javaFunctionPattern =
    /(?:public|private|protected)?\s*(?:static\s+)?(?:\w+\s+)?(\w+)\s*\([^)]*\)\s*(?:throws\s+[\w,\s]+)?\s*{/g;
  while ((match = javaFunctionPattern.exec(content)) !== null) {
    const functionName = match[1];
    if (
      functionName &&
      !["class", "interface", "enum"].includes(functionName) &&
      !functions.includes(functionName)
    ) {
      functions.push(functionName);
    }
  }

  return functions;
}

/**
 * 📎 Extract imports from code
 */
export function extractImports(content: string): string[] {
  const imports: string[] = [];

  // JavaScript/TypeScript imports
  const jsImportPattern =
    /import\s+.*?from\s+['"]([^'"]+)['"]|const\s+.*?require\(['"]([^'"]+)['"]\)/g;

  let match;
  while ((match = jsImportPattern.exec(content)) !== null) {
    const importPath = match[1] || match[2];
    if (importPath && !imports.includes(importPath)) {
      imports.push(importPath);
    }
  }

  // Python imports
  const pyImportPattern = /(?:import\s+(\w+)|(?:from\s+(\w+)\s+import))/g;
  while ((match = pyImportPattern.exec(content)) !== null) {
    const importModule = match[1] || match[2];
    if (importModule && !imports.includes(importModule)) {
      imports.push(importModule);
    }
  }

  return imports;
}

/**
 * 📎 Check if content contains tests
 */
export function containsTests(content: string): boolean {
  const testPatterns = [
    /test/i,
    /spec/i,
    /describe\(/,
    /it\(/,
    /expect\(/,
    /assert\./,
    /unittest/,
    /pytest/,
    /jest/,
  ];

  return testPatterns.some((pattern) => pattern.test(content));
}

/**
 * 📎 Analyze code quality (simple heuristic)
 */
export function analyzeCodeQuality(content: string): {
  score: number;
  issues: string[];
  suggestions: string[];
} {
  const lines = content.split("\n");
  const issues: string[] = [];
  const suggestions: string[] = [];
  let score = 100;

  // Check for very long lines
  const longLines = lines.filter((line) => line.length > 120);
  if (longLines.length > 0) {
    issues.push(`${longLines.length} lines are too long (>120 characters)`);
    score -= 10;
    suggestions.push("Consider breaking long lines for better readability");
  }

  // Check for console.log statements
  const consoleLogs = content.match(/console\.log/g) || [];
  if (consoleLogs.length > 0) {
    issues.push(
      `Found ${consoleLogs.length} console.log statements (should be removed in production)`,
    );
    score -= 5;
    suggestions.push(
      "Remove or replace console.log statements with proper logging",
    );
  }

  // Check for TODO comments
  const todos = content.match(/TODO|FIXME|HACK/g) || [];
  if (todos.length > 0) {
    issues.push(`Found ${todos.length} TODO/FIXME comments`);
    score -= 5;
    suggestions.push("Address TODO items for code completion");
  }

  // Check for empty functions
  const emptyFunctions =
    content.match(/function\s+\w+\s*\(\s*\)\s*{\s*}/g) || [];
  if (emptyFunctions.length > 0) {
    issues.push(`${emptyFunctions.length} empty functions detected`);
    score -= 10;
    suggestions.push("Implement empty functions or remove them if not needed");
  }

  return {
    score: Math.max(0, score),
    issues,
    suggestions,
  };
}
