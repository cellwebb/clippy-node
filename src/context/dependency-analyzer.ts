/**
 * Dependency Analyzer - Analyzes project dependencies and vulnerabilities
 */

import fs from "fs-extra";
import path from "path";
import {
  DependencyAnalysis,
  DependencyInfo,
  SecurityVulnerability,
  OutdatedDependency,
  ProjectMetadata,
  Result,
} from "../types";

/**
 * Analyzes project dependencies and security
 */
export class DependencyAnalyzer {
  /**
   * Analyze project dependencies from package files
   */
  async analyzeDependencies(
    rootDir: string,
    metadata: ProjectMetadata,
  ): Promise<Result<DependencyAnalysis>> {
    try {
      console.log(`📦 Analyzing project dependencies...`);

      const analysis: DependencyAnalysis = {
        direct: {},
        transitive: {},
        dev: {},
        peer: {},
        optional: {},
        vulnerabilities: [],
        outdated: [],
      };

      // Analyze package.json
      await this.analyzePackageJson(rootDir, analysis);

      // Analyze pyproject.toml
      await this.analyzePyprojectToml(rootDir, analysis);

      // Analyze Cargo.toml
      await this.analyzeCargoToml(rootDir, analysis);

      // Analyze requirements.txt
      await this.analyzeRequirementsTxt(rootDir, analysis);

      console.log(
        `✅ Analyzed ${Object.keys(analysis.direct).length} direct dependencies`,
      );

      return {
        success: true,
        data: analysis,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Analyze Node.js package.json dependencies
   */
  private async analyzePackageJson(
    rootDir: string,
    analysis: DependencyAnalysis,
  ): Promise<void> {
    const packageJsonPath = path.join(rootDir, "package.json");

    if (!(await fs.pathExists(packageJsonPath))) {
      return;
    }

    try {
      const packageJson = await fs.readJson(packageJsonPath);

      // Process dependencies
      if (packageJson.dependencies) {
        for (const [name, version] of Object.entries(
          packageJson.dependencies,
        )) {
          analysis.direct[name] = await this.createDependencyInfo(
            name,
            version as string,
            "npm",
          );
        }
      }

      // Process dev dependencies
      if (packageJson.devDependencies) {
        for (const [name, version] of Object.entries(
          packageJson.devDependencies,
        )) {
          analysis.dev![name] = await this.createDependencyInfo(
            name,
            version as string,
            "npm",
          );
        }
      }

      // Process peer dependencies
      if (packageJson.peerDependencies) {
        for (const [name, version] of Object.entries(
          packageJson.peerDependencies,
        )) {
          analysis.peer![name] = await this.createDependencyInfo(
            name,
            version as string,
            "npm",
          );
        }
      }

      // Process optional dependencies
      if (packageJson.optionalDependencies) {
        for (const [name, version] of Object.entries(
          packageJson.optionalDependencies,
        )) {
          analysis.optional![name] = await this.createDependencyInfo(
            name,
            version as string,
            "npm",
          );
        }
      }
    } catch (error) {
      console.warn(`⚠️ Failed to parse package.json:`, error);
    }
  }

  /**
   * Analyze Python pyproject.toml dependencies
   */
  private async analyzePyprojectToml(
    rootDir: string,
    analysis: DependencyAnalysis,
  ): Promise<void> {
    const pyprojectPath = path.join(rootDir, "pyproject.toml");

    if (!(await fs.pathExists(pyprojectPath))) {
      return;
    }

    try {
      const content = await fs.readFile(pyprojectPath, "utf-8");
      const dependencies = this.parsePyprojectDependencies(content);

      for (const [name, version] of Object.entries(dependencies)) {
        analysis.direct[name] = await this.createDependencyInfo(
          name,
          version as string,
          "pip",
        );
      }
    } catch (error) {
      console.warn(`⚠️ Failed to parse pyproject.toml:`, error);
    }
  }

  /**
   * Analyze Rust Cargo.toml dependencies
   */
  private async analyzeCargoToml(
    rootDir: string,
    analysis: DependencyAnalysis,
  ): Promise<void> {
    const cargoPath = path.join(rootDir, "Cargo.toml");

    if (!(await fs.pathExists(cargoPath))) {
      return;
    }

    try {
      const content = await fs.readFile(cargoPath, "utf-8");
      const dependencies = this.parseCargoDependencies(content);

      for (const [name, version] of Object.entries(dependencies)) {
        analysis.direct[name] = await this.createDependencyInfo(
          name,
          version as string,
          "cargo",
        );
      }
    } catch (error) {
      console.warn(`⚠️ Failed to parse Cargo.toml:`, error);
    }
  }

  /**
   * Analyze Python requirements.txt dependencies
   */
  private async analyzeRequirementsTxt(
    rootDir: string,
    analysis: DependencyAnalysis,
  ): Promise<void> {
    const requirementsPath = path.join(rootDir, "requirements.txt");

    if (!(await fs.pathExists(requirementsPath))) {
      return;
    }

    try {
      const content = await fs.readFile(requirementsPath, "utf-8");
      const dependencies = this.parseRequirementsTxt(content);

      for (const [name, version] of Object.entries(dependencies)) {
        analysis.direct[name] = await this.createDependencyInfo(
          name,
          version as string,
          "pip",
        );
      }
    } catch (error) {
      console.warn(`⚠️ Failed to parse requirements.txt:`, error);
    }
  }

  /**
   * Parse pyproject.toml dependencies (simplified)
   */
  private parsePyprojectDependencies(content: string): Record<string, string> {
    const dependencies: Record<string, string> = {};
    const lines = content.split("\n");
    let inDependencies = false;

    for (const line of lines) {
      const trimmed = line.trim();

      if (
        trimmed === "[tool.poetry.dependencies]" ||
        trimmed === "[project.dependencies]"
      ) {
        inDependencies = true;
        continue;
      }

      if (
        inDependencies &&
        trimmed.startsWith("[") &&
        !trimmed.includes("dependencies")
      ) {
        break;
      }

      if (inDependencies && trimmed !== "") {
        const match = trimmed.match(/^(\w+)(?:\s*=\s*["']([^"']+)["'])?/);
        if (match) {
          const name = match[1];
          const version = match[2] || "*";
          dependencies[name] = version;
        }
      }
    }

    return dependencies;
  }

  /**
   * Parse Cargo.toml dependencies (simplified)
   */
  private parseCargoDependencies(content: string): Record<string, string> {
    const dependencies: Record<string, string> = {};
    const lines = content.split("\n");
    let inDependencies = false;

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed === "[dependencies]") {
        inDependencies = true;
        continue;
      }

      if (inDependencies && trimmed.startsWith("[")) {
        break;
      }

      if (inDependencies && trimmed !== "") {
        const match = trimmed.match(/^(\w+)\s*=\s*["']([^"']+)["']/);
        if (match) {
          const name = match[1];
          const version = match[2];
          dependencies[name] = version;
        }
      }
    }

    return dependencies;
  }

  /**
   * Parse requirements.txt dependencies
   */
  private parseRequirementsTxt(content: string): Record<string, string> {
    const dependencies: Record<string, string> = {};
    const lines = content.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed === "" || trimmed.startsWith("#")) {
        continue;
      }

      // Parse lines like "package>=1.0.0" or "package==2.1.0"
      const match = trimmed.match(/^([a-zA-Z0-9\-_]+)([><=!]+)(.+)$/);
      if (match) {
        dependencies[match[1]] = `${match[2]}${match[3]}`;
      } else if (/^[a-zA-Z0-9\-_]+$/.test(trimmed)) {
        dependencies[trimmed] = "*";
      }
    }

    return dependencies;
  }

  /**
   * Create dependency info object
   */
  private async createDependencyInfo(
    name: string,
    version: string,
    packageManager: string,
  ): Promise<DependencyInfo> {
    const info: DependencyInfo = {
      name,
      version,
      // In a real implementation, would fetch this from npm/PyPI/crates.io
      // For now, provide basic info
      homepage: this.getDependencyHomepage(name, packageManager),
      repository: this.getDependencyRepository(name, packageManager),
    };

    return info;
  }

  /**
   * Get dependency homepage URL
   */
  private getDependencyHomepage(
    name: string,
    packageManager: string,
  ): string | undefined {
    switch (packageManager) {
      case "npm":
        return `https://www.npmjs.com/package/${name}`;
      case "pip":
        return `https://pypi.org/project/${name}`;
      case "cargo":
        return `https://crates.io/crates/${name}`;
      default:
        return undefined;
    }
  }

  /**
   * Get dependency repository URL
   */
  private getDependencyRepository(
    name: string,
    packageManager: string,
  ): string | undefined {
    // In a real implementation, would fetch from package registry API
    return undefined;
  }

  /**
   * Check for security vulnerabilities
   */
  async checkVulnerabilities(
    analysis: DependencyAnalysis,
  ): Promise<SecurityVulnerability[]> {
    // In a real implementation, would integrate with security databases
    // such as npm audit, safety for Python, cargo audit, etc.
    console.log(`🔒 Security vulnerability checking not implemented yet`);
    return [];
  }

  /**
   * Check for outdated dependencies
   */
  async checkOutdated(
    analysis: DependencyAnalysis,
  ): Promise<OutdatedDependency[]> {
    // In a real implementation, would compare with latest versions
    console.log(`📈 Outdated dependency checking not implemented yet`);
    return [];
  }

  /**
   * Get dependency summary
   */
  getDependencySummary(analysis: DependencyAnalysis): string {
    const lines: string[] = [];

    const directCount = Object.keys(analysis.direct).length;
    const devCount = Object.keys(analysis.dev || {}).length;
    const peerCount = Object.keys(analysis.peer || {}).length;
    const totalDirect = directCount + devCount + peerCount;

    lines.push(`📦 Dependencies Analysis:`);
    lines.push(`  Direct: ${directCount}`);
    if (devCount > 0) lines.push(`  Dev: ${devCount}`);
    if (peerCount > 0) lines.push(`  Peer: ${peerCount}`);
    lines.push(`  Total: ${totalDirect}`);

    if (analysis.vulnerabilities.length > 0) {
      lines.push(`  ⚠️ Vulnerabilities: ${analysis.vulnerabilities.length}`);
    }

    if (analysis.outdated.length > 0) {
      lines.push(`  📈 Outdated: ${analysis.outdated.length}`);
    }

    return lines.join("\n");
  }
}
