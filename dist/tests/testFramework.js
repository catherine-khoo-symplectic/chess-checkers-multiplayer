/**
 * Simple test framework
 */
export class TestFramework {
    constructor() {
        this.results = [];
        this.currentSuite = null;
    }
    describe(suiteName, testFunction) {
        this.currentSuite = suiteName;
        const suiteResults = {
            name: suiteName,
            tests: [],
            passed: 0,
            failed: 0
        };
        this.results.push(suiteResults);
        try {
            testFunction();
        }
        catch (error) {
            this.it('Suite execution', () => {
                throw error;
            });
        }
    }
    it(testName, testFunction) {
        const suite = this.results[this.results.length - 1];
        if (!suite)
            return;
        const test = {
            name: testName,
            passed: false,
            error: null
        };
        try {
            testFunction();
            test.passed = true;
            suite.passed++;
        }
        catch (error) {
            test.passed = false;
            test.error = error instanceof Error ? error.message : String(error);
            suite.failed++;
        }
        suite.tests.push(test);
    }
    expect(value) {
        const createExpectation = (shouldNegate = false) => ({
            toBe: (expected) => {
                const condition = value === expected;
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${shouldNegate ? 'not ' : ''}${expected}, but got ${value}`);
                }
            },
            toEqual: (expected) => {
                const condition = JSON.stringify(value) === JSON.stringify(expected);
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${shouldNegate ? 'not ' : ''}${JSON.stringify(expected)}, but got ${JSON.stringify(value)}`);
                }
            },
            toBeTrue: () => {
                const condition = value === true;
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${shouldNegate ? 'not ' : ''}true, but got ${value}`);
                }
            },
            toBeFalse: () => {
                const condition = value === false;
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${shouldNegate ? 'not ' : ''}false, but got ${value}`);
                }
            },
            toBeNull: () => {
                const condition = value === null;
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${shouldNegate ? 'not ' : ''}null, but got ${value}`);
                }
            },
            toBeGreaterThan: (expected) => {
                const condition = value > expected;
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${value} ${shouldNegate ? 'not ' : ''}to be greater than ${expected}`);
                }
            },
            toContain: (expected) => {
                const condition = value.includes(expected);
                if (shouldNegate ? condition : !condition) {
                    throw new Error(`Expected ${value} ${shouldNegate ? 'not ' : ''}to contain ${expected}`);
                }
            },
            not: createExpectation(!shouldNegate)
        });
        return createExpectation();
    }
    renderResults() {
        const container = document.getElementById('test-results');
        if (!container)
            return;
        container.innerHTML = '';
        this.results.forEach(suite => {
            const suiteDiv = document.createElement('div');
            suiteDiv.className = 'test-suite';
            const header = document.createElement('h2');
            header.textContent = suite.name;
            suiteDiv.appendChild(header);
            suite.tests.forEach(test => {
                const testDiv = document.createElement('div');
                testDiv.className = `test-result ${test.passed ? 'test-pass' : 'test-fail'}`;
                let content = `${test.passed ? '✓' : '✗'} ${test.name}`;
                if (!test.passed && test.error) {
                    content += ` - ${test.error}`;
                }
                testDiv.textContent = content;
                suiteDiv.appendChild(testDiv);
            });
            const summary = document.createElement('div');
            summary.className = 'test-result test-summary';
            summary.textContent = `${suite.passed} passed, ${suite.failed} failed`;
            suiteDiv.appendChild(summary);
            container.appendChild(suiteDiv);
        });
    }
    getTotalResults() {
        const totals = { passed: 0, failed: 0 };
        this.results.forEach(suite => {
            totals.passed += suite.passed;
            totals.failed += suite.failed;
        });
        return totals;
    }
}
//# sourceMappingURL=testFramework.js.map