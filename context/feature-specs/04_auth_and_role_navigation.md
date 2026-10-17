# Feature Spec 04: Authentication, Session Restoration & Role-Based Navigation

## Goal
Implement Supabase Email/Password Authentication, automatic session restoration, an `AuthProvider` context that loads the user's `profiles` row, and strict role-based routing between `(auth)`, `(student)` (4 tabs: `Study`, `Topics`, `Curriculum`, `Profile`), and `(teacher)` (4 tabs: `Students`, `Curriculum`, `Decks`, `Settings`)[cite: 1].

## Scope & System Boundaries
- **In Scope:**
  - `context/AuthContext.tsx` (or `lib/auth-context.tsx`) for session, profile fetching, `refreshProfile()`, and `signOut()`[cite: 1].
  - `app/_layout.tsx` (Root route guard redirecting unauthenticated users to `/(auth)/sign-in`, students to `/(student)/study`, and teachers to `/(teacher)/students`)[cite: 1].
  - `app/(auth)/sign-in.tsx` and `app/(auth)/sign-up.tsx` (Student registration & login; teacher login for provisioned teacher accounts).
  - `app/(student)/_layout.tsx` and placeholder shells for `study`, `topics`, `curriculum`, `profile`, and `concept/[id]`.
  - `app/(teacher)/_layout.tsx` and placeholder shells for `students`, `curriculum`, `decks`, and `settings`.
- **Out of Scope (Do NOT Touch):**
  - Do NOT build paywalls, magic-link spam loops, or parent portals.
  - Do NOT allow self-service teacher sign-up in the public registration form (public sign-up always creates a `'student'` profile; teacher accounts are provisioned in Supabase).

## Technical Implementation

### 1. Auth Context (`lib/auth-context.tsx`)
Modeled cleanly on the session + profile provider pattern[cite: 1]:
- Listen to `supabase.auth.onAuthStateChange` and unsubscribe on unmount[cite: 1].
- Fetch `public.profiles` for `session.user.id`[cite: 1]. If a newly registered student does not yet have a `profiles` row, insert one with `role: 'student'` and `full_name`.
- Expose `{ session, user, profile, isLoading, isTeacher: profile?.role === 'teacher', refreshProfile, signOut }`[cite: 1].

### 2. Root Navigation Guard (`app/_layout.tsx`)
- Use `useSegments()` and `useRouter()` from `expo-router`[cite: 1]:
  - While `isLoading` is true, render a clean centered loading spinner on `Colors.light.background`[cite: 1].
  - If `!session` and not in `(auth)`, call `router.replace('/(auth)/sign-in')`[cite: 1].
  - If `session && profile?.role === 'student'` and not in `(student)`, call `router.replace('/(student)/study')`[cite: 1].
  - If `session && profile?.role === 'teacher'` and not in `(teacher)`, call `router.replace('/(teacher)/students')`[cite: 1].

### 3. Student & Teacher Tab Bars
- `app/(student)/_layout.tsx`:
  - `study` (`book-outline` / `"Study"`)
  - `topics` (`git-network-outline` / `"Topics"`)
  - `curriculum` (`map-outline` / `"Curriculum"`)
  - `profile` (`person-outline` / `"Profile"`)
- `app/(teacher)/_layout.tsx`:
  - `students` (`people-outline` / `"Students"`)
  - `curriculum` (`library-outline` / `"Curriculum"`)
  - `decks` (`layers-outline` / `"Decks"`)
  - `settings` (`settings-outline` / `"Settings"`)

## Verification Checklist
- [ ] Student can sign up, sign in, close/reopen the app with session restored, and land on `/(student)/study`.
- [ ] Provisioned teacher account signs in and lands on `/(teacher)/students`.
- [ ] Student cannot navigate to `/(teacher)/*` routes.
- [ ] Sign-out clears session and returns cleanly to `/(auth)/sign-in`[cite: 1].
- [ ] `npx tsc --noEmit` passes with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `04_auth_and_role_navigation.md` as `COMPLETE`[cite: 2].
