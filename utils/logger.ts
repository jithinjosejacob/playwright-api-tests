/**
 * logger.ts - Winston-based logger for API tests.
 *
 * Features:
 * - Console output (colorized)
 * - File output (logs/test-YYYY-MM-DD.log, rotates daily, keeps 14 days)
 * - Log level configurable via LOG_LEVEL env var (default: info)
 *
 * Usage: import { logger } from "./logger";
 *        logger.info("message", { data });
 */

// path: Node.js path module to build log directory path
import * as path from "path";
// winston: Popular Node.js logging library with multiple transports
import winston from "winston";
// winston-daily-rotate-file: Winston transport for daily rotating log files
import DailyRotateFile from "winston-daily-rotate-file";

const LOG_DIR = path.join(process.cwd(), "logs");

const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message }) => `[${timestamp}] [${level}] ${message}`),
);

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message }) => `[${timestamp}] [${level.toUpperCase()}] ${message}`),
);

const winstonLogger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    new DailyRotateFile({
      dirname: LOG_DIR,
      filename: "test-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      maxFiles: "14d",
      format: fileFormat,
    }),
  ],
});

function formatData(data?: unknown): string {
  if (data === undefined) return "";
  return typeof data === "object" ? " " + JSON.stringify(data) : " " + String(data);
}

export const logger = {
  debug(message: string, data?: unknown): void {
    winstonLogger.debug(message + formatData(data));
  },
  info(message: string, data?: unknown): void {
    winstonLogger.info(message + formatData(data));
  },
  warn(message: string, data?: unknown): void {
    winstonLogger.warn(message + formatData(data));
  },
  error(message: string, data?: unknown): void {
    winstonLogger.error(message + formatData(data));
  },
};
