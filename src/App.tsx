import React, { useState, useMemo } from 'react';
import { Header } from './components/layout/Header';
import { SimulationControls } from './components/simulation/SimulationControls';
import { MetricsComparison } from './components/metrics/MetricsComparison';
import { PhonePreview } from './components/phone/PhonePreview';
import { ExperimentResultsChart } from './components/research/ExperimentResultsChart';
import { ScenarioAnalysis } from './components/research/ScenarioCard';
import { ResearchFindings } from './components/research/ResearchFindings';
import { Methodology } from './components/research/Methodology';
import { Limitations } from './components/research/Limitations';
import { useSimulation } from './hooks/useSimulation';
import {
  ParkingSpace,
  ParkingStatus,
  MetricComparisonItem,
} from './types';
import { DisplayedStatus } from './engine';

function toUiStatus(status: DisplayedStatus): ParkingStatus {
  switch (status) {
    case 'AVAILABLE':
      return 'available';
    case 'OCCUPIED':
      return 'occupied';
    case 'UNCERTAIN':
      return 'uncertain';
    case 'STALE':
      return 'stale';
    case 'OFFLINE':
      return 'offline';
  }
}

function formatRatioPercent(val: number | null): string {
  return val === null ? '—' : `${(val * 100).toFixed(1)}%`;
}

function formatPercentValue(val: number | null): string {
  return val === null ? '—' : `${val.toFixed(1)}%`;
}

function formatLatency(val: number | null): string {
  return val === null ? '—' : `${val.toFixed(1)}t`;
}

export const App: React.FC = () => {
  const sim = useSimulation(4096);

  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [advancedSettings, setAdvancedSettings] = useState({
    windowTicks: 6,
    staleTtlSeconds: 10,
    hysteresisPercent: 75,
    arrivalRate: 0.35,
  });

  const handleAdvancedSettingChange = (field: string, val: number) => {
    setAdvancedSettings((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  // Map active feed (Baseline or Reliability-Aware) to 30 UI ParkingSpace items
  const displayedSpaces: ParkingSpace[] = useMemo(() => {
    const activeRec =
      sim.dataSource === 'reliability-aware'
        ? sim.snapshot.recommendations.reliabilityAware
        : sim.snapshot.recommendations.baseline;

    return sim.spacesMeta.map((meta) => {
      const status: ParkingStatus =
        sim.dataSource === 'reliability-aware'
          ? toUiStatus(sim.snapshot.reliabilityAware[meta.id].displayedStatus)
          : toUiStatus(sim.snapshot.baseline[meta.id].displayedStatus);

      return {
        id: meta.id,
        zone: meta.zone,
        status,
        recommended: activeRec.top?.spaceId === meta.id,
        alternative: activeRec.alternative?.spaceId === meta.id,
      };
    });
  }, [sim.dataSource, sim.snapshot, sim.spacesMeta]);

  // Feed Health Info derived from actual engine state
  const feedHealth = useMemo(() => {
    if (sim.dataSource === 'baseline') {
      return {
        label: sim.globalOutage ? 'LATCHED' : 'LIVE',
        badgeCls: sim.globalOutage
          ? 'bg-uncertain-bg text-uncertain border-uncertain-border'
          : 'bg-available-bg text-available border-available-border',
        dotCls: sim.globalOutage ? 'bg-uncertain' : 'bg-available',
        freshnessText: sim.globalOutage
          ? 'Outage (latched raw)'
          : `Tick ${sim.snapshot.tick}`,
      };
    }

    const raValues = Object.values(sim.snapshot.reliabilityAware);
    const anyOffline = raValues.some((s) => s.displayedStatus === 'OFFLINE');
    const anyStale = raValues.some((s) => s.displayedStatus === 'STALE');
    const maxAge = raValues.reduce((max, s) => Math.max(max, s.age), 0);

    if (sim.globalOutage || anyOffline) {
      return {
        label: 'OFFLINE',
        badgeCls: 'bg-offline-bg text-offline border-offline-border',
        dotCls: 'bg-offline',
        freshnessText: 'Gateway unreachable',
      };
    }
    if (anyStale) {
      return {
        label: 'STALE',
        badgeCls: 'bg-stale-bg text-stale border-stale-border',
        dotCls: 'bg-stale',
        freshnessText: `Max age ${maxAge}t`,
      };
    }
    return {
      label: 'LIVE',
      badgeCls: 'bg-available-bg text-available border-available-border',
      dotCls: 'bg-available',
      freshnessText: `Tick ${sim.snapshot.tick}`,
    };
  }, [sim.dataSource, sim.globalOutage, sim.snapshot]);

  // Recommendation Card Data derived from real RecommendationEngine
  const recommendation = useMemo(() => {
    const isRa = sim.dataSource === 'reliability-aware';
    const rec = isRa
      ? sim.snapshot.recommendations.reliabilityAware
      : sim.snapshot.recommendations.baseline;

    const top = rec.top;
    const alt = rec.alternative;

    if (!top) {
      return {
        spaceId: '—',
        zoneText: rec.emptyLabel || 'Awaiting Verification',
        reasonText:
          sim.globalOutage && isRa
            ? 'Global network outage active · reliability filter withholds unverified bays'
            : 'No eligible bay satisfies verification criteria yet',
        distanceText: '— m to entrance',
        durationText: sim.globalOutage && isRa ? 'No signal' : 'Unverified',
        alternativeText: 'None',
        badgeText: sim.globalOutage && isRa ? 'Feed Offline' : 'Awaiting',
        badgeCls:
          sim.globalOutage && isRa
            ? 'bg-offline-bg text-offline border-offline-border'
            : 'bg-uncertain-bg text-uncertain border-uncertain-border',
      };
    }

    const roleLabel = sim.driverRole === 'faculty' ? 'Faculty' : 'Student';

    if (!isRa) {
      return {
        spaceId: top.spaceId,
        zoneText: `Zone ${top.zone} · ${roleLabel}`,
        reasonText: 'Selected from latest raw CV frame · unverified against detection noise',
        distanceText: `${top.distance.toFixed(1)} m to entrance`,
        durationText: 'Raw frame',
        alternativeText: alt
          ? `${alt.spaceId} · Zone ${alt.zone} (${alt.distance.toFixed(1)} m)`
          : 'None',
        badgeText: 'Unverified',
        badgeCls: 'bg-uncertain-bg text-uncertain border-uncertain-border',
      };
    }

    const raSpace = sim.snapshot.reliabilityAware[top.spaceId];
    const stableTicks = sim.snapshot.tick - raSpace.confirmedSinceTick;

    return {
      spaceId: top.spaceId,
      zoneText: `Zone ${top.zone} · ${roleLabel}`,
      reasonText: `Verified AVAILABLE · conf ${(raSpace.lastAcceptedConfidence * 100).toFixed(0)}% · age ${raSpace.age}t`,
      distanceText: `${top.distance.toFixed(1)} m to entrance`,
      durationText: `Stable ${stableTicks}t`,
      alternativeText: alt
        ? `${alt.spaceId} · Zone ${alt.zone} (${alt.distance.toFixed(1)} m)`
        : 'None',
      badgeText: `Verified ${stableTicks}t`,
      badgeCls: 'bg-available-bg text-available border-available-border',
    };
  }, [sim.dataSource, sim.driverRole, sim.globalOutage, sim.snapshot]);

  const freeCount = useMemo(() => {
    return displayedSpaces.filter((s) => s.status === 'available').length;
  }, [displayedSpaces]);

  // Live metrics from MetricsTracker
  const metricsItems: MetricComparisonItem[] = useMemo(() => {
    const b = sim.snapshot.metrics.baseline;
    const r = sim.snapshot.metrics.reliabilityAware;

    return [
      {
        id: 'precision',
        name: 'Precision',
        iconName: 'crosshair',
        baselineVal: formatRatioPercent(b.precision),
        raVal: formatRatioPercent(r.precision),
        baselinePercent: b.precision !== null ? b.precision * 100 : 0,
        raPercent: r.precision !== null ? r.precision * 100 : 0,
      },
      {
        id: 'recall',
        name: 'Recall',
        iconName: 'scan-search',
        baselineVal: formatRatioPercent(b.recall),
        raVal: formatRatioPercent(r.recall),
        baselinePercent: b.recall !== null ? b.recall * 100 : 0,
        raPercent: r.recall !== null ? r.recall * 100 : 0,
      },
      {
        id: 'f1',
        name: 'F1-score',
        iconName: 'gauge',
        baselineVal: formatRatioPercent(b.f1),
        raVal: formatRatioPercent(r.f1),
        baselinePercent: b.f1 !== null ? b.f1 * 100 : 0,
        raPercent: r.f1 !== null ? r.f1 * 100 : 0,
      },
      {
        id: 'fvr',
        name: 'False-Vacant Rate',
        iconName: 'alert-triangle',
        baselineVal: formatRatioPercent(b.fvr),
        raVal: formatRatioPercent(r.fvr),
        baselinePercent: b.fvr !== null ? b.fvr * 100 : 0,
        raPercent: r.fvr !== null ? r.fvr * 100 : 0,
        raColorCls: 'text-available',
      },
      {
        id: 'coverage',
        name: 'Coverage',
        iconName: 'layers',
        baselineVal: formatPercentValue(b.coverage),
        raVal: formatPercentValue(r.coverage),
        baselinePercent: b.coverage !== null ? b.coverage : 0,
        raPercent: r.coverage !== null ? r.coverage : 0,
      },
    ];
  }, [sim.snapshot.metrics]);

  const bMetrics = sim.snapshot.metrics.baseline;
  const rMetrics = sim.snapshot.metrics.reliabilityAware;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* Top Header */}
      <Header running={sim.running} tick={sim.snapshot.tick} seed={sim.seed} />

      {/* Main Two-Column Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          {/* Left Side: Researcher Simulation Console (58% / 7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <SimulationControls
              running={sim.running}
              onStart={sim.start}
              onPause={sim.pause}
              onReset={sim.reset}
              speed={sim.speed}
              onSpeedChange={sim.setSpeed}
              preset={sim.preset}
              onPresetChange={sim.setPreset}
              seed={sim.seed}
              seedInput={sim.seedInput}
              onSeedInputChange={sim.setSeedInput}
              onApplySeed={sim.applySeed}
              dataSource={sim.dataSource}
              onDataSourceChange={sim.setDataSource}
              errorRate={sim.errorRatePercent}
              onErrorRateChange={sim.setErrorRate}
              globalOutage={sim.globalOutage}
              onGlobalOutageToggle={sim.toggleGlobalOutage}
              zoneOutages={sim.zoneOutages}
              onZoneOutageToggle={sim.toggleZoneOutage}
              advancedOpen={advancedOpen}
              onAdvancedToggle={() => setAdvancedOpen((prev) => !prev)}
              advancedSettings={advancedSettings}
              onAdvancedSettingChange={handleAdvancedSettingChange}
            />

            <MetricsComparison
              metrics={metricsItems}
              latencyBase={formatLatency(bMetrics.updateLatency)}
              latencyRa={formatLatency(rMetrics.updateLatency)}
              misleadingBase={String(bMetrics.misleadingRecommendations)}
              misleadingRa={String(rMetrics.misleadingRecommendations)}
              rollingFvrBase={formatRatioPercent(bMetrics.rolling30Fvr)}
              rollingFvrRa={formatRatioPercent(rMetrics.rolling30Fvr)}
              confusionBase={`${bMetrics.counts.tp}/${bMetrics.counts.fp}/${bMetrics.counts.fn}/${bMetrics.counts.tn}`}
              confusionRa={`${rMetrics.counts.tp}/${rMetrics.counts.fp}/${rMetrics.counts.fn}/${rMetrics.counts.tn}`}
              withheldRa={`${rMetrics.counts.wOcc} occ · ${rMetrics.counts.wVac} vac`}
              statusNote={
                sim.snapshot.tick === 0
                  ? 'Tick 0 · awaiting simulation output'
                  : `Live evaluation · ${sim.snapshot.tick} ticks (${sim.driverRole})`
              }
            />
          </div>

          {/* Right Side: Driver-Facing Mobile Phone Preview (42% / 5 cols) */}
          <PhonePreview
            dataSource={sim.dataSource}
            driverRole={sim.driverRole}
            onRoleChange={sim.setDriverRole}
            spaces={displayedSpaces}
            feedHealth={feedHealth}
            recommendation={recommendation}
            freeSpacesCount={freeCount}
          />
        </div>
      </main>

      {/* Research Results Section — Historical experiment data (not live simulation) */}
      <section className="max-w-[1440px] w-full mx-auto px-gutter-md lg:px-gutter-lg pb-gutter-lg">
        <div className="border-t border-light-outline-variant pt-gutter-lg mb-gutter-md">
          <h2 className="font-headline text-display-md-mobile lg:text-display-md text-navy mb-1">
            Research Results
          </h2>
          <p className="text-sm text-light-on-surface-variant mb-gutter-md">
            Pre-computed results from 35 deterministic runs (5 seeds × 7 scenario configurations, 300 ticks each).
            These are saved historical results — not live simulation output.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <ExperimentResultsChart />
          <ScenarioAnalysis />
          <ResearchFindings />
          <Methodology />
          <Limitations />
        </div>
      </section>
    </div>
  );
};

export default App;
