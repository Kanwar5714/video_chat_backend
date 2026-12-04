# Flask → Node Migration Notes

## What was archived

The original Flask signaling server lives in [`legacy/flask-signaling/`](../legacy/flask-signaling/).

Primary file: `legacy/flask-signaling/app.py`

## Behavior preserved in Node (`apps/api`)

| Flask behavior | Node equivalent |
|----------------|-----------------|
| In-memory `waiting_users` queue | College-scoped in-memory queue in `MatchmakingService` |
| Pair first two waiters → UUID `room_id` | Same, plus JWT-authenticated `userId` / `collegeId` |
| `join_queue` → `matched` | Same event names |
| Relay `offer` / `answer` / `ice-candidate` (exclude self) | Same |
| Disconnect → remove from queue, `partner_left`, delete empty room | Same + `end_call` / `next` / `leave_queue` |

## Intentionally not carried over

- Flask / eventlet / gunicorn runtime
- Dummy `/api/verify-token` (Firebase placeholder)
- Unauthenticated socket connections
- SID-only identity (replaced by Supabase user id)

## Event contract (MVP)

Client → server: `join_queue`, `leave_queue`, `offer`, `answer`, `ice-candidate`, `next`, `end_call`

Server → client: `matched`, `offer`, `answer`, `ice-candidate`, `partner_left`, `queue_status`, `error`

## Scaling note

Matchmaking state is in-memory. Run a single API process in production until a Redis Socket.IO adapter is added.
