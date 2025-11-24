/**
 * Language Detector - Identifies programming languages and their usage
 */

import fs from "fs-extra";
import path from "path";
import { LanguageInfo, FileInfo, Result } from "../types";

/**
 * Detects and analyzes programming languages used in a project
 */
export class LanguageDetector {
  private readonly languageDefinitions: Map<string, LanguageDefinition> =
    new Map();

  constructor() {
    this.initializeLanguageDefinitions();
  }

  /**
   * Analyze files and detect programming languages
   */
  async detectLanguages(files: FileInfo[]): Promise<Result<LanguageInfo[]>> {
    try {
      console.log(
        `🔍 Analyzing ${files.length} files for language detection...`,
      );

      // Group files by detected language
      const languageGroups = new Map<string, FileInfo[]>();

      for (const file of files) {
        if (
          file.language &&
          file.category !== "temporary" &&
          file.category !== "build"
        ) {
          if (!languageGroups.has(file.language)) {
            languageGroups.set(file.language, []);
          }
          languageGroups.get(file.language)!.push(file);
        }
      }

      // Analyze each language
      const languages: LanguageInfo[] = [];

      for (const [language, langFiles] of languageGroups) {
        const languageInfo = await this.analyzeLanguage(language, langFiles);
        languages.push(languageInfo);
      }

      // Sort by file count (most used first)
      languages.sort((a, b) => b.fileCount - a.fileCount);

      console.log(`✅ Detected ${languages.length} programming languages`);

      return {
        success: true,
        data: languages,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Analyze specific language in detail
   */
  private async analyzeLanguage(
    language: string,
    files: FileInfo[],
  ): Promise<LanguageInfo> {
    let totalLines = 0;
    const extensions = new Set<string>();
    const frameworks = new Set<string>();

    // Count lines and detect frameworks
    for (const file of files) {
      extensions.add(file.extension);

      try {
        if (file.size < 1024 * 1024) {
          // Skip files larger than 1MB
          const content = await fs.readFile(file.absolutePath, "utf-8");
          const lines = content.split("\n").length;
          totalLines += lines;

          // Detect framework usage for this file
          const fileFrameworks = this.detectFrameworksInContent(
            language,
            content,
          );
          fileFrameworks.forEach((fw) => frameworks.add(fw));
        }
      } catch (error) {
        // Skip files that can't be read
        continue;
      }
    }

    const definition = this.languageDefinitions.get(language);
    const confidence = this.calculateLanguageConfidence(
      language,
      files,
      totalLines,
    );

    return {
      language,
      fileCount: files.length,
      linesOfCode: totalLines,
      extensions: Array.from(extensions),
      confidence,
      frameworks: Array.from(frameworks),
    };
  }

  /**
   * Detect frameworks from file content
   */
  private detectFrameworksInContent(
    language: string,
    content: string,
  ): string[] {
    const frameworks: string[] = [];
    const lowerContent = content.toLowerCase();

    switch (language) {
      case "javascript":
      case "typescript":
        if (
          lowerContent.includes("import react") ||
          lowerContent.includes("from 'react'")
        ) {
          frameworks.push("React");
        }
        if (
          lowerContent.includes("import vue") ||
          lowerContent.includes("from 'vue'")
        ) {
          frameworks.push("Vue.js");
        }
        if (
          lowerContent.includes("@angular/core") ||
          lowerContent.includes("import { component }")
        ) {
          frameworks.push("Angular");
        }
        if (
          lowerContent.includes("express") ||
          lowerContent.includes("app.get") ||
          lowerContent.includes("app.post")
        ) {
          frameworks.push("Express.js");
        }
        if (
          lowerContent.includes("fastify") ||
          lowerContent.includes("fastify")
        ) {
          frameworks.push("Fastify");
        }
        if (
          lowerContent.includes("next.") ||
          lowerContent.includes("getstaticprops")
        ) {
          frameworks.push("Next.js");
        }
        if (lowerContent.includes("nuxt") || lowerContent.includes("@nuxt")) {
          frameworks.push("Nuxt.js");
        }
        if (
          lowerContent.includes("redux") ||
          lowerContent.includes("dispatch(")
        ) {
          frameworks.push("Redux");
        }
        if (lowerContent.includes("vuex") || lowerContent.includes("store.")) {
          frameworks.push("Vuex");
        }
        break;

      case "python":
        if (
          lowerContent.includes("import django") ||
          lowerContent.includes("from django")
        ) {
          frameworks.push("Django");
        }
        if (
          lowerContent.includes("import flask") ||
          lowerContent.includes("from flask")
        ) {
          frameworks.push("Flask");
        }
        if (
          lowerContent.includes("import fastapi") ||
          lowerContent.includes("from fastapi")
        ) {
          frameworks.push("FastAPI");
        }
        if (
          lowerContent.includes("import numpy") ||
          lowerContent.includes("import pandas")
        ) {
          frameworks.push("Data Science");
        }
        if (
          lowerContent.includes("import pytest") ||
          lowerContent.includes("from pytest")
        ) {
          frameworks.push("Pytest");
        }
        if (
          lowerContent.includes("import unittest") ||
          lowerContent.includes("from unittest")
        ) {
          frameworks.push("unittest");
        }
        break;

      case "java":
        if (
          lowerContent.includes("import org.springframework") ||
          lowerContent.includes("@restcontroller")
        ) {
          frameworks.push("Spring Boot");
        }
        if (lowerContent.includes("junit") || lowerContent.includes("@test")) {
          frameworks.push("JUnit");
        }
        if (lowerContent.includes("import javax.servlet")) {
          frameworks.push("Java Servlets");
        }
        break;

      case "go":
        if (lowerContent.includes("import (") && lowerContent.includes("gin")) {
          frameworks.push("Gin");
        }
        if (
          lowerContent.includes("import (") &&
          lowerContent.includes("echo")
        ) {
          frameworks.push("Echo");
        }
        if (
          lowerContent.includes("import (") &&
          lowerContent.includes("testing")
        ) {
          frameworks.push("Go Testing");
        }
        break;

      case "rust":
        if (
          lowerContent.includes("use tokio") ||
          lowerContent.includes("#[tokio::")
        ) {
          frameworks.push("Tokio");
        }
        if (
          lowerContent.includes("use actix") ||
          lowerContent.includes("#[actix_")
        ) {
          frameworks.push("Actix");
        }
        if (
          lowerContent.includes("use rocket") ||
          lowerContent.includes("#[rocket::")
        ) {
          frameworks.push("Rocket");
        }
        break;
    }

    return frameworks;
  }

  /**
   * Calculate confidence score for language detection
   */
  private calculateLanguageConfidence(
    language: string,
    files: FileInfo[],
    totalLines: number,
  ): number {
    let confidence = 0.1; // Base confidence

    // More files = higher confidence
    confidence += Math.min(files.length * 0.02, 0.4);

    // More lines of code = higher confidence
    confidence += Math.min(totalLines / 10000, 0.3);

    // Known file extensions = higher confidence
    const definition = this.languageDefinitions.get(language);
    if (definition) {
      confidence += 0.1;
    }

    // Has configuration files = higher confidence
    const hasConfig = files.some((file) =>
      [
        "package.json",
        "tsconfig.json",
        "pyproject.toml",
        "Cargo.toml",
        "go.mod",
      ].includes(file.path),
    );
    if (hasConfig) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  /**
   * Get primary language from analysis
   */
  getPrimaryLanguage(languages: LanguageInfo[]): LanguageInfo | null {
    if (languages.length === 0) {
      return null;
    }

    // Find language with most lines of code, fallback to file count
    return languages.reduce((primary, current) =>
      current.linesOfCode > primary.linesOfCode ? current : primary,
    );
  }

  /**
   * Get language usage as percentages
   */
  getLanguageUsage(languages: LanguageInfo[]): Record<string, number> {
    const totalLines = languages.reduce(
      (sum, lang) => sum + lang.linesOfCode,
      0,
    );

    if (totalLines === 0) {
      return {};
    }

    const usage: Record<string, number> = {};
    for (const lang of languages) {
      usage[lang.language] = Math.round((lang.linesOfCode / totalLines) * 100);
    }

    return usage;
  }

  /**
   * Initialize language definitions with metadata
   */
  private initializeLanguageDefinitions(): void {
    const definitions: LanguageDefinition[] = [
      {
        name: "javascript",
        extensions: [".js", ".jsx", ".mjs"],
        keywords: [
          "var",
          "let",
          "const",
          "function",
          "class",
          "import",
          "export",
        ],
        frameworks: [
          "React",
          "Vue.js",
          "Angular",
          "Express.js",
          "Node.js",
          "Next.js",
          "Nuxt.js",
        ],
        category: "web",
      },
      {
        name: "typescript",
        extensions: [".ts", ".tsx"],
        keywords: ["interface", "type", "enum", "declare", "namespace", "as"],
        frameworks: [
          "React",
          "Angular",
          "Express.js",
          "Node.js",
          "Next.js",
          "NestJS",
        ],
        category: "web",
      },
      {
        name: "python",
        extensions: [".py"],
        keywords: [
          "def",
          "class",
          "import",
          "from",
          "lambda",
          "yield",
          "async",
          "await",
        ],
        frameworks: ["Django", "Flask", "FastAPI", "NumPy", "Pandas", "Pytest"],
        category: "general",
      },
      {
        name: "java",
        extensions: [".java"],
        keywords: [
          "public",
          "private",
          "protected",
          "class",
          "interface",
          "extends",
          "implements",
        ],
        frameworks: ["Spring Boot", "Maven", "Gradle", "JUnit"],
        category: "enterprise",
      },
      {
        name: "go",
        extensions: [".go"],
        keywords: [
          "package",
          "import",
          "func",
          "var",
          "const",
          "type",
          "struct",
          "interface",
        ],
        frameworks: ["Gin", "Echo", "Gorilla Mux", "Go Testing"],
        category: "systems",
      },
      {
        name: "rust",
        extensions: [".rs"],
        keywords: [
          "fn",
          "let",
          "mut",
          "mod",
          "use",
          "pub",
          "struct",
          "enum",
          "trait",
          "impl",
        ],
        frameworks: ["Tokio", "Actix", "Rocket", "Serde"],
        category: "systems",
      },
      {
        name: "c",
        extensions: [".c", ".h"],
        keywords: ["include", "define", "typedef", "struct", "enum", "union"],
        frameworks: ["GLib", "GTK", "OpenSSL"],
        category: "systems",
      },
      {
        name: "cpp",
        extensions: [".cpp", ".cxx", ".hpp", ".hxx"],
        keywords: [
          "namespace",
          "template",
          "class",
          "public",
          "private",
          "virtual",
          "override",
        ],
        frameworks: ["Qt", "Boost", "STL", "CMake"],
        category: "systems",
      },
      {
        name: "html",
        extensions: [".html", ".htm"],
        keywords: ["html", "head", "body", "div", "span", "class", "id"],
        frameworks: ["HTML5", "Bootstrap", "Tailwind CSS"],
        category: "markup",
      },
      {
        name: "css",
        extensions: [".css"],
        keywords: [
          "color",
          "background",
          "margin",
          "padding",
          "display",
          "position",
        ],
        frameworks: ["Sass", "Less", "Bootstrap", "Tailwind CSS"],
        category: "styling",
      },
    ];

    for (const def of definitions) {
      this.languageDefinitions.set(def.name, def);
    }
  }
}

/**
 * Language definition with metadata
 */
interface LanguageDefinition {
  /** Language name */
  name: string;
  /** File extensions for this language */
  extensions: string[];
  /** Common keywords */
  keywords: string[];
  /** Popular frameworks/libraries */
  frameworks: string[];
  /** Language category */
  category: "web" | "systems" | "general" | "enterprise" | "markup" | "styling";
}
