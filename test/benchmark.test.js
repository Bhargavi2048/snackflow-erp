const { runBenchmarkScenario } = require('../src/services/benchmarkService');

async function main() {
    try {
        const results = await runBenchmarkScenario();
        if (results.summary.failed > 0) {
            console.error(`FAILED: ${results.summary.failed} checks failed.`);
            process.exit(1);
        } else {
            console.log(`SUCCESS: All ${results.summary.passed} benchmark verification checks passed perfectly!`);
            process.exit(0);
        }
    } catch (err) {
        console.error('Fatal benchmark error:', err);
        process.exit(1);
    }
}

main();
