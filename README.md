# Distributed Communication Patterns (System Design Fundamentals)

A concise, visual-first 1-hour learning pack covering all 6 learning cards from [System Overflow: Communication Patterns](https://www.systemoverflow.com/learn/design-fundamentals/communication-patterns).

## Interactive Labs (Open Directly in Browser — 100% Offline)
- **`index.html`** — Hub, Synchronous RPC vs. Asynchronous Messaging diagram, and production benchmarks from Netflix, Uber, LinkedIn, and Salesforce (Card 1).
- **`latency-and-tail-scale.html` (Lab 1)** — Interactive **Tail-at-Scale Fan-Out Simulator** (`1 − (1 − p)^N`), **300 ms Propagated Deadline Budget** allocator with fail-fast abort, and Hedged Requests (Cards 1 & 2).
- **`workflows-and-reliability.html` (Lab 2)** — **Orchestration vs. Choreography** trade-offs + interactive **Dual-Write Crash vs. Transactional Outbox & Consumer Inbox** simulator + Idempotency strategies (Cards 3 & 4).
- **`resilience-and-multitenancy.html` (Lab 3)** — Live **Circuit Breaker State Machine** (`CLOSED → OPEN → HALF-OPEN`), **Bulkhead** thread-pool isolation, **Noisy Neighbor** priority lanes & quotas, and **Replay Windows** (Cards 5 & 6).
- **`interview-drills.html` (Lab 4)** — 6 rapid-fire interview scenario drills across all 6 cards + quick-reference "Which Pattern When?" decision matrix.
