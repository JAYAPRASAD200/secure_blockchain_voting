// Root app page: wrap the user-facing page from `src/app` with the
// client `AuthProvider` so client components that call `useAuth` are
// inside the provider when Next chooses the root `app/` directory.

import React from 'react'
import { AuthProvider } from '../src/components/auth-provider'
import Page from '../src/app/page'

export default function RootPage() {
	return (
		<AuthProvider>
			<Page />
		</AuthProvider>
	)
}
