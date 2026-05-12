# StartupSync Codemap

## Architecture
This project follows the **Antigravity Sovereign Architecture** (Clean/Hexagonal Architecture).

### Layers
- **`src/domain`**: Pure business logic and entities. No framework dependencies.
    - `entities/`: Data structures (Profile, Startup, Job).
    - `services/`: Business operations (Synergy, Momentum).
    - `ports/`: Interfaces for external systems.
- **`src/infra`**: Implementation details and external integrations.
    - `adapters/`: External service implementations (Gemini).
    - `db/`: Database access (Supabase).
- **`src/config`**: Dependency injection and app configuration.
- **`app/`**: Next.js HTTP layer (Routes, Actions, Pages).

## Core Features
- **Synergy Engine**: AI-driven matchmaking using Gemini.
- **Momentum Leaderboard**: Gamified startup ranking algorithm with decay.
- **Startup Discovery**: Filterable feed with intelligent recommendations.
