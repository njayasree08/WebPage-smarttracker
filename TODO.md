# SmartExpenseTracker - TODO

## Phase 1: Repo understanding & planning
- [x] Inspect existing frontend structure and dependencies
- [x] Draft proposed frontend/backend folder separation
- [x] Produce production DB schema (users/expenses/budgets/recurring)

## Phase 2: Auth + protected routes (JWT + bcrypt)
- [ ] Create backend Node API scaffolding (Express)
- [ ] Add DB choice: use Supabase Postgres or direct Postgres for auth tables
- [ ] Implement Signup route: validate input, hash password with bcrypt, store user
- [ ] Implement Login route: verify password, issue JWT
- [ ] Add frontend Signup/Login forms with validation
- [ ] Store JWT in memory or secure storage (localStorage for now)
- [ ] Implement protected layout / routes so logged-out users cannot see dashboard
- [ ] Update Zustand store to reflect auth state from JWT

## Phase 3: Next data APIs
- [ ] Expenses CRUD route(s)
- [ ] Budgets route(s)
- [ ] Recurring transactions route(s)
- [ ] Wire Dashboard/History to API

