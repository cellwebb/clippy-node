/**
 * Project Scanner - Analyzes project structure and extracts metadata
 */

import fs from "fs-extra";
import path from "path";
import { glob } from "glob";
import { v4 as uuidv4 } from "uuid";
import {
  ProjectStructure,
  FileInfo,
  DirectoryNode,
  ProjectMetadata,
  ProjectType,
  FileCategory,
  ConfigurationFile,
  ConfigurationType,
  Result,
  ContextOptions,
  ContextStrategy,
} from "../types";

/**
 * Scans project directories and analyzes structure
 */
export class ProjectScanner {
  private readonly defaultExclusions = [
    "**/node_modules/**",
    "**/.git/**",
    "**/dist/**",
    "**/build/**",
    "**/coverage/**",
    "**/.cache/**",
    "**/.next/**",
    "**/.nuxt/**",
    "**/target/**",
    "**/__pycache__/**",
    "**/.venv/**",
    "**/venv/**",
    "**/.DS_Store",
    "**/Thumbs.db",
    "**/*.log",
    "**/.tmp/**",
    "**/.temp/**",
  ];

  /**
   * Scan project and extract comprehensive structure information
   */
  async scanProject(
    rootDir: string = process.cwd(),
    options: ContextOptions = {
      strategy: ContextStrategy.STANDARD,
    },
  ): Promise<Result<ProjectStructure>> {
    try {
      console.log(`📎 Scanning project: ${rootDir}`);

      // Validate project directory
      if (!(await fs.pathExists(rootDir))) {
        return {
          success: false,
          error: new Error(`Project directory not found: ${rootDir}`),
        };
      }

      const startTime = Date.now();

      // Get all files
      const files = await this.discoverFiles(rootDir, options);

      // Build directory tree
      const directoryTree = await this.buildDirectoryTree(rootDir, files);

      // Extract project metadata
      const metadata = await this.extractProjectMetadata(rootDir);

      // Detect project type and frameworks
      const type = await this.detectProjectType(files, metadata);

      const project: ProjectStructure = {
        root: rootDir,
        files,
        directoryTree,
        metadata,
        type,
      };

      const duration = Date.now() - startTime;
      console.log(
        `✅ Project scan completed in ${duration}ms - Found ${files.length} files`,
      );

      return {
        success: true,
        data: project,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Discover and categorize all files in the project
   */
  private async discoverFiles(
    rootDir: string,
    options: ContextOptions,
  ): Promise<FileInfo[]> {
    const patterns = this.getFilePatterns(options);
    const exclusions = [...this.defaultExclusions, ...(options.exclude || [])];

    const filePaths: string[] = [];

    // Find all files matching the patterns
    for (const pattern of patterns) {
      const matches = await glob(pattern, {
        cwd: rootDir,
        absolute: true,
        ignore: exclusions,
        nodir: true,
      });
      filePaths.push(...matches);
    }

    // Remove duplicates and limit if specified
    const uniquePaths = Array.from(new Set(filePaths));
    const limitedPaths = options.maxFiles
      ? uniquePaths.slice(0, options.maxFiles)
      : uniquePaths;

    // Convert to FileInfo objects
    const files: FileInfo[] = [];

    for (const filePath of limitedPaths) {
      try {
        const fileInfo = await this.createFileInfo(filePath, rootDir);
        if (fileInfo) {
          files.push(fileInfo);
        }
      } catch (error) {
        // Skip files that can't be accessed
        continue;
      }
    }

    return files.sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Create FileInfo object for a file
   */
  private async createFileInfo(
    filePath: string,
    rootDir: string,
  ): Promise<FileInfo | null> {
    try {
      const relativePath = path.relative(rootDir, filePath);
      const extension = path.extname(filePath);
      const stats = await fs.stat(filePath);

      const fileInfo: FileInfo = {
        path: relativePath,
        absolutePath: filePath,
        extension,
        size: stats.size,
        lastModified: stats.mtime.toISOString(),
        isDirectory: stats.isDirectory(),
        category: this.categorizeFile(relativePath, extension),
        language: this.detectFileLanguage(relativePath, extension),
      };

      return fileInfo;
    } catch (error) {
      return null;
    }
  }

  /**
   * Build directory tree structure
   */
  private async buildDirectoryTree(
    rootDir: string,
    files: FileInfo[],
  ): Promise<DirectoryNode> {
    const root: DirectoryNode = {
      name: path.basename(rootDir),
      path: rootDir,
      children: [],
      files: [],
      level: 0,
    };

    // Create a map of directories
    const dirMap = new Map<string, DirectoryNode>();
    dirMap.set(rootDir, root);

    // Process all files and build directory structure
    for (const file of files) {
      const dirPath = path.dirname(file.absolutePath);

      // Ensure all parent directories exist in the map
      this.ensureDirectoryPath(dirMap, dirPath, rootDir);

      // Add file to its directory
      const parentDir = dirMap.get(dirPath);
      if (parentDir) {
        parentDir.files.push(file);
      }
    }

    // Sort directories and files
    this.sortDirectoryTree(root);

    return root;
  }

  /**
   * Ensure directory path exists in map
   */
  private ensureDirectoryPath(
    dirMap: Map<string, DirectoryNode>,
    dirPath: string,
    rootDir: string,
  ): void {
    if (dirMap.has(dirPath)) {
      return;
    }

    // Get parent directory
    const parentDir = path.dirname(dirPath);

    // Recursively ensure parent exists
    if (parentDir !== dirPath) {
      this.ensureDirectoryPath(dirMap, parentDir, rootDir);

      const parentNode = dirMap.get(parentDir);
      if (parentNode) {
        const dirNode: DirectoryNode = {
          name: path.basename(dirPath),
          path: dirPath,
          children: [],
          files: [],
          level: parentNode.level + 1,
        };

        dirMap.set(dirPath, dirNode);
        parentNode.children.push(dirNode);
      }
    }
  }

  /**
   * Sort directory tree recursively
   */
  private sortDirectoryTree(node: DirectoryNode): void {
    // Sort children by name
    node.children.sort((a, b) => a.name.localeCompare(b.name));

    // Sort files by name
    node.files.sort((a, b) => a.path.localeCompare(b.path));

    // Recursively sort children
    for (const child of node.children) {
      this.sortDirectoryTree(child);
    }
  }

  /**
   * Extract project metadata from configuration files
   */
  private async extractProjectMetadata(
    rootDir: string,
  ): Promise<ProjectMetadata> {
    const metadata: ProjectMetadata = {
      configFiles: [],
    };

    // Look for package.json
    const packageJsonPath = path.join(rootDir, "package.json");
    if (await fs.pathExists(packageJsonPath)) {
      try {
        const packageJson = await fs.readJson(packageJsonPath);
        metadata.name = packageJson.name;
        metadata.version = packageJson.version;
        metadata.description = packageJson.description;
        metadata.author = packageJson.author;
        metadata.license = packageJson.license;
        metadata.repository =
          packageJson.repository?.url || packageJson.repository;
        metadata.homepage = packageJson.homepage;
        metadata.keywords = packageJson.keywords;
        metadata.main = packageJson.main;
        metadata.scripts = packageJson.scripts;
        metadata.dependencies = packageJson.dependencies;
        metadata.devDependencies = packageJson.devDependencies;
        metadata.configFiles.push("package.json");
      } catch (error) {
        // Invalid package.json, skip
      }
    }

    // Look for pyproject.toml
    const pyprojectPath = path.join(rootDir, "pyproject.toml");
    if (await fs.pathExists(pyprojectPath)) {
      try {
        const content = await fs.readFile(pyprojectPath, "utf-8");
        // Simple TOML parsing (would use a proper library in production)
        const lines = content.split("\n");
        for (const line of lines) {
          const match = line.match(/^name\s*=\s*["']([^"']+)["']/);
          if (match && !metadata.name) metadata.name = match[1];

          const versionMatch = line.match(/^version\s*=\s*["']([^"']+)["']/);
          if (versionMatch && !metadata.version)
            metadata.version = versionMatch[1];
        }
        metadata.configFiles.push("pyproject.toml");
      } catch (error) {
        // Invalid pyproject.toml, skip
      }
    }

    // Look for Cargo.toml
    const cargoPath = path.join(rootDir, "Cargo.toml");
    if (await fs.pathExists(cargoPath)) {
      try {
        const content = await fs.readFile(cargoPath, "utf-8");
        const lines = content.split("\n");
        for (const line of lines) {
          const match = line.match(/^name\s*=\s*["']([^"']+)["']/);
          if (match && !metadata.name) metadata.name = match[1];

          const versionMatch = line.match(/^version\s*=\s*["']([^"']+)["']/);
          if (versionMatch && !metadata.version)
            metadata.version = versionMatch[1];
        }
        metadata.configFiles.push("Cargo.toml");
      } catch (error) {
        // Invalid Cargo.toml, skip
      }
    }

    // Find other config files
    const configPatterns = [
      "tsconfig.json",
      "webpack.config.*",
      "vite.config.*",
      "eslint*",
      "prettier*",
      "jest.config.*",
      ".babelrc*",
      "docker-compose*.yml",
      "Dockerfile",
      "CMakeLists.txt",
    ];

    for (const pattern of configPatterns) {
      const matches = await glob(pattern, {
        cwd: rootDir,
        absolute: false,
      });
      metadata.configFiles.push(...matches);
    }

    return metadata;
  }

  /**
   * Detect project type and frameworks
   */
  private async detectProjectType(
    files: FileInfo[],
    metadata: ProjectMetadata,
  ): Promise<ProjectType> {
    const type: ProjectType = {
      type: "unknown",
      frameworks: [],
      packageManagers: [],
      buildTools: [],
      testFrameworks: [],
      confidence: 0,
    };

    const fileNames = files.map((f) => f.path.toLowerCase());
    const extensions = files.map((f) => f.extension);

    // Detect project type
    if (fileNames.includes("package.json")) {
      type.type = "nodejs";
      type.confidence += 0.8;

      // Check for specific frameworks
      if (fileNames.some((f) => f.includes("next.config"))) {
        type.frameworks.push("Next.js");
        type.confidence += 0.1;
      }

      if (fileNames.some((f) => f.includes("react"))) {
        type.frameworks.push("React");
        type.confidence += 0.1;
      }

      if (fileNames.some((f) => f.includes("vue"))) {
        type.frameworks.push("Vue.js");
        type.confidence += 0.1;
      }

      if (fileNames.some((f) => f.includes("angular"))) {
        type.frameworks.push("Angular");
        type.confidence += 0.1;
      }

      if (fileNames.some((f) => f.includes("express"))) {
        type.frameworks.push("Express.js");
        type.confidence += 0.1;
      }
    }

    if (
      fileNames.includes("pyproject.toml") ||
      extensions.some((ext) => ext === ".py")
    ) {
      type.type = "python";
      type.confidence += 0.7;

      if (fileNames.some((f) => f.includes("django"))) {
        type.frameworks.push("Django");
        type.confidence += 0.2;
      }

      if (fileNames.some((f) => f.includes("flask"))) {
        type.frameworks.push("Flask");
        type.confidence += 0.2;
      }

      if (fileNames.some((f) => f.includes("fastapi"))) {
        type.frameworks.push("FastAPI");
        type.confidence += 0.2;
      }
    }

    if (
      fileNames.includes("cargo.toml") ||
      extensions.some((ext) => ext === ".rs")
    ) {
      type.type = "rust";
      type.confidence += 0.8;
    }

    if (
      fileNames.includes("go.mod") ||
      extensions.some((ext) => ext === ".go")
    ) {
      type.type = "go";
      type.confidence += 0.8;
    }

    if (extensions.some((ext) => [".java", ".kt", ".scala"].includes(ext))) {
      type.type = "java";
      type.confidence += 0.7;

      if (fileNames.some((f) => f.includes("spring"))) {
        type.frameworks.push("Spring Boot");
        type.confidence += 0.2;
      }
    }

    // Detect package managers
    if (fileNames.includes("package.json")) type.packageManagers.push("npm");
    if (fileNames.includes("yarn.lock")) type.packageManagers.push("yarn");
    if (fileNames.includes("pnpm-lock.yaml")) type.packageManagers.push("pnpm");
    if (
      fileNames.includes("requirements.txt") ||
      fileNames.includes("pyproject.toml")
    )
      type.packageManagers.push("pip");
    if (fileNames.includes("go.mod")) type.packageManagers.push("go");
    if (fileNames.includes("Cargo.toml")) type.packageManagers.push("cargo");

    // Detect build tools
    if (fileNames.some((f) => f.includes("webpack.config")))
      type.buildTools.push("Webpack");
    if (fileNames.some((f) => f.includes("vite.config")))
      type.buildTools.push("Vite");
    if (fileNames.some((f) => f.includes("rollup.config")))
      type.buildTools.push("Rollup");
    if (fileNames.some((f) => f.includes("gulpfile")))
      type.buildTools.push("Gulp");
    if (fileNames.some((f) => f.includes("grunfile")))
      type.buildTools.push("Grunt");

    if (type.type === "python") {
      if (fileNames.includes("setuptools.py"))
        type.buildTools.push("setuptools");
      if (fileNames.includes("poetry.lock")) type.buildTools.push("Poetry");
    }

    // Detect test frameworks
    if (
      fileNames.some((f) => f.includes("jest.config")) ||
      fileNames.includes("jest")
    )
      type.testFrameworks.push("Jest");
    if (fileNames.some((f) => f.includes("mocha")))
      type.testFrameworks.push("Mocha");
    if (fileNames.some((f) => f.includes("jasmine")))
      type.testFrameworks.push("Jasmine");
    if (fileNames.some((f) => f.includes("pytest")))
      type.testFrameworks.push("pytest");
    if (fileNames.some((f) => f.includes("unittest")))
      type.testFrameworks.push("unittest");

    // Cap confidence at 1.0
    type.confidence = Math.min(type.confidence, 1.0);

    return type;
  }

  /**
   * Get file patterns based on strategy
   */
  private getFilePatterns(options: ContextOptions): string[] {
    if (options.include && options.include.length > 0) {
      return options.include;
    }

    switch (options.strategy) {
      case ContextStrategy.QUICK:
        return ["package.json", "*.json", "*.md", "README*"];

      case ContextStrategy.STANDARD:
        return [
          "**/*.{js,ts,jsx,tsx,py,java,go,rs,c,cpp,h,hpp,json,md,yml,yaml,toml,lock}",
        ];

      case ContextStrategy.DEEP:
        return ["**/*"];

      default:
        return ["**/*"];
    }
  }

  /**
   * Categorize file based on path and extension
   */
  private categorizeFile(
    relativePath: string,
    extension: string,
  ): FileCategory {
    const lowerPath = relativePath.toLowerCase();

    // Source code files
    if (
      [
        ".js",
        ".ts",
        ".jsx",
        ".tsx",
        ".py",
        ".java",
        ".go",
        ".rs",
        ".c",
        ".cpp",
        ".h",
        ".hpp",
      ].includes(extension)
    ) {
      return FileCategory.SOURCE;
    }

    // Configuration files
    if (
      [".json", ".yml", ".yaml", ".toml", ".ini", ".conf", ".config"].includes(
        extension,
      ) ||
      lowerPath.includes("config") ||
      lowerPath.includes(".config") ||
      [
        "package.json",
        "tsconfig.json",
        "webpack.config.js",
        "vite.config.ts",
      ].includes(relativePath)
    ) {
      return FileCategory.CONFIG;
    }

    // Documentation
    if (
      [".md", ".rst", ".txt", ".doc", ".docx"].includes(extension) ||
      lowerPath.includes("readme") ||
      lowerPath.includes("doc") ||
      lowerPath.includes("docs")
    ) {
      return FileCategory.DOCUMENTATION;
    }

    // Test files
    if (
      lowerPath.includes("test") ||
      lowerPath.includes("spec") ||
      extension === ".test.js" ||
      extension === ".test.ts" ||
      extension === ".spec.js" ||
      extension === ".spec.ts"
    ) {
      return FileCategory.TEST;
    }

    // Build artifacts
    if (
      ["build", "dist", "out", "target"].some((dir) => lowerPath.includes(dir))
    ) {
      return FileCategory.BUILD;
    }

    // Assets
    if (
      [
        ".css",
        ".scss",
        ".sass",
        ".less",
        ".html",
        ".htm",
        ".svg",
        ".png",
        ".jpg",
        ".jpeg",
        ".gif",
        ".ico",
        ".woff",
        ".woff2",
        ".ttf",
      ].includes(extension)
    ) {
      return FileCategory.ASSETS;
    }

    // Temporary files
    if (
      [".tmp", ".temp", ".log", ".lock"].includes(extension) ||
      (lowerPath.startsWith(".") &&
        ![".gitignore", ".gitkeep"].includes(relativePath))
    ) {
      return FileCategory.TEMPORARY;
    }

    return FileCategory.UNKNOWN;
  }

  /**
   * Detect programming language for a file
   */
  private detectFileLanguage(
    relativePath: string,
    extension: string,
  ): string | undefined {
    const languageMap: Record<string, string> = {
      ".js": "javascript",
      ".jsx": "javascript-react",
      ".ts": "typescript",
      ".tsx": "typescript-react",
      ".py": "python",
      ".java": "java",
      ".go": "go",
      ".rs": "rust",
      ".c": "c",
      ".cpp": "cpp",
      ".h": "c",
      ".hpp": "cpp",
      ".cs": "csharp",
      ".php": "php",
      ".rb": "ruby",
      ".swift": "swift",
      ".kt": "kotlin",
      ".scala": "scala",
      ".html": "html",
      ".css": "css",
      ".scss": "scss",
      ".sass": "sass",
      ".less": "less",
      ".json": "json",
      ".xml": "xml",
      ".yaml": "yaml",
      ".yml": "yaml",
      ".toml": "toml",
      ".md": "markdown",
      ".sql": "sql",
      ".sh": "shell",
      ".bash": "shell",
      ".zsh": "shell",
      ".dockerfile": "dockerfile",
    };

    return languageMap[extension];
  }
}
