import * as React from "react"
import { useUpstreamWindow } from "../lib/host"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const owner = useUpstreamWindow()
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = owner.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(owner.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(owner.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [owner])

  return !!isMobile
}
