import { createContext, useMemo, useState } from 'react';

// Lets a page replace the mobile header with its own top bar (M22, M26, M32 …)
// and, for full-screen views like the chat (M32), hide the bottom tab bar.
export const ChromeContext = createContext({ mobileBar: false, setMobileBar: () => {}, hideTabs: false, setHideTabs: () => {} });

export function ChromeProvider({ children }) {
  const [mobileBar, setMobileBar] = useState(false);
  const [hideTabs, setHideTabs] = useState(false);
  const value = useMemo(() => ({ mobileBar, setMobileBar, hideTabs, setHideTabs }), [mobileBar, hideTabs]);
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}
