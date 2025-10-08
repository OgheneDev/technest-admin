"use client"

import * as React from "react"
import ReactDOM from "react-dom"

interface DropdownMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | undefined>(undefined)

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) {
    throw new Error("Dropdown components must be used within DropdownMenu")
  }
  return context
}

interface DropdownMenuProps {
  children: React.ReactNode
}

function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLElement | null>(null)

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
      <div className="relative inline-block">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

interface DropdownMenuTriggerProps extends React.HTMLAttributes<HTMLElement> {}

function DropdownMenuTrigger({ children, ...props }: DropdownMenuTriggerProps) {
  const { open, setOpen, triggerRef } = useDropdownMenu()

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen(!open)
    // allow existing onClick in child to run later
  }

  // If the child is a valid React element (e.g. Button), clone and attach handler + ref
  if (React.isValidElement(children)) {
    const child = children as React.ReactElement<any>
    const childOnClick = child.props?.onClick
    return React.cloneElement(child, {
      ...props,
      ref: (node: any) => {
        triggerRef.current = node
        const { ref } = child as any
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      onClick: (e: React.MouseEvent) => {
        childOnClick?.(e)
        handleToggle(e)
      },
    })
  }

  // fallback: render a span trigger
  return (
    <span ref={(node) => (triggerRef.current = node as any)} onClick={handleToggle} {...props}>
      {children}
    </span>
  )
}

interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

function DropdownMenuContent({ className = "", children, ...props }: DropdownMenuContentProps) {
  const { open, triggerRef, setOpen } = useDropdownMenu()
  const elRef = React.useRef<HTMLDivElement | null>(null)
  const [, setVisible] = React.useState(false) // force re-render after measuring

  React.useEffect(() => {
    // re-measure when open so portal positions correctly
    if (open) setVisible((v) => !v)
  }, [open])

  if (!open) return null

  const triggerRect = triggerRef.current?.getBoundingClientRect()
  const top = triggerRect ? triggerRect.bottom + window.scrollY + 8 : window.scrollY + 100
  const left = triggerRect ? triggerRect.left + window.scrollX : window.scrollX + 20

  const content = (
    <div
      ref={elRef}
      style={{ position: "fixed", top, right: 10, zIndex: 10000 }}
      className={`z-50 min-w-[8rem] overflow-hidden rounded-md border border-border bg-card p-1 shadow-md ${className}`}
      {...props}
      // don't close on overlay clicks — menu only toggles via trigger or items
      onClick={(e) => {
        // prevent clicks inside menu from bubbling and accidentally toggling other UI
        e.stopPropagation()
      }}
    >
      {children}
    </div>
  )

  return ReactDOM.createPortal(content, document.body)
}

interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive"
}

function DropdownMenuItem({ className = "", variant = "default", onClick, ...props }: DropdownMenuItemProps) {
  const { setOpen } = useDropdownMenu()

  const variantStyles = {
    default: "hover:bg-gray-200",
    destructive: "text-red-500 hover:bg-red-950/50",
  }

  return (
    <button
      className={`relative flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none ${variantStyles[variant]} ${className}`}
      onClick={(e) => {
        onClick?.(e)
        // keep current behavior: selecting an item closes the menu
        setOpen(false)
      }}
      {...props}
    />
  )
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem }