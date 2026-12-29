import * as fs from 'fs';
import * as path from 'path';
import { createServer } from 'vite';

function assertFiniteOrNull(val, label) {
  if (val !== null && !Number.isFinite(val)) {
    throw new Error(`Invalid non-finite metric value for ${label}: ${val}`);
  }
}

function validateSummaryStats(stats, prefix) {
  const keys = [
    'precision',
    'recall',
    'f1',
    'fvr',
    'rolling30Fvr',
    'coverage',
    'updateLatency',
    'misleadingRecommendations',
  ];
  for (const k of keys) {
    assertFiniteOrNull(stats[k].mean, `${prefix}.${k}.mean`);
    assertFiniteOrNull(stats[k].stdDev, `${prefix}.${k}.stdDev`);
  }
}

function fmt(val, decimals = 4) {
  return val === null ? 'null' : val.toFixed(decimals);
}

async function main() {
  const server = await createServer({ server: { middlewareMode: true } });
  try {
    // 1. Run Phase 1, Phase 2, and Phase 4 Integration Tests
    const m1 = await server.ssrLoadModule('./src/engine/engineTest.ts');
    const r1 = m1.runAllTests();
    const m2 = await server.ssrLoadModule('./src/engine/phase2Test.ts');
    const r2 = m2.runPhase2Tests();
    const m4 = await server.ssrLoadModule('./src/engine/integrationTest.ts');
    const r4 = m4.runIntegrationSmokeTests();

    if (r1.failed > 0 || r2.failed > 0 || r4.failed > 0) {
      throw new Error(
        `Tests failed: Phase1=${r1.failed}, Phase2=${r2.failed}, Phase4=${r4.failed}`
      );
    }

    // 2. Execute 35-Run Experimental Protocol (S1-S4, 5 seeds, 300 ticks)
    const expMod = await server.ssrLoadModule('./src/engine/experiments.ts');
    const constMod = await server.ssrLoadModule('./src/engine/constants.ts');

    const resultsDir = path.resolve(process.cwd(), 'results');
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }

    const allScenarioResults = [];
    let totalRuns = 0;
    let totalTicks = 0;

    for (const scenario of expMod.PLANNED_SCENARIOS) {
      const res = expMod.runScenarioExperiment(
        scenario.id,
        constMod.EXPERIMENT_SEEDS,
        'student'
      );
      validateSummaryStats(res.summary.baseline, `${scenario.id}.baseline`);
      validateSummaryStats(res.summary.reliabilityAware, `${scenario.id}.ra`);

      for (const run of res.seedRuns) {
        totalRuns += 1;
        totalTicks += run.totalTicks;
        for (const pName of ['baseline', 'reliabilityAware']) {
          const pm = run.metrics[pName];
          assertFiniteOrNull(pm.precision, `${scenario.id}.${run.seed}.${pName}.precision`);
          assertFiniteOrNull(pm.recall, `${scenario.id}.${run.seed}.${pName}.recall`);
          assertFiniteOrNull(pm.f1, `${scenario.id}.${run.seed}.${pName}.f1`);
          assertFiniteOrNull(pm.fvr, `${scenario.id}.${run.seed}.${pName}.fvr`);
          assertFiniteOrNull(pm.rolling30Fvr, `${scenario.id}.${run.seed}.${pName}.rolling30Fvr`);
          assertFiniteOrNull(pm.coverage, `${scenario.id}.${run.seed}.${pName}.coverage`);
          assertFiniteOrNull(pm.updateLatency, `${scenario.id}.${run.seed}.${pName}.updateLatency`);
        }
      }
      allScenarioResults.push(res);
    }

    // Save experiment_results.json
    fs.writeFileSync(
      path.join(resultsDir, 'experiment_results.json'),
      JSON.stringify(allScenarioResults, null, 2),
      'utf8'
    );

    // Save experiment_summary.csv
    const csvHeader = [
      'scenario_id',
      'pipeline',
      'fvr_mean',
      'fvr_sd',
      'precision_mean',
      'precision_sd',
      'recall_mean',
      'recall_sd',
      'f1_mean',
      'f1_sd',
      'coverage_mean',
      'coverage_sd',
      'latency_mean',
      'latency_sd',
      'misleading_mean',
      'misleading_sd',
    ].join(',');

    const csvRows = [csvHeader];
    for (const res of allScenarioResults) {
      for (const pipeline of ['baseline', 'reliabilityAware']) {
        const s = res.summary[pipeline];
        csvRows.push(
          [
            res.scenario.id,
            pipeline,
            fmt(s.fvr.mean),
            fmt(s.fvr.stdDev),
            fmt(s.precision.mean),
            fmt(s.precision.stdDev),
            fmt(s.recall.mean),
            fmt(s.recall.stdDev),
            fmt(s.f1.mean),
            fmt(s.f1.stdDev),
            fmt(s.coverage.mean, 2),
            fmt(s.coverage.stdDev, 2),
            fmt(s.updateLatency.mean, 2),
            fmt(s.updateLatency.stdDev, 2),
            fmt(s.misleadingRecommendations.mean, 2),
            fmt(s.misleadingRecommendations.stdDev, 2),
          ].join(',')
        );
      }
    }
    fs.writeFileSync(
      path.join(resultsDir, 'experiment_summary.csv'),
      csvRows.join('\n'),
      'utf8'
    );

    // Save experiment_metadata.json
    const pkgJson = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
    );
    const metadata = {
      executedAt: new Date().toISOString(),
      softwareVersion: pkgJson.version || '0.1.0',
      driverRole: 'student',
      seeds: [...constMod.EXPERIMENT_SEEDS],
      totalScenarios: expMod.PLANNED_SCENARIOS.length,
      totalRuns,
      totalLogicalTicks: totalTicks,
      scenarios: expMod.PLANNED_SCENARIOS.map((s) => ({
        id: s.id,
        name: s.name,
        detectionErrorRate: s.detectionErrorRate,
        totalTicks: s.totalTicks,
        globalOutageWindow: s.globalOutageWindow,
        zoneOutageWindows: s.zoneOutageWindows,
      })),
    };
    fs.writeFileSync(
      path.join(resultsDir, 'experiment_metadata.json'),
      JSON.stringify(metadata, null, 2),
      'utf8'
    );

    console.log(`\nEXPERIMENTS COMPLETE: ${totalRuns} runs, ${totalTicks} logical ticks.`);
    console.log('SUMMARY TABLE:');
    for (const res of allScenarioResults) {
      const b = res.summary.baseline;
      const r = res.summary.reliabilityAware;
      console.log(
        `${res.scenario.id} | Base: FVR=${fmt(b.fvr.mean)}±${fmt(b.fvr.stdDev)} P=${fmt(b.precision.mean)} R=${fmt(b.recall.mean)} F1=${fmt(b.f1.mean)} Cov=${fmt(b.coverage.mean, 1)}% Lat=${fmt(b.updateLatency.mean, 2)}t Mis=${fmt(b.misleadingRecommendations.mean, 1)} | RA: FVR=${fmt(r.fvr.mean)}±${fmt(r.fvr.stdDev)} P=${fmt(r.precision.mean)} R=${fmt(r.recall.mean)} F1=${fmt(r.f1.mean)} Cov=${fmt(r.coverage.mean, 1)}% Lat=${fmt(r.updateLatency.mean, 2)}t Mis=${fmt(r.misleadingRecommendations.mean, 1)}`
      );
    }
  } finally {
    await server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
