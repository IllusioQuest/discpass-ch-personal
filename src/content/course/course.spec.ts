import { describe, expect, it } from 'vitest';
import { ancestorsOf, CONCEPT_BY_ID, CONCEPTS, SECTION_BY_ID, TOPICS } from './index';
import { STATEMENTS } from './statements';

describe('concept graph', () => {
  it('has unique ids', () => {
    expect(new Set(CONCEPTS.map((c) => c.id)).size).toBe(CONCEPTS.length);
  });

  it('has no dangling prerequisite edges', () => {
    for (const concept of CONCEPTS) {
      for (const dep of concept.deps) {
        expect(CONCEPT_BY_ID.has(dep), `${concept.id} → ${dep}`).toBe(true);
      }
    }
  });

  it('is acyclic', () => {
    for (const concept of CONCEPTS) {
      expect(ancestorsOf(concept.id)).not.toContain(concept.id);
    }
  });

  it('places every concept in an existing section', () => {
    for (const concept of CONCEPTS) {
      expect(SECTION_BY_ID.has(concept.section), concept.id).toBe(true);
    }
  });

  it('has a paraphrased statement for every concept and no orphans', () => {
    for (const concept of CONCEPTS) {
      expect(STATEMENTS.has(concept.id), concept.id).toBe(true);
    }
    for (const id of STATEMENTS.keys()) {
      expect(CONCEPT_BY_ID.has(id), `statement for unknown ${id}`).toBe(true);
    }
  });

  it('keeps math delimiters balanced', () => {
    for (const concept of CONCEPTS) {
      const dollars = (concept.statement.match(/\$/g) ?? []).length;
      expect(dollars % 2, concept.id).toBe(0);
    }
  });

  it('groups concepts into topics', () => {
    expect(TOPICS.length).toBeGreaterThan(30);
    expect(TOPICS.find((t) => t.id === '3.5')?.concepts.length).toBeGreaterThan(5);
  });
});
