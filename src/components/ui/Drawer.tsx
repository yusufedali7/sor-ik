import type { ComponentProps } from 'react'
import { Dialog } from './Modal'

/** Sağdan açılan yan panel. */
export function Drawer(props: Omit<ComponentProps<typeof Dialog>, 'variant'>) {
  return <Dialog {...props} variant="drawer" />
}
