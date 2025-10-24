import { TestSuite, IExpectation } from '../types.js';
/**
 * Simple test framework
 */
export declare class TestFramework {
    results: TestSuite[];
    currentSuite: string | null;
    constructor();
    describe(suiteName: string, testFunction: () => void): void;
    it(testName: string, testFunction: () => void): void;
    expect(value: any): IExpectation;
    renderResults(): void;
    getTotalResults(): {
        passed: number;
        failed: number;
    };
}
