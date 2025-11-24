/**
 * @module common
 * @description Common types and utilities used across the AI agent system
 */

/**
 * Represents a unique identifier for various entities in the system
 * @example
 * ```typescript
 * const userId: UUID = '123e4567-e89b-12d3-a456-426614174000';
 * const sessionId: UUID = generateUUID();
 * ```
 */
export type UUID = string;

/**
 * Represents a timestamp in ISO 8601 format
 * @example
 * ```typescript
 * const createdAt: Timestamp = '2023-12-01T10:30:00.000Z';
 * ```
 */
export type Timestamp = string;

/**
 * Basic status indicators for operations and entities
 */
export type Status =
  | "pending"
  | "in_progress"
  | "completed"
  | "failed"
  | "cancelled";

/**
 * Log levels for debugging and monitoring
 */
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

/**
 * Generic key-value pair storage
 * @example
 * ```typescript
 * const metadata: Metadata = {
 *   'model': 'gpt-4',
 *   'temperature': '0.7',
 *   'custom-field': 'value'
 * };
 * ```
 */
export type Metadata = Record<string, string | number | boolean>;

/**
 * File system path representation
 * @example
 * ```typescript
 * const projectPath: FilePath = '/Users/developer/my-project';
 * const relativePath: FilePath = './src/components';
 * ```
 */
export type FilePath = string;

/**
 * JSON serializable value types
 * @example
 * ```typescript
 * const config: JsonValue = {
 *   setting: true,
 *   count: 42,
 *   items: ['a', 'b', 'c']
 * };
 * ```
 */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | JsonValue[]
  | { [key: string]: JsonValue };

/**
 * JSON object representation
 */
export type JsonObject = Record<string, JsonValue>;

/**
 * Error levels for classification
 */
export type ErrorLevel = "low" | "medium" | "high" | "critical";

/**
 * Priority levels for tasks and operations
 */
export type Priority = "low" | "normal" | "high" | "urgent";

/**
 * Generic result wrapper for operations that may fail
 * @template T - The success type
 * @template E - The error type (defaults to Error)
 * @example
 * ```typescript
 * const result: Result<string, Error> = await tryOperation();
 *
 * if (result.success) {
 *   console.log(result.data); // string
 * } else {
 *   console.error(result.error); // Error
 * }
 * ```
 */
export interface Result<T, E = Error> {
  /** Whether the operation was successful */
  success: boolean;
  /** The successful result data */
  data?: T;
  /** The error if operation failed */
  error?: E;
  /** Additional metadata about the result */
  metadata?: Metadata;
}

/**
 * Progress information for long-running operations
 * @example
 * ```typescript
 * const progress: Progress = {
 *   current: 45,
 *   total: 100,
 *   percentage: 45,
 *   message: 'Processing files...',
 *   estimatedTimeRemaining: 120
 * };
 * ```
 */
export interface Progress {
  /** Current progress value */
  current: number;
  /** Total value for completion */
  total: number;
  /** Percentage completion (0-100) */
  percentage: number;
  /** Human-readable progress message */
  message: string;
  /** Estimated seconds remaining (optional) */
  estimatedTimeRemaining?: number;
}

/**
 * Pagination parameters for list operations
 * @example
 * ```typescript
 * const pagination: PaginationParams = {
 *   page: 1,
 *   limit: 20,
 *   sortBy: 'createdAt',
 *   sortOrder: 'desc'
 * };
 * ```
 */
export interface PaginationParams {
  /** Page number (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Field to sort by */
  sortBy?: string;
  /** Sort order */
  sortOrder?: "asc" | "desc";
}

/**
 * Paginated response wrapper
 * @template T - The type of items in the data array
 * @example
 * ```typescript
 * const response: PaginatedResponse<User> = {
 *   data: [user1, user2],
 *   pagination: {
 *     page: 1,
 *     limit: 20,
 *     total: 150,
 *     totalPages: 8,
 *     hasNext: true,
 *     hasPrev: false
 *   }
 * };
 * ```
 */
export interface PaginatedResponse<T> {
  /** Array of items */
  data: T[];
  /** Pagination metadata */
  pagination: {
    /** Current page number */
    page: number;
    /** Items per page */
    limit: number;
    /** Total number of items */
    total: number;
    /** Total number of pages */
    totalPages: number;
    /** Whether there's a next page */
    hasNext: boolean;
    /** Whether there's a previous page */
    hasPrev: boolean;
  };
}

/**
 * Generic interface for entities with timestamps
 * @example
 * ```typescript
 * interface Document extends Timestamped {
 *   title: string;
 *   content: string;
 * }
 * ```
 */
export interface Timestamped {
  /** Creation timestamp */
  createdAt: Timestamp;
  /** Last update timestamp */
  updatedAt: Timestamp;
}

/**
 * Interface for entities that can be soft deleted
 * @example
 * ```typescript
 * interface User extends SoftDeletable {
 *   name: string;
 *   email: string;
 * }
 * ```
 */
export interface SoftDeletable {
  /** Whether the entity is soft deleted */
  isDeleted: boolean;
  /** When the entity was soft deleted */
  deletedAt?: Timestamp;
}

/**
 * Geographic coordinates
 * @example
 * ```typescript
 * const coordinates: Coordinates = {
 *   latitude: 40.7128,
 *   longitude: -74.0060
 * };
 * ```
 */
export interface Coordinates {
  /** Latitude coordinate (-90 to 90) */
  latitude: number;
  /** Longitude coordinate (-180 to 180) */
  longitude: number;
}

/**
 * Version information
 * @example
 * ```typescript
 * const version: Version = {
 *   major: 1,
 *   minor: 2,
 *   patch: 3,
 *   prerelease: 'beta',
 *   build: '20231201'
 * };
 * ```
 */
export interface Version {
  /** Major version number */
  major: number;
  /** Minor version number */
  minor: number;
  /** Patch version number */
  patch: number;
  /** Pre-release identifier (optional) */
  prerelease?: string;
  /** Build metadata (optional) */
  build?: string;
}
