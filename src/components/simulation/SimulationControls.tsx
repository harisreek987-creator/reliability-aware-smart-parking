import React from 'react';
import { Play, Pause, RotateCcw, Info, WifiOff, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { ScenarioPreset, SimSpeed, DataSource, ZoneId } from '../../types';

interface SimulationControlsProps {
  running: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  speed: SimSpeed;
  onSpeedChange: (speed: SimSpeed) => void;
  preset: ScenarioPreset;
  onPresetChange: (preset: ScenarioPreset) => void;
  seed: number;
  seedInput: string;
  onSeedInputChange: (val: string) => void;
  onApplySeed: () => void;
  dataSource: DataSource;
  onDataSourceChange: (source: DataSource) => void;
  errorRate: number;
  onErrorRateChange: (rate: number) => void;
  globalOutage: boolean;
  onGlobalOutageToggle: () => void;
  zoneOutages: Record<ZoneId, boolean>;
  onZoneOutageToggle: (zone: ZoneId) => void;
  advancedOpen: boolean;
  onAdvancedToggle: () => void;
  advancedSettings: {
    windowTicks: number;
    staleTtlSeconds: number;
    hysteresisPercent: number;
    arrivalRate: number;
  };
  onAdvancedSettingChange: (field: string, val: number) => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  onStart,
  onPause,
  onReset,
  speed,
  onSpeedChange,
  preset,
  onPresetChange,
  seedInput,
  onSeedInputChange,
  onApplySeed,
  dataSource,
  onDataSourceChange,
  errorRate,
  onErrorRateChange,
  globalOutage,
  onGlobalOutageToggle,
  zoneOutages,
  onZoneOutageToggle,
  advancedOpen,
  onAdvancedToggle,
  advancedSettings,
  onAdvancedSettingChange,
}) => {
  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md" aria-labelledby="controls-heading">
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm mb-gutter-sm border-b border-light-outline-variant">
        <div className="flex items-baseline gap-gutter-sm">
          <h2 id="controls-heading" className="font-headline text-headline-md text-navy">
            Simulation Controls
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
            Playback, fault injection &amp; inference mode
          </span>
        </div>
        {/* Compact Scenario Preset Selector */}
        <div className="flex items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant hidden sm:inline">Preset:</span>
          <div className="inline-flex rounded bg-light-surface-container-low p-0.5 border border-light-outline-variant" role="group" aria-label="Scenario preset">
            <button
              type="button"
              onClick={() => onPresetChange('normal')}
              className={`preset-btn px-2 py-0.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                preset === 'normal'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-navy'
              }`}
            >
              Normal Operation
            </button>
            <button
              type="button"
              onClick={() => onPresetChange('errors')}
              className={`preset-btn px-2 py-0.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                preset === 'errors'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-navy'
              }`}
            >
              Detection Errors
            </button>
            <button
              type="button"
              onClick={() => onPresetChange('outage')}
              className={`preset-btn px-2 py-0.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                preset === 'outage'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-navy'
              }`}
            >
              Network Outage
            </button>
          </div>
        </div>
      </header>

      {/* Playback & Speed Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm mb-gutter-sm">
        {/* Start / Pause / Reset */}
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-navy">Playback Controls</span>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              id="btn-start"
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span className="font-label text-label-md">Start</span>
            </button>

            <button
              id="btn-pause"
              type="button"
              onClick={onPause}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-navy hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent"
            >
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span className="font-label text-label-md">Pause</span>
            </button>

            <button
              id="btn-reset"
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-navy hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-label-md">Reset</span>
            </button>
          </div>
        </div>

        {/* Simulation Speed Selector */}
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-navy">Simulation Speed</span>
          <div className="inline-flex rounded bg-light-surface-container-low p-0.5 border border-light-outline-variant w-fit" role="group" aria-label="Simulation speed">
            {([1, 2, 4] as SimSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                className={`speed-btn px-gutter-md py-1 rounded-sm font-mono text-mono-sm transition-colors duration-state-change ${
                  speed === spd
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-navy'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Seed Input & Data Source Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm mb-gutter-sm">
        {/* Random Seed Input */}
        <div className="flex flex-col gap-1">
          <label htmlFor="seed-input" className="font-label text-label-md text-navy">
            Random Seed
          </label>
          <div className="flex items-center gap-gutter-xs">
            <input
              id="seed-input"
              type="number"
              value={seedInput}
              onChange={(e) => onSeedInputChange(e.target.value)}
              min="1"
              max="99999"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-mono text-mono-md text-navy focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              id="btn-apply-seed"
              type="button"
              onClick={onApplySeed}
              className="px-gutter-md py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-navy hover:bg-light-surface-container font-label text-label-md shrink-0 transition-colors duration-state-change"
            >
              Apply
            </button>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Reproducible arrival &amp; noise sequence.
          </p>
        </div>

        {/* Driver App Data Source Selector + Tooltip */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <span className="font-label text-label-md text-navy">Driver App Data Source</span>
            <div className="relative group inline-flex items-center">
              <button
                type="button"
                aria-label="Driver App Data Source info"
                className="text-light-on-surface-variant hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent rounded-full"
              >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <div role="tooltip" className="hidden group-hover:block group-focus-within:block absolute left-0 bottom-full mb-1.5 w-56 p-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-body text-body-sm shadow-md z-40">
                Reliability-Aware filters noisy frames and flags uncertain/stale bays; Baseline forwards raw CV detections.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 rounded bg-light-surface-container-low p-0.5 border border-light-outline-variant" role="group" aria-label="Driver app data source">
            <button
              id="src-reliability"
              type="button"
              onClick={() => onDataSourceChange('reliability-aware')}
              className={`px-gutter-sm py-1 rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
                dataSource === 'reliability-aware'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-navy'
              }`}
            >
              Reliability-Aware
            </button>
            <button
              id="src-baseline"
              type="button"
              onClick={() => onDataSourceChange('baseline')}
              className={`px-gutter-sm py-1 rounded-sm font-label text-label-md transition-colors duration-state-change text-center ${
                dataSource === 'baseline'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-navy'
              }`}
            >
              Baseline
            </button>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Switches phone feed between filtered &amp; raw CV output.
          </p>
        </div>
      </div>

      {/* Detection Error Rate Slider & Outage Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm mb-gutter-sm">
        {/* Detection Error Rate Slider + Tooltip */}
        <div className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-1">
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-label text-label-md text-navy">Detection Error Rate</span>
                <div className="relative group inline-flex items-center">
                  <button
                    type="button"
                    aria-label="Detection Error Rate info"
                    className="text-light-on-surface-variant hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent rounded-full"
                  >
                    <Info className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <div role="tooltip" className="hidden group-hover:block group-focus-within:block absolute left-0 bottom-full mb-1.5 w-56 p-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-body text-body-sm shadow-md z-40">
                    Injects per-frame computer-vision misclassification noise (e.g., shadows or occlusion causing false-vacant reads).
                  </div>
                </div>
              </div>
              <span id="error-rate-value" className="font-mono text-mono-md text-light-primary tabular-nums">
                {errorRate}%
              </span>
            </div>
            <input
              id="error-rate-slider"
              type="range"
              min="0"
              max="40"
              value={errorRate}
              step="1"
              onChange={(e) => onErrorRateChange(Number(e.target.value))}
              className="w-full h-1.5 bg-light-surface-container rounded-full accent-light-primary cursor-pointer"
            />
            <div className="flex items-center justify-between text-light-on-surface-variant">
              <span className="font-mono text-mono-sm">0%</span>
              <span className="font-mono text-mono-sm">20%</span>
              <span className="font-mono text-mono-sm">40%</span>
            </div>
          </label>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            False-vacant / false-occupied frame probability.
          </p>
        </div>

        {/* Global Network Outage & Individual Camera/Zone Outages + Tooltip */}
        <div className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-1.5">
              <WifiOff className="w-4 h-4 text-stale shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md text-navy">Global Network Outage</span>
              <div className="relative group inline-flex items-center">
                <button
                  type="button"
                  aria-label="Camera and Network Outage info"
                  className="text-light-on-surface-variant hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent rounded-full"
                >
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <div role="tooltip" className="hidden group-hover:block group-focus-within:block right-0 bottom-full mb-1.5 absolute w-60 p-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-body text-body-sm shadow-md z-40">
                  Global Network Outage severs the lot gateway (all feeds offline/stale). Zone pills disable individual zone cameras.
                </div>
              </div>
            </div>
            <button
              id="outage-toggle"
              type="button"
              role="switch"
              aria-checked={globalOutage}
              aria-label="Global Network Outage"
              onClick={onGlobalOutageToggle}
              className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent ${
                globalOutage ? 'bg-light-primary' : 'bg-light-surface-container-high'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-light-surface-container-lowest shadow-sm transition-transform duration-state-change ${
                  globalOutage ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Individual Camera / Zone Outage Pills */}
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">Camera Outages:</span>
            <div className="flex items-center gap-1">
              {(['A', 'B', 'C'] as ZoneId[]).map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => onZoneOutageToggle(zone)}
                  className={`zone-cam-btn px-2 py-0.5 rounded border font-label text-label-sm transition-colors duration-state-change ${
                    zoneOutages[zone]
                      ? 'border-offline-border bg-offline-bg text-offline'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-navy hover:bg-light-surface-container'
                  }`}
                >
                  Zone {zone}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Settings */}
      <div className="border border-light-outline-variant rounded-md bg-light-surface-container-lowest overflow-hidden">
        <button
          id="advanced-toggle-btn"
          type="button"
          aria-expanded={advancedOpen}
          aria-controls="advanced-settings-panel"
          onClick={onAdvancedToggle}
          className="w-full px-gutter-md py-1.5 flex items-center justify-between text-left hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <div className="flex items-center gap-gutter-sm">
            <SlidersHorizontal className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span className="font-label text-label-md text-navy">Advanced Settings</span>
            <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
              Verification window, stale TTL &amp; hysteresis
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-light-on-surface-variant transition-transform duration-state-change ${
              advancedOpen ? 'rotate-180' : 'rotate-0'
            }`}
            aria-hidden="true"
          />
        </button>

        {advancedOpen && (
          <div id="advanced-settings-panel" className="border-t border-light-outline-variant p-gutter-sm bg-light-surface-container-low">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <label htmlFor="adv-window" className="font-label text-label-sm text-navy">Window (ticks)</label>
                <input
                  id="adv-window"
                  type="number"
                  value={advancedSettings.windowTicks}
                  onChange={(e) => onAdvancedSettingChange('windowTicks', Number(e.target.value))}
                  min="2"
                  max="20"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-mono text-mono-sm text-navy"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <label htmlFor="adv-stale" className="font-label text-label-sm text-navy">Stale TTL (s)</label>
                <input
                  id="adv-stale"
                  type="number"
                  value={advancedSettings.staleTtlSeconds}
                  onChange={(e) => onAdvancedSettingChange('staleTtlSeconds', Number(e.target.value))}
                  min="5"
                  max="60"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-mono text-mono-sm text-navy"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <label htmlFor="adv-conf" className="font-label text-label-sm text-navy">Hysteresis (%)</label>
                <input
                  id="adv-conf"
                  type="number"
                  value={advancedSettings.hysteresisPercent}
                  onChange={(e) => onAdvancedSettingChange('hysteresisPercent', Number(e.target.value))}
                  min="50"
                  max="99"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-mono text-mono-sm text-navy"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <label htmlFor="adv-arrival" className="font-label text-label-sm text-navy">Arrival (veh/m)</label>
                <input
                  id="adv-arrival"
                  type="number"
                  value={advancedSettings.arrivalRate}
                  onChange={(e) => onAdvancedSettingChange('arrivalRate', Number(e.target.value))}
                  step="0.2"
                  min="0.5"
                  max="15"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-mono text-mono-sm text-navy"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
