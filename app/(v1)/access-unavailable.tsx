import React from 'react';
import { IdentityRecoveryScreen } from '@/components/auth/IdentityRecoveryScreen';
import { useAuth } from '@/lib/auth-context';

/** Direct links remain safe; the root gate also handles denied identity responses. */
export default function AccessUnavailableScreen() {
  const { refreshPrincipal, signOut } = useAuth();
  return <IdentityRecoveryScreen phase="access_unavailable"
    onRetry={() => void refreshPrincipal()} onSignOut={() => void signOut()} />;
}
