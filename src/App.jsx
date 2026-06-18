import React, { useEffect, useMemo, useState } from "react";
import {
  NETWORK_SCENARIOS,
  NETWORK_SIZE_OPTIONS,
  NETWORK_UNIT_OPTIONS,
  POWER_CURRENCY_OPTIONS,
  POWER_PRESETS,
  VIDEO_BITRATE_OPTIONS,
  VIDEO_DURATION_OPTIONS,
  VIDEO_PRESETS,
  VIDEO_SIZE_OPTIONS,
  VIDEO_TARGET_OPTIONS,
  calculateVideo,
  STORAGE_PRESETS,
  STORAGE_SCENARIOS,
  STORAGE_UNIT_OPTIONS,
  calculateNetwork,
  calculatePower,
  calculateStorage,
  formatBitrate,
  formatBytes,
  formatCompactSize,
  formatCurrencyAmount,
  formatDecimalSize,
  formatDuration,
  formatNumber,
  formatPercent,
} from "./lib/units.js";

const ROUTES = [
  { path: "/", label: "首页" },
  { path: "/storage", label: "存储" },
  { path: "/network", label: "网络" },
  { path: "/video", label: "视频" },
  { path: "/power", label: "电费" },
  { path: "/about", label: "关于" },
];

const HOME_CARDS = [
  {
    path: "/storage",
    title: "硬盘容量为什么变少了？",
    description: "TB / TiB、GB / GiB 的差别，一次说清。",
    meta: "存储容量语义换算",
  },
  {
    path: "/network",
    title: "宽带速度到底等于多少下载速度？",
    description: "Mbps 与 MB/s、实际吞吐和传输时间。",
    meta: "网络带宽与传输时间",
  },
  {
    path: "/network",
    title: "下载 / 传输一个文件需要多久？",
    description: "把文件大小、带宽和现实折扣放进一个公式。",
    meta: "现实估算",
  },
  {
    path: "/power",
    title: "设备 24 小时运行一年多少电费？",
    description: "W、kWh、日耗电与年成本的对应关系。",
    meta: "电费与 7x24 成本",
  },
  {
    path: "/video",
    title: "视频码率、文件大小、时长换算",
    description: "监控、点播和大文件传输都能用上。",
    meta: "网络相关估算",
  },
  {
    path: "/storage",
    title: "显示器 / 手机屏幕 PPI 计算",
    description: "后续版本可扩展到显示和打印场景。",
    meta: "扩展路线",
  },
];

const STORAGE_SCENARIO_COPY = {
  drive: "厂商标称容量通常按十进制算，系统里更常见的是二进制显示。",
  os: "系统界面显示经常会切到 TiB / GiB 口径，看起来会更小一些。",
  memory: "内存容量大多按二进制口径理解，和磁盘标称不是同一套。",
  file: "文件大小最好和存储单位区分开，不然很容易把 MB 和 MiB 混掉。",
};

const NETWORK_SCENARIO_COPY = {
  "wired-lan": "有线局域网通常接近理论值，但仍会受磁盘和协议开销影响。",
  wifi: "Wi‑Fi 受信号、干扰和路由器性能影响更明显。",
  public: "公网下载常受服务端限速、链路拥塞和地区差异影响。",
  vps: "VPS 和良好公网通常比家庭宽带更稳定，但并不等于满速。",
  vpn: "VPN / Tailscale / WireGuard 会多一层封装和加密开销。",
  crossborder: "跨境和晚高峰更容易被链路拥塞、丢包和绕路拖慢。",
  custom: "自定义折扣适合你已经知道环境表现的情况。",
};

const STORAGE_DEFAULTS = {
  value: 4,
  unit: "TB",
  scenario: "drive",
  preset: "4TB",
};

const NETWORK_DEFAULTS = {
  bandwidthValue: 1000,
  bandwidthUnit: "Mbps",
  sizeValue: 1,
  sizeUnit: "TiB",
  scenario: "wired-lan",
  efficiency: 85,
  preset: "1TiB-1000Mbps",
};

const VIDEO_DEFAULTS = {
  mode: "size",
  bitrateValue: 8,
  bitrateUnit: "Mbps",
  durationValue: 1,
  durationUnit: "h",
  sizeValue: 1,
  sizeUnit: "GB",
  audioBitrateValue: 128,
  audioBitrateUnit: "Kbps",
  overheadPercent: 1,
  preset: "8Mbps / 1h",
};

const POWER_DEFAULTS = {
  watt: 30,
  hoursPerDay: 24,
  daysPerYear: 365,
  price: 0.56,
  currency: "CNY",
  preset: "30W",
};

function App() {
  const [path, navigate] = useAppNavigation();
  const route = normalizeRoute(path);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  useEffect(() => {
    const titles = {
      "/": "SaneUnits",
      "/storage": "SaneUnits · 存储容量语义换算",
      "/network": "SaneUnits · 网络带宽与传输时间",
      "/video": "SaneUnits · 视频码率与文件大小",
      "/power": "SaneUnits · 电费与运行成本",
      "/about": "SaneUnits · 关于",
    };
    document.title = titles[route] ?? "SaneUnits";
  }, [route]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            SU
          </div>
          <div>
            <div className="brand-name">SaneUnits</div>
            <div className="brand-subtitle">不糊弄人的单位换算与现实估算工具</div>
          </div>
        </div>

        <nav className="side-nav" aria-label="主导航">
          {ROUTES.map((item) => (
            <NavLink key={item.path} to={item.path} active={route === item.path} onNavigate={navigate}>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <p>默认解释边界条件，不把理论值包装成现实值。</p>
          <ul>
            <li>TB ≠ TiB</li>
            <li>Mbps ≠ MB/s</li>
            <li>W ≠ kWh</li>
          </ul>
        </div>
      </aside>

      <div className="mobile-topbar">
        <div className="mobile-brand">
          <div className="brand-mark brand-mark-small" aria-hidden="true">
            SU
          </div>
          <div>
            <div className="brand-name">SaneUnits</div>
            <div className="brand-subtitle">单位解释与现实估算</div>
          </div>
        </div>
        <div className="mobile-nav" role="tablist" aria-label="主导航">
          {ROUTES.map((item) => (
            <NavLink key={item.path} to={item.path} active={route === item.path} onNavigate={navigate}>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      <main className="workspace">
        {route === "/" ? <HomePage onNavigate={navigate} /> : null}
        {route === "/storage" ? <StoragePage /> : null}
        {route === "/network" ? <NetworkPage /> : null}
        {route === "/video" ? <VideoPage /> : null}
        {route === "/power" ? <PowerPage /> : null}
        {route === "/about" ? <AboutPage /> : null}
      </main>
    </div>
  );
}

function HomePage({ onNavigate }) {
  return (
    <section className="page page-home">
      <header className="hero-block">
        <div>
          <h1>SaneUnits</h1>
          <p className="lead">
            一个不糊弄人的单位换算与现实估算工具。
            它不只告诉你结果，还会把单位、公式和现实损耗摆在一起。
          </p>
        </div>

        <div className="hero-metrics" aria-label="产品特性">
          <MetricBadge label="纯前端" value="0 后端" />
          <MetricBadge label="可分享" value="URL 状态" />
          <MetricBadge label="移动端" value="可直接用" />
        </div>
      </header>

      <div className="card-grid">
        {HOME_CARDS.map((card) => (
          <button key={card.title} className="home-card" type="button" onClick={() => onNavigate(card.path)}>
            <div className="home-card-meta">{card.meta}</div>
            <div className="home-card-title">{card.title}</div>
            <div className="home-card-desc">{card.description}</div>
            <div className="home-card-link">打开计算器</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function StoragePage() {
  const [state, setState] = useSyncedState("saneunits.storage", STORAGE_DEFAULTS, "/storage", decodeStorageState, encodeStorageState);
  const result = useMemo(() => calculateStorage(state.value, state.unit), [state.value, state.unit]);
  const scenarioCopy = STORAGE_SCENARIO_COPY[state.scenario] ?? STORAGE_SCENARIO_COPY.drive;
  const shareUrl = buildShareUrl("/storage", {
    value: state.value,
    unit: state.unit,
    scenario: state.scenario,
  });

  return (
    <section className="page">
      <PageHeader
        title="存储容量语义换算"
        description="把厂商标称容量、系统显示和二进制单位放进同一个语境里。"
      />

      <div className="calculator-grid calculator-grid-storage">
        <Panel title="输入" subtitle="数值、单位和使用场景">
          <FieldRow label="数值">
            <NumberInput
              value={state.value}
              min="0"
              step="0.1"
              onChange={(value) => setState((current) => ({ ...current, value, preset: "custom" }))}
            />
          </FieldRow>

          <FieldRow label="单位">
            <SelectInput
              value={state.unit}
              onChange={(value) => setState((current) => ({ ...current, unit: value, preset: "custom" }))}
              options={STORAGE_UNIT_OPTIONS}
            />
          </FieldRow>

          <FieldRow label="使用场景">
            <SelectInput
              value={state.scenario}
              onChange={(value) => setState((current) => ({ ...current, scenario: value, preset: "custom" }))}
              options={STORAGE_SCENARIOS}
            />
          </FieldRow>

          <div className="preset-stack">
            <div className="field-label">常用预设</div>
            <div className="preset-wrap">
              {STORAGE_PRESETS.map((preset) => (
                <ToggleChip
                  key={preset.label}
                  active={state.preset === preset.label}
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      value: preset.value,
                      unit: preset.unit,
                      preset: preset.label,
                    }))
                  }
                >
                  {preset.label}
                </ToggleChip>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="直接答案" subtitle="先给结论，再给解释" className="span-2">
          <div className="result-card">
            <div className="result-badge">结果</div>
            <div className="result-line">{result.directAnswer}</div>
            <div className="result-subline">操作系统常见二进制显示：约 {result.binaryDisplay}</div>
            <div className="result-subline">差异：{formatPercent(result.differencePercent)}</div>
          </div>

          <div className="stat-row">
            <StatBlock label="精确 bytes" value={formatBytes(result.exactBytes)} />
            <StatBlock label="二进制显示" value={result.binaryDisplay} />
            <StatBlock label="单位差异" value={formatPercent(result.differencePercent)} />
          </div>
        </Panel>

        <Panel title="单位解释" subtitle="先讲口径，再讲数字">
          <InfoBox
            tone="blue"
            title="你现在看到的口径"
            text={result.unitExplanation}
          />
          <div className="note-copy">{scenarioCopy}</div>
        </Panel>

        <Panel title="计算公式" subtitle="可直接复核">
          <FormulaBlock>{`bytes = 数值 × ${state.unit} 的换算系数`}</FormulaBlock>
          <FormulaBlock>{`二进制显示 = bytes ÷ 1024^n`}</FormulaBlock>
        </Panel>

        <Panel title="现实修正" subtitle="最容易被忽略的地方">
          <InfoBox
            tone="red"
            title="常见误区"
            text={result.realityNote}
          />
        </Panel>

        <Panel title="分享链接" subtitle="直接复制当前状态" className="span-2">
          <ShareLink url={shareUrl} />
        </Panel>
      </div>
    </section>
  );
}

function NetworkPage() {
  const [state, setState] = useSyncedState("saneunits.network", NETWORK_DEFAULTS, "/network", decodeNetworkState, encodeNetworkState);
  const result = useMemo(
    () =>
      calculateNetwork({
        bandwidthValue: state.bandwidthValue,
        bandwidthUnit: state.bandwidthUnit,
        sizeValue: state.sizeValue,
        sizeUnit: state.sizeUnit,
        efficiency: state.efficiency,
        scenario: state.scenario,
      }),
    [state.bandwidthValue, state.bandwidthUnit, state.sizeValue, state.sizeUnit, state.efficiency, state.scenario],
  );
  const scenarioCopy = NETWORK_SCENARIO_COPY[state.scenario] ?? NETWORK_SCENARIO_COPY.public;
  const shareUrl = buildShareUrl("/network", {
    bandwidthValue: state.bandwidthValue,
    bandwidthUnit: state.bandwidthUnit,
    sizeValue: state.sizeValue,
    sizeUnit: state.sizeUnit,
    scenario: state.scenario,
    efficiency: state.efficiency,
  });

  return (
    <section className="page">
      <PageHeader
        title="网络带宽与传输时间"
        description="把带宽、文件大小和现实吞吐放在一起，别再把 Mbps 当成 MB/s。"
      />

      <div className="calculator-grid">
        <Panel title="输入" subtitle="带宽、文件和现实折扣">
          <FieldRow label="带宽">
            <div className="inline-fields">
              <NumberInput
                value={state.bandwidthValue}
                min="0"
                step="1"
                onChange={(value) => setState((current) => ({ ...current, bandwidthValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.bandwidthUnit}
                onChange={(value) => setState((current) => ({ ...current, bandwidthUnit: value, preset: "custom" }))}
                options={NETWORK_UNIT_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label="文件大小">
            <div className="inline-fields">
              <NumberInput
                value={state.sizeValue}
                min="0"
                step="0.1"
                onChange={(value) => setState((current) => ({ ...current, sizeValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.sizeUnit}
                onChange={(value) => setState((current) => ({ ...current, sizeUnit: value, preset: "custom" }))}
                options={NETWORK_SIZE_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label="场景">
            <div className="preset-wrap preset-wrap-tight">
              {NETWORK_SCENARIOS.map((scenario) => (
                <ToggleChip
                  key={scenario.value}
                  active={state.scenario === scenario.value}
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      scenario: scenario.value,
                      efficiency: scenario.efficiency,
                      preset: scenario.value,
                    }))
                  }
                >
                  {scenario.label}
                </ToggleChip>
              ))}
            </div>
          </FieldRow>

          <FieldRow label="现实折扣 %">
            <div className="inline-fields">
              <NumberInput
                value={state.efficiency}
                min="1"
                max="100"
                step="1"
                onChange={(value) => setState((current) => ({ ...current, efficiency: value, scenario: "custom", preset: "custom" }))}
              />
              <div className="field-suffix">%</div>
            </div>
          </FieldRow>

          <div className="preset-stack">
            <div className="field-label">常用预设</div>
            <div className="preset-wrap">
              {NETWORK_PRESETS.map((preset) => (
                <ToggleChip
                  key={preset.label}
                  active={state.preset === preset.label}
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      bandwidthValue: preset.bandwidthValue,
                      bandwidthUnit: preset.bandwidthUnit,
                      sizeValue: preset.sizeValue,
                      sizeUnit: preset.sizeUnit,
                      scenario: preset.scenario,
                      efficiency: preset.efficiency,
                      preset: preset.label,
                    }))
                  }
                >
                  {preset.label}
                </ToggleChip>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="直接答案" subtitle="带宽、速度和时间" className="span-2">
          <div className="result-card">
            <div className="result-badge">结果</div>
            <div className="result-line">{result.theoryLine}</div>
            <div className="result-subline">理论传输时间：{result.theoreticalTimeLine}</div>
            <div className="result-subline">按 {formatPercent(result.efficiency)} 有效吞吐估算：{result.effectiveTimeLine}</div>
          </div>

          <div className="stat-row">
            <StatBlock label="理论 MB/s" value={`${formatNumber(result.theoreticalMBps, 2)} MB/s`} />
            <StatBlock label="理论 MiB/s" value={`${formatNumber(result.theoreticalMiBps, 2)} MiB/s`} />
            <StatBlock label="有效时间" value={result.effectiveTimeLine} />
          </div>
        </Panel>

        <Panel title="单位解释" subtitle="别把 bit 和 byte 混了">
          <InfoBox tone="blue" title="当前场景" text={scenarioCopy} />
          <div className="note-copy">
            Mbps 是 megabit per second，MB/s 是 megabyte per second。1 byte = 8 bits。
          </div>
        </Panel>

        <Panel title="计算公式" subtitle="可复核的那种">
          <FormulaBlock>{`速度（MB/s） = 带宽（Mbps） ÷ 8`}</FormulaBlock>
          <FormulaBlock>{`时间 = 文件大小 × 8 ÷ 带宽 ÷ 有效吞吐`}</FormulaBlock>
        </Panel>

        <Panel title="现实修正" subtitle="实际通常会慢一点">
          <InfoBox
            tone="red"
            title="常见影响因素"
            text={result.realityNote}
          />
        </Panel>

        <Panel title="分享链接" subtitle="直接复制当前状态" className="span-2">
          <ShareLink url={shareUrl} />
        </Panel>
      </div>
    </section>
  );
}

function PowerPage() {
  const [state, setState] = useSyncedState("saneunits.power", POWER_DEFAULTS, "/power", decodePowerState, encodePowerState);
  const result = useMemo(
    () =>
      calculatePower({
        watt: state.watt,
        hoursPerDay: state.hoursPerDay,
        daysPerYear: state.daysPerYear,
        price: state.price,
      }),
    [state.watt, state.hoursPerDay, state.daysPerYear, state.price],
  );
  const shareUrl = buildShareUrl("/power", {
    watt: state.watt,
    hours: state.hoursPerDay,
    days: state.daysPerYear,
    price: state.price,
    currency: state.currency,
  });

  return (
    <section className="page">
      <PageHeader
        title="电费与 7x24 运行成本"
        description="把功率换成电量，再把电量换成你能感受到的成本。"
      />

      <div className="calculator-grid">
        <Panel title="输入" subtitle="功率、运行时长和电价">
          <FieldRow label="功率">
            <div className="inline-fields">
              <NumberInput
                value={state.watt}
                min="0"
                step="1"
                onChange={(value) => setState((current) => ({ ...current, watt: value, preset: "custom" }))}
              />
              <div className="field-suffix">W</div>
            </div>
          </FieldRow>

          <FieldRow label="每天运行小时数">
            <NumberInput
              value={state.hoursPerDay}
              min="0"
              max="24"
              step="1"
              onChange={(value) => setState((current) => ({ ...current, hoursPerDay: value, preset: "custom" }))}
            />
          </FieldRow>

          <FieldRow label="每年运行天数">
            <NumberInput
              value={state.daysPerYear}
              min="0"
              max="366"
              step="1"
              onChange={(value) => setState((current) => ({ ...current, daysPerYear: value, preset: "custom" }))}
            />
          </FieldRow>

          <FieldRow label="电价">
            <div className="inline-fields">
              <NumberInput
                value={state.price}
                min="0"
                step="0.01"
                onChange={(value) => setState((current) => ({ ...current, price: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.currency}
                onChange={(value) => setState((current) => ({ ...current, currency: value, preset: "custom" }))}
                options={POWER_CURRENCY_OPTIONS}
              />
            </div>
          </FieldRow>

          <div className="preset-stack">
            <div className="field-label">常用预设</div>
            <div className="preset-wrap">
              {POWER_PRESETS.map((preset) => (
                <ToggleChip
                  key={preset.label}
                  active={state.preset === preset.label}
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      watt: preset.watt,
                      preset: preset.label,
                    }))
                  }
                >
                  {preset.label}
                </ToggleChip>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="直接答案" subtitle="日、月、年都给你算好" className="span-2">
          <div className="result-card">
            <div className="result-badge">结果</div>
            <div className="result-line">{result.directAnswer}</div>
            <div className="result-subline">每日耗电：{formatNumber(result.dailyKWh, 2)} kWh</div>
            <div className="result-subline">每年电费：{formatCurrencyAmount(result.annualCost, state.currency)}</div>
          </div>

          <div className="stat-row">
            <StatBlock label="每日耗电" value={`${formatNumber(result.dailyKWh, 2)} kWh`} />
            <StatBlock label="每月耗电" value={`${formatNumber(result.monthlyKWh, 2)} kWh`} />
            <StatBlock label="每年耗电" value={`${formatNumber(result.annualKWh, 2)} kWh`} />
          </div>
        </Panel>

        <Panel title="单位解释" subtitle="把功率和电量拆开">
          <InfoBox
            tone="blue"
            title="口径"
            text="W 是功率，kWh 是电量。设备越长时间开着，电量和成本就越高。"
          />
          <div className="note-copy">月度按 30 天粗算，更适合日常估算。</div>
        </Panel>

        <Panel title="计算公式" subtitle="三步就够了">
          <FormulaBlock>{`每日耗电 = W ÷ 1000 × 每天小时数`}</FormulaBlock>
          <FormulaBlock>{`每年耗电 = 每日耗电 × 每年天数`}</FormulaBlock>
          <FormulaBlock>{`电费 = kWh × 电价`}</FormulaBlock>
        </Panel>

        <Panel title="现实修正" subtitle="别只看功率铭牌">
          <InfoBox
            tone="red"
            title="常见误区"
            text={result.realityNote}
          />
        </Panel>

        <Panel title="分享链接" subtitle="直接复制当前状态" className="span-2">
          <ShareLink url={shareUrl} />
        </Panel>
      </div>
    </section>
  );
}

function VideoPage() {
  const [state, setState] = useSyncedState("saneunits.video", VIDEO_DEFAULTS, "/video", decodeVideoState, encodeVideoState);
  const result = useMemo(
    () =>
      calculateVideo({
        mode: state.mode,
        bitrateValue: state.bitrateValue,
        bitrateUnit: state.bitrateUnit,
        durationValue: state.durationValue,
        durationUnit: state.durationUnit,
        sizeValue: state.sizeValue,
        sizeUnit: state.sizeUnit,
        audioBitrateValue: state.audioBitrateValue,
        audioBitrateUnit: state.audioBitrateUnit,
        overheadPercent: state.overheadPercent,
      }),
    [
      state.mode,
      state.bitrateValue,
      state.bitrateUnit,
      state.durationValue,
      state.durationUnit,
      state.sizeValue,
      state.sizeUnit,
      state.audioBitrateValue,
      state.audioBitrateUnit,
      state.overheadPercent,
    ],
  );

  const shareUrl = buildShareUrl("/video", {
    mode: state.mode,
    bitrateValue: state.bitrateValue,
    bitrateUnit: state.bitrateUnit,
    durationValue: state.durationValue,
    durationUnit: state.durationUnit,
    sizeValue: state.sizeValue,
    sizeUnit: state.sizeUnit,
    audioBitrateValue: state.audioBitrateValue,
    audioBitrateUnit: state.audioBitrateUnit,
    overhead: state.overheadPercent,
  });

  const solvingBitrate = state.mode === "bitrate";
  const solvingDuration = state.mode === "duration";
  const solvingSize = state.mode === "size";

  return (
    <section className="page">
      <PageHeader
        title="视频码率与文件大小"
        description="码率、时长、文件大小——知道两个就能算第三个，音频和封装开销也不忘。"
      />

      <div className="calculator-grid">
        <Panel title="输入" subtitle="选择求解目标，填入已知量">
          <FieldRow label="求解目标">
            <div className="preset-wrap preset-wrap-tight">
              {VIDEO_TARGET_OPTIONS.map((target) => (
                <ToggleChip
                  key={target.value}
                  active={state.mode === target.value}
                  onClick={() => setState((current) => ({ ...current, mode: target.value, preset: "custom" }))}
                >
                  {target.label}
                </ToggleChip>
              ))}
            </div>
          </FieldRow>

          <FieldRow label={solvingBitrate ? "视频码率（求解中）" : "视频码率"}>
            <div className="inline-fields">
              <NumberInput
                value={state.bitrateValue}
                min="0"
                step="0.1"
                disabled={solvingBitrate}
                onChange={(value) => setState((current) => ({ ...current, bitrateValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.bitrateUnit}
                disabled={solvingBitrate}
                onChange={(value) => setState((current) => ({ ...current, bitrateUnit: value, preset: "custom" }))}
                options={VIDEO_BITRATE_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label={solvingDuration ? "时长（求解中）" : "时长"}>
            <div className="inline-fields">
              <NumberInput
                value={state.durationValue}
                min="0"
                step="0.1"
                disabled={solvingDuration}
                onChange={(value) => setState((current) => ({ ...current, durationValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.durationUnit}
                disabled={solvingDuration}
                onChange={(value) => setState((current) => ({ ...current, durationUnit: value, preset: "custom" }))}
                options={VIDEO_DURATION_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label={solvingSize ? "文件大小（求解中）" : "文件大小"}>
            <div className="inline-fields">
              <NumberInput
                value={state.sizeValue}
                min="0"
                step="0.1"
                disabled={solvingSize}
                onChange={(value) => setState((current) => ({ ...current, sizeValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.sizeUnit}
                disabled={solvingSize}
                onChange={(value) => setState((current) => ({ ...current, sizeUnit: value, preset: "custom" }))}
                options={VIDEO_SIZE_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label="音频码率">
            <div className="inline-fields">
              <NumberInput
                value={state.audioBitrateValue}
                min="0"
                step="1"
                onChange={(value) => setState((current) => ({ ...current, audioBitrateValue: value, preset: "custom" }))}
              />
              <SelectInput
                value={state.audioBitrateUnit}
                onChange={(value) => setState((current) => ({ ...current, audioBitrateUnit: value, preset: "custom" }))}
                options={VIDEO_BITRATE_OPTIONS}
              />
            </div>
          </FieldRow>

          <FieldRow label="封装开销 %">
            <div className="inline-fields">
              <NumberInput
                value={state.overheadPercent}
                min="0"
                max="100"
                step="0.5"
                onChange={(value) => setState((current) => ({ ...current, overheadPercent: value, preset: "custom" }))}
              />
              <div className="field-suffix">%</div>
            </div>
          </FieldRow>

          <div className="preset-stack">
            <div className="field-label">常用预设</div>
            <div className="preset-wrap">
              {VIDEO_PRESETS.map((preset) => (
                <ToggleChip
                  key={preset.label}
                  active={state.preset === preset.label}
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      mode: preset.mode,
                      bitrateValue: preset.bitrateValue ?? current.bitrateValue,
                      bitrateUnit: preset.bitrateUnit ?? current.bitrateUnit,
                      durationValue: preset.durationValue ?? current.durationValue,
                      durationUnit: preset.durationUnit ?? current.durationUnit,
                      sizeValue: preset.sizeValue ?? current.sizeValue,
                      sizeUnit: preset.sizeUnit ?? current.sizeUnit,
                      audioBitrateValue: preset.audioBitrateValue,
                      audioBitrateUnit: preset.audioBitrateUnit,
                      overheadPercent: preset.overheadPercent,
                      preset: preset.label,
                    }))
                  }
                >
                  {preset.label}
                </ToggleChip>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="直接答案" subtitle={`当前模式：${result.modeLabel}`} className="span-2">
          <div className="result-card">
            <div className="result-badge">结果</div>
            <div className="result-line">{result.directAnswer}</div>
            <div className="result-subline">{result.secondaryLine}</div>
            {result.warning ? (
              <div className="result-subline result-warning">{result.warning}</div>
            ) : null}
          </div>

          <div className="stat-row">
            <StatBlock label="视频码率" value={formatBitrate(result.displayVideoBps)} />
            <StatBlock label="时长" value={formatDuration(result.displayDurationSeconds)} />
            <StatBlock
              label="文件大小"
              value={`${formatDecimalSize(result.displaySizeBytes)} / ${formatCompactSize(result.displaySizeBytes)}`}
            />
          </div>
        </Panel>

        <Panel title="单位解释" subtitle="bit 和 byte 的口径差异">
          <InfoBox tone="blue" title="口径" text={result.unitExplanation} />
          <div className="note-copy">{result.summary}</div>
        </Panel>

        <Panel title="计算公式" subtitle="可直接复核">
          <FormulaBlock>{result.formula}</FormulaBlock>
        </Panel>

        <Panel title="现实修正" subtitle="估算不是真值">
          <InfoBox tone="red" title="常见影响因素" text={result.realityNote} />
        </Panel>

        <Panel title="分享链接" subtitle="直接复制当前状态" className="span-2">
          <ShareLink url={shareUrl} />
        </Panel>
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="page">
      <PageHeader
        title="关于 SaneUnits"
        description="它不是普通单位换算器，而是一个单位语义解释器和现实估算器。"
      />

      <div className="about-grid">
        <Panel title="产品原则" subtitle="这件事为什么要存在">
          <div className="stacked-copy">
            <p>准确换算结果只是起点。</p>
            <p>更重要的是把单位差异、公式和现实损耗解释清楚。</p>
            <p>普通用户能看懂，工程用户不会觉得敷衍。</p>
          </div>
        </Panel>

        <Panel title="隐私" subtitle="默认不收集输入内容">
          <div className="stacked-copy">
            <p>所有计算都在浏览器本地完成。</p>
            <p>状态通过 URL query 分享，偏好通过 localStorage 保存。</p>
            <p>没有账号、没有数据库、没有上传。</p>
          </div>
        </Panel>

        <Panel title="非目标" subtitle="第一版先不做这些">
          <div className="stacked-copy">
            <p>账号系统、历史同步、多用户协作。</p>
            <p>需要实时价格 API 的电价系统。</p>
            <p>复杂到失焦的全量单位百科。</p>
          </div>
        </Panel>
      </div>
    </section>
  );
}

function PageHeader({ title, description }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        <p className="lead compact">{description}</p>
      </div>
    </header>
  );
}

function Panel({ title, subtitle, children, className = "" }) {
  return (
    <section className={`panel ${className}`.trim()}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function MetricBadge({ label, value }) {
  return (
    <div className="metric-badge">
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

function StatBlock({ label, value }) {
  return (
    <div className="stat-block">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

function InfoBox({ tone, title, text }) {
  return (
    <div className={`info-box tone-${tone}`}>
      <div className="info-title">{title}</div>
      <div className="info-text">{text}</div>
    </div>
  );
}

function FormulaBlock({ children }) {
  return <div className="formula-block">{children}</div>;
}

function FieldRow({ label, children }) {
  return (
    <label className="field-row">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function ToggleChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      className={`chip ${active ? "chip-active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

function NumberInput({ value, onChange, ...props }) {
  return (
    <input
      className="input input-number"
      type="number"
      inputMode="decimal"
      value={Number.isFinite(value) ? value : ""}
      onChange={(event) => onChange(parseNumber(event.target.value, value))}
      {...props}
    />
  );
}

function SelectInput({ value, onChange, options, ...props }) {
  return (
    <select className="input input-select" value={value} onChange={(event) => onChange(event.target.value)} {...props}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function ShareLink({ url }) {
  const [copyState, setCopyState] = useState("复制链接");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopyState("已复制");
      window.setTimeout(() => setCopyState("复制链接"), 1800);
    } catch {
      setCopyState("复制失败");
      window.setTimeout(() => setCopyState("复制链接"), 1800);
    }
  };

  return (
    <div className="share-link">
      <input className="input share-input" value={url} readOnly />
      <button type="button" className="button" onClick={handleCopy}>
        {copyState}
      </button>
    </div>
  );
}

function NavLink({ to, active, onNavigate, children }) {
  return (
    <a
      className={`nav-link ${active ? "nav-link-active" : ""}`}
      href={to}
      aria-current={active ? "page" : undefined}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(to);
      }}
    >
      {children}
    </a>
  );
}

function useAppNavigation() {
  const [path, setPath] = useState(() => currentPath());

  useEffect(() => {
    const handlePopState = () => setPath(currentPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (nextPath) => {
    if (nextPath === currentPath()) return;
    window.history.pushState({}, "", nextPath);
    setPath(currentPath());
  };

  return [path, navigate];
}

function useSyncedState(storageKey, defaults, pathname, decode, encode) {
  const [state, setState] = useState(() => {
    const fromQuery = decode(new URLSearchParams(window.location.search));
    const fromStorage = readStoredState(storageKey);
    return {
      ...defaults,
      ...(fromStorage ?? {}),
      ...(fromQuery ?? {}),
    };
  });

  useEffect(() => {
    writeStoredState(storageKey, state);
    const query = encode(state);
    const nextUrl = query ? `${pathname}?${query}` : pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState({}, "", nextUrl);
    }
  }, [state, storageKey, pathname, encode]);

  return [state, setState];
}

function decodeStorageState(params) {
  const value = parseNumber(params.get("value"));
  const unit = params.get("unit");
  const scenario = params.get("scenario");
  const preset = params.get("preset");

  return {
    value: Number.isFinite(value) ? value : STORAGE_DEFAULTS.value,
    unit: STORAGE_UNIT_OPTIONS.some((item) => item.value === unit) ? unit : STORAGE_DEFAULTS.unit,
    scenario: STORAGE_SCENARIOS.some((item) => item.value === scenario) ? scenario : STORAGE_DEFAULTS.scenario,
    preset: preset ?? STORAGE_DEFAULTS.preset,
  };
}

function encodeStorageState(state) {
  const params = new URLSearchParams();
  params.set("value", String(state.value));
  params.set("unit", state.unit);
  params.set("scenario", state.scenario);
  return params.toString();
}

function decodeNetworkState(params) {
  const bandwidthValue = parseNumber(params.get("bandwidthValue"));
  const bandwidthUnit = params.get("bandwidthUnit");
  const sizeValue = parseNumber(params.get("sizeValue"));
  const sizeUnit = params.get("sizeUnit");
  const scenario = params.get("scenario");
  const efficiency = parseNumber(params.get("efficiency"));
  const preset = params.get("preset");

  return {
    bandwidthValue: Number.isFinite(bandwidthValue) ? bandwidthValue : NETWORK_DEFAULTS.bandwidthValue,
    bandwidthUnit: NETWORK_UNIT_OPTIONS.some((item) => item.value === bandwidthUnit) ? bandwidthUnit : NETWORK_DEFAULTS.bandwidthUnit,
    sizeValue: Number.isFinite(sizeValue) ? sizeValue : NETWORK_DEFAULTS.sizeValue,
    sizeUnit: NETWORK_SIZE_OPTIONS.some((item) => item.value === sizeUnit) ? sizeUnit : NETWORK_DEFAULTS.sizeUnit,
    scenario: NETWORK_SCENARIOS.some((item) => item.value === scenario) ? scenario : NETWORK_DEFAULTS.scenario,
    efficiency: Number.isFinite(efficiency) ? efficiency : NETWORK_DEFAULTS.efficiency,
    preset: preset ?? NETWORK_DEFAULTS.preset,
  };
}

function encodeNetworkState(state) {
  const params = new URLSearchParams();
  params.set("bandwidthValue", String(state.bandwidthValue));
  params.set("bandwidthUnit", state.bandwidthUnit);
  params.set("sizeValue", String(state.sizeValue));
  params.set("sizeUnit", state.sizeUnit);
  params.set("scenario", state.scenario);
  params.set("efficiency", String(state.efficiency));
  return params.toString();
}

function decodePowerState(params) {
  const watt = parseNumber(params.get("watt"));
  const hoursPerDay = parseNumber(params.get("hours"));
  const daysPerYear = parseNumber(params.get("days"));
  const price = parseNumber(params.get("price"));
  const currency = params.get("currency");
  const preset = params.get("preset");

  return {
    watt: Number.isFinite(watt) ? watt : POWER_DEFAULTS.watt,
    hoursPerDay: Number.isFinite(hoursPerDay) ? hoursPerDay : POWER_DEFAULTS.hoursPerDay,
    daysPerYear: Number.isFinite(daysPerYear) ? daysPerYear : POWER_DEFAULTS.daysPerYear,
    price: Number.isFinite(price) ? price : POWER_DEFAULTS.price,
    currency: POWER_CURRENCY_OPTIONS.some((item) => item.value === currency) ? currency : POWER_DEFAULTS.currency,
    preset: preset ?? POWER_DEFAULTS.preset,
  };
}

function encodePowerState(state) {
  const params = new URLSearchParams();
  params.set("watt", String(state.watt));
  params.set("hours", String(state.hoursPerDay));
  params.set("days", String(state.daysPerYear));
  params.set("price", String(state.price));
  params.set("currency", state.currency);
  return params.toString();
}

function decodeVideoState(params) {
  const mode = params.get("mode");
  const bitrateValue = parseNumber(params.get("bitrateValue"));
  const bitrateUnit = params.get("bitrateUnit");
  const durationValue = parseNumber(params.get("durationValue"));
  const durationUnit = params.get("durationUnit");
  const sizeValue = parseNumber(params.get("sizeValue"));
  const sizeUnit = params.get("sizeUnit");
  const audioBitrateValue = parseNumber(params.get("audioBitrateValue"));
  const audioBitrateUnit = params.get("audioBitrateUnit");
  const overheadPercent = parseNumber(params.get("overhead"));
  const preset = params.get("preset");

  return {
    mode: VIDEO_TARGET_OPTIONS.some((item) => item.value === mode) ? mode : VIDEO_DEFAULTS.mode,
    bitrateValue: Number.isFinite(bitrateValue) ? bitrateValue : VIDEO_DEFAULTS.bitrateValue,
    bitrateUnit: VIDEO_BITRATE_OPTIONS.some((item) => item.value === bitrateUnit) ? bitrateUnit : VIDEO_DEFAULTS.bitrateUnit,
    durationValue: Number.isFinite(durationValue) ? durationValue : VIDEO_DEFAULTS.durationValue,
    durationUnit: VIDEO_DURATION_OPTIONS.some((item) => item.value === durationUnit) ? durationUnit : VIDEO_DEFAULTS.durationUnit,
    sizeValue: Number.isFinite(sizeValue) ? sizeValue : VIDEO_DEFAULTS.sizeValue,
    sizeUnit: VIDEO_SIZE_OPTIONS.some((item) => item.value === sizeUnit) ? sizeUnit : VIDEO_DEFAULTS.sizeUnit,
    audioBitrateValue: Number.isFinite(audioBitrateValue) ? audioBitrateValue : VIDEO_DEFAULTS.audioBitrateValue,
    audioBitrateUnit: VIDEO_BITRATE_OPTIONS.some((item) => item.value === audioBitrateUnit) ? audioBitrateUnit : VIDEO_DEFAULTS.audioBitrateUnit,
    overheadPercent: Number.isFinite(overheadPercent) ? overheadPercent : VIDEO_DEFAULTS.overheadPercent,
    preset: preset ?? VIDEO_DEFAULTS.preset,
  };
}

function encodeVideoState(state) {
  const params = new URLSearchParams();
  params.set("mode", state.mode);
  params.set("bitrateValue", String(state.bitrateValue));
  params.set("bitrateUnit", state.bitrateUnit);
  params.set("durationValue", String(state.durationValue));
  params.set("durationUnit", state.durationUnit);
  params.set("sizeValue", String(state.sizeValue));
  params.set("sizeUnit", state.sizeUnit);
  params.set("audioBitrateValue", String(state.audioBitrateValue));
  params.set("audioBitrateUnit", state.audioBitrateUnit);
  params.set("overhead", String(state.overheadPercent));
  return params.toString();
}

function currentPath() {
  return normalizeRoute(window.location.pathname);
}

function normalizeRoute(pathname) {
  if (pathname === "/storage" || pathname === "/network" || pathname === "/video" || pathname === "/power" || pathname === "/about") {
    return pathname;
  }
  return "/";
}

function parseNumber(value, fallback = Number.NaN) {
  if (value === null || value === "") return Number.NaN;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readStoredState(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStoredState(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage failures.
  }
}

function buildShareUrl(pathname, state) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}`;
}

const NETWORK_PRESETS = [
  {
    label: "1TiB / 1000Mbps",
    bandwidthValue: 1000,
    bandwidthUnit: "Mbps",
    sizeValue: 1,
    sizeUnit: "TiB",
    scenario: "wired-lan",
    efficiency: 85,
  },
  {
    label: "100GB / 1000Mbps",
    bandwidthValue: 1000,
    bandwidthUnit: "Mbps",
    sizeValue: 100,
    sizeUnit: "GB",
    scenario: "wired-lan",
    efficiency: 90,
  },
  {
    label: "1TB / 2.5Gbps",
    bandwidthValue: 2.5,
    bandwidthUnit: "Gbps",
    sizeValue: 1,
    sizeUnit: "TB",
    scenario: "wired-lan",
    efficiency: 95,
  },
  {
    label: "100GB / VPN",
    bandwidthValue: 500,
    bandwidthUnit: "Mbps",
    sizeValue: 100,
    sizeUnit: "GB",
    scenario: "vpn",
    efficiency: 70,
  },
];

export { App };
