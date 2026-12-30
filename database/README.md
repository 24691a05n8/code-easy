# CodeEasy Database Schema (MongoDB + Mongoose)

CodeEasy uses MongoDB with Mongoose schemas defined in `backend/src/models/`.

## Collections

### 1. `users` (`backend/src/models/User.ts`)
| Field | Type | Notes |
| --- | --- | --- |
| `fullName` | String | Trimmed, 2–80 chars |
| `email` | String | Unique, lowercase, indexed |
| `passwordHash` | String | `bcryptjs` hash (cost 12), `select: false` — never serialized |
| `role` | `'user' \| 'admin'` | Defaults to `'user'`; admin only set via seed script |
| `status` | `'active' \| 'disabled'` | Disabled accounts cannot log in or use existing cookies |
| `totalGenerations` | Number | Cached counter synced with history deletes |
| `lastLoginAt` | Date \| null | Updated on successful login |
| `tokenVersion` | Number | Incremented on logout, password reset/change, or account disable |
| `passwordResetTokenHash` | String \| null | SHA-256 hash only (`select: false`) |
| `passwordResetExpiresAt` | Date \| null | 1-hour TTL (`select: false`) |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

Indexes:
- `{ email: 1 }` (unique)
- `{ role: 1 }`, `{ status: 1 }`, `{ createdAt: -1 }`
- Text index on `{ fullName: 'text', email: 'text' }`

### 2. `codegenerations` (`backend/src/models/CodeGeneration.ts`)
| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId \| null | References `users._id` (`null` for anonymous guest runs) |
| `prompt` | String | Original user problem statement (max 2000 chars) |
| `language` | Enum (14 languages) | Strictly matches generated language |
| `title` | String | Short descriptive program title |
| `category` | Enum | Basics, Math, Numbers, Strings, Arrays, Searching, Sorting, Patterns, Data Structures, Logic, Database, Web / API, Other |
| `code` | String | Generated source code |
| `explanation` | String | Beginner-friendly explanation |
| `sampleInput` | String | Example input |
| `sampleOutput` | String | Example output |
| `provider` | String | Upstream AI provider identifier |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose timestamps |

Indexes:
- `{ userId: 1, createdAt: -1 }` (fast user history pagination)
- `{ language: 1 }`, `{ category: 1 }`, `{ createdAt: -1 }` (fast admin analytics)

## Seeding the First Admin Account

Never expose public admin registration. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` and run:

```bash
npm run seed:admin
```
