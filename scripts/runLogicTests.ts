/**
 * Executes the framework-agnostic business-logic tests for real via tsx,
 * without needing npm install / Jest / a React Native toolchain. Run
 * with: npx tsx scripts/runLogicTests.ts
 *
 * See scripts/testShim.ts and __tests__/logic/README.md for why this
 * exists alongside the full Jest suite in __tests__/.
 */
import "../__tests__/logic/validation.test";
import "../__tests__/logic/search.test";
import "../__tests__/logic/conflict.test";
import "../__tests__/logic/idGeneratorAndDates.test";
import "../__tests__/logic/syncService.test";
import { runAll } from "./testShim";

runAll();
