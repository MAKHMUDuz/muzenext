/**
 * Compatibility entry point. The verified Episode 1 facts live in
 * `data/episode.ts`; this module re-exports them under the historical name
 * used by older imports.
 */
export {
  episodeFacts as historicalFacts,
  episodeFacts,
  getFact,
  requireFact,
} from "./episode";
