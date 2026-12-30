import type { StudentStatus } from './contracts';

export interface PrincipalRouteState {
  kind: 'teacher' | 'student' | null;
  studentStatus: StudentStatus | null;
  studentOnboarded: boolean | null;
}

export interface RouteLocation {
  top: string;
  second: string;
}

function isAt(location: RouteLocation, top: string, second: string): boolean {
  return location.top === top && location.second === second;
}

/**
 * Pure route gate for the Clerk-backed V1 flow. The root layout only redirects
 * when this returns a route; `null` means the current route is allowed.
 *
 * Active students land in `/(v1)/student`; `/(v1)/home` stays available as a
 * secondary dashboard for explicit links. Pending students can never reach
 * either surface or a legacy study route, and a newly activated student lands
 * in the student area only after a fresh principal refresh changes
 * `studentStatus`.
 */
export function resolvePrincipalRoute(
  state: PrincipalRouteState,
  location: RouteLocation
): '/(auth)/sign-in' | '/(v1)/home' | '/(v1)/student' | '/(v1)/lab-studio' | '/(v1)/onboarding' |
  '/(v1)/pending-activation' | '/(v1)/access-unavailable' | null {
  if (!state.kind) {
    return location.top === '(auth)' ? null : '/(auth)/sign-in';
  }

  if (state.kind === 'teacher') {
    return isAt(location, '(v1)', 'lab-studio') ? null : '/(v1)/lab-studio';
  }

  if (state.studentStatus === 'active') {
    const allowed =
      isAt(location, '(v1)', 'home') ||
      isAt(location, '(v1)', 'student') ||
      isAt(location, '(v1)', 'course') ||
      isAt(location, '(v1)', 'lesson') ||
      isAt(location, '(v1)', 'review');
    return allowed ? null : '/(v1)/student';
  }

  if (state.studentStatus === 'suspended' || state.studentStatus === 'archived') {
    return isAt(location, '(v1)', 'access-unavailable') ? null : '/(v1)/access-unavailable';
  }

  if (state.studentOnboarded) {
    return isAt(location, '(v1)', 'pending-activation')
      ? null
      : '/(v1)/pending-activation';
  }

  return isAt(location, '(v1)', 'onboarding') ? null : '/(v1)/onboarding';
}
