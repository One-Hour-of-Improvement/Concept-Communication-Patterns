(function () {
  'use strict';

  var TERMS = {
    'Temporal Coupling': {
      full: 'Temporal Coupling (Synchronous Blocking Dependency)',
      short: 'When caller and callee must both be online and responsive at the exact same instant for a request to succeed.',
      analogy: 'A live phone call: if the other person doesn\'t pick up right now, you sit on hold and can\'t finish your task.',
      detail: 'Synchronous RPC creates tight temporal coupling—every downstream slowdown or outage immediately stalls the caller\'s thread pool. Asynchronous queues break temporal coupling by letting producers finish even if consumers are temporarily down.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="14" y="22" width="84" height="38" rx="6" fill="#eff6ff" stroke="#2563eb"/><text x="56" y="45" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e3a8a">Caller</text><path d="M98 36 H214" stroke="#dc2626" stroke-width="2"/><polygon points="214,32 222,36 214,40" fill="#dc2626"/><text x="160" y="28" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b91c1c">Blocked waiting...</text><path d="M222 48 H106" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/><rect x="224" y="22" width="82" height="38" rx="6" fill="#fef2f2" stroke="#dc2626"/><text x="265" y="45" text-anchor="middle" font-size="10.5" font-weight="800" fill="#991b1b">Slow API</text></svg>'
    },
    'Tail at Scale': {
      full: 'Tail Latency Amplification (Fan-Out Tail-at-Scale)',
      short: 'When parallel calls to N services multiply the chance that at least one slow outlier stalls the whole response.',
      analogy: 'Waiting for 10 friends to meet for dinner: even if each friend is on time 99% of the time, there is a ~10% chance at least one person is late!',
      detail: 'Formula: P(slow) = 1 − (1 − p)^N. Calling 10 services in parallel where each has a 1% chance (p99) of taking >50ms means 1 − 0.99^10 = 9.6% of user requests hit the tail! Mitigate by capping fan-out width, using hedged requests, and enforcing strict deadlines.',
      svg: '<svg viewBox="0 0 320 86" font-family="Inter,sans-serif"><rect x="14" y="16" width="128" height="54" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="78" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065f46">1 Service (p99)</text><text x="78" y="54" text-anchor="middle" font-size="9.5" fill="#047857">1% slow calls</text><path d="M142 43 H172" stroke="#475569" stroke-width="2"/><polygon points="172,39 180,43 172,47" fill="#475569"/><rect x="182" y="16" width="124" height="54" rx="6" fill="#fef2f2" stroke="#dc2626"/><text x="244" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="#991b1b">10 Parallel Calls</text><text x="244" y="54" text-anchor="middle" font-size="9.5" font-weight="700" fill="#dc2626">~10% slow! (10&times;)</text></svg>'
    },
    'Propagated Deadline': {
      full: 'Propagated Absolute Deadline (gRPC / RPC Context)',
      short: 'Passing an absolute expiration timestamp down every service hop so downstream services abort work that is already too late.',
      analogy: 'Writing "Must arrive by 5:00 PM" on a relay baton—if Runner #3 receives it at 5:02 PM, they stop immediately instead of sprinting for nothing.',
      detail: 'Unlike per-hop relative timeouts (which can keep running orphaned DB queries after the client gave up), an absolute deadline (e.g., Go context.WithDeadline / gRPC-Timeout) lets every hop check remaining time on entry and fail fast.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="12" y="24" width="78" height="34" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="51" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1e3a8a">Edge</text><text x="51" y="52" text-anchor="middle" font-size="8.5" fill="#1d4ed8">300ms left</text><path d="M90 41 H116" stroke="#475569" stroke-width="2"/><rect x="118" y="24" width="80" height="34" rx="5" fill="#fffbeb" stroke="#d97706"/><text x="158" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">Svc A</text><text x="158" y="52" text-anchor="middle" font-size="8.5" fill="#b45309">120ms left</text><path d="M198 41 H224" stroke="#dc2626" stroke-width="2"/><rect x="226" y="24" width="82" height="34" rx="5" fill="#fef2f2" stroke="#dc2626"/><text x="267" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991b1b">Svc B</text><text x="267" y="52" text-anchor="middle" font-size="8.5" fill="#dc2626">0ms &rarr; Abort!</text></svg>'
    },
    'Hedged Requests': {
      full: 'Hedged Requests (Speculative Retry for Idempotent Reads)',
      short: 'Sending a duplicate read request to a second replica if the first hasn\'t replied by p95 latency, taking whichever returns first.',
      analogy: 'Flagging a second taxi if the first one hasn\'t turned the corner after 5 minutes, and cancelling the slower one.',
      detail: 'Used heavily by Google and Netflix for idempotent reads. Hedging after the p95 threshold adds only ~5%–10% extra backend load while slashing p99.9 tail latency by 30%–50%. NEVER hedge non-idempotent writes!',
      svg: '<svg viewBox="0 0 320 84" font-family="Inter,sans-serif"><rect x="12" y="24" width="66" height="36" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="45" y="46" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">Caller</text><path d="M78 34 L164 22" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3"/><rect x="166" y="10" width="140" height="24" rx="5" fill="#fef2f2" stroke="#dc2626"/><text x="236" y="26" text-anchor="middle" font-size="9.5" font-weight="700" fill="#991b1b">Replica 1 (Stalled 90ms)</text><path d="M78 50 L164 60" stroke="#059669" stroke-width="2"/><rect x="166" y="48" width="140" height="24" rx="5" fill="#ecfdf5" stroke="#059669"/><text x="236" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065f46">Replica 2 (Wins in 12ms!)</text></svg>'
    },
    Orchestration: {
      full: 'Centralized Workflow Orchestration (e.g., Temporal / Cadence)',
      short: 'A central coordinator explicitly sequences each step, persists durable state, and runs reverse compensations on failure.',
      analogy: 'An orchestra conductor pointing to violins, brass, and percussion in exact sequence—if someone misses a cue, the conductor resets them.',
      detail: 'Uber built Cadence (now Temporal) and Netflix uses orchestrated workflows for account signup and payments. Easy to debug, audit, and version as one unit; the trade-off is that the orchestrator itself must be highly available.',
      svg: '<svg viewBox="0 0 320 84" font-family="Inter,sans-serif"><rect x="100" y="8" width="120" height="26" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="160" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">Orchestrator</text><path d="M125 34 L56 52 M160 34 L160 52 M195 34 L264 52" stroke="#0284c7" stroke-width="1.8"/><rect x="14" y="52" width="84" height="24" rx="5" fill="#ecfdf5" stroke="#059669"/><text x="56" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">1. Reserve</text><rect x="118" y="52" width="84" height="24" rx="5" fill="#ecfdf5" stroke="#059669"/><text x="160" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">2. Charge</text><rect x="222" y="52" width="84" height="24" rx="5" fill="#ecfdf5" stroke="#059669"/><text x="264" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">3. Fulfill</text></svg>'
    },
    Choreography: {
      full: 'Decentralized Event-Driven Choreography',
      short: 'Services react autonomously to domain events on a broker (Kafka) with no central controller.',
      analogy: 'Dancers on a stage responding to each other\'s cues without a conductor—easy to add a new dancer, hard to debug if someone trips.',
      detail: 'Great for extensibility (LinkedIn profile updates fanning out to 100+ consumers): adding fraud scoring only requires a new subscriber to OrderCreated. Trade-off: global state is scattered across logs, cycles can form, and rollbacks are hard.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="12" y="24" width="72" height="32" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="48" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e3a8a">Order Svc</text><path d="M84 40 H112" stroke="#7c3aed" stroke-width="2"/><rect x="114" y="18" width="90" height="44" rx="6" fill="#f5f3ff" stroke="#7c3aed"/><text x="159" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">Event Bus</text><text x="159" y="52" text-anchor="middle" font-size="8.5" fill="#6b21a8">OrderCreated</text><path d="M204 30 L232 22 M204 50 L232 58" stroke="#7c3aed" stroke-width="1.8"/><rect x="234" y="10" width="74" height="24" rx="4" fill="#ecfdf5" stroke="#059669"/><text x="271" y="26" text-anchor="middle" font-size="9" font-weight="700" fill="#065f46">Inventory</text><rect x="234" y="46" width="74" height="24" rx="4" fill="#ecfdf5" stroke="#059669"/><text x="271" y="62" text-anchor="middle" font-size="9" font-weight="700" fill="#065f46">Analytics</text></svg>'
    },
    'Dual-Write Bug': {
      full: 'The Dual-Write Consistency Failure',
      short: 'Updating a database and publishing to Kafka in two separate calls—if either fails or crashes between them, state permanently diverges.',
      analogy: 'Crossing an item off your paper ledger, then dropping the postcard on the way to the mailbox—the warehouse never ships it.',
      detail: 'If DB commit succeeds and Kafka publish fails, downstream services never learn of the order. If Kafka publish succeeds and DB commit rolls back, downstream services ship an order that doesn\'t exist! Solved by the Transactional Outbox pattern.',
      svg: '<svg viewBox="0 0 320 84" font-family="Inter,sans-serif"><rect x="14" y="24" width="74" height="36" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="51" y="46" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">Service</text><path d="M88 32 L152 20" stroke="#059669" stroke-width="2"/><rect x="154" y="10" width="150" height="24" rx="5" fill="#ecfdf5" stroke="#059669"/><text x="229" y="26" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">1. DB Commit &rarr; OK ✓</text><path d="M88 52 L152 62" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/><rect x="154" y="48" width="150" height="24" rx="5" fill="#fef2f2" stroke="#dc2626"/><text x="229" y="64" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991b1b">2. Kafka Publish &rarr; CRASH ✗</text></svg>'
    },
    'Outbox / Inbox': {
      full: 'Transactional Outbox (Producer) & Inbox (Consumer) Pattern',
      short: 'Writing domain state + outbox event in 1 local DB transaction, and recording processed message IDs in an inbox table to prevent duplicates.',
      analogy: 'Dropping your receipt and outgoing letter into the same locked bank pouch (Outbox), while the receiver checks off each tracking number in a logbook (Inbox).',
      detail: 'A background relay or CDC (Debezium) reliably publishes outbox rows to Kafka until acknowledged. On the consumer side, inserting the message_id into an inbox table inside the same DB transaction turns at-least-once delivery into exactly-once side effects.',
      svg: '<svg viewBox="0 0 320 86" font-family="Inter,sans-serif"><rect x="12" y="14" width="116" height="58" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="70" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#065f46">1 Local TX</text><text x="70" y="50" text-anchor="middle" font-size="9" fill="#047857">Orders + Outbox</text><path d="M128 43 H160" stroke="#0284c7" stroke-width="2"/><rect x="162" y="24" width="54" height="38" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="189" y="47" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e3a8a">Relay</text><path d="M216 43 H240" stroke="#0284c7" stroke-width="2"/><rect x="242" y="14" width="68" height="58" rx="6" fill="#f5f3ff" stroke="#7c3aed"/><text x="276" y="38" text-anchor="middle" font-size="9.5" font-weight="800" fill="#5b21b6">Inbox</text><text x="276" y="52" text-anchor="middle" font-size="8.5" fill="#6b21a8">Dedupe ✓</text></svg>'
    },
    Idempotency: {
      full: 'Idempotent Message & Request Processing',
      short: 'Guaranteeing that processing the exact same message or API call 1 time or 10 times produces the exact same side effect.',
      analogy: 'Pressing an elevator "Call" button 5 times only summons one elevator—unlike hitting a vending machine coin slot 5 times.',
      detail: 'Because Kafka and HTTP retries guarantee at-least-once delivery, non-idempotent handlers cause double charges and duplicate emails. Enforce via unique idempotency keys, versioned upserts (WHERE version < new_version), or dedupe TTL tables.',
      svg: '<svg viewBox="0 0 320 80" font-family="Inter,sans-serif"><rect x="16" y="20" width="124" height="40" rx="6" fill="#fffbeb" stroke="#d97706"/><text x="78" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">Key: pay_881 (&times;3)</text><text x="78" y="52" text-anchor="middle" font-size="9" fill="#b45309">Retried 3 times</text><path d="M140 40 H176" stroke="#059669" stroke-width="2"/><polygon points="176,36 184,40 176,44" fill="#059669"/><rect x="186" y="20" width="118" height="40" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="245" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065f46">1 Charge Only ✓</text><text x="245" y="52" text-anchor="middle" font-size="9" fill="#047857">Cached result returned</text></svg>'
    },
    'Circuit Breaker': {
      full: 'Circuit Breaker Pattern (Closed → Open → Half-Open)',
      short: 'Trips open when a dependency\'s error rate or latency spikes, immediately returning a fallback instead of piling up hanging threads.',
      analogy: 'An electrical breaker panel in your house: when a toaster shorts out, the breaker trips instantly so the whole house doesn\'t catch fire.',
      detail: 'Starts CLOSED. If errors exceed a threshold (e.g., 50% over 10s), it trips OPEN and fails fast. After a cooldown (e.g., 30s), it enters HALF-OPEN to send a few probe requests—closing if healthy or reopening if still broken.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="12" y="24" width="84" height="34" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="54" y="45" text-anchor="middle" font-size="10" font-weight="800" fill="#065f46">CLOSED</text><path d="M96 41 H118" stroke="#dc2626" stroke-width="2"/><rect x="120" y="24" width="80" height="34" rx="6" fill="#fef2f2" stroke="#dc2626"/><text x="160" y="45" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">OPEN</text><path d="M200 41 H222" stroke="#d97706" stroke-width="2"/><rect x="224" y="24" width="84" height="34" rx="6" fill="#fffbeb" stroke="#d97706"/><text x="266" y="45" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">HALF-OPEN</text></svg>'
    },
    Bulkhead: {
      full: 'Bulkhead Pattern (Resource Pool Isolation)',
      short: 'Splitting threads or connections into isolated pools per dependency so one hanging service can never starve critical flows.',
      analogy: 'Watertight compartments inside a ship hull: if one compartment floods, the rest of the ship stays afloat.',
      detail: 'Instead of one shared pool for all downstream calls, allocate separate pools (e.g., 20 threads for Payments, 10 for Inventory, 5 for Recommendations). Uber isolates Dispatch/Payments from optional Promotions so core rides survive brownouts.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="14" y="18" width="90" height="46" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="59" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#065f46">Payments</text><text x="59" y="53" text-anchor="middle" font-size="9" fill="#047857">20 threads OK</text><rect x="115" y="18" width="90" height="46" rx="6" fill="#ecfdf5" stroke="#059669"/><text x="160" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#065f46">Inventory</text><text x="160" y="53" text-anchor="middle" font-size="9" fill="#047857">10 threads OK</text><rect x="216" y="18" width="90" height="46" rx="6" fill="#fef2f2" stroke="#dc2626"/><text x="261" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">Recs (Hung)</text><text x="261" y="53" text-anchor="middle" font-size="9" fill="#dc2626">5/5 isolated!</text></svg>'
    },
    'Load Shedding': {
      full: 'Admission Control & Load Shedding (429 / 503)',
      short: 'Proactively rejecting excess requests at the edge when overloaded so the server stays healthy for admitted traffic instead of crashing completely.',
      analogy: 'A nightclub bouncer stopping the line at capacity so everyone inside stays safe instead of the floor collapsing.',
      detail: 'Queuing requests beyond capacity spikes latency and triggers retry storms. Reject excess or low-priority requests immediately with HTTP 429 (rate limit) or 503 (overloaded) so callers back off with jitter.',
      svg: '<svg viewBox="0 0 320 80" font-family="Inter,sans-serif"><rect x="14" y="22" width="84" height="36" rx="5" fill="#eff6ff" stroke="#2563eb"/><text x="56" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">Edge Gate</text><path d="M98 32 L166 20" stroke="#059669" stroke-width="2"/><rect x="168" y="10" width="136" height="22" rx="4" fill="#ecfdf5" stroke="#059669"/><text x="236" y="25" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">Priority Traffic &rarr; 200 OK</text><path d="M98 48 L166 60" stroke="#dc2626" stroke-width="2"/><rect x="168" y="48" width="136" height="22" rx="4" fill="#fef2f2" stroke="#dc2626"/><text x="236" y="63" text-anchor="middle" font-size="9.5" font-weight="700" fill="#991b1b">Excess Load &rarr; 429 / 503</text></svg>'
    },
    'Noisy Neighbor': {
      full: 'Noisy Neighbor Problem (Multi-Tenant Starvation)',
      short: 'When one high-volume tenant floods a shared queue or Kafka partition, starving low-volume tenants sharing that infrastructure.',
      analogy: 'One customer ordering 500 coffees at a single-register cafe while 10 people behind them wait an hour for a cup of water.',
      detail: 'A bulk tenant publishing 10,000 events/sec on a shared partition delays a 10 events/sec critical alert tenant. Mitigate with per-tenant quotas, dedicated partitions for whales, key splitting, and priority lanes.',
      svg: '<svg viewBox="0 0 320 82" font-family="Inter,sans-serif"><rect x="14" y="16" width="132" height="24" rx="4" fill="#fef2f2" stroke="#dc2626"/><text x="80" y="32" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991b1b">Whale Tenant: 10K/s</text><rect x="14" y="48" width="132" height="24" rx="4" fill="#eff6ff" stroke="#2563eb"/><text x="80" y="64" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e3a8a">Critical Alert: 10/s</text><path d="M146 28 L184 36 M146 60 L184 46" stroke="#dc2626" stroke-width="1.8"/><rect x="186" y="18" width="120" height="46" rx="6" fill="#fffbeb" stroke="#d97706"/><text x="246" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">1 Shared Partition</text><text x="246" y="53" text-anchor="middle" font-size="9" fill="#b45309">Alerts stuck behind bulk!</text></svg>'
    },
    'Replay Window': {
      full: 'Event Log Retention & Replay Window',
      short: 'The time window (e.g., 72 hours in Salesforce, 7 days in Kafka) during which consumers can rewind their offset and re-read past events.',
      analogy: 'A DVR buffer on live TV: if you step away or your TV reboots, you can rewind 72 hours without calling the broadcast station.',
      detail: 'Replay windows turn manual incident recovery into self-service: after fixing a consumer bug, simply reset the consumer offset and replay cleanly (requires idempotent consumers!).',
      svg: '<svg viewBox="0 0 320 80" font-family="Inter,sans-serif"><rect x="16" y="24" width="288" height="24" rx="5" fill="#e2e8f0"/><rect x="52" y="24" width="210" height="24" rx="4" fill="#eff6ff" stroke="#2563eb"/><text x="157" y="40" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">72-Hr / 7-Day Retained Log</text><circle cx="110" cy="36" r="5" fill="#059669"/><text x="110" y="66" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">&uarr; Rewind Offset &amp; Replay</text></svg>'
    }
  };

  window.COMM_TERMS = TERMS;

  var tip = document.createElement('div');
  tip.className = 'term-tip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  var modal = document.createElement('div');
  modal.className = 'term-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML =
    '<div class="term-sheet">' +
      '<button type="button" class="term-close" id="termClose">Close &times;</button>' +
      '<p class="term-kicker">Terminology Deep Dive</p>' +
      '<h3 class="term-title" id="termTitle"></h3>' +
      '<p class="term-full" id="termFull"></p>' +
      '<div class="term-fig" id="termFig"></div>' +
      '<div class="term-analogy" id="termAnalogy"></div>' +
      '<p class="term-detail" id="termDetail"></p>' +
      '<p class="term-foot">Press Esc or click outside to close.</p>' +
    '</div>';
  document.body.appendChild(modal);

  var lastFocus = null;

  function showTip(el) {
    var key = el.getAttribute('data-term');
    var t = TERMS[key];
    var text = el.getAttribute('data-tip') || (t && t.short);
    if (!text) return;
    tip.innerHTML = text + '<span class="term-tip-hint">Click for diagram &amp; analogy &rarr;</span>';
    tip.classList.add('on');
    var r = el.getBoundingClientRect();
    var tb = tip.getBoundingClientRect();
    var left = Math.max(10, Math.min(r.left + r.width / 2 - tb.width / 2, window.innerWidth - tb.width - 10));
    var top = r.top - tb.height - 8;
    if (top < 60) top = r.bottom + 8;
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
  }
  function hideTip() { tip.classList.remove('on'); }

  function openModal(key) {
    var t = TERMS[key];
    if (!t) return;
    document.getElementById('termTitle').textContent = key;
    document.getElementById('termFull').textContent = t.full;
    document.getElementById('termFig').innerHTML = t.svg || '';
    document.getElementById('termFig').style.display = t.svg ? 'block' : 'none';
    document.getElementById('termAnalogy').innerHTML = '<strong>Real-World Analogy</strong>' + t.analogy;
    document.getElementById('termDetail').textContent = t.detail;
    modal.classList.add('on');
    document.getElementById('termClose').focus();
  }
  function closeModal() {
    modal.classList.remove('on');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('mouseover', function (e) {
    var el = e.target.closest ? e.target.closest('.term') : null;
    if (el) showTip(el); else hideTip();
  });
  document.addEventListener('focusin', function (e) {
    var el = e.target.closest ? e.target.closest('.term') : null;
    if (el) showTip(el);
  });
  document.addEventListener('focusout', hideTip);
  window.addEventListener('scroll', hideTip, { passive: true });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('.term') : null;
    if (el) {
      e.preventDefault();
      hideTip();
      lastFocus = el;
      openModal(el.getAttribute('data-term'));
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('on')) closeModal();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('term')) {
      e.preventDefault();
      hideTip();
      lastFocus = e.target;
      openModal(e.target.getAttribute('data-term'));
    }
  });
  document.getElementById('termClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
})();
