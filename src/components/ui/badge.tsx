import type * as React from "react"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success"
}

function Badge({ className = "", variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "bg-purple-600 text-white",
    secondary: "bg-gray-800 text-white",
    destructive: "bg-red-600 text-white",
    outline: "border border-gray-700 text-gray-300",
    success: "bg-green-600 text-white",
  }

  return (
    <div
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variantStyles[variant]} ${className}`}
      {...props}
    />
  )
}

export { Badge }
