# Smart Supply Chain - Multi-Agent Logistics Platform

An event-driven, multi-agent supply chain logistics platform modeled on a Bangalore road network (31 nodes, 53 edges, 8 hubs/warehouses, 8 vehicles, and 25 seeded shipments). It combines a React dashboard, an Express + Socket.IO backend with Node.js domain agents, and a Python FastAPI AI engine for route optimization, ETA prediction, parcel clustering, and disruption simulation.

---

## Architecture Overview

```text
React Frontend (Vite, Port 5173) <--- REST (/api) & Socket.IO ---> Express + Socket.IO Server (Port 5000)
  - Dashboard (/)                                                     - In-memory store (seeded from data/mock)
  - Manager Portal (/manager)                                         - In-memory TTL cache & EventBus
  - Driver App (/driver)                                              - Node.js Multi-Agent System (agents/)
  - Customer Tracking (/customer)                                     - Live simulation loop (simulationService)
                                                                               |
                                                                               | HTTP (aiClient.js)
                                                                               v
                                                                      Python FastAPI AI Engine (Port 8000)
                                                                        - NetworkX Dijkstra routing & TSP
                                                                        - Ridge Regression ETA predictor
                                                                        - KMeans parcel aggregation
                                                                        - Simulated traffic & weather conditions
```

### Notes on Current Implementation

- **Storage and Caching:** `server/src/config/db.js` and `server/src/config/redis.js` use an in-memory JavaScript data store (seeded from `data/mock/*.json`) and an in-memory `Map` TTL cache rather than live PostgreSQL or Redis clients.
- **Routing and Conditions:** `ai-engine/models/route_optimizer.py` computes shortest paths using NetworkX Dijkstra (`nx.dijkstra_path`) and edge-removal alternatives; `ai-engine/utils/helpers.py` simulates traffic and weather factors locally (`MAPBOX_API_KEY` and `WEATHER_API_KEY` in `.env` are not called).
- **Offline RL Modules:** `ai-engine/environment/` (`logistics_env.py`, `state_encoder.py`), `ai-engine/models/rl_model.py`, and `ai-engine/utils/reward.py` contain Gymnasium RL environment/model code that is not wired into the FastAPI HTTP endpoints.

---

## Multi-Agent Components (`agents/`)

Imported and initialized by `server/src/app.js`:

| Agent | Role |
|---|---|
| `CoordinatorAgent` | Coordinates workflow events and dispatches tasks across domain agents |
| `RoutingAgent` | Requests route optimization from the AI engine and evaluates path metrics |
| `DisruptionAgent` | Evaluates traffic, weather, and vehicle breakdown disruptions |
| `ShipmentAgent` | Tracks shipment lifecycle (`pending`, `assigned`, `routed`, `in_transit`, `delivered`) |
| `VehicleAgent` | Tracks vehicle availability, location, capacity, and fuel levels |
| `WarehouseAgent` | Monitors hub inventory/capacity and dispatches hub events |
| `AggregationAgent` | Coordinates parcel batching and load consolidation |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend (`client/`) | React 18, React Router 6, Vite 5, Axios, `socket.io-client` |
| Backend (`server/`) | Node.js, Express 4, Socket.IO 4, Helmet, CORS, Morgan, Axios |
| Agents (`agents/`) | Node.js event-driven agent classes (`BaseAgent`) |
| AI Engine (`ai-engine/`) | Python 3.11, FastAPI, Uvicorn, NetworkX, scikit-learn, NumPy, Pandas, Pydantic |
| Containerization | Dockerfiles in `infra/` and `docker-compose.yml` |

---

## Project Structure

```text
smart-supply-chain/
├── .env
├── README.md
├── docker-compose.yml
├── agents/
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── coordinatorAgent.js
│       ├── disruptionAgent.js
│       ├── routingAgent.js
│       ├── aggregation/AggregationAgent.js
│       ├── base/BaseAgent.js
│       ├── communication/{messageBroker.js, pubsub.js}
│       ├── shipment/ShipmentAgent.js
│       ├── vehicle/VehicleAgent.js
│       └── warehouse/WarehouseAgent.js
├── ai-engine/
│   ├── main.py
│   ├── requirements.txt
│   ├── agents/{aggregation_agent.py, shipment_agent.py, vehicle_agent.py}
│   ├── api/ai_server.py
│   ├── environment/{logistics_env.py, state_encoder.py}
│   ├── models/{eta_predictor.py, rl_model.py, route_optimizer.py}
│   └── utils/{graph_utils.py, helpers.py, reward.py}
├── client/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/index.html
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── Alerts/AlertPanel.jsx
│       │   ├── Map/{MapView.jsx, RouteLayer.jsx}
│       │   ├── Shipment/{ShipmentCard.jsx, ShipmentForm.jsx}
│       │   └── Vehicle/VehicleTracker.jsx
│       ├── pages/{CustomerPage.jsx, Dashboard.jsx, DriverPage.jsx, ManagerPage.jsx}
│       ├── services/{api.js, socket.js}
│       ├── store/index.js
│       └── utils/index.js
├── data/
│   ├── maps/bangalore_graph.json
│   └── mock/{shipments.json, vehicles.json, warehouses.json}
├── docs/
│   └── architecture.md
├── infra/
│   ├── Dockerfile.ai
│   ├── Dockerfile.client
│   ├── Dockerfile.server
│   └── README.md
├── server/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── app.js
│       ├── ai/aiClient.js
│       ├── config/{db.js, env.js, redis.js}
│       ├── controllers/{shipmentController.js, userController.js, vehicleController.js}
│       ├── events/{eventBus.js, eventHandlers.js}
│       ├── middleware/{auth.js, errorHandler.js}
│       ├── models/{Route.js, Shipment.js, Vehicle.js, Warehouse.js}
│       ├── routes/{index.js, shipmentRoutes.js, vehicleRoutes.js}
│       ├── services/{aggregationService.js, etaService.js, notificationService.js, routingService.js, simulationService.js}
│       └── sockets/socketHandler.js
└── shared/
    ├── constants/{config.js, events.js}
    └── utils/{helpers.js, logger.js}
```

---

## Frontend Routes (`client/`)

| Route | Component | Description |
|---|---|---|
| `/` | `Dashboard` | KPI cards, SVG Bangalore `MapView`, shipment breakdown, alerts, and agent statuses |
| `/manager` | `ManagerPage` | Create shipments, trigger route optimization, monitor warehouses and alerts |
| `/driver` | `DriverPage` | Fleet status, fuel levels, and `VehicleTracker` live telemetry |
| `/customer` | `CustomerPage` | Search and track shipments by ID (e.g. `SHP-001`) |

---

## API Endpoints

### Node.js Server (`http://localhost:5000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service metadata and endpoint summary |
| `GET` | `/api/health` | Server health status |
| `GET` | `/api/agents` | Current state of all initialized agents |
| `GET` | `/api/dashboard` | Aggregated shipment, vehicle, and warehouse metrics |
| `GET` | `/api/warehouses` | List all warehouses |
| `GET` | `/api/shipments` | List shipments (supports `?status=` and `?priority=`) |
| `GET` | `/api/shipments/:id` | Get a single shipment |
| `POST` | `/api/shipments` | Create a new shipment |
| `PUT` | `/api/shipments/:id/status` | Update shipment status |
| `POST` | `/api/shipments/:id/optimize` | Optimize shipment route via the AI engine |
| `GET` | `/api/vehicles` | List vehicles (supports `?status=` and `?type=`) |
| `GET` | `/api/vehicles/:id` | Get a single vehicle |
| `PUT` | `/api/vehicles/:id/location` | Update vehicle coordinates |
| `PUT` | `/api/vehicles/:id/status` | Update vehicle availability status |
| `POST` | `/api/vehicles/:id/assign` | Assign `shipment_ids` to a vehicle |

### Socket.IO Events (`server/src/sockets/socketHandler.js`)

- **Server to Client:** `initial_state`, `shipments_update`, `vehicles_update`, `shipment_created`, `shipment_updated`, `vehicle_location_update`, `notification`, `disruption`
- **Client to Server:** `get_shipments`, `get_vehicles`, `create_shipment`

### Python AI Engine (`http://localhost:8000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Service metadata and endpoint summary |
| `GET` | `/health` | Basic health check |
| `GET` | `/api/v1/health` | Health check with loaded model status |
| `GET` | `/api/v1/conditions` | Current simulated traffic factor and weather |
| `POST` | `/api/v1/optimize-route` | Compute shortest path and up to 2 alternatives |
| `POST` | `/api/v1/predict-eta` | Predict ETA and delay breakdown via Ridge Regression |
| `POST` | `/api/v1/aggregate-parcels` | Cluster parcels with KMeans and split by capacity |
| `POST` | `/api/v1/detect-disruption` | Predict disruption delay impact |
| `POST` | `/api/v1/transport-mode` | Recommend transport mode (`road`, `air`, `water`) |

---

## Environment Variables

Root `.env` variables read or defined for the platform:
- `NODE_ENV`, `PORT` (`5000`), `FRONTEND_URL` (`http://localhost:5173`), `AI_ENGINE_URL` (`http://localhost:8000`)
- `SIMULATION_ENABLED`, `SIMULATION_SPEED`, `VEHICLE_UPDATE_INTERVAL_MS`, `DISRUPTION_CHECK_INTERVAL_MS`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `USE_IN_MEMORY_DB`
- `REDIS_HOST`, `REDIS_PORT`, `USE_IN_MEMORY_REDIS`
- `MAPBOX_API_KEY`, `WEATHER_API_KEY`, `NOTIFICATION_API_KEY`, `OPENAI_API_KEY`
- Client (`client/`): `VITE_SOCKET_URL` (optional, defaults to `http://localhost:5000`)

---

## Setup and Run

### Prerequisites

- Node.js 20+ and npm
- Python 3.11+

### 1. Start the Python AI Engine (Port 8000)

```bash
cd ai-engine
pip install -r requirements.txt
python main.py
```

### 2. Install Agent Dependencies and Start the Node.js Server (Port 5000)

```bash
cd agents
npm install
cd ../server
npm install
npm run dev
```

### 3. Start the React Client (Port 5173)

```bash
cd client
npm install
npm run dev
```

Note: In `client/`, `index.html` is located at `client/public/index.html` rather than `client/index.html`, and in `infra/Dockerfile.server` the `COPY ../shared` / `COPY ../data` instructions reference parent directories outside the `./server` build context in `docker-compose.yml` while omitting `agents/`. Review those paths before running `vite` or `docker-compose up --build`.
