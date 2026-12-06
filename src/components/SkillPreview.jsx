const GROUP_LABEL = {
  software: 'Software & Systems',
  hardware: 'Hardware & Engineering',
};

const terminalLines = [
  { text: '$ uname -a', cmd: true },
  { text: 'Linux amane-node 6.8.0-45-generic x86_64 GNU/Linux' },
  { text: '$ systemctl status serial-bridge', cmd: true },
  { text: '● serial-bridge.service — active (running)' },
  { text: '$ dmesg | grep ttyUSB', cmd: true },
  { text: '[ 12.480] usb 1-2: FTDI FT232R attached to ttyUSB0' },
];

const pythonLines = [
  <><b className="tok-key">import</b> serial, asyncio</>,
  <><b className="tok-key">from</b> collections <b className="tok-key">import</b> deque</>,
  <></>,
  <>buf = deque(maxlen=<b className="tok-num">64</b>)</>,
  <></>,
  <><b className="tok-key">async def</b> <b className="tok-fn">read_port</b>(port):</>,
  <>    reader, _ = <b className="tok-key">await</b> serial_asyncio.<b className="tok-fn">open_serial</b>(port, <b className="tok-num">115200</b>)</>,
  <>    <b className="tok-key">while</b> <b className="tok-num">True</b>:</>,
  <>        buf.<b className="tok-fn">append</b>(<b className="tok-key">await</b> reader.<b className="tok-fn">readline</b>())</>,
];

const cppLines = [
  <><b className="tok-key">#include</b> &lt;avr/io.h&gt;</>,
  <>volatile uint8_t ticks = <b className="tok-num">0</b>;</>,
  <></>,
  <><b className="tok-key">ISR</b>(TIMER1_COMPA_vect) {'{'}</>,
  <>    ticks++;  <i className="tok-com">// 1 kHz heartbeat</i></>,
  <>{'}'}</>,
  <></>,
  <><b className="tok-key">int</b> <b className="tok-fn">main</b>(<b className="tok-key">void</b>) {'{'}</>,
  <>    DDRB |= (<b className="tok-num">1</b> &lt;&lt; PB5);</>,
  <>    <b className="tok-key">for</b> (;;) PORTB ^= (<b className="tok-num">1</b> &lt;&lt; PB5);</>,
  <>{'}'}</>,
];

function TypedCode({ lines, tone }) {
  return (
    <pre className={`sim-code sim-code--${tone}`}>
      {lines.map((line, index) => (
        <span className="sim-code__line" key={index}>
          <span className="sim-code__num">{index + 1}</span>
          <span
            className="sim-code__text"
            style={{ animationDelay: `${0.15 + index * 0.26}s` }}
          >
            {line}
          </span>
        </span>
      ))}
    </pre>
  );
}

function LinuxSim() {
  return (
    <div className="sim sim--terminal">
      <div className="sim-terminal__bar">
        <i /><i /><i />
        <span>amane@node:~</span>
      </div>
      <pre className="sim-terminal__body">
        {terminalLines.map((line, index) => (
          <span
            key={index}
            className={`sim-line${line.cmd ? ' is-cmd' : ''}`}
            style={{ animationDelay: `${0.2 + index * 0.45}s` }}
          >
            {line.text}
          </span>
        ))}
        <span className="sim-caret" />
      </pre>
    </div>
  );
}

function PythonSim() {
  return (
    <div className="sim sim--python">
      <div className="sim-filebar">
        <span>sensor_bridge.py</span>
        <span className="sim-filebar__dot">●</span>
      </div>
      <TypedCode lines={pythonLines} tone="python" />
      <div className="sim-stream">
        <span className="sim-stream__live">LIVE</span>
        <span className="sim-stream__bars">
          <i /><i /><i /><i /><i /><i /><i /><i />
        </span>
        <span className="sim-stream__readout">ttyUSB0 · 115200 baud</span>
      </div>
    </div>
  );
}

function CppSim() {
  return (
    <div className="sim sim--cpp">
      <div className="sim-filebar">
        <span>main.cpp</span>
        <span className="sim-compile">Compiled 0 errors</span>
      </div>
      <TypedCode lines={cppLines} tone="cpp" />
    </div>
  );
}

function NetworkSim() {
  return (
    <div className="sim sim--network">
      <svg viewBox="0 0 440 220" role="presentation" className="sim-svg">
        <path className="net-link" d="M104 110 H 196" />
        <path className="net-link" d="M244 110 H 336" />
        <path className="net-link net-link--idle" d="M104 110 C 170 60, 270 60, 336 110" />

        <g className="net-node" transform="translate(68 110)">
          <circle r="26" />
          <text y="5">Client</text>
        </g>
        <g className="net-node net-node--hub" transform="translate(220 110)">
          <circle r="30" />
          <text y="5">GW</text>
        </g>
        <g className="net-node" transform="translate(372 110)">
          <circle r="26" />
          <text y="5">Node</text>
        </g>

        <circle className="net-packet net-packet--out" cx="104" cy="110" r="3.4" />
        <circle className="net-packet net-packet--out" cx="104" cy="110" r="3.4" style={{ animationDelay: '1.1s' }} />
        <circle className="net-packet net-packet--back" cx="336" cy="110" r="3.4" />
        <circle className="net-packet net-packet--back" cx="336" cy="110" r="3.4" style={{ animationDelay: '1.4s' }} />

        <text className="net-meta" x="68" y="168">10.0.0.2</text>
        <text className="net-meta" x="220" y="168">12 ms</text>
        <text className="net-meta" x="372" y="168">10.0.0.9</text>
      </svg>
    </div>
  );
}

function SolderingSim() {
  return (
    <div className="sim sim--pcb">
      <svg viewBox="0 0 440 220" role="presentation" className="sim-svg">
        <path className="pcb-trace" d="M40 170 H 130 V 120 H 210 V 60 H 300 V 130 H 400" />
        <path className="pcb-trace" d="M40 70 H 100 V 150 H 190 V 190 H 310 V 120" />
        <path className="pcb-trace" d="M260 40 V 100 H 360 V 170" />
        <path className="pcb-trace" d="M150 30 V 90 H 240" />

        <path className="pcb-flow" d="M40 170 H 130 V 120 H 210 V 60 H 300 V 130 H 400" />
        <path className="pcb-flow pcb-flow--delay" d="M40 70 H 100 V 150 H 190 V 190 H 310 V 120" />

        <g className="pcb-chip">
          <rect x="186" y="92" width="64" height="46" rx="6" />
          <text x="218" y="120">MCU</text>
        </g>

        <g className="pcb-joint"><circle cx="130" cy="120" r="5" /></g>
        <g className="pcb-joint"><circle cx="210" cy="60" r="5" /></g>
        <g className="pcb-joint"><circle cx="300" cy="130" r="5" /></g>
        <g className="pcb-joint"><circle cx="190" cy="190" r="5" /></g>
        <g className="pcb-joint"><circle cx="360" cy="170" r="5" /></g>
        <g className="pcb-joint"><circle cx="240" cy="90" r="5" /></g>
      </svg>
    </div>
  );
}

function MechatronicsSim() {
  return (
    <div className="sim sim--mecha">
      <svg viewBox="0 0 440 220" role="presentation" className="sim-svg">
        <g transform="translate(112 112)">
          <g className="gear">
            <circle className="gear__teeth" r="42" />
            <circle className="gear__body" r="29" />
            <circle className="gear__hub" r="8" />
          </g>
        </g>
        <g transform="translate(190 152)">
          <g className="gear gear--reverse">
            <circle className="gear__teeth" r="28" />
            <circle className="gear__body" r="18" />
            <circle className="gear__hub" r="5" />
          </g>
        </g>

        <g className="servo">
          <circle cx="300" cy="150" r="24" />
          <line x1="300" y1="150" x2="340" y2="150" />
          <circle cx="300" cy="150" r="3" />
        </g>

        <path className="pwm-wave" d="M300 72 H 318 V 36 H 336 V 72 H 354 V 36 H 372 V 72 H 390" />
        <text className="mecha-meta" x="300" y="98">PWM 50 Hz</text>
        <text className="mecha-meta" x="112" y="196">servo θ</text>
        <line className="mecha-axis" x1="286" y1="150" x2="392" y2="150" />
      </svg>
    </div>
  );
}

const SIMS = {
  linux: LinuxSim,
  python: PythonSim,
  cpp: CppSim,
  network: NetworkSim,
  soldering: SolderingSim,
  mechatronics: MechatronicsSim,
};

export default function SkillPreview({ skill }) {
  const Sim = SIMS[skill.id] ?? LinuxSim;

  return (
    <div className="skill-preview__body">
      <div className="skill-preview__stage" aria-hidden="true">
        <Sim />
      </div>
      <div className="skill-preview__copy">
        <span className="skill-preview__tag">{GROUP_LABEL[skill.group]}</span>
        <h3 className="skill-preview__title">{skill.label}</h3>
        <p className="skill-preview__blurb">{skill.blurb}</p>
      </div>
    </div>
  );
}
