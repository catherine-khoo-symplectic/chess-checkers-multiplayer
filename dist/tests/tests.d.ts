export declare function runAllTests(): void;
declare global {
    interface Window {
        runAllTests: typeof runAllTests;
    }
}
