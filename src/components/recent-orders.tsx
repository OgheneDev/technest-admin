import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const orders = [
  {
    id: "1",
    customer: "Olivia Martin",
    email: "olivia@example.com",
    amount: "$1,999.00",
    initials: "OM",
  },
  {
    id: "2",
    customer: "Jackson Lee",
    email: "jackson@example.com",
    amount: "$399.00",
    initials: "JL",
  },
  {
    id: "3",
    customer: "Isabella Nguyen",
    email: "isabella@example.com",
    amount: "$299.00",
    initials: "IN",
  },
  {
    id: "4",
    customer: "William Kim",
    email: "william@example.com",
    amount: "$99.00",
    initials: "WK",
  },
  {
    id: "5",
    customer: "Sofia Davis",
    email: "sofia@example.com",
    amount: "$499.00",
    initials: "SD",
  },
]

export function RecentOrders() {
  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="flex items-center gap-4">
          <Avatar className="h-9 w-9 bg-primary">
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">{order.initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-card-foreground truncate">{order.customer}</p>
            <p className="text-xs text-muted-foreground truncate">{order.email}</p>
          </div>
          <div className="text-sm font-medium text-card-foreground">{order.amount}</div>
        </div>
      ))}
    </div>
  )
}
